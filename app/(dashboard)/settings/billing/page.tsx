import { getCurrentTenant } from "@/lib/auth";
import { getSandboxBillingState } from "@/lib/billing/sandbox";
import { canManageBilling, getSandboxConfig, PILOT_PRICE_CENTS } from "@/lib/billing/sandbox-policy";
import { startTestSubscription, manageTestSubscription } from "./actions";

export const dynamic = "force-dynamic";

export default async function BillingPage({ searchParams }: {
  searchParams: Promise<{ checkout?: string; error?: string }>;
}) {
  const current = await getCurrentTenant();
  const owner = !!current && canManageBilling(current.role) && current.tenant.status === "active";
  const enabled = Boolean(getSandboxConfig(process.env)) && owner;
  let state: Awaited<ReturnType<typeof getSandboxBillingState>> | null = null;
  if (enabled) {
    try { state = await getSandboxBillingState(); } catch { /* Fail closed on provider/mapping errors. */ }
  }
  const q = await searchParams;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Roofing Growth · Founding members</p>
        <h1 className="mt-2 text-3xl font-bold">Billing &amp; subscription</h1>
        <p className="mt-2 text-muted-foreground">Development sandbox only. No real charges or service activation.</p>
      </header>
      <section className="rounded-xl border bg-card p-6">
        <h2 className="text-xl font-bold">Founding contractor plan</h2>
        <p className="mt-3 text-4xl font-bold">${PILOT_PRICE_CENTS / 100}<span className="text-base font-normal text-muted-foreground"> / month (USD)</span></p>
        <p className="mt-2 text-sm text-muted-foreground">Proposed pilot price; not a live offer. No setup fee in the proposed pilot.</p>
        <ul className="my-5 list-disc space-y-2 pl-5 text-sm">
          <li>Personalized roofing website</li><li>Estimate request form</li><li>Lead dashboard</li><li>Hosting and maintenance</li>
        </ul>
        <div className="mb-4 rounded-lg border bg-muted p-4 text-sm">
          {!owner ? <p>Only the active company owner can manage billing.</p> :
            !enabled ? <p>Sandbox billing is disabled.</p> :
            !state ? <p>Sandbox status unavailable. Review the local configuration.</p> :
            <><p>Stripe test status: <strong>{state.status ?? "No test subscription"}</strong></p>
            {state.cancelScheduled && <p>Cancellation scheduled at the end of the test billing period.</p>}</>}
          {q.checkout === "returned" && <p className="mt-2">Returned from checkout. Status is verified from Stripe; the return link alone does not confirm payment.</p>}
          {q.checkout === "canceled" && <p className="mt-2">Checkout was closed. No payment is confirmed.</p>}
          {q.error && <p className="mt-2">Sandbox operation unavailable. No live charge was requested.</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <form action={startTestSubscription}>
            <button type="submit" disabled={!enabled || !state || state.blocksCheckout} className="rounded-md bg-primary px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Start test subscription</button>
          </form>
          <form action={manageTestSubscription}>
            <button type="submit" disabled={!enabled || !state?.hasCustomer} className="rounded-md border px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50">Manage test billing</button>
          </form>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Test cards only. Never enter real card details. Subscription status here does not change access to the platform.</p>
      </section>
    </div>
  );
}
