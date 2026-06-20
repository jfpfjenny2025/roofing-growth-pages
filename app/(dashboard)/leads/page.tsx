import { getCurrentTenant } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { updateLeadStatus } from "./actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { leadStatuses } from "@/lib/validations/lead";
import type { Lead } from "@/types";

export default async function LeadsPage() {
  const current = await getCurrentTenant();
  if (!current) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("leads")
    .select("*")
    .eq("tenant_id", current.tenant.id)
    .order("created_at", { ascending: false });

  const leads = (data ?? []) as Lead[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Leads</h1>
        <p className="text-muted-foreground">Every estimate request from your website.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{leads.length} total</CardTitle>
        </CardHeader>
        <CardContent>
          {leads.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No leads yet.</p>
          ) : (
            <div className="space-y-4">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{lead.name}</p>
                      <Badge variant={lead.status === "won" ? "success" : "muted"}>{lead.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {lead.phone}
                      {lead.email ? ` · ${lead.email}` : ""}
                    </p>
                    {lead.message ? <p className="mt-1 text-sm">{lead.message}</p> : null}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(lead.created_at)}
                      {lead.utm_source ? ` · source: ${lead.utm_source}` : ""}
                      {lead.utm_campaign ? ` · campaign: ${lead.utm_campaign}` : ""}
                    </p>
                  </div>
                  <form action={updateLeadStatus} className="flex shrink-0 items-center gap-2">
                    <input type="hidden" name="id" value={lead.id} />
                    <select
                      name="status"
                      defaultValue={lead.status}
                      className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                    >
                      {leadStatuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <Button type="submit" size="sm" variant="outline">
                      Save
                    </Button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
