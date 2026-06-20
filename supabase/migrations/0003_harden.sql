-- 0003_harden.sql — pin search_path on the trigger function (advisor 0011).
-- The SECURITY DEFINER helpers (is_member_of, is_app_admin) and
-- create_tenant_with_owner already pin search_path and are intentionally
-- executable (they only reflect the CALLER's own status / require auth).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
