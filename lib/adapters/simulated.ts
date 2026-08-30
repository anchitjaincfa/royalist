import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { RoyaltySourceAdapter } from "@/lib/adapters/types";
import type {
  RoyaltySearchResult,
  AgentRunRecord,
  AgentRunStepRecord,
} from "@/lib/types";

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

    return (data ?? []).map((row) => ({
      ...row,
      simulation: true as const,
    }));
  }

  async getAgentTrace(caseId: string): Promise<AgentRunRecord | null> {
    const supabase = await createSupabaseServerClient();
    const { data: run, error: runError } = await supabase
      .schema("royalist")
      .from("agent_runs")
      .select("*")
      .eq("case_id", caseId)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (runError) throw runError;
    if (!run) return null;

    const { data: steps, error: stepsError } = await supabase
      .schema("royalist")
      .from("agent_run_steps")
      .select("*")
      .eq("agent_run_id", run.id)
      .order("created_at", { ascending: true });

    if (stepsError) throw stepsError;

    return {
      ...run,
      steps: (steps ?? []) as AgentRunStepRecord[],
    } as AgentRunRecord;
  }
}
