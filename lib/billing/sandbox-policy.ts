export const PILOT_PRICE_CENTS = 9900;
export const BILLING_PATH = "/settings/billing";

type Env = Record<string, string | undefined>;

export type SandboxConfig = { secretKey: string; priceId: string; origin: string };

function localOrigin(value: string | undefined): string | null {
  try {
    const url = new URL(value || "");
    if (url.protocol !== "http:" || !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
        url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

// This deliberately permits ONLY local development. Never enable billing on a
// hosted preview, production build, or cloud database in this implementation.
export function getSandboxConfig(env: Env): SandboxConfig | null {
  if (env.BILLING_SANDBOX_ENABLED !== "true" || env.NODE_ENV !== "development" ||
      env.VERCEL || env.VERCEL_ENV || env.VERCEL_TARGET_ENV) return null;
  const origin = localOrigin(env.NEXT_PUBLIC_APP_URL);
  const db = localOrigin(env.NEXT_PUBLIC_SUPABASE_URL);
  const secretKey = env.STRIPE_SECRET_KEY;
  const priceId = env.STRIPE_PILOT_PRICE_ID;
  if (!origin || !db || !secretKey || !/^(sk|rk)_test_[A-Za-z0-9_]+$/.test(secretKey) ||
      !priceId || !/^price_[A-Za-z0-9]+$/.test(priceId)) return null;
  return { origin, secretKey, priceId };
}

export function canManageBilling(role: string): boolean {
  return role === "owner";
}

export function isPilotPrice(price: {
  active: boolean;
  livemode: boolean;
  currency: string;
  unit_amount: number | null;
  type: string;
  billing_scheme: string;
  recurring: { interval: string; interval_count: number; usage_type: string } | null;
}): boolean {
  return price.active && !price.livemode && price.currency === "usd" &&
    price.unit_amount === PILOT_PRICE_CENTS && price.type === "recurring" &&
    price.billing_scheme === "per_unit" && price.recurring?.interval === "month" &&
    price.recurring.interval_count === 1 && price.recurring.usage_type === "licensed";
}

// All nonterminal subscription states must block a second checkout. No
// subscription state grants access to any live service in the sandbox.
export function blocksNewCheckout(status: string): boolean {
  return !["canceled", "incomplete_expired"].includes(status);
}

export function validStripeRedirect(value: string | null, kind: "checkout" | "portal"): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      url.hostname === (kind === "checkout" ? "checkout.stripe.com" : "billing.stripe.com");
  } catch {
    return false;
  }
}
