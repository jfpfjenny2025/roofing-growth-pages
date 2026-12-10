import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../types/database";

// Full vertical slice: signup → onboarding creates tenant → dashboard →
// submit a lead on the new tenant site → lead appears in the dashboard.
//
// REQUIRES: Supabase Auth "Confirm email" turned OFF for this project
// (Authentication → Providers → Email). Otherwise signup needs email
// confirmation and this flow can't complete headlessly.

const unique = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const email = `e2e+${unique}@example.com`;
const password = "Sup3rSecret!";
const slug = `e2e-${unique}`.toLowerCase().slice(0, 38);

test("signup, onboarding, lead capture and dashboard", async ({ page }) => {
  // Sign up
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /create account/i }).click();

  // Local integration must exercise onboarding; never silently skip a release gate.
  await expect(page).toHaveURL(/\/onboarding/, { timeout: 30_000 });

  // Onboarding
  await page.getByLabel(/Business name/i).fill("E2E Roofing");
  await page.getByLabel("Phone *").fill("9415551234");
  const slugInput = page.getByLabel(/Website subdomain/i);
  await slugInput.fill(slug);
  await slugInput.blur();
  await expect(slugInput).toHaveValue(slug);
  await page.getByLabel(/Email \*/i).fill(email);
  await page.getByRole("button", { name: /create my website/i }).click();

  await page.waitForURL(/\/dashboard/);
  await expect(page.getByText(/E2E Roofing/i).first()).toBeVisible();

  // Billing must fail closed in the standard local CI without sandbox credentials.
  await page.goto("/settings/billing");
  await expect(page.getByRole("heading", { name: "Billing & subscription" })).toBeVisible();
  await expect(page.getByText("Sandbox billing is disabled.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start test subscription" })).toBeDisabled();
  await page.goto("/dashboard");

  // Verify the exact submitted slug and published profile via anonymous RLS.
  // This separates a missing database record from an HTTP/rendering failure.
  const anon = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const tenant = await anon.from("tenants").select("id, slug, status")
    .eq("slug", slug).maybeSingle();
  expect(tenant.error, "Anonymous tenant lookup").toBeNull();
  expect(tenant.data, "New tenant must exist with the requested slug").toMatchObject({ slug, status: "active" });
  const profile = await anon.from("business_profiles").select("business_name, published")
    .eq("tenant_id", tenant.data!.id).maybeSingle();
  expect(profile.error, "Anonymous profile lookup").toBeNull();
  expect(profile.data, "New business profile must be published").toEqual({ business_name: "E2E Roofing", published: true });

  // Verify the actual preview link offered to the contractor.
  const href = await page.getByRole("link", { name: "Preview website", exact: true }).getAttribute("href");
  expect(href, "Dashboard must link to the newly created local site").toBe(`http://localhost:3000/s/${slug}`);

  // Use a separate visitor context, not the contractor's logged-in session.
  const visitor = await page.context().browser()!.newContext();
  try {
    const publicPage = await visitor.newPage();
    const response = await publicPage.goto(href!);
    expect(response?.status(), "New public site HTTP status").toBe(200);
    await expect(publicPage.getByRole("heading", { name: /E2E Roofing/ })).toBeVisible();
    await publicPage.getByLabel("Name", { exact: true }).fill("Lead From Test");
    await publicPage.getByLabel("Phone", { exact: true }).fill("9415559999");
    await publicPage.getByRole("button", { name: /Get My Free Estimate/i }).click();
    await expect(publicPage).toHaveURL(/thank-you/);
  } finally {
    await visitor.close();
  }

  // Lead shows up in the dashboard
  await page.goto("/leads");
  await expect(page.getByText("Lead From Test")).toBeVisible();
});
