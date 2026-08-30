import { SimulatedAdapter } from "@/lib/adapters/simulated";
import { LiveAdapter } from "@/lib/adapters/live";
import type { RoyaltySourceAdapter } from "@/lib/adapters/types";

/**
 * Single source of truth for which adapter is active. Always "simulated"
 * unless ROYALTY_ADAPTER_MODE=live is explicitly set — which it never
 * should be, since LiveAdapter always throws. This exists so a real
 * integration would be a config flip plus a real implementation, not a
 * rewrite of every call site — without claiming that flip is trivial.
 */
export function getRoyaltyAdapter(): RoyaltySourceAdapter {
  const mode = process.env.ROYALTY_ADAPTER_MODE ?? "simulated";
  return mode === "live" ? new LiveAdapter() : new SimulatedAdapter();
}
