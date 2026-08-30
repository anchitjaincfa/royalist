-- Royalist schema: a simulated royalty-rights casework sandbox.
-- All business data is demo/fictional (is_demo_data = true everywhere).
-- Event-sourced case pipeline: case_events is append-only and immutable;
-- case_state_projection is a rebuildable read model maintained only by the
-- fn_apply_case_event trigger (never written directly by application code).

create schema if not exists royalist;

-- ---------------------------------------------------------------------------
-- Reference / identity tables
-- ---------------------------------------------------------------------------

create table royalist.app_admins (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table royalist.works (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  writers text[] not null default '{}',
  iswc_fake text,
  is_demo_data boolean not null default true,
  created_at timestamptz not null default now()
);

create table royalist.recordings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist_name text not null,
  isrc_fake text,
  work_id uuid references royalist.works(id) on delete set null,
  is_demo_data boolean not null default true,
  created_at timestamptz not null default now()
);

create table royalist.parties (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  aliases text[] not null default '{}',
  party_type text not null check (party_type in ('writer','heir','performer','publisher','attorney')),
  is_demo_data boolean not null default true,
  created_at timestamptz not null default now()
);

create table royalist.royalty_records (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('mlc_mechanical','soundexchange_performance')),
  work_id uuid references royalist.works(id) on delete cascade,
  recording_id uuid references royalist.recordings(id) on delete cascade,
  claimed_by_party_id uuid references royalist.parties(id) on delete set null,
  estimated_amount_cents integer not null check (estimated_amount_cents >= 0),
  status text not null check (status in ('unclaimed','matched','expired_simulated')) default 'unclaimed',
  is_demo_data boolean not null default true,
  created_at timestamptz not null default now(),
  constraint royalty_records_source_link check (
    (source = 'mlc_mechanical' and work_id is not null and recording_id is null) or
    (source = 'soundexchange_performance' and recording_id is not null and work_id is null)
  )
);

create table royalist.match_candidates (
  id uuid primary key default gen_random_uuid(),
  search_query text not null,
  royalty_record_id uuid not null references royalist.royalty_records(id) on delete cascade,
  party_id uuid not null references royalist.parties(id) on delete cascade,
  confidence_score numeric(3,2) not null check (confidence_score >= 0 and confidence_score <= 1),
  evidence_note text not null,
  created_at timestamptz not null default now()
);

create table royalist.attorneys (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  firm text not null,
  city text not null,
  state text not null,
  is_demo_data boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Event-sourced case pipeline
-- ---------------------------------------------------------------------------

create table royalist.cases (
  id uuid primary key default gen_random_uuid(),
  subject_party_id uuid references royalist.parties(id) on delete set null,
  created_at timestamptz not null default now()
);

create table royalist.case_transitions (
  from_state text not null,
  to_state text not null,
  unique (from_state, to_state)
);

insert into royalist.case_transitions (from_state, to_state) values
  ('none','lead'),
  ('lead','enriched'),
  ('enriched','attorney_referred'),
  ('attorney_referred','docs_collected'),
  ('docs_collected','filed'),
  ('filed','recovered_simulated'),
  ('lead','closed_no_match'),
  ('enriched','closed_no_match'),
  ('attorney_referred','closed_no_match'),
  ('docs_collected','closed_no_match');

-- case_events: append-only audit log. case_version is allocated by the
-- fn_apply_case_event trigger under an advisory lock, NOT by client code —
-- it is the authoritative per-case replay order. The bigserial id is only a
-- globally-unique event id and must never be used to infer ordering across
-- cases or trusted as per-case order on its own.
create table royalist.case_events (
  id bigserial primary key,
  case_id uuid not null references royalist.cases(id) on delete cascade,
  event_type text not null,
  from_state text not null,
  to_state text not null,
  case_version integer,
  actor text not null default 'system',
  payload jsonb not null default '{}'::jsonb,
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  unique (case_id, case_version)
);

-- case_state_projection: rebuildable read model, single-writer (the trigger
-- function below). Application code must never write to this table directly.
create table royalist.case_state_projection (
  case_id uuid primary key references royalist.cases(id) on delete cascade,
  current_state text not null,
  case_version integer not null,
  updated_at timestamptz not null default now()
);

create or replace function royalist.fn_apply_case_event()
returns trigger
language plpgsql
security definer
set search_path = royalist, pg_temp
as $$
declare
  v_current_state text;
  v_current_version integer;
  v_next_version integer;
  v_valid boolean;
begin
  -- Serialize ALL event applications for this case (including the very
  -- first / genesis event, where the projection row does not exist yet and
  -- "select ... for update" below has nothing to lock).
  perform pg_advisory_xact_lock(hashtextextended(new.case_id::text, 0));

  select current_state, case_version into v_current_state, v_current_version
  from royalist.case_state_projection
  where case_id = new.case_id
  for update;

  if not found then
    if new.from_state <> 'none' then
      raise exception 'first event for case % must have from_state=none, got %', new.case_id, new.from_state;
    end if;
    v_current_state := 'none';
    v_current_version := 0;
  else
    if new.from_state <> v_current_state then
      raise exception 'stale from_state for case %: expected %, got %', new.case_id, v_current_state, new.from_state;
    end if;
  end if;

  select exists(
    select 1 from royalist.case_transitions t
    where t.from_state = new.from_state and t.to_state = new.to_state
  ) into v_valid;

  if not v_valid then
    raise exception 'invalid transition % -> % for case %', new.from_state, new.to_state, new.case_id;
  end if;

  v_next_version := v_current_version + 1;
  new.case_version := v_next_version;

  insert into royalist.case_state_projection (case_id, current_state, case_version, updated_at)
  values (new.case_id, new.to_state, v_next_version, now())
  on conflict (case_id)
  do update set current_state = excluded.current_state,
                case_version = excluded.case_version,
                updated_at = excluded.updated_at;

  return new;
end;
$$;

create trigger trg_case_events_apply
before insert on royalist.case_events
for each row execute function royalist.fn_apply_case_event();

-- Defense in depth: even the service role should not update/delete history.
revoke update, delete on royalist.case_events from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Agent-trace tables (simulated pipeline runs, immutable)
-- ---------------------------------------------------------------------------

create table royalist.agent_runs (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references royalist.cases(id) on delete cascade,
  adapter_mode text not null check (adapter_mode in ('simulated','live')) default 'simulated',
  fixture_version text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  outcome text
);

create table royalist.agent_run_steps (
  id uuid primary key default gen_random_uuid(),
  agent_run_id uuid not null references royalist.agent_runs(id) on delete cascade,
  step_name text not null check (step_name in ('firecrawl_scrape','exa_enrich','actec_lookup','outreach_draft')),
  status text not null check (status in ('pending','ok','error')),
  input_snapshot jsonb not null default '{}'::jsonb,
  output_snapshot jsonb not null default '{}'::jsonb,
  confidence numeric(3,2),
  error text,
  retried_from uuid references royalist.agent_run_steps(id),
  created_at timestamptz not null default now()
);

revoke update, delete on royalist.agent_run_steps from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Waitlist (the ONLY table holding real-world PII; inserts happen only via a
-- server-side Next.js route using the service-role key — anon has no direct
-- insert grant, see grants section below)
-- ---------------------------------------------------------------------------

create table royalist.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  consent_at timestamptz not null default now(),
  source text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security: default deny. Owner (app_admins) gets full access via
-- policy; anon/authenticated get NOTHING at the table level — public reads go
-- exclusively through the SECURITY DEFINER RPC below, which self-filters to
-- is_demo_data = true regardless of caller.
-- ---------------------------------------------------------------------------

alter table royalist.app_admins enable row level security;
alter table royalist.works enable row level security;
alter table royalist.recordings enable row level security;
alter table royalist.parties enable row level security;
alter table royalist.royalty_records enable row level security;
alter table royalist.match_candidates enable row level security;
alter table royalist.attorneys enable row level security;
alter table royalist.cases enable row level security;
alter table royalist.case_transitions enable row level security;
alter table royalist.case_events enable row level security;
alter table royalist.case_state_projection enable row level security;
alter table royalist.agent_runs enable row level security;
alter table royalist.agent_run_steps enable row level security;
alter table royalist.waitlist_signups enable row level security;

create policy owner_full_access on royalist.works
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.recordings
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.parties
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.royalty_records
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.match_candidates
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.attorneys
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.cases
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.case_events
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.case_state_projection
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.agent_runs
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.agent_run_steps
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));
create policy owner_full_access on royalist.waitlist_signups
  for all using (auth.uid() in (select id from royalist.app_admins))
  with check (auth.uid() in (select id from royalist.app_admins));

-- No policies at all for anon/authenticated on app_admins or case_transitions
-- (reference table; readable only via RPC/service role).

-- ---------------------------------------------------------------------------
-- Public search RPC: the ONLY read path for anonymous visitors. Runs as a
-- SECURITY DEFINER function so it works with zero direct table grants to
-- anon, but self-filters to is_demo_data = true so it can never leak
-- anything beyond the intentionally-public synthetic dataset.
-- ---------------------------------------------------------------------------

create or replace function royalist.search_royalty_records(p_query text)
returns table (
  royalty_record_id uuid,
  source text,
  title text,
  party_name text,
  confidence_score numeric,
  evidence_note text,
  estimated_amount_cents integer,
  status text
)
language sql
security definer
stable
set search_path = royalist, pg_temp
as $$
  select
    rr.id as royalty_record_id,
    rr.source,
    coalesce(w.title, rec.title) as title,
    p.name as party_name,
    mc.confidence_score,
    mc.evidence_note,
    rr.estimated_amount_cents,
    rr.status
  from royalist.match_candidates mc
  join royalist.royalty_records rr on rr.id = mc.royalty_record_id
  join royalist.parties p on p.id = mc.party_id
  left join royalist.works w on w.id = rr.work_id
  left join royalist.recordings rec on rec.id = rr.recording_id
  where rr.is_demo_data = true
    and p.is_demo_data = true
    and (
      p.name ilike '%' || p_query || '%'
      or exists (select 1 from unnest(p.aliases) a where a ilike '%' || p_query || '%')
    )
  order by mc.confidence_score desc
  limit 25;
$$;

grant usage on schema royalist to anon, authenticated;
grant execute on function royalist.search_royalty_records(text) to anon, authenticated;

-- Public demo attorney directory RPC (no PII, safe to expose broadly).
create or replace function royalist.list_demo_attorneys()
returns table (id uuid, name text, firm text, city text, state text)
language sql
security definer
stable
set search_path = royalist, pg_temp
as $$
  select id, name, firm, city, state
  from royalist.attorneys
  where is_demo_data = true
  order by city;
$$;

grant execute on function royalist.list_demo_attorneys() to anon, authenticated;
