import "server-only";
import Stripe from "stripe";
import { getCurrentTenant } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BILLING_PATH, blocksNewCheckout, canManageBilling, getSandboxConfig, isPilotPrice, validStripeRedirect } from "./sandbox-policy";

const META = "roofing_growth_tenant";
const OFFER = "founding-monthly-v1";

async function billingContext() {
  // All callers, including server actions, must re-check the kill switch.
  const config = getSandboxConfig(process.env);
  if (!config) throw new Error("Sandbox unavailable");
  const current = await getCurrentTenant();
  if (!current || !canManageBilling(current.role) || current.tenant.status !== "active") {
    throw new Error("Billing requires an active company owner");
  }
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("subscriptions")
    .select("tenant_id, stripe_customer_id, stripe_subscription_id")
    .eq("tenant_id", current.tenant.id).single();
  if (error || !row) throw new Error("Subscription mapping unavailable");
  const stripe = new Stripe(config.secretKey, { maxNetworkRetries: 2, timeout: 10000 });
  return { config, current, row, stripe };
}

type Context = Awaited<ReturnType<typeof billingContext>>;

async function verifyCustomer(ctx: Context, id: string) {
  const customer = await ctx.stripe.customers.retrieve(id);
  if (customer.deleted || customer.livemode || customer.metadata[META] !== ctx.current.tenant.id) {
    throw new Error("Sandbox customer mapping mismatch");
  }
  return customer;
}

async function ensureCustomer(ctx: Context): Promise<string> {
  if (ctx.row.stripe_customer_id) {
    await verifyCustomer(ctx, ctx.row.stripe_customer_id);
    return ctx.row.stripe_customer_id;
  }
  // The original production entitlement fields are never updated by sandbox code.
  if (ctx.row.stripe_subscription_id) throw new Error("Existing subscription mapping");
  const tenantId = ctx.current.tenant.id;
  const customer = await ctx.stripe.customers.create(
    { metadata: { [META]: tenantId, sandbox_offer: OFFER } },
    { idempotencyKey: "rg-pilot-customer-" + tenantId },
  );
  if (customer.livemode || customer.metadata[META] !== tenantId) throw new Error("Unexpected customer");
  const admin = createAdminClient(); // billingContext already requires loopback DB + owner
  const saved = await admin.from("subscriptions").update({ stripe_customer_id: customer.id })
    .eq("tenant_id", tenantId).is("stripe_customer_id", null).is("stripe_subscription_id", null)
    .select("stripe_customer_id").maybeSingle();
  if (saved.error || saved.data?.stripe_customer_id !== customer.id) {
    // A concurrent request may have stored the same customer. Fail closed on a different mapping.
    const current = await admin.from("subscriptions").select("stripe_customer_id")
      .eq("tenant_id", tenantId).single();
    if (current.error || current.data?.stripe_customer_id !== customer.id) {
      throw new Error("Unable to save sandbox customer");
    }
  }
  return customer.id;
}

async function listSubscriptions(ctx: Context, customer: string) {
  const list = await ctx.stripe.subscriptions.list({ customer, status: "all", limit: 100 });
  if (list.has_more || list.data.some(s => s.livemode || s.metadata[META] !== ctx.current.tenant.id ||
      s.metadata.sandbox_offer !== OFFER)) throw new Error("Unexpected sandbox subscription data");
  return list.data;
}

export async function getSandboxBillingState() {
  const ctx = await billingContext();
  if (!ctx.row.stripe_customer_id) return { hasCustomer: false, status: null, blocksCheckout: false, cancelScheduled: false };
  await verifyCustomer(ctx, ctx.row.stripe_customer_id);
  const subscriptions = await listSubscriptions(ctx, ctx.row.stripe_customer_id);
  const blocking = subscriptions.find(s => blocksNewCheckout(s.status));
  const latest = blocking ?? subscriptions[0];
  return {
    hasCustomer: true,
    status: latest?.status ?? null,
    blocksCheckout: Boolean(blocking),
    cancelScheduled: latest?.cancel_at_period_end ?? false,
  };
}

export async function createSandboxCheckout(): Promise<string> {
  const ctx = await billingContext();
  const price = await ctx.stripe.prices.retrieve(ctx.config.priceId);
  if (!isPilotPrice(price)) throw new Error("Configured price is not the approved sandbox offer");
  const customer = await ensureCustomer(ctx);
  const subscriptions = await listSubscriptions(ctx, customer);
  if (subscriptions.some(s => blocksNewCheckout(s.status))) {
    throw new Error("Manage the existing test subscription in the portal");
  }
  const sessions = await ctx.stripe.checkout.sessions.list({ customer, limit: 100, status: "open" });
  if (sessions.has_more || sessions.data.some(s => s.livemode || s.mode !== "subscription" ||
      s.metadata?.[META] !== ctx.current.tenant.id || s.metadata?.sandbox_offer !== OFFER ||
      s.metadata?.price_id !== price.id)) throw new Error("Unexpected open checkout");
  const open = sessions.data[0];
  if (sessions.data.length > 1) throw new Error("Multiple open checkouts; review sandbox");
  if (open) {
    if (!validStripeRedirect(open.url, "checkout")) throw new Error("Invalid checkout URL");
    return open.url!;
  }
  // Reuse a stable attempt key for concurrent/retried requests. Inspect the
  // newest prior session so a canceled/expired attempt can be replaced.
  const history = await ctx.stripe.checkout.sessions.list({ customer, limit: 1 });
  const previous = history.data[0];
  if (previous?.livemode) throw new Error("Unexpected live session");
  // Re-check subscriptions immediately before creating an attempt.
  if ((await listSubscriptions(ctx, customer)).some(s => blocksNewCheckout(s.status))) {
    throw new Error("Existing subscription");
  }
  const metadata = { [META]: ctx.current.tenant.id, sandbox_offer: OFFER, price_id: price.id };
  const session = await ctx.stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    line_items: [{ price: price.id, quantity: 1 }],
    payment_method_types: ["card"],
    metadata,
    subscription_data: { metadata },
    success_url: ctx.config.origin + BILLING_PATH + "?checkout=returned",
    cancel_url: ctx.config.origin + BILLING_PATH + "?checkout=canceled",
  }, { idempotencyKey: "rg-pilot-checkout-" + customer + "-" + (previous?.id ?? "initial") });
  if (session.livemode || !validStripeRedirect(session.url, "checkout")) throw new Error("Invalid sandbox checkout");
  return session.url!;
}

export async function createSandboxPortal(): Promise<string> {
  const ctx = await billingContext();
  const customer = ctx.row.stripe_customer_id;
  if (!customer) throw new Error("No sandbox customer");
  await verifyCustomer(ctx, customer);
  const session = await ctx.stripe.billingPortal.sessions.create({
    customer,
    return_url: ctx.config.origin + BILLING_PATH,
  });
  if (session.livemode || !validStripeRedirect(session.url, "portal")) throw new Error("Invalid sandbox portal");
  return session.url;
}
