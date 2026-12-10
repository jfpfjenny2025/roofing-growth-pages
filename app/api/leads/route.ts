import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { leadInputSchema } from "@/lib/validations/lead";
import { sendLeadNotification } from "@/lib/email/resend";

const MAX_BODY_BYTES = 24 * 1024;

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return NextResponse.json({ error: "Expected JSON" }, { status: 415 });
  }
  const announcedLength = Number(request.headers.get("content-length"));
  if (announcedLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large" }, { status: 413 });
  }

  let body: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    let bytes = 0;
    let raw = "";
    const decoder = new TextDecoder("utf-8", { fatal: true });
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_BODY_BYTES) {
          await reader.cancel().catch(() => {});
          return NextResponse.json({ error: "Request too large" }, { status: 413 });
        }
        raw += decoder.decode(value, { stream: true });
      }
      body = JSON.parse(raw + decoder.decode());
    } finally {
      reader.releaseLock();
    }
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
  const { data: tenant, error: tenantError } = await admin
    .from("tenants")
    .select("id, status")
    .eq("slug", input.tenant_slug)
    .maybeSingle();

  if (tenantError) {
    console.error("[api/leads] tenant lookup failed", tenantError.code);
    return NextResponse.json({ error: "Please try again later" }, { status: 503 });
  }

  if (!tenant || tenant.status !== "active") {
    return NextResponse.json({ error: "This site is not accepting leads right now" }, { status: 404 });
  }

  const { data: profile, error: profileError } = await admin
    .from("business_profiles")
    .select("business_name, email, published")
    .eq("tenant_id", tenant.id)
    .maybeSingle();

  if (profileError) {
    console.error("[api/leads] profile lookup failed", profileError.code);
    return NextResponse.json({ error: "Please try again later" }, { status: 503 });
  }
  if (!profile?.published) {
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

  if (error || !lead) {
    console.error("[api/leads] insert failed", error?.code ?? "missing lead");
    return NextResponse.json({ error: "Could not save your request" }, { status: 500 });
  }

  // Best-effort owner notification — never blocks lead creation.
  if (profile.email) {
    try {
      await sendLeadNotification({
        to: profile.email,
        businessName: profile.business_name,
        lead: { name: input.name, phone: input.phone, email: input.email, message: input.message },
      });
    } catch {
      // The lead is already saved; a notification failure must not trigger resubmission.
      console.error("[api/leads] notification failed");
    }
  }

  return NextResponse.json({ ok: true, id: lead.id });
}
