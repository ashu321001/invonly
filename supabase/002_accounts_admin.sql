-- InvOnly step 2: accounts, sign-in codes, sessions, decisions, CV storage.
-- Run once in Supabase → SQL Editor, after schema.sql. Safe to run again.

-- Accounts: one per email address (candidates, recruiters and admins alike)
create table if not exists public.accounts (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);

-- One-time codes sent by email (sign-in, work-email verification)
create table if not exists public.auth_codes (
  id          bigserial primary key,
  email       text not null,
  purpose     text not null check (purpose in ('signin', 'work_email')),
  code_hash   text not null,
  payload     jsonb not null default '{}'::jsonb,
  ip          text,
  attempts    int not null default 0,
  expires_at  timestamptz not null,
  consumed_at timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists auth_codes_lookup_idx on public.auth_codes (email, purpose, created_at desc);
create index if not exists auth_codes_ip_idx on public.auth_codes (ip, created_at desc);

-- Signed-in sessions; the browser holds only a random token, we keep its hash
create table if not exists public.sessions (
  token_hash text primary key,
  account_id uuid not null references public.accounts (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists sessions_account_idx on public.sessions (account_id);

-- Candidates: link to an account, the admin's decision, CV and AI results
alter table public.candidate_leads
  add column if not exists account_id    uuid references public.accounts (id) on delete set null,
  add column if not exists decision      text check (decision in ('accepted', 'waitlist', 'not_now')),
  add column if not exists decision_note text,
  add column if not exists decided_at    timestamptz,
  add column if not exists decided_by    text,
  add column if not exists member_no     int unique,
  add column if not exists cv_path       text,
  add column if not exists cv_extract    jsonb,
  add column if not exists cv_report     jsonb,
  add column if not exists ai_review     jsonb;
create unique index if not exists candidate_leads_account_idx on public.candidate_leads (account_id) where account_id is not null;
create index if not exists candidate_leads_decision_idx on public.candidate_leads (decision);

-- Recruiters: link to an account and the admin's decision
alter table public.recruiter_leads
  add column if not exists account_id    uuid references public.accounts (id) on delete set null,
  add column if not exists decision_note text,
  add column if not exists decided_at    timestamptz,
  add column if not exists decided_by    text;
create index if not exists recruiter_leads_account_idx on public.recruiter_leads (account_id);

-- Membership numbers, handed out in order on acceptance
create sequence if not exists public.member_no_seq start 101;
create or replace function public.next_member_no() returns int
  language sql security definer set search_path = public
  as $$ select nextval('public.member_no_seq')::int $$;

-- Private bucket for CVs (only the server's secret key can read or write)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cvs', 'cvs', false, 4194304,
        array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;

-- Lock everything to the server's secret key
alter table public.accounts   enable row level security;
alter table public.auth_codes enable row level security;
alter table public.sessions   enable row level security;
revoke all on public.accounts, public.auth_codes, public.sessions from anon, authenticated;
revoke all on function public.next_member_no() from public, anon, authenticated;

grant usage on schema public to service_role;
grant select, insert, update, delete on
  public.accounts, public.auth_codes, public.sessions,
  public.candidate_leads, public.candidate_profiles, public.recruiter_leads
  to service_role;
grant usage, select on sequence public.auth_codes_id_seq, public.member_no_seq to service_role;
grant execute on function public.next_member_no() to service_role;
