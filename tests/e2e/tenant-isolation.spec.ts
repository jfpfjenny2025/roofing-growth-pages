import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../types/database";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const parsed = new URL(url);
if (parsed.protocol !== "http:" || !["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname)) {
  throw new Error("Tenant isolation tests require disposable local Supabase");
}
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient<Database>(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, opts);
const anon = () => createClient<Database>(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, opts);
const uid = randomUUID().slice(0, 12);

async function fixture(label: "a" | "b") {
  const email = "pilot-" + uid + "-" + label + "@example.com";
  const password = randomUUID() + "!aA9";
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  expect(created.error).toBeNull();
  const user = created.data.user!;
  const tenant = await admin.from("tenants").insert({
    name: "Synthetic " + label,
    slug: "pilot-" + uid + "-" + label,
  }).select("id").single();
  expect(tenant.error).toBeNull();
  const id = tenant.data!.id;
  const membership = await admin.from("memberships").insert({ user_id: user.id, tenant_id: id, role: "owner" });
  expect(membership.error).toBeNull();
  const lead = await admin.from("leads").insert({ tenant_id: id, name: "Synthetic lead", phone: "9415550100" }).select("id").single();
  expect(lead.error).toBeNull();
  expect((await admin.from("subscriptions").insert({ tenant_id: id })).error).toBeNull();
  expect((await admin.from("marketing_assets").insert({ tenant_id: id, kind: "test" })).error).toBeNull();
  const client = anon();
  const login = await client.auth.signInWithPassword({ email, password });
  expect(login.error).toBeNull();
  return { client, id, leadId: lead.data!.id };
}

test("two contractors cannot read or modify one another's private data", async () => {
  const a = await fixture("a");
  const b = await fixture("b");
  const ids = [a.id, b.id];
  for (const tenant of [a, b]) {
    for (const table of ["leads", "subscriptions", "marketing_assets"] as const) {
      const { data, error } = await tenant.client.from(table).select("tenant_id").in("tenant_id", ids);
      expect(error).toBeNull();
      expect(data).toEqual([{ tenant_id: tenant.id }]);
    }
  }

  const own = await a.client.from("leads").update({ status: "contacted" }).eq("id", a.leadId).select("id");
  expect(own.error).toBeNull();
  expect(own.data).toEqual([{ id: a.leadId }]);

  const foreign = await a.client.from("leads").update({ status: "won" }).eq("id", b.leadId).select("id");
  if (foreign.error) expect(foreign.error.code).toBe("42501");
  else expect(foreign.data).toEqual([]);
  const check = await admin.from("leads").select("status").eq("id", b.leadId).single();
  expect(check.error).toBeNull();
  expect(check.data?.status).toBe("new");

  const visitor = anon();
  for (const table of ["leads", "subscriptions", "marketing_assets"] as const) {
    const { data, error } = await visitor.from(table).select("tenant_id").in("tenant_id", ids);
    if (error) expect(error.code).toBe("42501");
    else expect(data).toEqual([]);
  }
});
