-- InvOnly: invite codes, member referrals and email updates.
-- Run once in Supabase → SQL Editor, after 002_accounts_admin.sql.

-- Invite codes. Members get a few to share; admins can make more.
create table if not exists public.invite_codes (
  code          text primary key check (code ~ '^IO-[A-Z0-9]{4}$'),
  created_at    timestamptz not null default now(),
  -- the member who shares it (null for codes the team made)
  owner_lead_id uuid references public.candidate_leads (id) on delete cascade,
  created_by    text,
  max_uses      int not null default 1 check (max_uses between 1 and 1000),
  uses          int not null default 0,
  note          text
);
create index if not exists invite_codes_owner on public.invite_codes (owner_lead_id);

-- Who joined with which code
alter table public.candidate_leads
  add column if not exists referred_by_lead_id uuid references public.candidate_leads (id) on delete set null,
  -- Opted out of updates (sign-in codes and decisions are still sent)
  add column if not exists email_opt_out boolean not null default false;

-- Use a code once, atomically: true if it was valid and is now counted
create or replace function public.use_invite_code(p_code text, p_lead uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  owner uuid;
begin
  update public.invite_codes
     set uses = uses + 1
   where code = p_code and uses < max_uses
  returning owner_lead_id into owner;
  if not found then
    return false;
  end if;
  update public.candidate_leads
     set referred_by_lead_id = owner
   where id = p_lead and owner is not null and id <> owner;
  return true;
end;
$$;

-- Updates sent from the admin console
create table if not exists public.email_updates (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  sent_by     text not null,
  audience    text not null,
  subject     text not null,
  body        text not null,
  recipients  int not null default 0,
  failed      int not null default 0
);

-- Same rules as the other tables: only the server's secret key can read or write
alter table public.invite_codes  enable row level security;
alter table public.email_updates enable row level security;
revoke all on public.invite_codes, public.email_updates from anon, authenticated;
revoke all on function public.use_invite_code(text, uuid) from public, anon, authenticated;

grant usage on schema public to service_role;
grant select, insert, update, delete on public.invite_codes, public.email_updates to service_role;
grant execute on function public.use_invite_code(text, uuid) to service_role;
