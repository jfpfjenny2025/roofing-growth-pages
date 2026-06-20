import Link from "next/link";
import { notFound } from "next/navigation";
import { getTenantSite } from "@/lib/tenant";
import { CheckCircle2 } from "lucide-react";

type Params = { params: Promise<{ subdomain: string }> };

export default async function ThankYouPage({ params }: Params) {
  const { subdomain } = await params;
  const site = await getTenantSite(subdomain);
  if (!site || !site.profile) notFound();
  const profile = site.profile;

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
      <CheckCircle2 className="h-16 w-16 text-green-600" />
      <h1 className="mt-6 text-3xl font-bold">Thank you!</h1>
      <p className="mt-2 text-muted-foreground">
        {profile.business_name} received your request and will reach out shortly.
      </p>
      <p className="mt-4">
        Need help now? Call{" "}
        <a href={`tel:${profile.phone}`} className="font-semibold text-primary">
          {profile.phone}
        </a>
      </p>
      <Link href="../" className="mt-8 text-sm text-muted-foreground underline">
        Back to website
      </Link>
    </main>
  );
}
