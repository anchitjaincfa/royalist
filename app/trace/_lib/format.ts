/**
 * Pure display-formatting helpers for the agent-trace page. No `any` —
 * snapshot fields are `Record<string, unknown>` per lib/types.ts, so every
 * accessor here narrows explicitly before rendering.
 */

/** Turns a snake_case JSON key into a readable label, e.g. "row_fixture_id" -> "Row Fixture ID". */
export function humanizeKey(key: string): string {
  return key
    .split("_")
    .filter(Boolean)
    .map((word) =>
      word.toLowerCase() === "id" ? "ID" : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
}

/** Renders an arbitrary JSON snapshot value as a short display string. */
export function formatSnapshotValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return JSON.stringify(value);
}

/** Confidence is stored 0..1 (numeric(3,2) in Postgres); render as a rounded percentage. */
export function formatConfidence(confidence: number | null): string {
  if (confidence === null || Number.isNaN(confidence)) return "—";
  return `${Math.round(confidence * 100)}%`;
}

export function formatTimestamp(value: string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

/** Extracts a string field from a JSON snapshot object without resorting to `any`. */
export function getStringField(
  snapshot: Record<string, unknown>,
  key: string
): string | undefined {
  const value = snapshot[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
