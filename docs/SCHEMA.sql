-- HSR Founders Circle: INITIAL DOMAIN-MODEL SKETCH (PostgreSQL / Supabase)
-- NOT A DEPLOYABLE PRODUCTION MIGRATION. Review and add RLS, policies, auth integration,
-- server-side permissions, encryption, retention, seed/migration scripts, indexes and tests.
-- IDs here use generated UUIDs. Integrate auth.users only in reviewed Supabase migrations.

create extension if not exists pgcrypto;

create table if not exists chapters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  city text not null,
  state text,
  status text not null default 'planned' check(status in ('planned','active','paused','archived')),
  created_at timestamptz not null default now()
);

create table if not exists member_accounts (
  id uuid primary key default gen_random_uuid(),
  auth_subject text unique,
  full_name text not null,
  email_normalized text unique,
  phone_e164 text unique,
  email_verified_at timestamptz,
  mobile_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'application' check(status in ('application','active','waitlisted','suspended','deleted')),
  imported_member_reference text,
  imported_joined_at timestamptz,
  primary_chapter_id uuid references chapters(id)
);

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  website text,
  industry text,
  business_model text,
  stage text,
  city text,
  created_at timestamptz not null default now()
);

create table if not exists member_profiles (
  member_id uuid primary key references member_accounts(id) on delete cascade,
  organization_id uuid references organizations(id),
  headline text,
  bio text,
  linkedin_url text,
  industry text,
  startup_stage text,
  looking_for text,
  can_help_with text,
  public_visibility text not null default 'private' check(public_visibility in ('private','verified_members','public')),
  contact_visibility text not null default 'private' check(contact_visibility in ('private','mutual_connections')),
  avatar_asset_id uuid,
  last_profile_update_at timestamptz
);

create table if not exists roles (
  slug text primary key,
  label text not null
);

create table if not exists member_roles (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references member_accounts(id) on delete cascade,
  role_slug text not null references roles(slug),
  scope_chapter_id uuid references chapters(id),
  assigned_by uuid references member_accounts(id),
  assigned_at timestamptz not null default now(),
  revoked_at timestamptz
);
create unique index if not exists active_member_role_scope_idx on member_roles(member_id,role_slug,coalesce(scope_chapter_id,'00000000-0000-0000-0000-000000000000'::uuid)) where revoked_at is null;

create table if not exists chapter_memberships (
  member_id uuid not null references member_accounts(id) on delete cascade,
  chapter_id uuid not null references chapters(id),
  joined_at timestamptz not null default now(),
  chapter_role text not null default 'member',
  primary key(member_id,chapter_id)
);

create table if not exists founder_verifications (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references member_accounts(id) on delete cascade,
  status text not null check(status in ('pending','needs_more_info','approved','rejected','revoked')),
  evidence_reference text,
  reviewer_id uuid references member_accounts(id),
  review_notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists consent_log (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references member_accounts(id) on delete cascade,
  purpose text not null,
  channel text check(channel in ('email','whatsapp','sms','in_app') or channel is null),
  granted boolean not null,
  source text not null,
  policy_version text,
  recorded_at timestamptz not null default now()
);

create table if not exists membership_plans (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  price_minor_units bigint not null default 0,
  currency char(3) not null default 'INR',
  billing_period text not null check(billing_period in ('free','monthly','annual','one_time')),
  active boolean not null default false
);

create table if not exists member_subscriptions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references member_accounts(id) on delete cascade,
  plan_id uuid not null references membership_plans(id),
  provider_subscription_id text unique,
  status text not null check(status in ('trial','active','past_due','cancelled','expired')),
  started_at timestamptz not null default now(),
  period_ends_at timestamptz
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid references chapters(id),
  slug text unique not null,
  title text not null,
  description text,
  kind text not null default 'meetup',
  status text not null default 'draft' check(status in ('draft','review','published','cancelled','completed','archived')),
  visibility text not null default 'public' check(visibility in ('public','members','verified_only','invitation')),
  start_at timestamptz,
  end_at timestamptz,
  timezone text not null default 'Asia/Kolkata',
  venue_name text,
  venue_address text,
  google_place_id text,
  maps_url text,
  max_capacity integer,
  organizer_id uuid references member_accounts(id),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  member_id uuid references member_accounts(id),
  guest_name text,
  guest_email text,
  status text not null default 'pending' check(status in ('pending','confirmed','waitlisted','cancelled','checked_in','no_show')),
  registered_at timestamptz not null default now(),
  checked_in_at timestamptz,
  unique(event_id,member_id)
);

create table if not exists event_speakers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  member_id uuid references member_accounts(id),
  external_name text,
  title text,
  topic text,
  invitation_status text not null default 'invited',
  consent_to_publish boolean not null default false
);

create table if not exists introduction_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references member_accounts(id),
  recipient_id uuid not null references member_accounts(id),
  context text not null,
  status text not null default 'pending' check(status in ('pending','accepted','declined','cancelled','completed')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check(requester_id <> recipient_id)
);

create table if not exists ask_offer_posts (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references member_accounts(id),
  chapter_id uuid references chapters(id),
  kind text not null check(kind in ('ask','offer')),
  title text not null,
  body text not null,
  status text not null default 'pending' check(status in ('pending','published','resolved','hidden')),
  created_at timestamptz not null default now()
);

create table if not exists member_referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references member_accounts(id),
  referred_member_id uuid references member_accounts(id),
  referral_code text not null unique,
  status text not null default 'invited' check(status in ('invited','applied','approved','activated','invalid')),
  created_at timestamptz not null default now()
);

create table if not exists content_assets (
  id uuid primary key default gen_random_uuid(),
  uploaded_by uuid references member_accounts(id),
  object_key text not null,
  mime_type text not null,
  visibility text not null default 'private',
  owner_consent_reference text,
  caption text,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists event_assets (
  event_id uuid not null references events(id) on delete cascade,
  asset_id uuid not null references content_assets(id),
  review_status text not null default 'pending' check(review_status in ('pending','approved','rejected')),
  primary key(event_id,asset_id)
);

create table if not exists event_recaps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references events(id) on delete cascade,
  draft_summary text,
  approved_summary text,
  notes_visibility text not null default 'organizers',
  approved_by uuid references member_accounts(id),
  approved_at timestamptz
);

create table if not exists forms (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid references chapters(id),
  title text not null,
  schema_json jsonb not null default '{}'::jsonb,
  purpose text not null,
  status text not null default 'draft',
  created_by uuid references member_accounts(id)
);

create table if not exists form_responses (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references forms(id),
  member_id uuid references member_accounts(id),
  answers jsonb not null,
  submitted_at timestamptz not null default now()
);

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid references chapters(id),
  channel text not null check(channel in ('email','whatsapp','in_app')),
  audience_filter jsonb not null default '{}'::jsonb,
  draft_body text,
  status text not null default 'draft' check(status in ('draft','pending_approval','approved','scheduled','sending','sent','cancelled')),
  approved_by uuid references member_accounts(id),
  created_by uuid references member_accounts(id),
  scheduled_for timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists campaign_messages (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  recipient_id uuid not null references member_accounts(id),
  provider_message_id text unique,
  delivery_status text not null default 'queued',
  sent_at timestamptz,
  error_code text,
  unique(campaign_id,recipient_id)
);

create table if not exists sponsor_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website text,
  contact_reference text,
  created_at timestamptz not null default now()
);

create table if not exists sponsor_deals (
  id uuid primary key default gen_random_uuid(),
  sponsor_id uuid not null references sponsor_organizations(id),
  event_id uuid references events(id),
  chapter_id uuid references chapters(id),
  package_name text,
  amount_minor_units bigint,
  currency char(3) not null default 'INR',
  stage text not null default 'inquiry' check(stage in ('inquiry','proposal','negotiation','approved','contracted','delivering','completed','lost')),
  owner_id uuid references member_accounts(id),
  created_at timestamptz not null default now()
);

create table if not exists financial_payments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references member_accounts(id),
  event_registration_id uuid references event_registrations(id),
  subscription_id uuid references member_subscriptions(id),
  sponsor_deal_id uuid references sponsor_deals(id),
  provider text not null,
  provider_payment_id text unique,
  currency char(3) not null default 'INR',
  amount_minor_units bigint not null check(amount_minor_units >= 0),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  event_type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  unique(provider,provider_event_id)
);

create table if not exists audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references member_accounts(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  chapter_id uuid references chapters(id),
  metadata jsonb not null default '{}'::jsonb,
  recorded_at timestamptz not null default now()
);

-- TODO BEFORE DEPLOYMENT:
-- 1) Design RLS security policies on EVERY member/private table.
-- 2) Connect member_accounts.auth_subject to auth.users in an authorized fashion.
-- 3) Use SECURITY DEFINER functions only after privilege review.
-- 4) Resolve nullable unique/external-ref/migration semantics for imported members.
-- 5) Review secure storage for sensitive evidence, consent, PII, files, webhook payloads.
-- 6) Decide data retention / deletion / export / backups and effective indexes.
-- 7) Write migration/versioning and seed scripts; test multi-chapter isolation.
