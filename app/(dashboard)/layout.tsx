import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentTenant } from "@/lib/auth";
import { signOut } from "../(auth)/actions";
import { Button } from "@/components/ui/button";
import { tenantUrl } from "@/lib/utils";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const current = await getCurrentTenant();
  if (!current) {
    // Authenticated but no tenant yet → finish onboarding first.
    redirect("/onboarding");
  }

  const { tenant } = current;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="text-lg font-bold text-primary">
              Roofing Growth Pages
            </Link>
            <nav className="hidden gap-4 text-sm font-medium text-muted-foreground sm:flex">
              <Link href="/dashboard" className="hover:text-foreground">
                Dashboard
              </Link>
              <Link href="/leads" className="hover:text-foreground">
                Leads
              </Link>
              <Link href="/settings/billing" className="hover:text-foreground">
                Billing
              </Link>
              <a
                href={tenantUrl(tenant.slug)}
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground"
              >
                View website ↗
              </a>
            </nav>
          </div>
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </header>
      <main className="container flex-1 py-8">{children}</main>
    </div>
  );
}
