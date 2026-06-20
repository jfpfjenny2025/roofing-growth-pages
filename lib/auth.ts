import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { MembershipRole, Tenant } from "@/types";

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/** Returns the first tenant the current user belongs to, or null if none. */
export async function getCurrentTenant(): Promise<{ tenant: Tenant; role: MembershipRole } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("memberships")
    .select("role, tenants(id, name, slug, status, preferred_language, created_at)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const tenant = (data as { tenants?: Tenant } | null)?.tenants;
  if (!data || !tenant) return null;
  return { tenant: tenant as Tenant, role: (data as { role: MembershipRole }).role };
}

/** True if the current user is a platform admin (app_admins table or ADMIN_EMAILS). */
export async function isAppAdmin(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (user.email && adminEmails.includes(user.email.toLowerCase())) return true;

  const { data } = await supabase.from("app_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  return Boolean(data);
}
