import type { AgentStepName } from "@/lib/types";

export interface StepMeta {
  /** Human-facing headline for the step, e.g. "Scanning unpaid-royalty source lists". */
  title: string;
  /** The underlying tool/step name, humanized for a small caption, e.g. "Firecrawl scrape". */
  technicalName: string;
  /** One-line explanation of what this (simulated) step represents. */
  description: string;
}

/** Canonical display order for the 4-step demo pipeline — fixed regardless of what
 *  order rows come back from the DB in, so the stepper is always complete and stable. */
export const STEP_ORDER: AgentStepName[] = [
  "firecrawl_scrape",
  "exa_enrich",
  "actec_lookup",
  "outreach_draft",
];

export const STEP_META: Record<AgentStepName, StepMeta> = {
  firecrawl_scrape: {
    title: "Scanning unpaid-royalty source lists",
    technicalName: "Firecrawl scrape",
    description:
      "Simulated crawl of public unpaid-royalty listings, matching entries against known parties.",
  },
  exa_enrich: {
    title: "Enriching contact & heir details",
    technicalName: "Exa enrich",
    description:
      "Simulated semantic search to identify a candidate heir and location for the matched party.",
  },
  actec_lookup: {
    title: "Finding a referral attorney",
    technicalName: "ACTEC lookup",
    description:
      "Simulated lookup against a demo probate-attorney directory, in the style of an ACTEC referral search.",
  },
  outreach_draft: {
    title: "Drafting outreach email",
    technicalName: "Outreach draft",
    description:
      "Simulated draft of an initial outreach message to the candidate heir. Fictional content — never sent.",
  },
};
