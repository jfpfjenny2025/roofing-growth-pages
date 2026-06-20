-- seed.sql — demo tenant so /s/demo renders immediately (no auth needed).
-- Note: no membership is seeded (it requires a real auth.users row). Sign up
-- in the app and complete onboarding to get a tenant you can manage.

insert into public.tenants (id, name, slug, status, preferred_language)
values ('11111111-1111-1111-1111-111111111111', 'Apex Roofing Co', 'demo', 'active', 'en')
on conflict (slug) do nothing;

insert into public.business_profiles (
  tenant_id, business_name, phone, email, city, address,
  service_areas, services, emergency_service, license_text, insurance_text,
  years_in_business, google_review_url, brand_primary, brand_secondary,
  hero_headline, photos, published
) values (
  '11111111-1111-1111-1111-111111111111', 'Apex Roofing Co',
  '+1 (941) 555-0123', 'owner@apexroofing.example', 'Bradenton, FL', '123 Main St',
  array['Bradenton','Sarasota','Lakewood Ranch','Palmetto'],
  array['Roof Replacement','Roof Repair','Storm Damage','Free Inspections','Gutter Installation'],
  true, 'Licensed CCC1234567', 'Fully insured & bonded', 18,
  'https://g.page/r/demo/review', '#1e3a8a', '#f97316',
  'Bradenton''s Trusted Roofing Experts', '{}', true
)
on conflict (tenant_id) do nothing;

insert into public.subscriptions (tenant_id, plan, status)
values ('11111111-1111-1111-1111-111111111111', 'growth', 'active')
on conflict (tenant_id) do nothing;

insert into public.leads (tenant_id, name, phone, email, message, status, source_page, utm_source, utm_medium, utm_campaign)
values
  ('11111111-1111-1111-1111-111111111111', 'John Carter', '+1 (941) 555-1111', 'john@example.com', 'Need a quote for a full roof replacement.', 'new', '/', 'google', 'cpc', 'spring_roofs'),
  ('11111111-1111-1111-1111-111111111111', 'Maria Lopez', '+1 (941) 555-2222', 'maria@example.com', 'Storm damage, missing shingles after the last storm.', 'contacted', '/l/storm', 'facebook', 'paid_social', 'storm_response'),
  ('11111111-1111-1111-1111-111111111111', 'Dave Smith', '+1 (941) 555-3333', null, 'Leak in the garage ceiling.', 'won', '/', 'direct', null, null);
