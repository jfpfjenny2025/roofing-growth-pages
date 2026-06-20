-- 0002_rls.sql — Row Level Security: strict tenant isolation
-- Membership/admin checks are SECURITY DEFINER to avoid recursive RLS.

create or replace function public.is_member_of(p_tenant uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.memberships m
    where m.tenant_id = p_tenant and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_app_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_admins a where a.user_id = auth.uid());
$$;

-- Enable RLS everywhere
alter table public.tenants            enable row level security;
alter table public.memberships        enable row level security;
alter table public.business_profiles  enable row level security;
alter table public.leads              enable row level security;
alter table public.subscriptions      enable row level security;
alter table public.app_admins         enable row level security;
alter table public.marketing_assets   enable row level security;

-- TENANTS: public can read ACTIVE tenants (non-sensitive); members/admin read all theirs.
drop policy if exists tenants_public_read on public.tenants;
create policy tenants_public_read on public.tenants
  for select using (status = 'active');

drop policy if exists tenants_member_read on public.tenants;
create policy tenants_member_read on public.tenants
  for select using (public.is_member_of(id) or public.is_app_admin());

drop policy if exists tenants_member_update on public.tenants;
create policy tenants_member_update on public.tenants
  for update using (public.is_member_of(id) or public.is_app_admin())
  with check (public.is_member_of(id) or public.is_app_admin());

-- MEMBERSHIPS: a user sees only their own memberships (or app admin).
drop policy if exists memberships_self_read on public.memberships;
create policy memberships_self_read on public.memberships
  for select using (user_id = auth.uid() or public.is_app_admin());

-- BUSINESS PROFILES: public reads PUBLISHED; members read/update theirs.
drop policy if exists profiles_public_read on public.business_profiles;
create policy profiles_public_read on public.business_profiles
  for select using (published = true);

drop policy if exists profiles_member_read on public.business_profiles;
create policy profiles_member_read on public.business_profiles
  for select using (public.is_member_of(tenant_id) or public.is_app_admin());

drop policy if exists profiles_member_update on public.business_profiles;
create policy profiles_member_update on public.business_profiles
  for update using (public.is_member_of(tenant_id) or public.is_app_admin())
  with check (public.is_member_of(tenant_id) or public.is_app_admin());

-- LEADS: NO public read. Members/admin read + update. Inserts go through the
-- service role (server route) after validation — no anon insert policy on purpose.
drop policy if exists leads_member_read on public.leads;
create policy leads_member_read on public.leads
  for select using (public.is_member_of(tenant_id) or public.is_app_admin());

drop policy if exists leads_member_update on public.leads;
create policy leads_member_update on public.leads
  for update using (public.is_member_of(tenant_id) or public.is_app_admin())
  with check (public.is_member_of(tenant_id) or public.is_app_admin());

-- SUBSCRIPTIONS: members/admin read. Writes via service role (Stripe webhook).
drop policy if exists subscriptions_member_read on public.subscriptions;
create policy subscriptions_member_read on public.subscriptions
  for select using (public.is_member_of(tenant_id) or public.is_app_admin());

-- MARKETING ASSETS: members/admin full access to their tenant's assets.
drop policy if exists assets_member_all on public.marketing_assets;
create policy assets_member_all on public.marketing_assets
  for all using (public.is_member_of(tenant_id) or public.is_app_admin())
  with check (public.is_member_of(tenant_id) or public.is_app_admin());

-- APP ADMINS: only admins (or the row owner) can read.
drop policy if exists app_admins_read on public.app_admins;
create policy app_admins_read on public.app_admins
  for select using (user_id = auth.uid() or public.is_app_admin());
