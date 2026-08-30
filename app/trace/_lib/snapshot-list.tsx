import { humanizeKey, formatSnapshotValue } from "@/app/trace/_lib/format";

/**
 * Renders a step's input/output JSON snapshot as a readable key-value list
 * instead of a raw JSON dump. Field names are humanized (snake_case ->
 * Title Case) and values are rendered as plain text.
 */
export function SnapshotList({
  title,
  snapshot,
}: {
  title: string;
  snapshot: Record<string, unknown>;
}) {
  const entries = Object.entries(snapshot);

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink)]/50">
        {title}
      </p>
      {entries.length === 0 ? (
        <p className="mt-1 text-sm text-[var(--color-ink)]/50">No data recorded.</p>
      ) : (
        <dl className="mt-1 space-y-1">
          {entries.map(([key, value]) => (
            <div key={key} className="flex flex-col gap-0.5 text-sm sm:flex-row sm:gap-2">
              <dt className="shrink-0 font-medium text-[var(--color-brass-dark)] sm:w-40">
                {humanizeKey(key)}
              </dt>
              <dd className="break-words text-[var(--color-ink)]/90">
                {formatSnapshotValue(value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
