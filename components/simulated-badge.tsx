/**
 * Persistent visual marker that MUST wrap every dollar amount, match card,
 * agent-trace step, dashboard KPI, and exported artifact in this app. This
 * is a load-bearing product-safety primitive, not decoration — see the
 * plan's "simulation boundary" requirement.
 */
export function SimulatedBadge({
  className = "",
  label = "SIMULATED",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-[var(--color-simulated)] bg-red-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--color-simulated)] ${className}`}
    >
      <svg viewBox="0 0 8 8" className="h-1.5 w-1.5 fill-current">
        <circle cx="4" cy="4" r="4" />
      </svg>
      {label}
    </span>
  );
}
