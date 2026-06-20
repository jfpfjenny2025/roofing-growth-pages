-- 0001_init.sql — Roofing Growth Pages core schema (multi-tenant)
create extension if not exists "pgcrypto";

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- TENANTS ------------------------------------------------------------------
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  status text not null default 'active' check (status in ('active','inactive')),
  preferred_language text not null default 'en' check (preferred_language in ('en','es','bilingual')),
  created_at timestamptz not null default now()
);

-- MEMBERSHIPS (user <-> tenant) --------------------------------------------
create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','admin','member')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);
create index if not exists idx_memberships_user on public.memberships(user_id);
create index if not exists idx_memberships_tenant on public.memberships(tenant_id);

-- BUSINESS PROFILE (1:1 with tenant) ---------------------------------------
create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null unique references public.tenants(id) on delete cascade,
  business_name text not null,
  logo_url text,
  brand_primary text not null default '#1e3a8a',
  brand_secondary text not null default '#f97316',
  phone text not null default '',
  email text not null default '',
  address text,
  city text,
  service_areas text[] not null default '{}',
  services text[] not null default '{}',
  emergency_service boolean not null default false,
  license_text text,
  insurance_text text,
  years_in_business int,
  google_review_url text,
  hero_headline text,
  photos text[] not null default '{}',
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
create trigger trg_business_profiles_updated
  before update on public.business_profiles
  for each row execute function public.set_updated_at();

-- LEADS --------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  phone text not null,
  email text,
  message text,
  status text not null default 'new'
    check (status in ('new','contacted','estimate_scheduled','won','lost')),
  source_page text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  gclid text,
  fbclid text,
  created_at timestamptz not null default now()
);
create index if not exists idx_leads_tenant_created on public.leads(tenant_id, created_at desc);

-- SUBSCRIPTIONS (Stripe — scaffolded for Phase 4) --------------------------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null unique references public.tenants(id) on delete cascade,
  plan text not null default 'starter' check (plan in ('starter','growth','agency')),
  status text not null default 'trialing'
    check (status in ('trialing','active','past_due','canceled')),
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

-- APP ADMINS (platform owner — you) ----------------------------------------
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- MARKETING ASSETS (Phase 3 — created now, used later) ---------------------
create table if not exists public.marketing_assets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  kind text not null,
  content jsonb not null default '{}',
  requires_human_approval boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_marketing_assets_tenant on public.marketing_assets(tenant_id);

-- ATOMIC TENANT CREATION (RLS-safe via SECURITY DEFINER) -------------------
create or replace function public.create_tenant_with_owner(
  p_name text,
  p_slug text,
  p_preferred_language text,
  p_phone text,
  p_email text,
  p_address text,
  p_city text,
  p_service_areas text[],
  p_services text[],
  p_emergency_service boolean,
  p_license_text text,
  p_insurance_text text,
  p_years_in_business int,
  p_google_review_url text,
  p_logo_url text,
  p_brand_primary text,
  p_brand_secondary text,
  p_hero_headline text,
  p_photos text[]
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_tenant_id uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  insert into public.tenants (name, slug, preferred_language)
  values (p_name, lower(p_slug), coalesce(nullif(p_preferred_language,''),'en'))
  returning id into v_tenant_id;

  insert into public.memberships (tenant_id, user_id, role)
  values (v_tenant_id, v_uid, 'owner');

  insert into public.business_profiles (
    tenant_id, business_name, phone, email, address, city,
    service_areas, services, emergency_service, license_text, insurance_text,
    years_in_business, google_review_url, logo_url, brand_primary, brand_secondary,
    hero_headline, photos
  ) values (
    v_tenant_id, p_name, coalesce(p_phone,''), coalesce(p_email,''),
    nullif(p_address,''), nullif(p_city,''),
    coalesce(p_service_areas,'{}'), coalesce(p_services,'{}'),
    coalesce(p_emergency_service,false),
    nullif(p_license_text,''), nullif(p_insurance_text,''), p_years_in_business,
    nullif(p_google_review_url,''), nullif(p_logo_url,''),
    coalesce(nullif(p_brand_primary,''),'#1e3a8a'),
    coalesce(nullif(p_brand_secondary,''),'#f97316'),
    nullif(p_hero_headline,''), coalesce(p_photos,'{}')
  );

  insert into public.subscriptions (tenant_id, plan, status)
  values (v_tenant_id, 'starter', 'trialing');

  return v_tenant_id;
end;
$$;

revoke all on function public.create_tenant_with_owner(
  text,text,text,text,text,text,text,text[],text[],boolean,text,text,int,text,text,text,text,text,text[]
) from public;
grant execute on function public.create_tenant_with_owner(
  text,text,text,text,text,text,text,text[],text[],boolean,text,text,int,text,text,text,text,text,text[]
) to authenticated;
