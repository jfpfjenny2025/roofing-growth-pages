import { test, expect } from "@playwright/test";
import { getSandboxConfig, canManageBilling, isPilotPrice, blocksNewCheckout, validStripeRedirect } from "../../lib/billing/sandbox-policy";

const local = {
  BILLING_SANDBOX_ENABLED: "true",
  NODE_ENV: "development",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  STRIPE_SECRET_KEY: "sk_test_example",
  STRIPE_PILOT_PRICE_ID: "price_example",
};

test("billing is disabled unless all test-only guards pass", () => {
  expect(getSandboxConfig({})).toBeNull();
  expect(getSandboxConfig(local)).not.toBeNull();
  for (const invalid of [
    { BILLING_SANDBOX_ENABLED: "false" },
    { NODE_ENV: "production" },
    { VERCEL: "1" },
    { VERCEL_ENV: "preview" },
    { STRIPE_SECRET_KEY: "sk_live_example" },
    { STRIPE_SECRET_KEY: "rk_live_example" },
    { STRIPE_PILOT_PRICE_ID: "invalid" },
    { NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co" },
    { NEXT_PUBLIC_SUPABASE_URL: "http://localhost.example.com" },
    { NEXT_PUBLIC_APP_URL: "https://example.com" },
    { NEXT_PUBLIC_APP_URL: "http://localhost:3000/other" },
  ]) expect(getSandboxConfig({ ...local, ...invalid })).toBeNull();
  expect(canManageBilling("owner")).toBe(true);
  expect(canManageBilling("admin")).toBe(false);
  expect(canManageBilling("member")).toBe(false);
});

test("only a test-mode USD 99 monthly licensed price is accepted", () => {
  const price = { active: true, livemode: false, currency: "usd", unit_amount: 9900, type: "recurring",
    billing_scheme: "per_unit", recurring: { interval: "month", interval_count: 1, usage_type: "licensed" } };
  expect(isPilotPrice(price)).toBe(true);
  expect(isPilotPrice({ ...price, livemode: true })).toBe(false);
  expect(isPilotPrice({ ...price, active: false })).toBe(false);
  expect(isPilotPrice({ ...price, unit_amount: 990 })).toBe(false);
  expect(isPilotPrice({ ...price, currency: "eur" })).toBe(false);
  expect(isPilotPrice({ ...price, recurring: { ...price.recurring, interval: "year" } })).toBe(false);
  expect(isPilotPrice({ ...price, recurring: null })).toBe(false);
});

test("nonterminal subscriptions block another checkout and redirects are provider-only", () => {
  for (const status of ["active", "trialing", "incomplete", "past_due", "unpaid", "paused", "unknown"]) {
    expect(blocksNewCheckout(status)).toBe(true);
  }
  expect(blocksNewCheckout("canceled")).toBe(false);
  expect(blocksNewCheckout("incomplete_expired")).toBe(false);
  expect(validStripeRedirect("https://checkout.stripe.com/c/pay/cs_test_example", "checkout")).toBe(true);
  expect(validStripeRedirect("https://billing.stripe.com/p/session/test_example", "portal")).toBe(true);
  expect(validStripeRedirect("https://checkout.stripe.com.example.com", "checkout")).toBe(false);
  expect(validStripeRedirect("http://checkout.stripe.com", "checkout")).toBe(false);
  expect(validStripeRedirect("https://checkout.stripe.com@evil.example", "checkout")).toBe(false);
});
