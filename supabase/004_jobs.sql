-- InvOnly step 4: jobs, applications, unlocks and recruiter credits.
-- Run once in Supabase → SQL Editor, after 003_invites_updates.sql. Safe to run again.

-- Recruiter credits (1 credit unlocks one person who hasn't applied)
alter table public.recruiter_leads
  add column if not exists credits int not null default 0 check (credits >= 0);

-- Jobs posted by verified recruiters (or by the InvOnly team for a company)
create table if not exists public.jobs (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  recruiter_lead_id uuid references public.recruiter_leads (id) on delete set null,
  posted_by         text,
  company_name      text not null,
  company_domain    text,
  company           jsonb not null default '{}'::jsonb,
  confidential      boolean not null default false,
  title             text not null,
  function          text not null,
  experience_min    int not null default 0,
  experience_max    int not null default 30,
  locations         text[] not null default '{}',
  work_mode         text not null default 'onsite' check (work_mode in ('onsite', 'hybrid', 'remote')),
  pay_min           numeric not null check (pay_min > 0),
  pay_max           numeric not null check (pay_max >= pay_min),
  job_type          text not null default 'full_time' check (job_type in ('full_time', 'contract', 'internship')),
  description       text not null,
  skills            text[] not null default '{}',
  status            text not null default 'live' check (status in ('live', 'closed')),
  views             int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  expires_at        timestamptz not null default now() + interval '30 days',
  closed_at         timestamptz
);
create index if not exists jobs_live_idx on public.jobs (status, expires_at desc);
create index if not exists jobs_recruiter_idx on public.jobs (recruiter_lead_id, created_at desc);

-- A candidate applying to a job. Recruiters see it once the candidate is accepted.
create table if not exists public.job_applications (
  id                uuid primary key default gen_random_uuid(),
  job_id            uuid not null references public.jobs (id) on delete cascade,
  candidate_lead_id uuid not null references public.candidate_leads (id) on delete cascade,
  status            text not null default 'applied'
                    check (status in ('applied', 'viewed', 'shortlisted', 'interviewing', 'offer', 'hired', 'not_selected', 'withdrawn')),
  message           text,
  note              text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (job_id, candidate_lead_id)
);
create index if not exists job_applications_candidate_idx on public.job_applications (candidate_lead_id, created_at desc);
create index if not exists job_applications_job_idx on public.job_applications (job_id, created_at desc);

-- Saved or "not for me" jobs, one row per candidate and job
create table if not exists public.job_reactions (
  candidate_lead_id uuid not null references public.candidate_leads (id) on delete cascade,
  job_id            uuid not null references public.jobs (id) on delete cascade,
  kind              text not null check (kind in ('saved', 'dismissed')),
  reason            text,
  created_at        timestamptz not null default now(),
  primary key (candidate_lead_id, job_id)
);

-- A recruiter unlocking a candidate's contact details from search
create table if not exists public.unlocks (
  id                uuid primary key default gen_random_uuid(),
  recruiter_lead_id uuid not null references public.recruiter_leads (id) on delete cascade,
  candidate_lead_id uuid not null references public.candidate_leads (id) on delete cascade,
  company_name      text not null,
  search_label      text,
  stage             text check (stage in ('contacted', 'interviewing', 'offer', 'hired', 'not-a-fit')),
  note              text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (recruiter_lead_id, candidate_lead_id)
);
create index if not exists unlocks_candidate_idx on public.unlocks (candidate_lead_id, created_at desc);

-- Every credit change, for the record
create table if not exists public.credit_ledger (
  id                bigserial primary key,
  recruiter_lead_id uuid not null references public.recruiter_leads (id) on delete cascade,
  delta             int not null,
  reason            text not null,
  created_by        text,
  created_at        timestamptz not null default now()
);
create index if not exists credit_ledger_recruiter_idx on public.credit_ledger (recruiter_lead_id, created_at desc);

-- Candidates reporting a company or recruiter
create table if not exists public.spam_reports (
  id                uuid primary key default gen_random_uuid(),
  candidate_lead_id uuid references public.candidate_leads (id) on delete set null,
  recruiter_lead_id uuid references public.recruiter_leads (id) on delete set null,
  company_name      text not null,
  reason            text not null,
  note              text,
  status            text not null default 'open' check (status in ('open', 'reviewed')),
  created_at        timestamptz not null default now()
);

-- Unlock in one step: never charges twice, never goes below zero
create or replace function public.unlock_candidate(p_recruiter uuid, p_candidate uuid, p_company text, p_label text)
returns table (unlocked boolean, charged boolean, credits int)
language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
  left_credits int;
begin
  insert into unlocks (recruiter_lead_id, candidate_lead_id, company_name, search_label)
  values (p_recruiter, p_candidate, p_company, p_label)
  on conflict (recruiter_lead_id, candidate_lead_id) do nothing
  returning id into new_id;
  if new_id is null then
    return query select true, false, (select r.credits from recruiter_leads r where r.id = p_recruiter);
    return;
  end if;
  update recruiter_leads r set credits = r.credits - 1 where r.id = p_recruiter and r.credits >= 1
  returning r.credits into left_credits;
  if not found then
    delete from unlocks where id = new_id;
    return query select false, false, (select r.credits from recruiter_leads r where r.id = p_recruiter);
    return;
  end if;
  insert into credit_ledger (recruiter_lead_id, delta, reason) values (p_recruiter, -1, 'unlock');
  return query select true, true, left_credits;
end $$;

-- Add (or take away) credits, with a ledger line
create or replace function public.add_credits(p_recruiter uuid, p_delta int, p_reason text, p_by text)
returns int
language plpgsql security definer set search_path = public as $$
declare
  left_credits int;
begin
  update recruiter_leads r set credits = greatest(0, r.credits + p_delta) where r.id = p_recruiter
  returning r.credits into left_credits;
  if not found then return null; end if;
  insert into credit_ledger (recruiter_lead_id, delta, reason, created_by) values (p_recruiter, p_delta, p_reason, p_by);
  return left_credits;
end $$;

create or replace function public.bump_job_views(p_job uuid)
returns void
language sql security definer set search_path = public as $$
  update jobs set views = views + 1 where id = p_job
$$;

-- Lock everything to the server's secret key
alter table public.jobs             enable row level security;
alter table public.job_applications enable row level security;
alter table public.job_reactions    enable row level security;
alter table public.unlocks          enable row level security;
alter table public.credit_ledger    enable row level security;
alter table public.spam_reports     enable row level security;
revoke all on public.jobs, public.job_applications, public.job_reactions, public.unlocks, public.credit_ledger, public.spam_reports
  from anon, authenticated;
revoke all on function public.unlock_candidate(uuid, uuid, text, text) from public, anon, authenticated;
revoke all on function public.add_credits(uuid, int, text, text) from public, anon, authenticated;
revoke all on function public.bump_job_views(uuid) from public, anon, authenticated;

grant usage on schema public to service_role;
grant select, insert, update, delete on
  public.jobs, public.job_applications, public.job_reactions, public.unlocks, public.credit_ledger, public.spam_reports
  to service_role;
grant usage, select on sequence public.credit_ledger_id_seq to service_role;
grant execute on function public.unlock_candidate(uuid, uuid, text, text) to service_role;
grant execute on function public.add_credits(uuid, int, text, text) to service_role;
grant execute on function public.bump_job_views(uuid) to service_role;
