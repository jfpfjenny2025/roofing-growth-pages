# Founding contractor billing — sandbox only

The provisional offer is USD 99/month. This implementation is deliberately disabled on Vercel, hosted Supabase, production builds, and by default. It never activates access or sets a real subscription to paid.

## Setup for a trusted local development environment

1. Use a disposable local Supabase instance and synthetic users only. Never link it to JJJ production.
2. Create a separate Stripe sandbox for the digital business. In that sandbox create a recurring price of USD 99 per month, quantity one, with no one-time setup fee. Configure its customer portal for invoice history, payment method updates and subscription cancellation; disable plan switching and quantity changes for this first offer.
3. Set the following **locally** in an untracked .env.local (not on Vercel, not in Git, not in chat):

   - BILLING_SANDBOX_ENABLED=true
   - NEXT_PUBLIC_APP_URL=http://localhost:3000
   - NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   - Local Supabase anon and service role keys (from the disposable stack)
   - STRIPE_SECRET_KEY: sandbox-only sk_test_ or rk_test_ key with the minimum required access
   - STRIPE_PILOT_PRICE_ID: the sandbox recurring price ID

4. Run npm run dev. Create a synthetic contractor owner, open Dashboard > Billing, and start a test subscription with a documented Stripe test card. The app redirects to Stripe-hosted Checkout. The app checks the returned status by reading Stripe, not by trusting URL parameters.
5. Manage test billing in the Stripe portal. Verify cancellation at period end, renewal, payment failure and recovery using the sandbox. Do not enter a real card or use a real contractor's email.
6. Repeat with two independent synthetic contractor accounts and test double clicks, retry, failed payments, expired checkout, canceled subscription and unauthorized role access. The local database stores a sandbox customer association only. Subscription state in this implementation is read from Stripe and does not grant access.

## What remains before commercial launch

- End-to-end tests against an actual Stripe sandbox, including portal configuration and payment failures. The CI tests use no provider credentials and validate guards only.
- Review and strengthen checkout concurrency and customer mapping (database uniqueness and durable attempt tracking).
- Verified-signature, idempotent, order-safe webhooks and reconciliation for payment and subscription lifecycle events, and server-side entitlement enforcement.
- Separate hosted staging database and credentials; never inherit production credentials for preview.
- Final price and terms approval, privacy policy, cancellation/refund and tax treatment, production secrets set by the owner in secure dashboards.
- Explicit approval before enabling any real charges. No live-mode option is provided by this code.
