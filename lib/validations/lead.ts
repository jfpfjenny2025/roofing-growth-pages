import { z } from "zod";

export const leadStatuses = [
  "new",
  "contacted",
  "estimate_scheduled",
  "won",
  "lost",
] as const;

export type LeadStatus = (typeof leadStatuses)[number];

/** Public lead submission payload (from the tenant website lead form). */
export const leadInputSchema = z.object({
  // Honeypot — must be empty. Bots tend to fill every field.
  company_website: z.string().max(0).optional().or(z.literal("")),

  tenant_slug: z.string().min(1, "Missing tenant"),
  name: z.string().min(2, "Please enter your name").max(120),
  phone: z.string().min(7, "Please enter a valid phone").max(30),
  email: z.string().email("Please enter a valid email").max(160).optional().or(z.literal("")),
  message: z.string().max(2000).optional().or(z.literal("")),
  source_page: z.string().max(300).optional(),

  // Attribution
  utm_source: z.string().max(200).optional(),
  utm_medium: z.string().max(200).optional(),
  utm_campaign: z.string().max(200).optional(),
  gclid: z.string().max(300).optional(),
  fbclid: z.string().max(300).optional(),
});

export type LeadInput = z.infer<typeof leadInputSchema>;

export const leadStatusUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(leadStatuses),
});
