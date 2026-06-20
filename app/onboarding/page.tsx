import { redirect } from "next/navigation";
import { getCurrentTenant, getCurrentUser } from "@/lib/auth";
import { OnboardingForm } from "./onboarding-form";

export default async function OnboardingPage() {
  const existing = await getCurrentTenant();
  if (existing) redirect("/dashboard");

  const user = await getCurrentUser();

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Let&apos;s build your roofing website</h1>
        <p className="mt-1 text-muted-foreground">
          A few quick questions. You can edit everything later.
        </p>
      </div>
      <OnboardingForm defaultEmail={user?.email ?? ""} />
    </main>
  );
}
