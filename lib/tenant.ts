import "server-only";

import { createPublicClient } from "@/lib/supabase/public";
import type { BusinessProfile, Tenant } from "@/types";

export { subdomainFromHost } from "@/lib/subdomain";

export type TenantSite = Tenant & { profile: BusinessProfile | null };

/**
 * Public read of a tenant's site by subdomain. Uses the admin client and
 * selects only non-sensitive columns — leads are never read here.
 */
export async function getTenantSite(slug: string): Promise<TenantSite | null> {
  const supabase = createPublicClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("id, name, slug, status, preferred_language, created_at")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (!tenant) return null;

  const { data: profile } = await supabase
    .from("business_profiles")
    .select("*")
    .eq("tenant_id", tenant.id)
    .eq("published", true)
    .maybeSingle();

  return { ...(tenant as Tenant), profile: (profile as BusinessProfile) ?? null };
}
