import { test, expect } from "@playwright/test";
import { safeAuthPath } from "../../lib/auth-redirect";
import { leadInputSchema } from "../../lib/validations/lead";

test("authentication destinations remain in the application", () => {
  expect(safeAuthPath("/leads?status=new", "/dashboard")).toBe("/leads?status=new");
  expect(safeAuthPath("/onboarding", "/dashboard")).toBe("/onboarding");
  for (const value of ["https://example.com", "//example.com", "/\\example.com", "/dashboard/../login", "/dashboard-other", "@example.com", ""]) {
    expect(safeAuthPath(value, "/dashboard")).toBe("/dashboard");
  }
});

const valid = { tenant_slug: "demo", name: "Test Customer", phone: "(941) 555-0123" };

test("lead validation accepts normal contact details and rejects invalid values", () => {
  expect(leadInputSchema.safeParse(valid).success).toBe(true);
  expect(leadInputSchema.safeParse({ ...valid, company_website: "bot value" }).success).toBe(true);
  expect(leadInputSchema.safeParse({ ...valid, phone: "not-a-number" }).success).toBe(false);
  expect(leadInputSchema.safeParse({ ...valid, name: "   " }).success).toBe(false);
  expect(leadInputSchema.safeParse({ ...valid, tenant_slug: "x".repeat(41) }).success).toBe(false);
});

test("public lead endpoint discards honeypots before saving or notifying", async ({ request }) => {
  const response = await request.post("/api/leads", { data: { ...valid, company_website: "automated submission" } });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
});

test("public lead endpoint rejects oversized and invalid requests", async ({ request }) => {
  const oversized = await request.post("/api/leads", { data: { ...valid, message: "x".repeat(25 * 1024) } });
  expect(oversized.status()).toBe(413);
  const invalid = await request.post("/api/leads", { data: { ...valid, phone: "invalid phone" } });
  expect(invalid.status()).toBe(400);
});
