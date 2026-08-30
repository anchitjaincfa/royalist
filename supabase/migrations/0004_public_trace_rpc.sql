-- Public agent-trace RPCs: /trace is meant to be a public demo page, but
-- cases/agent_runs/agent_run_steps are owner-only under RLS. Since every
-- row in this app is synthetic demo data anyway, expose a narrow read path
-- for the trace viewer the same way search_royalty_records/list_demo_attorneys
-- already expose the rest of the demo dataset.

create or replace function royalist.get_demo_trace_case_id()
returns uuid
language sql
security definer
stable
set search_path = royalist, pg_temp
as $$
  select case_id
  from royalist.agent_runs
  where outcome = 'ok'
  order by started_at asc
  limit 1;
$$;

grant execute on function royalist.get_demo_trace_case_id() to anon, authenticated;

create or replace function royalist.get_public_agent_trace(p_case_id uuid)
returns jsonb
language sql
security definer
stable
set search_path = royalist, pg_temp
as $$
  select jsonb_build_object(
    'id', r.id,
    'case_id', r.case_id,
    'adapter_mode', r.adapter_mode,
    'fixture_version', r.fixture_version,
    'started_at', r.started_at,
    'completed_at', r.completed_at,
    'outcome', r.outcome,
    'steps', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'id', s.id,
            'agent_run_id', s.agent_run_id,
            'step_name', s.step_name,
            'status', s.status,
            'input_snapshot', s.input_snapshot,
            'output_snapshot', s.output_snapshot,
            'confidence', s.confidence,
            'error', s.error,
            'created_at', s.created_at
          )
          order by s.created_at asc
        )
        from royalist.agent_run_steps s
        where s.agent_run_id = r.id
      ),
      '[]'::jsonb
    )
  )
  from royalist.agent_runs r
  where r.case_id = p_case_id
  order by r.started_at desc
  limit 1;
$$;

grant execute on function royalist.get_public_agent_trace(uuid) to anon, authenticated;
