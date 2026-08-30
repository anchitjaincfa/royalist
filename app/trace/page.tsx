import Link from "next/link";
import { getRoyaltyAdapter } from "@/lib/adapters";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SimulatedBadge } from "@/components/simulated-badge";
import type { AgentRunRecord } from "@/lib/types";
import { STEP_ORDER } from "@/app/trace/_lib/step-meta";
import { StepCard } from "@/app/trace/_lib/step-card";
import { formatTimestamp } from "@/app/trace/_lib/format";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Looks up a demo case id when no ?caseId= is supplied, so the page is
 * never empty on first visit. Best-effort only — any failure here just
 * falls through to the "no trace found" state below rather than crashing.
 */
async function resolveDemoCaseId(): Promise<string | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.schema("royalist").from("cases").select("id").limit(1);
    const rows = (data ?? []) as Array<{ id: string }>;
    return rows[0]?.id ?? null;
  } catch {
    return null;
  }
}

async function loadTrace(
  caseId: string
): Promise<{ trace: AgentRunRecord | null; error: string | null }> {
  try {
    const trace = await getRoyaltyAdapter().getAgentTrace(caseId);
    return { trace, error: null };
  } catch (err) {
    return {
      trace: null,
      error: err instanceof Error ? err.message : "Unknown error loading the agent trace.",
    };
  }
}

export default async function TracePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const requestedCaseId = firstParam(params.caseId);
  const caseId = requestedCaseId ?? (await resolveDemoCaseId());

  const { trace, error } = caseId ? await loadTrace(caseId) : { trace: null, error: null };

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-2 flex items-center gap-2">
        <h1 className="font-serif text-2xl font-semibold text-[var(--color-brass-dark)]">
          Agent trace
        </h1>
        <SimulatedBadge />
      </div>

      <p className="max-w-2xl text-sm text-[var(--color-ink)]/80">
        A simulated trace of the multi-step agent pipeline Royalist&apos;s casework concept is
        built around. Every step below reads from a pre-recorded demo fixture — nothing here made
        a real web request or contacted a real person.
      </p>
      <p className="mt-2 max-w-2xl text-xs text-[var(--color-ink)]/50">
        This view is pinned to a single demo case for now. A real deployment would let you pick
        any case from{" "}
        <Link href="/ops" className="underline hover:text-[var(--color-brass-dark)]">
          /ops
        </Link>
        .
      </p>

      {!caseId && (
        <div className="mt-8 rounded-lg border border-black/10 bg-white/50 p-6 text-sm text-[var(--color-ink)]/70">
          No demo case is available to trace right now. You can also link directly to a specific
          case with{" "}
          <code className="rounded bg-black/5 px-1 py-0.5">?caseId=&lt;id&gt;</code> in the URL.
        </div>
      )}

      {caseId && error && (
        <div className="mt-8 rounded-lg border border-red-700/30 bg-red-50 p-6 text-sm text-red-800">
          Could not load the agent trace for this case right now ({error}). Nothing was affected —
          this view is read-only. Try reloading, or visit{" "}
          <Link href="/ops" className="underline">
            /ops
          </Link>{" "}
          for another case.
        </div>
      )}

      {caseId && !error && !trace && (
        <div className="mt-8 rounded-lg border border-black/10 bg-white/50 p-6 text-sm text-[var(--color-ink)]/70">
          No agent trace was found for case{" "}
          <code className="rounded bg-black/5 px-1 py-0.5">{caseId}</code>.
        </div>
      )}

      {trace && (
        <>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[var(--color-ink)]/60">
            <span>
              Case: <code className="rounded bg-black/5 px-1 py-0.5">{trace.case_id}</code>
            </span>
            <span>Fixture version: {trace.fixture_version}</span>
            <span>Started: {formatTimestamp(trace.started_at)}</span>
            <span>Completed: {formatTimestamp(trace.completed_at)}</span>
            <span>Outcome: {trace.outcome ?? "—"}</span>
          </div>

          <ol className="mt-6 space-y-4">
            {STEP_ORDER.map((stepName, index) => {
              const matches = trace.steps.filter((s) => s.step_name === stepName);
              const step =
                matches.length > 0
                  ? matches.reduce((latest, current) =>
                      current.created_at > latest.created_at ? current : latest
                    )
                  : null;
              return <StepCard key={stepName} stepName={stepName} step={step} index={index} />;
            })}
          </ol>
        </>
      )}
    </main>
  );
}
