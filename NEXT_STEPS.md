# Next steps checklist

## Phase 1 — DONE ✅ (vertical slice, sellable)
- [x] Next.js + TS + Tailwind + shadcn-style UI
- [x] Supabase clients (server/client/admin/public) + middleware session
- [x] DB schema + RLS + seed (applied to project `roofing-growth-pages`)
- [x] Email/password auth + callback
- [x] Onboarding wizard → `create_tenant_with_owner` RPC
- [x] Public tenant site (hero, trust, services, lead form, footer)
- [x] Lead capture API (Zod, honeypot, UTM) + Resend notification
- [x] Dashboard (totals, conversion, recent leads, status updates)
- [x] Playwright smoke + auth/lead flow
- [x] README + CLAUDE.md + .env.example

### To run it yourself
- [ ] `npm install`
- [ ] Add `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`
- [ ] Supabase → Auth → disable "Confirm email" (dev)
- [ ] `npm run dev` → sign up → onboard → submit a lead → see it in the dashboard

## Phase 2 — Website generator + editing
- [ ] Storage buckets for logo/photos (public published, private drafts) + RLS
- [ ] Upload UI in onboarding + a "Website / Business info" editor in the dashboard
- [ ] Services, Contact already exist; add Landing page builder `/l/[slug]`
- [ ] Before/after gallery, testimonials section

## Phase 3 — AI Marketing Assets (provider-abstracted, mock first)
- [ ] `lib/ai/` provider interface; mock generator returning:
      10 GAds headlines, 10 GAds descriptions, 5 FB ad copies,
      5 GBP post ideas, 3 SMS, 3 email templates, SEO title + meta
- [ ] Store in `marketing_assets` with `requires_human_approval = true`
- [ ] Dashboard "Marketing Assets" tab with copy-to-clipboard

## Phase 4 — Billing (Stripe)
- [ ] Stripe products/prices for starter/growth/agency
- [ ] Checkout + customer portal
- [ ] `/api/stripe/webhook` → sync `subscriptions` (service role)
- [ ] Plan gating

## Phase 5 — Admin (`/admin`, owner only)
- [ ] Tenants list, per-tenant leads, create/edit tenant, active/inactive toggle
- [ ] Subscription status + created date

## Phase 6 — Hardening
- [ ] PostHog wiring (provider) + funnel events
- [ ] Rate limiting on `/api/leads`
- [ ] Regenerate `types/database.ts` from the live schema
- [ ] Custom domains table + verification
- [ ] CI: typecheck + Playwright on PRs
