-- Hardening after security review of 20261108000001.

-- 1. A duplicate email in auth.users (e.g. an unconfirmed email/password sign-up
--    using someone's Gmail address) must not make Google sign-in fail. Keep the
--    normalized email indexed for duplicate review, but not unique.
alter table public.member_accounts drop constraint member_accounts_email_normalized_key;
create index member_accounts_email_normalized_idx on public.member_accounts (email_normalized);

-- 2. Super Admin is always global; a chapter-scoped super_admin grant would be misleading.
alter table public.member_roles
  add constraint member_roles_super_admin_is_global
  check (role_slug <> 'super_admin' or scope_chapter_id is null);

-- 3. Never leave the Circle without an active Super Admin.
create or replace function public.prevent_last_super_admin_removal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role_slug = 'super_admin' and old.revoked_at is null
     and (tg_op = 'DELETE' or new.revoked_at is not null or new.role_slug <> 'super_admin')
     and not exists (
       select 1 from public.member_roles mr
       where mr.role_slug = 'super_admin' and mr.revoked_at is null and mr.id <> old.id
     ) then
    raise exception 'Cannot remove the last active Super Admin' using errcode = 'check_violation';
  end if;
  return coalesce(new, old);
end;
$$;
revoke execute on function public.prevent_last_super_admin_removal() from public, anon, authenticated;

create trigger member_roles_keep_one_super_admin
  before update or delete on public.member_roles
  for each row execute function public.prevent_last_super_admin_removal();
