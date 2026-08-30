import Link from "next/link";
import { getRoyaltyAdapter } from "@/lib/adapters";
import type { RoyaltySearchResult } from "@/lib/types";
import { SimulatedBadge } from "@/components/simulated-badge";
import {
  formatCents,
  sourceLabel,
  statusLabel,
  confidencePercent,
} from "@/app/search/_lib/format";

export const metadata = {
  title: "Search unclaimed royalties — Royalist (simulated demo)",
  description:
    "Search Royalist's synthetic demo dataset of unclaimed royalty records. Not a search of real MLC or SoundExchange data.",
};

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (rawQuery ?? "").trim();

  let results: RoyaltySearchResult[] | null = null;
  let errorMessage: string | null = null;

  if (query.length > 0) {
    try {
      results = await getRoyaltyAdapter().searchUnclaimedRoyalties(query);
    } catch {
      errorMessage =
        "We couldn't run this search right now. This is a demo-environment issue, not a real result — please try again in a moment.";
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-brass-dark)]">
          Search unclaimed royalties
        </h1>
        <p className="max-w-2xl text-sm text-[var(--color-ink)]/70">
          Type a name to search Royalist&apos;s <strong>synthetic demo dataset</strong> of
          unclaimed royalty records. This is not a search of real MLC or
          SoundExchange data, and no result shown here is a real financial
          claim.
        </p>
        <form
          method="get"
          action="/search"
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <label htmlFor="q" className="sr-only">
            Search by name
          </label>
          <input
            id="q"
            name="q"
            type="text"
            defaultValue={query}
            placeholder="e.g. weller, or gravel road trio"
            className="w-full rounded-md border border-black/20 bg-white px-4 py-2.5 text-base text-[var(--color-ink)] shadow-sm outline-none focus:border-[var(--color-brass)] focus:ring-2 focus:ring-[var(--color-brass)]/30 sm:max-w-md"
          />
          <button
            type="submit"
            className="rounded-md bg-[var(--color-brass-dark)] px-5 py-2.5 text-sm font-semibold text-[var(--color-parchment)] transition hover:bg-[var(--color-brass)]"
          >
            Search
          </button>
        </form>
      </section>

      {query.length === 0 && <EmptyState />}
      {query.length > 0 && errorMessage && <ErrorState message={errorMessage} />}
      {query.length > 0 && !errorMessage && results !== null && (
        <ResultsSection query={query} results={results} />
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <section className="rounded-lg border border-black/10 bg-white/60 p-6">
      <h2 className="font-serif text-lg font-semibold text-[var(--color-ink)]">
        How this works
      </h2>
      <p className="mt-2 text-sm text-[var(--color-ink)]/70">
        Royalist&apos;s search tool looks up a name against a small, entirely
        synthetic catalog of fictional songwriters, performers, and royalty
        records seeded for this demo. It exists to show how an AI-native
        royalty-recovery casework product could surface and score potential
        matches — it does not search any real-world database.
      </p>
      <p className="mt-3 text-sm text-[var(--color-ink)]/70">
        Try an example search:
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Link
          href="/search?q=weller"
          className="rounded-full border border-[var(--color-brass)] px-3 py-1 text-sm font-medium text-[var(--color-brass-dark)] hover:bg-[var(--color-brass)]/10"
        >
          weller
        </Link>
        <Link
          href="/search?q=gravel+road+trio"
          className="rounded-full border border-[var(--color-brass)] px-3 py-1 text-sm font-medium text-[var(--color-brass-dark)] hover:bg-[var(--color-brass)]/10"
        >
          gravel road trio
        </Link>
      </div>
    </section>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <section
      role="alert"
      className="rounded-lg border border-[var(--color-simulated)]/40 bg-red-50 p-6 text-sm text-[var(--color-ink)]"
    >
      <h2 className="font-semibold text-[var(--color-simulated)]">
        Search unavailable
      </h2>
      <p className="mt-2">{message}</p>
    </section>
  );
}

function NoMatchState({ query }: { query: string }) {
  return (
    <section className="rounded-lg border border-black/10 bg-white/60 p-6 text-sm text-[var(--color-ink)]/80">
      <p>
        No synthetic records match &ldquo;{query}&rdquo; in this demo dataset.
        This says nothing about whether real unclaimed royalties exist for
        this name — it only means Royalist&apos;s small fixture catalog
        doesn&apos;t contain a matching fictional record.
      </p>
      <p className="mt-2">
        Try one of the example searches, such as{" "}
        <Link href="/search?q=weller" className="underline">
          weller
        </Link>{" "}
        or{" "}
        <Link href="/search?q=gravel+road+trio" className="underline">
          gravel road trio
        </Link>
        .
      </p>
    </section>
  );
}

function ResultsSection({
  query,
  results,
}: {
  query: string;
  results: RoyaltySearchResult[];
}) {
  if (results.length === 0) {
    return <NoMatchState query={query} />;
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-lg font-semibold text-[var(--color-ink)]">
          {results.length} synthetic {results.length === 1 ? "match" : "matches"} for
          &ldquo;{query}&rdquo;
        </h2>
        <SimulatedBadge />
      </div>
      <ul className="flex flex-col gap-4">
        {results.map((result) => (
          <ResultCard key={result.royalty_record_id} result={result} />
        ))}
      </ul>
    </section>
  );
}

function ResultCard({ result }: { result: RoyaltySearchResult }) {
  const pct = confidencePercent(result.confidence_score);

  return (
    <li className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-serif text-lg font-semibold text-[var(--color-ink)]">
            {result.party_name}
          </p>
          <p className="text-sm text-[var(--color-ink)]/70">{result.title}</p>
        </div>
        <div className="flex items-center gap-2 text-right">
          <span className="font-serif text-xl font-semibold text-[var(--color-brass-dark)]">
            {formatCents(result.estimated_amount_cents)}
          </span>
          <SimulatedBadge />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
        <span className="rounded-full bg-[var(--color-parchment)] px-2.5 py-1 font-medium text-[var(--color-ink)]/80 ring-1 ring-black/10">
          {sourceLabel(result.source)}
        </span>
        <span className="rounded-full bg-[var(--color-parchment)] px-2.5 py-1 font-medium text-[var(--color-ink)]/80 ring-1 ring-black/10">
          Status: {statusLabel(result.status)}
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-[var(--color-ink)]/60">
          <span>Match confidence</span>
          <span>{pct}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Match confidence"
          className="mt-1 h-2 w-full overflow-hidden rounded-full bg-black/10"
        >
          <div
            className="h-full rounded-full bg-[var(--color-brass)]"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <p className="mt-3 text-sm text-[var(--color-ink)]/70">{result.evidence_note}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[var(--color-ink)]/50">
          Synthetic evidence only — this is not a verified real-world claim.
        </p>
        <Link
          href="/attorneys"
          className="rounded-md border border-[var(--color-brass)] px-3 py-1.5 text-xs font-semibold text-[var(--color-brass-dark)] hover:bg-[var(--color-brass)]/10"
        >
          See attorney network →
        </Link>
      </div>
    </li>
  );
}
