import Link from "next/link";
import { getCurrentTenant } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { tenantUrl, formatDate } from "@/lib/utils";
import type { Lead } from "@/types";

export default async function DashboardPage() {
  const current = await getCurrentTenant();
  // Layout guarantees a tenant, but keep TS + runtime safe.
  if (!current) return null;
  const { tenant } = current;

  const supabase = await createClient();
  const { data: leadsData } = await supabase
    .from("leads")
    .select("*")
    .eq("tenant_id", tenant.id)
    .order("created_at", { ascending: false });

  const leads = (leadsData ?? []) as Lead[];
  const total = leads.length;
  const newCount = leads.filter((l) => l.status === "new").length;
  const won = leads.filter((l) => l.status === "won").length;
  const conversion = total > 0 ? Math.round((won / total) * 100) : 0;
  const recent = leads.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {tenant.name}</h1>
          <p className="text-muted-foreground">Here&apos;s how your roofing site is performing.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <a href={tenantUrl(tenant.slug)} target="_blank" rel="noreferrer">
              Preview website
            </a>
          </Button>
          <Button asChild>
            <Link href="/leads">View all leads</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total leads" value={total} />
        <StatCard label="New (unactioned)" value={newCount} hint="Reply fast to win the job" />
        <StatCard label="Won" value={won} />
        <StatCard label="Conversion rate" value={`${conversion}%`} hint="Won ÷ total leads" />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent leads</CardTitle>
          <Link href="/leads" className="text-sm font-medium text-primary underline">
            See all
          </Link>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No leads yet. Share your website link to start getting estimates.
            </p>
          ) : (
            <ul className="divide-y">
              {recent.map((lead) => (
                <li key={lead.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{lead.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {lead.phone}
                      {lead.email ? ` · ${lead.email}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={lead.status === "won" ? "success" : "muted"}>{lead.status}</Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(lead.created_at)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
