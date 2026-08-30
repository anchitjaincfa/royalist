// Shared domain types for Royalist. These mirror the `royalist` Postgres
// schema (see supabase/migrations/0001_schema.sql) and are the frozen
// contract every feature route builds against.

export type RoyaltySource = "mlc_mechanical" | "soundexchange_performance";

export type RoyaltyRecordStatus = "unclaimed" | "matched" | "expired_simulated";

export type CaseState =
  | "none"
  | "lead"
  | "enriched"
  | "attorney_referred"
  | "docs_collected"
  | "filed"
  | "recovered_simulated"
  | "closed_no_match";

export type AgentStepName =
  | "firecrawl_scrape"
  | "exa_enrich"
  | "actec_lookup"
  | "outreach_draft";

export type AgentStepStatus = "pending" | "ok" | "error";

/** Result row from the `royalist.search_royalty_records` RPC. Always demo data. */
export interface RoyaltySearchResult {
  royalty_record_id: string;
  source: RoyaltySource;
  title: string;
  party_name: string;
  confidence_score: number;
  evidence_note: string;
  estimated_amount_cents: number;
  status: RoyaltyRecordStatus;
  /** Always true. Carried in the payload (not just UI copy) per the
   *  simulation-boundary design — every consumer of this type must be able
   *  to tell, from the data alone, that this is not a real claim. */
  simulation: true;
}

/** Result row from the `royalist.list_demo_attorneys` RPC. */
export interface DemoAttorney {
  id: string;
  name: string;
  firm: string;
  city: string;
  state: string;
}

export interface CaseEventRecord {
  id: number;
  case_id: string;
  event_type: string;
  from_state: CaseState;
  to_state: CaseState;
  case_version: number;
  actor: string;
  payload: Record<string, unknown>;
  created_at: string;
}

export interface CaseStateProjectionRecord {
  case_id: string;
  current_state: CaseState;
  case_version: number;
  updated_at: string;
}

export interface AgentRunStepRecord {
  id: string;
  agent_run_id: string;
  step_name: AgentStepName;
  status: AgentStepStatus;
  input_snapshot: Record<string, unknown>;
  output_snapshot: Record<string, unknown>;
  confidence: number | null;
  error: string | null;
  created_at: string;
}

export interface AgentRunRecord {
  id: string;
  case_id: string;
  adapter_mode: "simulated" | "live";
  fixture_version: string;
  started_at: string;
  completed_at: string | null;
  outcome: string | null;
  steps: AgentRunStepRecord[];
}

/** Revenue-model constants shown throughout the app. Simulated math only. */
export const FEE_RATE = 0.15;
export const INDUSTRY_FEE_RATE = 0.3;
