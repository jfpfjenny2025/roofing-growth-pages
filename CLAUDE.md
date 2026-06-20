# CLAUDE.md — project rules for Roofing Growth Pages

Read this before changing code. This is a multi-tenant SaaS; small mistakes can
leak one customer's data to another. Prioritize **security, simplicity, sales**.

## Product in one line
Roofing contractors (non-technical, 40–60yo) self-onboard and get a converting
website + lead capture + marketing assets, with minimal operator (you) effort.

## Architecture invariants (do not break)
1. **Multi-tenant from day 1.** Every sensitive table has `tenant_id` and RLS.
   Never query tenant data without scoping by tenant (RLS is the backstop, not
   the only guard — also filter in code).
2. **Three Supabase clients, three jobs:**
   - `lib/supabase/server.ts` — RLS, user session (Server Components/Actions).
   - `lib/supabase/client.ts` — RLS, browser.
   - `lib/supabase/public.ts` — anon, server, PUBLIC reads (tenant sites).
   - `lib/supabase/admin.ts` — **service role, server-only, bypasses RLS.** Use
     ONLY for: anonymous lead inserts (after Zod validation), Stripe webhooks,
     admin tooling. NEVER import into a Client Component.
3. **Tenant creation is atomic** via the `create_tenant_with_owner` RPC
   (SECURITY DEFINER). Don't insert tenants/memberships directly from the app.
4. **Routing:** `middleware.ts` maps `sub.domain` → `/s/[subdomain]` and gates
   private routes. `/api` and `/_next` are never rewritten.
5. **Public pages are SSG/ISR** (`export const revalidate`). Keep them fast and
   mobile-first. No client-side data fetching for the marketing content.

## Security rules
- Validate every external input with **Zod** server-side (`lib/validations`).
- Lead form has a **honeypot** (`company_website`) — keep it.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the client or commit `.env.local`.
- After any DDL change, run the Supabase **security advisors** and address WARN+.
- The SECURITY DEFINER helpers (`is_member_of`, `is_app_admin`) are intentionally
  executable (they only reflect the caller's own status). Keep `search_path` pinned
  on all SECURITY DEFINER functions.

## Conventions
- TypeScript strict. Domain types in `types/index.ts`; DB types in
  `types/database.ts` (regenerate after migrations).
- UI: shadcn-style primitives in `components/ui`. Big buttons, plain language,
  one decision per screen — the user is non-technical. No enterprise-y UI.
- Copy is **English-first**, Spanish optional per tenant `preferred_language`.
- Migrations are append-only and ordered (`000N_name.sql`). Apply, then advisors.

## Hard "don'ts" for the MVP
- No Google Ads API publishing. Marketing assets are **generated for copy/paste**
  and any ad-related action carries `requires_human_approval = true`.
- No microservices, no Kubernetes, no CRM sprawl, no marketplace, no mobile app.
- Don't auto-publish anything to third parties.

## Supabase project
- Name: `roofing-growth-pages` · ref: `qpamgjfowdasvqsupnms` · region us-east-1.
- Tables: tenants, memberships, business_profiles, leads, subscriptions,
  app_admins, marketing_assets.

## Roadmap
See `NEXT_STEPS.md`. Current state = Phase 1 complete.
