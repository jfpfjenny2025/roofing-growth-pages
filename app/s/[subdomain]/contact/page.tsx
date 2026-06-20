import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getTenantSite, subdomainFromHost } from "@/lib/tenant";
import { LeadForm } from "@/components/public/lead-form";
import { SiteFooter } from "@/components/public/site-footer";
import { Phone, MapPin } from "lucide-react";

type Params = { params: Promise<{ subdomain: string }> };

export default async function ContactPage({ params }: Params) {
  const { subdomain } = await params;
  const site = await getTenantSite(subdomain);
  if (!site || !site.profile) notFound();
  const profile = site.profile;

  const host = (await headers()).get("host");
  const base = subdomainFromHost(host) ? "" : `/s/${site.slug}`;

  return (
    <>
      <main className="container grid gap-10 py-16 lg:grid-cols-2">
        <div>
          <h1 className="text-3xl font-bold">Contact {profile.business_name}</h1>
          <p className="mt-2 text-muted-foreground">We respond fast — usually within the hour.</p>
          <div className="mt-6 space-y-3">
            <p className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-secondary" />
              <a href={`tel:${profile.phone}`} className="font-semibold">
                {profile.phone}
              </a>
            </p>
            {profile.address || profile.city ? (
              <p className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-secondary" />
                {[profile.address, profile.city].filter(Boolean).join(", ")}
              </p>
            ) : null}
          </div>
        </div>
        <div className="rounded-xl border bg-background p-6 shadow-sm">
          <LeadForm slug={site.slug} thankYouHref={`${base}/thank-you`} accentColor={profile.brand_secondary} />
        </div>
      </main>
      <SiteFooter tenant={site} profile={profile} />
    </>
  );
}
