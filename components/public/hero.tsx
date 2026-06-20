import type { BusinessProfile } from "@/types";
import { Phone } from "lucide-react";

export function Hero({ profile }: { profile: BusinessProfile }) {
  const headline = profile.hero_headline || `${profile.business_name} — Roofing You Can Trust`;

  return (
    <section
      className="relative overflow-hidden text-white"
      style={{
        background: `linear-gradient(135deg, ${profile.brand_primary} 0%, ${profile.brand_primary}dd 60%, ${profile.brand_secondary} 160%)`,
      }}
    >
      <div className="container grid gap-8 py-20 lg:grid-cols-2 lg:items-center">
        <div>
          {profile.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.logo_url} alt={profile.business_name} className="mb-6 h-14 w-auto" />
          ) : (
            <p className="mb-4 text-sm font-semibold uppercase tracking-wide opacity-90">
              {profile.business_name}
            </p>
          )}
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">{headline}</h1>
          <p className="mt-4 max-w-md text-lg opacity-90">
            {profile.city ? `Serving ${profile.city} and nearby. ` : ""}
            Free estimates. Licensed &amp; insured. Fast response.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#lead-form"
              className="inline-flex h-12 items-center justify-center rounded-md px-8 text-base font-semibold shadow-lg transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: profile.brand_secondary, color: "#fff" }}
            >
              Get Free Roofing Estimate
            </a>
            <a
              href={`tel:${profile.phone}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/40 bg-white/10 px-6 text-base font-semibold backdrop-blur transition-colors hover:bg-white/20"
            >
              <Phone className="h-5 w-5" />
              Call Now
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
