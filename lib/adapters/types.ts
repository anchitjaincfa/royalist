import type { RoyaltySearchResult, AgentRunRecord } from "@/lib/types";

/**
 * Contract for a royalty-source pipeline. `SimulatedAdapter` (the only
 * enabled implementation) reads pre-seeded, versioned demo fixtures from
 * Supabase. `LiveAdapter` is a documented stub only — this project is a
 * permanent simulation/demo, not a path to an operational launch, and no
 * code or copy anywhere should claim a real integration is imminent or
 * straightforward.
 */
export interface RoyaltySourceAdapter {
  readonly mode: "simulated" | "live";
  searchUnclaimedRoyalties(query: string): Promise<RoyaltySearchResult[]>;
  getAgentTrace(caseId: string): Promise<AgentRunRecord | null>;
}
