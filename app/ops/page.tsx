import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { SimulatedBadge } from "@/components/simulated-badge";
import { RevenueCalculator } from "@/app/ops/_components/revenue-calculator";
import { formatCentsAsUsd } from "@/app/ops/_lib/format";
import { CASE_STATES, STATE_LABELS } from "@/app/ops/_lib/case-state";
import type { CaseState } from "@/lib/types";

export const dynamic = "force-dynamic";

interface CaseRow {
  id: string;
  subject_party_id: string | null;
}

interface PartyRow {
  id: string;
  name: string;
}

interface ProjectionRow {
  case_id: string;
  current_state: CaseState;
  case_version: number;
  updated_at: string;
}

interface RecoveredEventRow {
  payload: Record<string, unknown> | null;
}

interface BoardCard {
  caseId: string;
  subjectName: string | null;
  updatedAt: string;
}

export default async function OpsDashboardPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/ops/sign-in");

  const supabase = createSupabaseServiceRoleClient();

  const [casesResult, partiesResult, projectionResult, recoveredResult] = await Promise.all([
    supabase.schema("royalist").from("cases").select("id, subject_party_id"),
    supabase.schema("royalist").from("parties").select("id, name"),
    supabase
      .schema("royalist")
      .from("case_state_projection")
      .select("case_id, current_state, case_version, updated_at"),
    supabase
      .schema("royalist")
      .from("case_events")
      .select("payload")
      .eq("event_type", "recovered"),
  ]);

  const cases = (casesResult.data ?? []) as CaseRow[];
  const parties = (partiesResult.data ?? []) as PartyRow[];
  const projections = (projectionResult.data ?? []) as ProjectionRow[];
  const recoveredEvents = (recoveredResult.data ?? []) as RecoveredEventRow[];

  const partyNameById = new Map(parties.map((party) => [party.id, party.name]));
  const caseById = new Map(cases.map((caseRow) => [caseRow.id, caseRow]));

  const totalCases = cases.length;

  const countsByState: Record<CaseState, number> = {
    none: 0,
    lead: 0,
    enriched: 0,
    attorney_referred: 0,
    docs_collected: 0,
    filed: 0,
    recovered_simulated: 0,
    closed_no_match: 0,
  };

  const board: Record<CaseState, BoardCard[]> = {
    none: [],
    lead: [],
    enriched: [],
    attorney_referred: [],
    docs_collected: [],
    filed: [],
    recovered_simulated: [],
    closed_no_match: [],
  };

  for (const projection of projections) {
    countsByState[projection.current_state] += 1;

    const caseRow = caseById.get(projection.case_id);
    const subjectName =
      caseRow?.subject_party_id != null
        ? partyNameById.get(caseRow.subject_party_id) ?? null
        : null;

    board[projection.current_state].push({
      caseId: projection.case_id,
      subjectName,
      updatedAt: projection.updated_at,
    });
  }

  for (const state of CASE_STATES) {
    board[state].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  const totalRevenueCents = recoveredEvents.reduce((sum, event) => {
    const raw = event.payload?.["fee_amount_cents"];
    const cents = typeof raw === "number" ? raw : Number(raw ?? 0);
    return sum + (Number.isFinite(cents) ? cents : 0);
  }, 0);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[var(--color-brass-dark)]">
            Ops Dashboard
          </h1>
          <p className="text-sm text-[var(--color-ink)]/70">
            Signed in as {admin.email ?? admin.id}
          </p>
        </div>
        <form action="/ops/sign-out" method="post">
          <button
            type="submit"
            className="rounded border border-black/20 bg-white px-3 py-1.5 text-sm text-[var(--color-ink)] hover:bg-black/5"
          >
            Sign out
          </button>
        </form>
      </div>

      {/* KPI row */}
      <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-black/10 bg-white/60 p-4">
          <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-wide text-[var(--color-ink)]/70">
            Total cases
            <SimulatedBadge />
          </div>
          <div className="text-2xl font-semibold">{totalCases}</div>
        </div>

        <div className="rounded-lg border border-black/10 bg-white/60 p-4">
          <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-wide text-[var(--color-ink)]/70">
            Cases by state
            <SimulatedBadge />
          </div>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
            {CASE_STATES.map((state) => (
              <div key={state} className="flex items-center justify-between gap-2">
                <dt className="text-[var(--color-ink)]/70">{STATE_LABELS[state]}</dt>
                <dd className="font-medium">{countsByState[state]}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-lg border border-black/10 bg-white/60 p-4">
          <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-wide text-[var(--color-ink)]/70">
            Simulated revenue (recovered fees)
            <SimulatedBadge />
          </div>
          <div className="text-2xl font-semibold">{formatCentsAsUsd(totalRevenueCents)}</div>
        </div>
      </section>

      {/* Kanban board */}
      <section className="mb-10">
        <h2 className="mb-3 font-serif text-xl font-semibold text-[var(--color-brass-dark)]">
          Case pipeline
        </h2>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {CASE_STATES.map((state) => (
            <div
              key={state}
              className="flex w-64 shrink-0 flex-col rounded-lg border border-black/10 bg-black/[0.03] p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                  {STATE_LABELS[state]}
                </h3>
                <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs">
                  {board[state].length}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {board[state].length === 0 ? (
                  <p className="text-xs text-[var(--color-ink)]/50">No cases</p>
                ) : (
                  board[state].map((card) => (
                    <Link
                      key={card.caseId}
                      href={`/ops/cases/${card.caseId}`}
                      className="rounded border border-black/10 bg-[var(--color-parchment)] p-2 text-sm hover:border-[var(--color-brass)]"
                    >
                      <div className="font-medium">{card.subjectName ?? "Unknown subject"}</div>
                      <div className="mt-0.5 text-xs text-[var(--color-ink)]/60">
                        {card.caseId.slice(0, 8)}…
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Revenue calculator */}
      <RevenueCalculator />
    </main>
  );
}
