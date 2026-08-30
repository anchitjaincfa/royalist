"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { FEE_RATE, INDUSTRY_FEE_RATE } from "@/lib/types";
import { SimulatedBadge } from "@/components/simulated-badge";
import { formatUsd } from "@/app/ops/_lib/format";

/**
 * Client-side illustrative fee calculator. Purely arithmetic on FEE_RATE /
 * INDUSTRY_FEE_RATE — no network call, no live quote. Every dollar output
 * carries a SimulatedBadge per the simulation-boundary requirement.
 */
export function RevenueCalculator() {
  const [amountInput, setAmountInput] = useState("10000");

  const amount = useMemo(() => {
    const parsed = Number(amountInput);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [amountInput]);

  const royalistFee = amount * FEE_RATE;
  const industryFee = amount * INDUSTRY_FEE_RATE;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setAmountInput(event.target.value);
  }

  return (
    <section className="rounded-lg border border-black/10 bg-white/60 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="font-serif text-lg font-semibold text-[var(--color-brass-dark)]">
          Fee Calculator
        </h2>
        <SimulatedBadge label="ILLUSTRATIVE" />
      </div>
      <p className="mb-4 text-xs text-[var(--color-ink)]/70">
        Illustrative math only — not a live quote. Enter an estimated recovery amount to compare
        Royalist&rsquo;s simulated {(FEE_RATE * 100).toFixed(0)}% fee against an illustrative{" "}
        {(INDUSTRY_FEE_RATE * 100).toFixed(0)}% industry-standard fee.
      </p>
      <label className="mb-4 block text-sm">
        Estimated recovery amount (USD)
        <input
          type="number"
          min="0"
          step="100"
          inputMode="decimal"
          value={amountInput}
          onChange={handleChange}
          className="mt-1 block w-full rounded border border-black/20 bg-white px-3 py-2 text-sm text-[var(--color-ink)]"
        />
      </label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded border border-[var(--color-brass)]/40 bg-[var(--color-parchment)] p-3">
          <div className="text-xs uppercase tracking-wide text-[var(--color-brass-dark)]">
            Royalist fee ({(FEE_RATE * 100).toFixed(0)}%)
          </div>
          <div className="mt-1 flex items-center gap-2 text-xl font-semibold">
            {formatUsd(royalistFee)}
            <SimulatedBadge />
          </div>
        </div>
        <div className="rounded border border-black/10 bg-black/5 p-3">
          <div className="text-xs uppercase tracking-wide text-[var(--color-ink)]/70">
            Industry-standard fee ({(INDUSTRY_FEE_RATE * 100).toFixed(0)}%)
          </div>
          <div className="mt-1 flex items-center gap-2 text-xl font-semibold">
            {formatUsd(industryFee)}
            <SimulatedBadge label="ILLUSTRATIVE" />
          </div>
        </div>
      </div>
    </section>
  );
}
