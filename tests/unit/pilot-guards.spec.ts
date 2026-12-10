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
