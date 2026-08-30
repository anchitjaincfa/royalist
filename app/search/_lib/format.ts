import type { RoyaltySource, RoyaltyRecordStatus } from "@/lib/types";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

/** Formats integer cents (e.g. 842000) as a currency string (e.g. "$8,420.00"). */
export function formatCents(cents: number): string {
  return currencyFormatter.format(cents / 100);
}

const SOURCE_LABELS: Record<RoyaltySource, string> = {
  mlc_mechanical: "MLC — mechanical royalty",
  soundexchange_performance: "SoundExchange — performance royalty",
};

/**
 * Human label for a royalty source. Deliberately keeps the two sources
 * distinct — a mechanical-royalty match must never be presented as if it
 * proves a performance-royalty match, or vice versa.
 */
export function sourceLabel(source: RoyaltySource): string {
  return SOURCE_LABELS[source] ?? source;
}

const STATUS_LABELS: Record<RoyaltyRecordStatus, string> = {
  unclaimed: "Unclaimed (simulated)",
  matched: "Already matched (simulated)",
  expired_simulated: "Expired (simulated)",
};

export function statusLabel(status: RoyaltyRecordStatus): string {
  return STATUS_LABELS[status] ?? status;
}

/** Clamps a 0–1 confidence score into a whole-number percentage. */
export function confidencePercent(score: number): number {
  const pct = Math.round(score * 100);
  return Math.min(100, Math.max(0, pct));
}
