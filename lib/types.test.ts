import { describe, it, expect } from "vitest";
import { FEE_RATE, INDUSTRY_FEE_RATE } from "@/lib/types";

describe("revenue-model constants", () => {
  it("Royalist's simulated fee is 15%, half the illustrative industry rate", () => {
    expect(FEE_RATE).toBe(0.15);
    expect(INDUSTRY_FEE_RATE).toBe(0.3);
    expect(FEE_RATE).toBeLessThan(INDUSTRY_FEE_RATE);
  });
});
