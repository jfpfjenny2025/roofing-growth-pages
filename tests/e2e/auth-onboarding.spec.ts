import { test, expect } from "@playwright/test";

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

  // If email confirmation is on, we land on /login — skip gracefully.
  await page.waitForURL(/\/(onboarding|login)/);
  if (page.url().includes("/login")) {
    test.skip(true, "Email confirmation is enabled; enable auto-confirm to run this flow.");
  }

  // Onboarding
  await page.getByLabel(/Business name/i).fill("E2E Roofing");
  await page.getByLabel(/Website subdomain/i).fill(slug);
  await page.getByLabel("Phone *").fill("9415551234");
  await page.getByRole("button", { name: /create my website/i }).click();

  await page.waitForURL(/\/dashboard/);
  await expect(page.getByText(/E2E Roofing/i)).toBeVisible();

  // Submit a lead on the new tenant's public site
  await page.goto(`/s/${slug}`);
  await page.getByLabel("Name").fill("Lead From Test");
  await page.getByLabel("Phone").fill("9415559999");
  await page.getByRole("button", { name: /Get My Free Estimate/i }).click();
  await expect(page).toHaveURL(/thank-you/);

  // Lead shows up in the dashboard
  await page.goto("/leads");
  await expect(page.getByText("Lead From Test")).toBeVisible();
});
