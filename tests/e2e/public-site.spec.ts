import { test, expect } from "@playwright/test";

// These run against the seeded demo tenant (slug "demo").
// Requires the dev server running with NEXT_PUBLIC_SUPABASE_* and
// SUPABASE_SERVICE_ROLE_KEY configured (lead insert needs the service role).

test("platform landing page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: /start free/i })).toBeVisible();
});

test("public demo tenant site renders tenant data", async ({ page }) => {
  await page.goto("/s/demo");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Apex Roofing Co").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Call Now/i })).toBeVisible();
});

test("lead form submits and redirects to thank-you", async ({ page }) => {
  await page.goto("/s/demo");
  await page.getByLabel("Name").fill("Playwright Tester");
  await page.getByLabel("Phone").fill("9415550000");
  await page.getByLabel(/What do you need/i).fill("E2E test lead");
  await page.getByRole("button", { name: /Get My Free Estimate/i }).click();
  await expect(page).toHaveURL(/thank-you/);
  await expect(page.getByRole("heading", { name: /thank you/i })).toBeVisible();
});
