"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { onboardingSchema, type OnboardingInput } from "@/lib/validations/onboarding";

export type OnboardingResult = { error: string } | undefined;

/** Creates the tenant + profile + owner membership atomically via RPC. */
export async function createTenant(input: OnboardingInput): Promise<OnboardingResult> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
  }
  const v = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in." };

  // Friendly pre-check for a taken subdomain.
  const { data: existing } = await supabase
    .from("tenants")
    .select("id")
    .eq("slug", v.slug)
    .maybeSingle();
  if (existing) return { error: "That subdomain is already taken. Try another." };

  const { error } = await supabase.rpc("create_tenant_with_owner", {
    p_name: v.business_name,
    p_slug: v.slug,
    p_preferred_language: v.preferred_language,
    p_phone: v.phone,
    p_email: v.email,
    p_address: v.address ?? "",
    p_city: v.city ?? "",
    p_service_areas: v.service_areas,
    p_services: v.services,
    p_emergency_service: v.emergency_service,
    p_license_text: v.license_text ?? "",
    p_insurance_text: v.insurance_text ?? "",
    p_years_in_business: v.years_in_business ?? 0,
    p_google_review_url: v.google_review_url ?? "",
    p_logo_url: v.logo_url ?? "",
    p_brand_primary: v.brand_primary,
    p_brand_secondary: v.brand_secondary,
    p_hero_headline: v.hero_headline ?? "",
    p_photos: v.photos,
  });

  if (error) return { error: error.message };

  redirect("/dashboard");
}
