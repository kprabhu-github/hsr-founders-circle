-- HSR Founders Circle — Sprint 1: auth-linked member accounts and roles.
-- Derived from docs/SCHEMA.sql (member_accounts, roles, member_roles, chapters),
-- with member_accounts keyed by auth.users so Supabase Auth (Google OAuth) owns identity.
-- Signing in creates an account in status 'application'; it does NOT make anyone a
-- verified founder, a paying member or an admin. Those stay separate decisions.

-- ---------------------------------------------------------------- chapters
create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  city text not null,
  state text,
  status text not null default 'planned'
    check (status in ('planned', 'active', 'paused', 'archived')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- member accounts
create table public.member_accounts (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  email_normalized text unique,
  avatar_url text,
  status text not null default 'application'
    check (status in ('application', 'active', 'waitlisted', 'suspended', 'deleted')),
  primary_chapter_id uuid references public.chapters (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index member_accounts_primary_chapter_idx on public.member_accounts (primary_chapter_id);

-- ---------------------------------------------------------------- roles
create table public.roles (
  slug text primary key,
  label text not null
);
insert into public.roles (slug, label) values
  ('super_admin', 'Super Admin'),
  ('chapter_admin', 'Chapter Admin'),
  ('organizer', 'Event Organizer');

create table public.member_roles (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.member_accounts (id) on delete cascade,
  role_slug text not null references public.roles (slug),
  scope_chapter_id uuid references public.chapters (id),
  assigned_by uuid references public.member_accounts (id),
  assigned_at timestamptz not null default now(),
  revoked_at timestamptz
);
create unique index member_roles_active_scope_idx
  on public.member_roles (member_id, role_slug, coalesce(scope_chapter_id, '00000000-0000-0000-0000-000000000000'::uuid))
  where revoked_at is null;
create index member_roles_member_idx on public.member_roles (member_id) where revoked_at is null;
create index member_roles_scope_chapter_idx on public.member_roles (scope_chapter_id);
create index member_roles_assigned_by_idx on public.member_roles (assigned_by);
create index member_roles_role_slug_idx on public.member_roles (role_slug);

-- ---------------------------------------------------------------- role check helper
-- security definer so RLS policies can call it without recursing into member_roles' own policies.
create or replace function public.has_role(p_role text, p_chapter uuid default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.member_roles mr
    where mr.member_id = (select auth.uid())
      and mr.revoked_at is null
      and (
        mr.role_slug = 'super_admin'
        or (mr.role_slug = p_role and (p_chapter is null or mr.scope_chapter_id is null or mr.scope_chapter_id = p_chapter))
      )
  );
$$;
revoke execute on function public.has_role(text, uuid) from public, anon;
grant execute on function public.has_role(text, uuid) to authenticated;

-- ---------------------------------------------------------------- new sign-up -> member account
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.member_accounts (id, full_name, email_normalized, avatar_url)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 120),
    lower(trim(new.email)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger member_accounts_touch_updated_at
  before update on public.member_accounts
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- row level security
alter table public.chapters enable row level security;
alter table public.member_accounts enable row level security;
alter table public.roles enable row level security;
alter table public.member_roles enable row level security;

-- chapters: public list; only super admins change them
create policy "chapters are readable by everyone" on public.chapters
  for select to anon, authenticated using (true);
create policy "super admins manage chapters" on public.chapters
  for all to authenticated
  using ((select public.has_role('super_admin'))) with check ((select public.has_role('super_admin')));

-- member accounts: members see/edit their own row; super admins see/edit all
create policy "members read own account" on public.member_accounts
  for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role('super_admin')));
create policy "members update own account" on public.member_accounts
  for update to authenticated
  using (id = (select auth.uid()) or (select public.has_role('super_admin')))
  with check (id = (select auth.uid()) or (select public.has_role('super_admin')));
-- members may only change their display name; status/chapter changes go through admins
revoke update on public.member_accounts from authenticated;
grant update (full_name) on public.member_accounts to authenticated;

-- roles catalogue: readable by signed-in users
create policy "roles readable by signed-in users" on public.roles
  for select to authenticated using (true);

-- member roles: members see their own; only super admins assign/revoke
create policy "members read own roles" on public.member_roles
  for select to authenticated
  using (member_id = (select auth.uid()) or (select public.has_role('super_admin')));
create policy "super admins insert roles" on public.member_roles
  for insert to authenticated with check ((select public.has_role('super_admin')));
create policy "super admins update roles" on public.member_roles
  for update to authenticated
  using ((select public.has_role('super_admin'))) with check ((select public.has_role('super_admin')));

-- seed the founding chapter
insert into public.chapters (slug, name, city, state, status)
values ('hsr-layout', 'HSR Layout', 'Bengaluru', 'Karnataka', 'active');
