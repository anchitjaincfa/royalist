import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { SimulatedBadge } from "@/components/simulated-badge";
import { formatCentsAsUsd } from "@/app/ops/_lib/format";
import { STATE_LABELS } from "@/app/ops/_lib/case-state";
import type { CaseEventRecord, CaseState } from "@/lib/types";

export const dynamic = "force-dynamic";

interface CaseRow {
  id: string;
  subject_party_id: string | null;
  created_at: string;
}

interface PartyRow {
  id: string;
  name: string;
  aliases: string[];
  party_type: string;
}

interface ProjectionRow {
  case_id: string;
  current_state: CaseState;
  case_version: number;
  updated_at: string;
}

/** Keys in an event payload that represent dollar amounts in cents. */
function isCentsAmountKey(key: string): boolean {
  return /_cents$/i.test(key);
}

function PayloadDetails({ payload }: { payload: Record<string, unknown> }) {
  const entries = Object.entries(payload);
  if (entries.length === 0) {
    return <p className="text-xs text-[var(--color-ink)]/50">No additional detail.</p>;
  }

  return (
    <dl className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
      {entries.map(([key, value]) => {
        const numericValue = typeof value === "number" ? value : Number(value);
        const showAsCurrency = isCentsAmountKey(key) && Number.isFinite(numericValue);

        return (
          <div key={key} className="flex flex-wrap items-center gap-1.5">
            <dt className="font-medium text-[var(--color-ink)]/70">{key}:</dt>
            <dd className="flex items-center gap-1.5 break-all">
              {showAsCurrency ? (
                <>
                  {formatCentsAsUsd(numericValue)}
                  <SimulatedBadge />
                </>
              ) : typeof value === "string" ? (
                value
              ) : (
                JSON.stringify(value)
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: caseId } = await params;

  const admin = await requireAdmin();
  if (!admin) redirect("/ops/sign-in");

  const supabase = createSupabaseServiceRoleClient();

  const { data: caseData } = await supabase
    .schema("royalist")
    .from("cases")
    .select("id, subject_party_id, created_at")
    .eq("id", caseId)
    .maybeSingle();

  const caseRow = caseData as CaseRow | null;
  if (!caseRow) notFound();

  const [partyResult, projectionResult, eventsResult] = await Promise.all([
    caseRow.subject_party_id
      ? supabase
          .schema("royalist")
          .from("parties")
          .select("id, name, aliases, party_type")
          .eq("id", caseRow.subject_party_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .schema("royalist")
      .from("case_state_projection")
      .select("case_id, current_state, case_version, updated_at")
      .eq("case_id", caseId)
      .maybeSingle(),
    supabase
      .schema("royalist")
      .from("case_events")
      .select("*")
      .eq("case_id", caseId)
      .order("case_version", { ascending: true }),
  ]);

  const party = partyResult.data as PartyRow | null;
  const projection = projectionResult.data as ProjectionRow | null;
  const events = (eventsResult.data ?? []) as CaseEventRecord[];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Link
        href="/ops"
        className="mb-6 inline-block text-sm text-[var(--color-brass-dark)] hover:underline"
      >
        ← Back to dashboard
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--color-brass-dark)]">
            {party?.name ?? "Unknown subject"}
          </h1>
          <p className="mt-1 text-xs text-[var(--color-ink)]/60">Case {caseRow.id}</p>
        </div>
        <Link
          href={`/trace?caseId=${caseRow.id}`}
          className="rounded border border-[var(--color-brass)] px-3 py-1.5 text-sm text-[var(--color-brass-dark)] hover:bg-[var(--color-brass)]/10"
        >
          View agent trace →
        </Link>
      </div>

      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-black/10 bg-white/60 p-4">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-ink)]/70">
            Subject party
          </h2>
          {party ? (
            <dl className="space-y-1 text-sm">
              <div>
                <dt className="inline text-[var(--color-ink)]/60">Name: </dt>
                <dd className="inline font-medium">{party.name}</dd>
              </div>
              <div>
                <dt className="inline text-[var(--color-ink)]/60">Type: </dt>
                <dd className="inline">{party.party_type}</dd>
              </div>
              {party.aliases.length > 0 ? (
                <div>
                  <dt className="inline text-[var(--color-ink)]/60">Aliases: </dt>
                  <dd className="inline">{party.aliases.join(", ")}</dd>
                </div>
              ) : null}
            </dl>
          ) : (
            <p className="text-sm text-[var(--color-ink)]/50">No subject party linked.</p>
          )}
        </div>

        <div className="rounded-lg border border-black/10 bg-white/60 p-4">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-ink)]/70">
            Current state
          </h2>
          {projection ? (
            <dl className="space-y-1 text-sm">
              <div>
                <dt className="inline text-[var(--color-ink)]/60">State: </dt>
                <dd className="inline font-medium">{STATE_LABELS[projection.current_state]}</dd>
              </div>
              <div>
                <dt className="inline text-[var(--color-ink)]/60">Version: </dt>
                <dd className="inline">{projection.case_version}</dd>
              </div>
              <div>
                <dt className="inline text-[var(--color-ink)]/60">Updated: </dt>
                <dd className="inline">{new Date(projection.updated_at).toLocaleString()}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-[var(--color-ink)]/50">No state recorded yet.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-xl font-semibold text-[var(--color-brass-dark)]">
          Event history
        </h2>
        {events.length === 0 ? (
          <p className="text-sm text-[var(--color-ink)]/50">No events recorded for this case.</p>
        ) : (
          <ol className="flex flex-col gap-3 border-l border-black/10 pl-4">
            {events.map((event) => (
              <li key={event.id} className="relative rounded-lg border border-black/10 bg-white/60 p-3">
                <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold">{event.event_type}</span>
                  <span className="text-[var(--color-ink)]/50">
                    {STATE_LABELS[event.from_state]} → {STATE_LABELS[event.to_state]}
                  </span>
                </div>
                <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink)]/60">
                  <span>v{event.case_version}</span>
                  <span>·</span>
                  <span>actor: {event.actor}</span>
                  <span>·</span>
                  <span>{new Date(event.created_at).toLocaleString()}</span>
                </div>
                <PayloadDetails payload={event.payload} />
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
