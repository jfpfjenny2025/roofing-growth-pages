# Commercial pilot verification

## Current gates

- A Vercel Preview build succeeding does not prove the app is safe for real customers.
- Run `npm run test:unit` for validation and redirect regression checks; no database, credentials or browser is required.
- GitHub Actions runs unit checks and TypeScript compilation with no production secrets. A separate local-integration job starts disposable Supabase services in the runner, loads repository migrations and seed data, and runs browser/API tests with only local credentials. No cloud link or hosted Supabase access token is used. Its results are required before release.
- The dependency lockfile is still required for repeatable installs. Generate and review it in a trusted development environment before release; switch CI to npm ci afterward.
- Do not merge this draft or publish a commercial subscription until the remaining gates pass.

## Local E2E (disposable test data only)

Start a local Supabase instance and apply the reviewed migrations and demo seed in that instance, not a linked cloud project. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY explicitly in the test shell from the local instance; do not paste real credentials into source code. The E2E configuration rejects hosted database URLs and starts a separate server with email delivery disabled. Install Playwright Chromium, then run `npm run test:e2e`.

Verify signup, onboarding, lead intake, dashboard status changes and anonymous access. The tenant-isolation test creates two synthetic companies and verifies reads of leads, subscriptions and assets, allowed own-lead updates, denied foreign-lead updates, and denied anonymous reads. Verify authorization at the database/API level, not just the UI.

## Remote staging

Provision an independent development database only after cost approval, configure Preview variables separately from Production, use a test email sink, and verify that no production keys are inherited. Do not run these local E2E tests against the remote Preview.

## Release criteria

- All unit and E2E checks green
- Tenant isolation proven with distinct synthetic accounts
- Rate limiting across instances and reviewed database permissions
- Reproducible dependency lockfile and vulnerability review
- Billing in test mode and then explicitly approved live mode
- Explicit owner approval before merging or promoting production

## Private sales demonstration

The /pilot route is a bilingual, fictional sales demo, intentionally separate from real registration, billing and leads. It stores simulated interactions only in component state and does not use a database or API. The exact route bypasses auth session refresh on the application host only. The provisional $99/month offer is for feedback, not a live subscription or promise of service. A noindex directive is not access control; keep remote preview protection enabled and do not promote to production before approval.

## Billing sandbox increment

See [Billing sandbox](BILLING_SANDBOX.md). The owner-only billing screen uses an explicit local-only kill switch, validates the Stripe sandbox price server-side, and prepares hosted test checkout and portal. It does not grant paid access or process webhooks. The standard CI runs the billing guard unit tests and verifies that billing is disabled when no local sandbox credentials are supplied.
