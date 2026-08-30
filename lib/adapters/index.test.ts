import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getRoyaltyAdapter } from "@/lib/adapters/index";
import { SimulatedAdapter } from "@/lib/adapters/simulated";
import { LiveAdapter } from "@/lib/adapters/live";

describe("getRoyaltyAdapter", () => {
  const original = process.env.ROYALTY_ADAPTER_MODE;

  afterEach(() => {
    process.env.ROYALTY_ADAPTER_MODE = original;
  });

  it("defaults to SimulatedAdapter when unset", () => {
    delete process.env.ROYALTY_ADAPTER_MODE;
    expect(getRoyaltyAdapter()).toBeInstanceOf(SimulatedAdapter);
  });

  it("defaults to SimulatedAdapter for any value other than 'live'", () => {
    process.env.ROYALTY_ADAPTER_MODE = "simulated";
    expect(getRoyaltyAdapter()).toBeInstanceOf(SimulatedAdapter);
  });

  it("returns LiveAdapter only when explicitly set to 'live', and it always throws", async () => {
    process.env.ROYALTY_ADAPTER_MODE = "live";
    const adapter = getRoyaltyAdapter();
    expect(adapter).toBeInstanceOf(LiveAdapter);
    await expect(adapter.searchUnclaimedRoyalties("x")).rejects.toThrow(
      "not implemented"
    );
  });
});
