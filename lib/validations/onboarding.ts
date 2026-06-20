import { z } from "zod";

export const preferredLanguages = ["en", "es", "bilingual"] as const;

const slugRegex = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?$/;

/** Full business profile collected by the onboarding wizard. */
export const onboardingSchema = z.object({
  // Tenant
  business_name: z.string().min(2, "Business name is required").max(120),
  slug: z
    .string()
    .min(3, "Choose a subdomain (min 3 chars)")
    .max(40)
    .regex(slugRegex, "Use lowercase letters, numbers and hyphens only"),
  preferred_language: z.enum(preferredLanguages).default("en"),

  // Contact
  phone: z.string().min(7, "Phone is required").max(30),
  email: z.string().email("Valid email is required").max(160),
  address: z.string().max(300).optional().or(z.literal("")),
  city: z.string().max(120).optional().or(z.literal("")),

  // Offer / trust
  service_areas: z.array(z.string().min(1)).default([]),
  services: z.array(z.string().min(1)).default([]),
  emergency_service: z.boolean().default(false),
  license_text: z.string().max(300).optional().or(z.literal("")),
  insurance_text: z.string().max(300).optional().or(z.literal("")),
  years_in_business: z.coerce.number().int().min(0).max(150).optional(),
  google_review_url: z.string().url().max(500).optional().or(z.literal("")),

  // Branding
  logo_url: z.string().url().optional().or(z.literal("")),
  brand_primary: z.string().max(20).default("#1e3a8a"),
  brand_secondary: z.string().max(20).default("#f97316"),
  hero_headline: z.string().max(160).optional().or(z.literal("")),
  photos: z.array(z.string().url()).default([]),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
