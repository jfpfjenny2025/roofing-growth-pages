import type { LeadStatus } from "@/lib/validations/lead";
import type { preferredLanguages } from "@/lib/validations/onboarding";

export type PreferredLanguage = (typeof preferredLanguages)[number];
export type TenantStatus = "active" | "inactive";
export type MembershipRole = "owner" | "admin" | "member";
export type SubscriptionPlan = "starter" | "growth" | "agency";
export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  preferred_language: PreferredLanguage;
  created_at: string;
}

export interface BusinessProfile {
  id: string;
  tenant_id: string;
  business_name: string;
  logo_url: string | null;
  brand_primary: string;
  brand_secondary: string;
  phone: string;
  email: string;
  address: string | null;
  city: string | null;
  service_areas: string[];
  services: string[];
  emergency_service: boolean;
  license_text: string | null;
  insurance_text: string | null;
  years_in_business: number | null;
  google_review_url: string | null;
  hero_headline: string | null;
  photos: string[];
  published: boolean;
  updated_at: string;
}

export interface Lead {
  id: string;
  tenant_id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  status: LeadStatus;
  source_page: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  gclid: string | null;
  fbclid: string | null;
  created_at: string;
}

export interface Subscription {
  id: string;
  tenant_id: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  current_period_end: string | null;
  created_at: string;
}
