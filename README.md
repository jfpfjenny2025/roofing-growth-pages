# Roofing Growth Pages

Multi-tenant SaaS that gives roofing contractors a professional, conversion-focused
website + lead capture + marketing assets — with minimal operator effort.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind + shadcn/ui · Supabase
(Postgres, Auth, Storage, RLS) · Resend · PostHog · Stripe (scaffolded) · Zod ·
React Hook Form · Playwright. Deploys on Vercel.

---

## What works today (Phase 1)

- Email/password **auth** (Supabase).
- **Onboarding wizard** → creates a tenant, business profile and owner membership
  atomically (RLS-safe `create_tenant_with_owner` RPC).
- **Public tenant site** at a subdomain: hero with call CTA, trust badges, services
  grid, lead form, footer. Mobile-first, brand colors from the tenant.
- **Lead capture**: validated server-side (Zod), honeypot, UTM/gclid/fbclid capture,
  stored per-tenant, owner notified by email (Resend, best-effort).
- **Dashboard**: total leads, new, won, conversion rate, recent leads, status updates,
  website preview link.
- **Multi-tenant isolation** enforced by Postgres **RLS** on every table.

---

## Quick start

### 1. Install
```bash
npm install
```

### 2. Environment
A `.env.local` is already populated with this project's Supabase URL + anon key.
You must add two secrets:

```bash
# Supabase → Project Settings → API → service_role key (SERVER ONLY)
SUPABASE_SERVICE_ROLE_KEY=...

# Optional in Phase 1 (leads still save without it)
RESEND_API_KEY=...
```

See `.env.example` for the full list.

### 3. Database
Migrations live in `supabase/migrations/` and have **already been applied** to the
Supabase project `roofing-growth-pages`. To reapply elsewhere, run them in order
(`0001`, `0002`, `0003`) then `supabase/seed.sql`.

### 4. Disable email confirmation (dev)
In Supabase → Authentication → Providers → Email, turn **Confirm email** OFF so
signup logs you straight in. (Production can keep it on; the `/auth/callback`
route handles the confirmation link.)

### 5. Run
```bash
npm run dev
```

- Platform landing: http://localhost:3000
- Demo tenant site (seeded): http://localhost:3000/s/demo
- Sign up → onboarding → dashboard: http://localhost:3000/signup

### Subdomains
Tenant sites are served by subdomain in production (`acme.yourdomain.com`) via
`middleware.ts`. Locally you can use `http://demo.lvh.me:3000` (lvh.me resolves to
127.0.0.1) **or** the path form `http://localhost:3000/s/demo` — both work.

### Tests
```bash
npm run test:e2e
```
`public-site.spec.ts` runs against the seeded demo tenant. `auth-onboarding.spec.ts`
needs email-confirm disabled (it self-skips otherwise).

---

## Project structure
```
app/
  (auth)/         login, signup, auth server actions
  (dashboard)/    dashboard + leads (protected shell)
  onboarding/     wizard (top-level so it doesn't inherit the dashboard shell)
  s/[subdomain]/  PUBLIC tenant site (home, contact, thank-you)
  api/leads/      lead intake (server-side, service role)
  admin/          owner-only (Phase 5)
components/ui/    shadcn-style primitives
components/public, components/dashboard
lib/supabase/     client | server | admin | middleware | public
lib/tenant.ts, lib/auth.ts, lib/validations/*, lib/email, lib/analytics
supabase/migrations/*, supabase/seed.sql
types/            domain + database types
tests/e2e/        Playwright
```

## Security model (read before changing DB)
- Every sensitive table has `tenant_id` and **RLS enabled**.
- Membership/admin checks are `SECURITY DEFINER` helpers used inside policies.
- Public site reads use the **anon** key (RLS exposes only `active` tenants /
  `published` profiles, never leads).
- Lead inserts go through the **service role** (server route) — never the client.
- The service role key is server-only (`lib/supabase/admin.ts`). Never import it
  into a Client Component.

See `CLAUDE.md` for the full rules and `NEXT_STEPS.md` for the roadmap.
