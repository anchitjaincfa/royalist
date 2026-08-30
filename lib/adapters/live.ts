import type { RoyaltySourceAdapter } from "@/lib/adapters/types";

/**
 * NOT IMPLEMENTED. Royalist is a permanent simulation/demo, not a path to
 * an operational launch — real MLC/SoundExchange integration would involve
 * unresolved data-access, identity-verification, and claims-procedure
 * questions this project deliberately does not attempt to answer. This
 * class exists only so the adapter interface has a documented second
 * implementation shape; it is never instantiated by application code.
 */
export class LiveAdapter implements RoyaltySourceAdapter {
  readonly mode = "live" as const;

  async searchUnclaimedRoyalties(): Promise<never> {
    throw new Error(
      "LiveAdapter is not implemented. Royalist is a permanent simulation/demo."
    );
  }

  async getAgentTrace(): Promise<never> {
    throw new Error(
      "LiveAdapter is not implemented. Royalist is a permanent simulation/demo."
    );
  }
}
