"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Props = { slug: string; thankYouHref: string; accentColor: string };

function collectUtm() {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search);
  return {
    utm_source: p.get("utm_source") ?? undefined,
    utm_medium: p.get("utm_medium") ?? undefined,
    utm_campaign: p.get("utm_campaign") ?? undefined,
    gclid: p.get("gclid") ?? undefined,
    fbclid: p.get("fbclid") ?? undefined,
    source_page: window.location.pathname,
  };
}

export function LeadForm({ slug, thankYouHref, accentColor }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = e.currentTarget;
    const fd = new FormData(form);

    const payload = {
      tenant_slug: slug,
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      message: String(fd.get("message") ?? ""),
      company_website: String(fd.get("company_website") ?? ""), // honeypot
      ...collectUtm(),
    };

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Something went wrong. Please call us instead.");
        setSubmitting(false);
        return;
      }
      window.location.href = thankYouHref;
    } catch {
      setError("Network error. Please call us instead.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      {/* Honeypot — hidden from humans, bots tend to fill it. */}
      <div className="hidden" aria-hidden>
        <label>
          Company website
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="space-y-2">
        <Label htmlFor="lf-name">Name</Label>
        <Input id="lf-name" name="name" required placeholder="Your name" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="lf-phone">Phone</Label>
          <Input id="lf-phone" name="phone" type="tel" required placeholder="(941) 555-0123" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lf-email">Email (optional)</Label>
          <Input id="lf-email" name="email" type="email" placeholder="you@email.com" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="lf-message">What do you need?</Label>
        <Textarea id="lf-message" name="message" placeholder="Roof replacement, leak, storm damage…" />
      </div>
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={submitting}
        style={{ backgroundColor: accentColor }}
      >
        {submitting ? "Sending…" : "Get My Free Estimate"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        We&apos;ll call you back fast. No spam, ever.
      </p>
    </form>
  );
}
