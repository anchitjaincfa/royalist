import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { RoyaltySourceAdapter } from "@/lib/adapters/types";
import type {
  RoyaltySearchResult,
  AgentRunRecord,
  RoyaltySource,
  RoyaltyRecordStatus,
} from "@/lib/types";

/** Raw shape returned by the search_royalty_records RPC, before the
 *  `simulation: true` marker is attached. */
interface SearchRoyaltyRecordsRow {
  royalty_record_id: string;
  source: RoyaltySource;
  title: string;
  party_name: string;
  confidence_score: number;
  evidence_note: string;
  estimated_amount_cents: number;
  status: RoyaltyRecordStatus;
}

/**
 * Reads pre-seeded, versioned demo fixtures via the public Supabase RPCs.
 * This is the only adapter enabled in this app (see ROYALTY_ADAPTER_MODE).
 */
export class SimulatedAdapter implements RoyaltySourceAdapter {
  readonly mode = "simulated" as const;

  async searchUnclaimedRoyalties(query: string): Promise<RoyaltySearchResult[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .schema("royalist")
      .rpc("search_royalty_records", { p_query: query });

    if (error) throw error;

    return ((data ?? []) as SearchRoyaltyRecordsRow[]).map((row) => ({
      ...row,
      simulation: true as const,
    }));
  }

  /**
   * Uses the get_public_agent_trace RPC (not a direct table read) — the
   * underlying agent_runs/agent_run_steps tables are owner-only under RLS,
   * but /trace is a public demo page, so this narrow RPC (returning only
   * synthetic fixture data, exactly like search_royalty_records does)
   * exposes exactly what the trace viewer needs to both anonymous
   * visitors and the signed-in owner alike.
   */
  async getAgentTrace(caseId: string): Promise<AgentRunRecord | null> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .schema("royalist")
      .rpc("get_public_agent_trace", { p_case_id: caseId });

    if (error) throw error;
    if (!data) return null;

    return data as unknown as AgentRunRecord;
  }
}
