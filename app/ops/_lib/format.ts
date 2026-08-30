const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** Formats an integer cents amount (e.g. payload.fee_amount_cents) as USD. */
export function formatCentsAsUsd(cents: number): string {
  return usdFormatter.format(cents / 100);
}

/** Formats a plain dollar amount (already in dollars, not cents) as USD. */
export function formatUsd(amount: number): string {
  return usdFormatter.format(amount);
}
