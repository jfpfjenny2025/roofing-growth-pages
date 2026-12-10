"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { createTenant } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PreferredLanguage } from "@/types";

type FormValues = {
  business_name: string;
  slug: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  service_areas: string; // comma separated
  services: string; // comma separated
  emergency_service: boolean;
  license_text: string;
  insurance_text: string;
  years_in_business: string;
  google_review_url: string;
  logo_url: string;
  brand_primary: string;
  brand_secondary: string;
  hero_headline: string;
  preferred_language: PreferredLanguage;
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

const toList = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

export function OnboardingForm({ defaultEmail }: { defaultEmail: string }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      email: defaultEmail,
      preferred_language: "en",
      brand_primary: "#1e3a8a",
      brand_secondary: "#f97316",
      emergency_service: false,
    },
  });

  function onSubmit(values: FormValues) {
    setServerError(null);
    startTransition(async () => {
      const res = await createTenant({
        business_name: values.business_name,
        slug: values.slug,
        preferred_language: values.preferred_language,
        phone: values.phone,
        email: values.email,
        address: values.address,
        city: values.city,
        service_areas: toList(values.service_areas),
        services: toList(values.services),
        emergency_service: Boolean(values.emergency_service),
        license_text: values.license_text,
        insurance_text: values.insurance_text,
        years_in_business: values.years_in_business ? Number(values.years_in_business) : undefined,
        google_review_url: values.google_review_url,
        logo_url: values.logo_url,
        brand_primary: values.brand_primary,
        brand_secondary: values.brand_secondary,
        hero_headline: values.hero_headline,
        photos: [],
      });
      // On success the action redirects; only errors return here.
      if (res?.error) setServerError(res.error);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError ? (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{serverError}</p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Your business</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="business_name">Business name *</Label>
            <Input
              id="business_name"
              {...register("business_name", {
                required: true,
                onBlur: (e) => {
                  if (!getValues("slug")) {
                    setValue("slug", slugify(e.target.value), { shouldDirty: true });
                  }
                },
              })}
              placeholder="Apex Roofing Co"
            />
            {errors.business_name ? <p className="text-xs text-red-600">Required</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">Website subdomain *</Label>
            <div className="flex items-center gap-2">
              <Input id="slug" {...register("slug", { required: true })} placeholder="apex-roofing" />
              <span className="text-sm text-muted-foreground">.miapp.com</span>
            </div>
            <p className="text-xs text-muted-foreground">Lowercase letters, numbers and hyphens.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input id="phone" {...register("phone", { required: true })} placeholder="(941) 555-0123" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input id="email" type="email" {...register("email", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" {...register("city")} placeholder="Bradenton, FL" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" {...register("address")} placeholder="123 Main St" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Services &amp; trust</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="services">Roofing services (comma separated)</Label>
            <Textarea id="services" {...register("services")} placeholder="Roof Replacement, Roof Repair, Storm Damage, Free Inspections" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="service_areas">Service areas (comma separated)</Label>
            <Textarea id="service_areas" {...register("service_areas")} placeholder="Bradenton, Sarasota, Palmetto" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register("emergency_service")} className="h-4 w-4" />
            We offer 24/7 emergency service
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="years_in_business">Years in business</Label>
              <Input id="years_in_business" type="number" min={0} {...register("years_in_business")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="google_review_url">Google review link</Label>
              <Input id="google_review_url" {...register("google_review_url")} placeholder="https://g.page/..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="license_text">License</Label>
              <Input id="license_text" {...register("license_text")} placeholder="Licensed CCC1234567" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="insurance_text">Insurance</Label>
              <Input id="insurance_text" {...register("insurance_text")} placeholder="Fully insured & bonded" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="hero_headline">Homepage headline</Label>
            <Input id="hero_headline" {...register("hero_headline")} placeholder="Bradenton's Trusted Roofing Experts" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="logo_url">Logo URL (optional for now)</Label>
            <Input id="logo_url" {...register("logo_url")} placeholder="https://..." />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="brand_primary">Primary color</Label>
              <Input id="brand_primary" type="color" {...register("brand_primary")} className="h-11 w-20 p-1" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brand_secondary">Accent color</Label>
              <Input id="brand_secondary" type="color" {...register("brand_secondary")} className="h-11 w-20 p-1" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="preferred_language">Language</Label>
              <select
                id="preferred_language"
                {...register("preferred_language")}
                className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="bilingual">Bilingual</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Creating your site…" : "Create my website"}
      </Button>
    </form>
  );
}
