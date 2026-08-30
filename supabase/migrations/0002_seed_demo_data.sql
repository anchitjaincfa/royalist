-- Fictional composite catalog + demo royalty pool. Every record here is
-- synthetic (is_demo_data defaults to true). None of these names, works,
-- or amounts represent real people, real recordings, or real royalties.
-- Applied live via the Supabase MCP execute_sql tool; kept here as the
-- source-of-truth record of what was seeded.

do $$
declare
  w1 uuid; w2 uuid; w3 uuid;
  r1 uuid; r2 uuid;
  p_writer uuid; p_heir uuid; p_performer uuid; p_publisher uuid;
  rr1 uuid; rr2 uuid; rr3 uuid; rr4 uuid; rr5 uuid;
  case_a uuid; case_b uuid;
  run_a uuid;
begin
  insert into royalist.works (title, writers, iswc_fake) values
    ('Delta Session (Midnight Take)', array['R. Weller','M. Okafor'], 'T-DEMO-000111222') returning id into w1;
  insert into royalist.works (title, writers, iswc_fake) values
    ('Gravel Road Blues', array['R. Weller'], 'T-DEMO-000333444') returning id into w2;
  insert into royalist.works (title, writers, iswc_fake) values
    ('Harvest Moon Serenade', array['R. Weller'], 'T-DEMO-000555666') returning id into w3;

  insert into royalist.recordings (title, artist_name, isrc_fake, work_id) values
    ('Delta Session (Midnight Take) — Live at the Levee', 'The Gravel Road Trio', 'US-DEMO-26-00001', w1) returning id into r1;
  insert into royalist.recordings (title, artist_name, isrc_fake, work_id) values
    ('Gravel Road Blues — Studio Cut', 'The Gravel Road Trio', 'US-DEMO-26-00002', w2) returning id into r2;

  insert into royalist.parties (name, aliases, party_type) values
    ('R. Weller', array['Robert Weller','R.W.'], 'writer') returning id into p_writer;
  insert into royalist.parties (name, aliases, party_type) values
    ('J. Weller', array['Janice Weller','Weller heir'], 'heir') returning id into p_heir;
  insert into royalist.parties (name, aliases, party_type) values
    ('The Gravel Road Trio', array['Gravel Road Trio','Gravel Road'], 'performer') returning id into p_performer;
  insert into royalist.parties (name, aliases, party_type) values
    ('Crescent Fold Publishing (Demo)', array['Crescent Fold'], 'publisher') returning id into p_publisher;

  insert into royalist.royalty_records (source, work_id, estimated_amount_cents, status) values
    ('mlc_mechanical', w1, 842000, 'unclaimed') returning id into rr1;
  insert into royalist.royalty_records (source, work_id, estimated_amount_cents, status) values
    ('mlc_mechanical', w2, 356000, 'unclaimed') returning id into rr2;
  insert into royalist.royalty_records (source, recording_id, estimated_amount_cents, status) values
    ('soundexchange_performance', r1, 214000, 'unclaimed') returning id into rr3;
  insert into royalist.royalty_records (source, work_id, claimed_by_party_id, estimated_amount_cents, status) values
    ('mlc_mechanical', w3, p_publisher, 118000, 'matched') returning id into rr4;
  insert into royalist.royalty_records (source, recording_id, estimated_amount_cents, status) values
    ('soundexchange_performance', r2, 97000, 'expired_simulated') returning id into rr5;

  insert into royalist.match_candidates (search_query, royalty_record_id, party_id, confidence_score, evidence_note) values
    ('weller', rr1, p_writer, 0.94, 'Writer credit "R. Weller" on musical work matches MLC mechanical claim writer field exactly. (SIMULATED fixture — not a real MLC record.)'),
    ('weller', rr2, p_writer, 0.88, 'Writer credit "R. Weller" matches; single-writer work, high confidence. (SIMULATED fixture.)'),
    ('weller', rr3, p_heir, 0.61, 'Recording writer credit partially matches; heir relationship inferred from a fictional genealogy fixture, not verified. (SIMULATED fixture.)'),
    ('gravel road trio', rr3, p_performer, 0.97, 'Exact performer name match on sound recording. (SIMULATED fixture.)'),
    ('gravel road trio', rr5, p_performer, 0.90, 'Exact performer name match; record shown as expired_simulated to illustrate the 3-year reversion concept. (SIMULATED fixture.)');

  insert into royalist.attorneys (name, firm, city, state) values
    ('A. Ferris, Esq.', 'Ferris Estate & Probate Group (Demo)', 'Nashville', 'TN'),
    ('D. Okonkwo-Lane, Esq.', 'Bluff City Probate Partners (Demo)', 'Memphis', 'TN'),
    ('S. Marchetti, Esq.', 'Peachtree Estates Law (Demo)', 'Atlanta', 'GA');

  insert into royalist.cases (subject_party_id) values (p_heir) returning id into case_a;
  insert into royalist.case_events (case_id, event_type, from_state, to_state, actor, payload) values
    (case_a, 'case_created', 'none', 'lead', 'system', jsonb_build_object('note','Synthetic lead from demo search fixture'));
  insert into royalist.case_events (case_id, event_type, from_state, to_state, actor, payload) values
    (case_a, 'enrichment_complete', 'lead', 'enriched', 'agent', jsonb_build_object('note','Simulated Exa-style enrichment identified heir contact fixture'));
  insert into royalist.case_events (case_id, event_type, from_state, to_state, actor, payload) values
    (case_a, 'attorney_referred', 'enriched', 'attorney_referred', 'agent', jsonb_build_object('attorney','A. Ferris, Esq. (Demo)'));
  insert into royalist.case_events (case_id, event_type, from_state, to_state, actor, payload) values
    (case_a, 'docs_collected', 'attorney_referred', 'docs_collected', 'owner', jsonb_build_object('note','Simulated document checklist completed'));
  insert into royalist.case_events (case_id, event_type, from_state, to_state, actor, payload) values
    (case_a, 'filed', 'docs_collected', 'filed', 'owner', jsonb_build_object('note','Simulated claim filing'));
  insert into royalist.case_events (case_id, event_type, from_state, to_state, actor, payload) values
    (case_a, 'recovered', 'filed', 'recovered_simulated', 'owner', jsonb_build_object('recovered_amount_cents', 842000, 'fee_amount_cents', 126300));

  insert into royalist.cases (subject_party_id) values (p_performer) returning id into case_b;
  insert into royalist.case_events (case_id, event_type, from_state, to_state, actor, payload) values
    (case_b, 'case_created', 'none', 'lead', 'system', jsonb_build_object('note','Synthetic lead from demo search fixture'));
  insert into royalist.case_events (case_id, event_type, from_state, to_state, actor, payload) values
    (case_b, 'enrichment_complete', 'lead', 'enriched', 'agent', jsonb_build_object('note','Simulated enrichment in progress'));

  insert into royalist.agent_runs (case_id, adapter_mode, fixture_version, completed_at, outcome) values
    (case_a, 'simulated', 'v1', now(), 'ok') returning id into run_a;

  insert into royalist.agent_run_steps (agent_run_id, step_name, status, input_snapshot, output_snapshot, confidence) values
    (run_a, 'firecrawl_scrape', 'ok',
     jsonb_build_object('source_list_fixture','soundexchange_unpaid_list_v1.json'),
     jsonb_build_object('matched_name','R. Weller','row_fixture_id','SX-DEMO-0042'),
     0.99);
  insert into royalist.agent_run_steps (agent_run_id, step_name, status, input_snapshot, output_snapshot, confidence) values
    (run_a, 'exa_enrich', 'ok',
     jsonb_build_object('query','R. Weller songwriter heir'),
     jsonb_build_object('heir_candidate','J. Weller','location_fixture','Nashville, TN (SIMULATED)'),
     0.72);
  insert into royalist.agent_run_steps (agent_run_id, step_name, status, input_snapshot, output_snapshot, confidence) values
    (run_a, 'actec_lookup', 'ok',
     jsonb_build_object('region','Nashville, TN'),
     jsonb_build_object('attorney_fixture','A. Ferris, Esq. (Demo)'),
     0.85);
  insert into royalist.agent_run_steps (agent_run_id, step_name, status, input_snapshot, output_snapshot, confidence) values
    (run_a, 'outreach_draft', 'ok',
     jsonb_build_object('template','free_estate_search_offer'),
     jsonb_build_object('draft_subject','[FICTIONAL — DO NOT SEND] Free royalty search for the Weller estate',
                         'draft_body','[FICTIONAL — DO NOT SEND] This is a SIMULATED outreach draft generated for demonstration only. It does not represent a real client, a real estate, or a real royalty claim, and must never be sent. Contact fields use reserved example.com addresses.',
                         'reply_to_fixture','demo-outreach@example.com'),
     0.65);
end $$;
