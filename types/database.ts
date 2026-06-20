/**
 * Minimal hand-written Database type so the typed Supabase clients compile.
 * Regenerate the authoritative version after applying migrations with:
 *   Supabase MCP `generate_typescript_types`  (or `supabase gen types typescript`)
 * and replace this file.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type TenantRow = {
  id: string;
  name: string;
  slug: string;
  status: string;
  preferred_language: string;
  created_at: string;
};

type BusinessProfileRow = {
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
};

type LeadRow = {
  id: string;
  tenant_id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  status: string;
  source_page: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  gclid: string | null;
  fbclid: string | null;
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      tenants: { Row: TenantRow; Insert: Partial<TenantRow>; Update: Partial<TenantRow> };
      business_profiles: {
        Row: BusinessProfileRow;
        Insert: Partial<BusinessProfileRow>;
        Update: Partial<BusinessProfileRow>;
      };
      leads: { Row: LeadRow; Insert: Partial<LeadRow>; Update: Partial<LeadRow> };
      memberships: {
        Row: { id: string; tenant_id: string; user_id: string; role: string; created_at: string };
        Insert: Partial<{ id: string; tenant_id: string; user_id: string; role: string }>;
        Update: Partial<{ role: string }>;
      };
      subscriptions: {
        Row: {
          id: string;
          tenant_id: string;
          plan: string;
          status: string;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          current_period_end: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["subscriptions"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["subscriptions"]["Row"]>;
      };
    };
    Functions: {
      create_tenant_with_owner: {
        Args: {
          p_name: string;
          p_slug: string;
          p_preferred_language: string;
          p_phone: string;
          p_email: string;
          p_address: string;
          p_city: string;
          p_service_areas: string[];
          p_services: string[];
          p_emergency_service: boolean;
          p_license_text: string;
          p_insurance_text: string;
          p_years_in_business: number;
          p_google_review_url: string;
          p_logo_url: string;
          p_brand_primary: string;
          p_brand_secondary: string;
          p_hero_headline: string;
          p_photos: string[];
        };
        Returns: string;
      };
    };
  };
}
