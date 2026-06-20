import type { BusinessProfile, Tenant } from "@/types";

export function SiteFooter({ tenant, profile }: { tenant: Tenant; profile: BusinessProfile }) {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container grid gap-6 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold">{profile.business_name}</p>
          {profile.city ? <p className="text-sm text-muted-foreground">{profile.city}</p> : null}
          {profile.address ? <p className="text-sm text-muted-foreground">{profile.address}</p> : null}
        </div>
        <div className="text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Contact</p>
          <p>
            <a href={`tel:${profile.phone}`} className="hover:underline">
              {profile.phone}
            </a>
          </p>
          {profile.email ? <p>{profile.email}</p> : null}
        </div>
        <div className="text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Credentials</p>
          {profile.license_text ? <p>{profile.license_text}</p> : null}
          {profile.insurance_text ? <p>{profile.insurance_text}</p> : null}
          {profile.years_in_business ? <p>{profile.years_in_business}+ years in business</p> : null}
        </div>
      </div>
      <div className="border-t py-4">
        <p className="container text-xs text-muted-foreground">
          © {new Date().getFullYear()} {profile.business_name}. All rights reserved.
          {profile.service_areas.length > 0
            ? ` Serving ${profile.service_areas.join(", ")}.`
            : ""}
        </p>
      </div>
    </footer>
  );
}
