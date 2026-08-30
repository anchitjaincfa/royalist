import type { CaseState } from "@/lib/types";

/** Ordered pipeline states shown as Kanban columns. `none` is excluded — it
 *  is a transient pre-lead marker, never a persisted projection state. */
export const CASE_STATES: CaseState[] = [
  "lead",
  "enriched",
  "attorney_referred",
  "docs_collected",
  "filed",
  "recovered_simulated",
  "closed_no_match",
];

export const STATE_LABELS: Record<CaseState, string> = {
  none: "None",
  lead: "Lead",
  enriched: "Enriched",
  attorney_referred: "Attorney Referred",
  docs_collected: "Docs Collected",
  filed: "Filed",
  recovered_simulated: "Recovered (Simulated)",
  closed_no_match: "Closed – No Match",
};
