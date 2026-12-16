-- InvOnly lead capture: run once in Supabase → SQL Editor.
--
-- The app writes through its own server with the secret key, so these
-- tables have row-level security ON and NO policies: the public (anon)
-- key and signed-in users can't read or write them.

-- Candidates: one row per sign-up
create table if not exists public.candidate_leads (
  id                uuid primary key,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  status            text not null default 'signed_up'
                    check (status in ('signed_up', 'onboarding', 'submitted', 'verified')),
  name              text not null,
  email             text not null,
  phone             text,
  path              text check (path in ('invite', 'apply')),
  invite_code       text,
  experience        text,
  discipline        text,
  location          text,
  source            jsonb not null default '{}'::jsonb,
  last_step         text,
  completed_steps   text[] not null default '{}',
  submitted_at      timestamptz,
  verified_at       timestamptz,
  verified_email    text,
  verification_kind text
);
create index if not exists candidate_leads_created_idx on public.candidate_leads (created_at desc);
create index if not exists candidate_leads_email_idx on public.candidate_leads (lower(email));
create index if not exists candidate_leads_status_idx on public.candidate_leads (status);

-- Candidates: the onboarding answers, kept apart so the lead list stays light
create table if not exists public.candidate_profiles (
  lead_id    uuid primary key references public.candidate_leads (id) on delete cascade,
  profile    jsonb not null,
  updated_at timestamptz not null default now()
);

-- Recruiters: one row per sign-up
create table if not exists public.recruiter_leads (
  id             uuid primary key,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  status         text not null default 'pending_verification'
                 check (status in ('pending_verification', 'verified', 'rejected')),
  name           text not null,
  work_email     text not null,
  title          text,
  company_name   text,
  company_domain text,
  company        jsonb not null default '{}'::jsonb,
  hires_for      text[] not null default '{}',
  source         jsonb not null default '{}'::jsonb
);
create index if not exists recruiter_leads_created_idx on public.recruiter_leads (created_at desc);
create index if not exists recruiter_leads_status_idx on public.recruiter_leads (status);

-- Lock the tables to everyone except the server's secret key
alter table public.candidate_leads    enable row level security;
alter table public.candidate_profiles enable row level security;
alter table public.recruiter_leads    enable row level security;
revoke all on public.candidate_leads, public.candidate_profiles, public.recruiter_leads from anon, authenticated;

-- Newer Supabase projects don't grant table access to the server role
-- automatically: give the secret key (service_role) what the app needs
grant usage on schema public to service_role;
grant select, insert, update, delete on public.candidate_leads, public.candidate_profiles, public.recruiter_leads to service_role;
