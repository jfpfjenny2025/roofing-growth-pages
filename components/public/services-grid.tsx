import type { BusinessProfile } from "@/types";
import { Home } from "lucide-react";

export function ServicesGrid({ profile }: { profile: BusinessProfile }) {
  const services = profile.services.length
    ? profile.services
    : ["Roof Replacement", "Roof Repair", "Storm Damage", "Free Inspections"];

  return (
    <section id="services" className="container py-16">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold">Our Roofing Services</h2>
        <p className="mt-2 text-muted-foreground">
          Quality workmanship{profile.city ? ` in ${profile.city}` : ""} and surrounding areas.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <div key={service} className="rounded-xl border p-6 transition-shadow hover:shadow-md">
            <Home className="mb-3 h-8 w-8 text-secondary" />
            <h3 className="text-lg font-semibold">{service}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Professional {service.toLowerCase()} you can trust.
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
