import type { BusinessProfile } from "@/types";
import { ShieldCheck, BadgeCheck, Clock, Star } from "lucide-react";

export function TrustBadges({ profile }: { profile: BusinessProfile }) {
  const items = [
    profile.license_text ? { icon: BadgeCheck, label: "Licensed", value: profile.license_text } : null,
    profile.insurance_text ? { icon: ShieldCheck, label: "Insured", value: profile.insurance_text } : null,
    profile.years_in_business
      ? { icon: Clock, label: "Experience", value: `${profile.years_in_business}+ years` }
      : null,
    profile.emergency_service
      ? { icon: Star, label: "Emergency", value: "24/7 service available" }
      : null,
  ].filter(Boolean) as { icon: typeof Star; label: string; value: string }[];

  if (items.length === 0) return null;

  return (
    <section className="border-y bg-muted/30">
      <div className="container grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <item.icon className="h-8 w-8 shrink-0 text-secondary" />
            <div>
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="text-sm text-muted-foreground">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
