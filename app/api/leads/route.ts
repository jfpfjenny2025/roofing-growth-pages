import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { leadInputSchema } from "@/lib/validations/lead";
import { sendLeadNotification } from "@/lib/email/resend";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = leadInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid form" },
      { status: 400 },
    );
  }
  const input = parsed.data;

  // Honeypot tripped → pretend success, save nothing.
  if (input.company_website) {
    return NextResponse.json({ ok: true });
  }

  const admin = createAdminClient();

  // Resolve the tenant by slug; only active tenants accept leads.
  const { data: tenant } = await admin
    .from("tenants")
    .select("id, status")
    .eq("slug", input.tenant_slug)
    .maybeSingle();

  if (!tenant || tenant.status !== "active") {
    return NextResponse.json({ error: "This site is not accepting leads right now" }, { status: 404 });
  }

  const { data: lead, error } = await admin
    .from("leads")
    .insert({
      tenant_id: tenant.id,
      name: input.name,
      phone: input.phone,
      email: input.email || null,
      message: input.message || null,
      source_page: input.source_page ?? null,
      utm_source: input.utm_source ?? null,
      utm_medium: input.utm_medium ?? null,
      utm_campaign: input.utm_campaign ?? null,
      gclid: input.gclid ?? null,
      fbclid: input.fbclid ?? null,
    })
    .select("id")
    .single();

  if (error) {
    console.error("[api/leads] insert failed", error);
    return NextResponse.json({ error: "Could not save your request" }, { status: 500 });
  }

  // Best-effort owner notification — never blocks lead creation.
  const { data: profile } = await admin
    .from("business_profiles")
    .select("business_name, email")
    .eq("tenant_id", tenant.id)
    .maybeSingle();

  if (profile?.email) {
    await sendLeadNotification({
      to: profile.email,
      businessName: profile.business_name,
      lead: { name: input.name, phone: input.phone, email: input.email, message: input.message },
    });
  }

  return NextResponse.json({ ok: true, id: lead.id });
}
