import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTenantSite, subdomainFromHost } from "@/lib/tenant";
import { Hero } from "@/components/public/hero";
import { TrustBadges } from "@/components/public/trust-badges";
import { ServicesGrid } from "@/components/public/services-grid";
import { LeadForm } from "@/components/public/lead-form";
import { SiteFooter } from "@/components/public/site-footer";

export const revalidate = 60; // ISR — fast public pages

type Params = { params: Promise<{ subdomain: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { subdomain } = await params;
  const site = await getTenantSite(subdomain);
  if (!site?.profile) return { title: "Roofing Contractor" };
  const p = site.profile;
  const title = `${p.business_name} | Roofing${p.city ? ` in ${p.city}` : ""}`;
  return {
    title,
    description:
      p.hero_headline ||
      `${p.business_name} — licensed & insured roofing. Free estimates${p.city ? ` in ${p.city}` : ""}.`,
  };
}

export default async function TenantHome({ params }: Params) {
  const { subdomain } = await params;
  const site = await getTenantSite(subdomain);
  if (!site || !site.profile) notFound();

  const profile = site.profile;
  const host = (await headers()).get("host");
  const onSubdomain = Boolean(subdomainFromHost(host));
  const base = onSubdomain ? "" : `/s/${site.slug}`;

  return (
    <>
      <Hero profile={profile} />
      <TrustBadges profile={profile} />
      <ServicesGrid profile={profile} />

      <section id="lead-form" className="bg-muted/30">
        <div className="container grid gap-10 py-16 lg:grid-cols-2 lg:items-start">
          <div>
            <h2 className="text-3xl font-bold">Get Your Free Roofing Estimate</h2>
            <p className="mt-2 text-muted-foreground">
              Tell us what you need and we&apos;ll get right back to you. Or call{" "}
              <a href={`tel:${profile.phone}`} className="font-semibold text-primary">
                {profile.phone}
              </a>
              .
            </p>
            {profile.service_areas.length > 0 ? (
              <div className="mt-6">
                <p className="text-sm font-semibold">Service areas</p>
                <p className="text-sm text-muted-foreground">{profile.service_areas.join(" · ")}</p>
              </div>
            ) : null}
          </div>
          <div className="rounded-xl border bg-background p-6 shadow-sm">
            <LeadForm
              slug={site.slug}
              thankYouHref={`${base}/thank-you`}
              accentColor={profile.brand_secondary}
            />
          </div>
        </div>
      </section>

      <SiteFooter tenant={site} profile={profile} />
    </>
  );
}
