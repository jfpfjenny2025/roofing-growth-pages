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
  // Accept a bounded value so the API can silently discard automated submissions.
  company_website: z.string().max(500).optional(),

  tenant_slug: z.string().min(3).max(40).regex(/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?$/, "Invalid tenant"),
  name: z.string().trim().min(2, "Please enter your name").max(120),
  phone: z.string().trim().max(30).refine((value) => {
    const digits = value.replace(/\D/g, "");
    return /^\+?[\d().\s-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
  }, "Please enter a valid phone"),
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
