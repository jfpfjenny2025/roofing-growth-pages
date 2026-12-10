import "server-only";

import { Resend } from "resend";

let client: Resend | null = null;

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null; // Email is best-effort in Phase 1; lead is still saved.
  if (!client) client = new Resend(key);
  return client;
}

type LeadEmailParams = {
  to: string;
  businessName: string;
  lead: { name: string; phone: string; email?: string | null; message?: string | null };
};

/** Notifies the roofer that a new lead came in. Failures must not block lead creation. */
export async function sendLeadNotification({ to, businessName, lead }: LeadEmailParams) {
  const resend = getResend();
  if (!resend) {
    console.warn("[resend] RESEND_API_KEY not set — skipping lead notification email");
    return { skipped: true as const };
  }

  const from =
    process.env.LEAD_NOTIFICATION_FROM ?? "Roofing Growth Pages <onboarding@resend.dev>";

  const html = `
    <h2>New lead for ${escapeHtml(businessName)} 🎉</h2>
    <p><strong>Name:</strong> ${escapeHtml(lead.name)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(lead.phone)}</p>
    ${lead.email ? `<p><strong>Email:</strong> ${escapeHtml(lead.email)}</p>` : ""}
    ${lead.message ? `<p><strong>Message:</strong><br/>${escapeHtml(lead.message)}</p>` : ""}
    <hr/>
    <p>Reply fast — speed-to-lead wins roofing jobs.</p>
  `;

  try {
    const result = await resend.emails.send({
      from,
      to,
      subject: `New roofing lead: ${lead.name}`,
      html,
    });
    if (result.error) {
      console.error("[resend] notification rejected", result.error.name);
      return { skipped: true as const };
    }
    return { skipped: false as const };
  } catch {
    console.error("[resend] failed to send lead notification");
    return { skipped: true as const };
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
