# Deploy to Vercel (public link)

Goal: get a public `https://…vercel.app` URL. The Supabase backend is already
live, so you only deploy the frontend.

## Step 1 — Put the code on GitHub
1. Create a new **empty** repo at https://github.com/new
   (name e.g. `roofing-growth-pages`, no README/gitignore — keep it empty).
2. Create a Personal Access Token (classic) with `repo` scope:
   https://github.com/settings/tokens → Generate new token (classic).
3. Push from this machine. In the chat input, run (replace placeholders):
   ```
   ! cd /root/roofing-growth-pages && git branch -M main && \
     git remote add origin https://<TOKEN>@github.com/<YOUR_USER>/roofing-growth-pages.git && \
     git push -u origin main
   ```

## Step 2 — Import into Vercel
1. https://vercel.com/new → Import the GitHub repo.
2. Framework preset: **Next.js** (auto-detected). No build settings to change.

## Step 3 — Environment variables (Vercel → Project → Settings → Environment Variables)
Paste these for **Production** (and Preview):

```
NEXT_PUBLIC_SUPABASE_URL=https://qpamgjfowdasvqsupnms.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_5ZR0A-mpXVFMJPgR9mxTdQ_C2-sYQ1k
SUPABASE_SERVICE_ROLE_KEY=<paste from Supabase → Settings → API → service_role>
NEXT_PUBLIC_APP_URL=https://<your-vercel-domain>.vercel.app
NEXT_PUBLIC_ROOT_DOMAIN=<your-vercel-domain>.vercel.app
ADMIN_EMAILS=jfpfjenny@gmail.com
# Optional (lead emails) — leave blank to skip:
RESEND_API_KEY=
LEAD_NOTIFICATION_FROM=Roofing Growth Pages <onboarding@resend.dev>
```

Then **Deploy**.

## Step 4 — See it
- Platform/signup: `https://<your-domain>.vercel.app`
- Seeded demo roofer site: `https://<your-domain>.vercel.app/s/demo`
- Supabase → Auth → Providers → Email → turn **Confirm email** OFF so signup
  logs you straight into onboarding.

## Notes
- **Subdomains** (`acme.yourdomain.com`) need a real custom domain with a wildcard
  (`*.yourdomain.com`) added in Vercel. Until then, tenant sites work via the path
  form `/s/<slug>` — fully functional, just not pretty URLs.
- After adding a custom domain, set `NEXT_PUBLIC_ROOT_DOMAIN` to it (e.g. `miapp.com`).
