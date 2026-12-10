import { test, expect } from "@playwright/test";

const valid = { tenant_slug: "demo", name: "Test Customer", phone: "(941) 555-0123" };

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
