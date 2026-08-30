import Link from "next/link";
import type { Metadata } from "next";
import { SimulatedBadge } from "@/components/simulated-badge";
import { FEE_RATE, INDUSTRY_FEE_RATE } from "@/lib/types";

export const metadata: Metadata = {
  title: "Royalist — AI-native royalty-rights casework (simulation)",
  description:
    "A simulated, portfolio-only demo of what AI-native royalty-recovery casework could look like. No real MLC or SoundExchange data.",
};

const STEPS = [
  {
    n: "01",
    title: "Search",
    body: "A name, catalog, or master recording comes back with candidate matches against synthetic demo records — never a real rights database.",
  },
  {
    n: "02",
    title: "Agent enrichment",
    body: "An agent chain (scrape → enrich → estate lookup → outreach draft) builds a confidence-scored profile for each candidate match.",
  },
  {
    n: "03",
    title: "Attorney referral",
    body: "High-confidence matches are routed to a network of demo entertainment / estates attorneys for review.",
  },
  {
    n: "04",
    title: "Simulated recovery",
    body: "A case moves through filed → recovered (simulated) states, with a simulated success fee applied at the end.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-24 pb-16">
      {/* Hero */}
      <section className="flex flex-col items-start gap-6 pt-6">
        <div className="flex items-center gap-2">
          <SimulatedBadge label="Portfolio demo" />
          <span className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink)]/60">
            Not a real recovery service
          </span>
        </div>
        <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-tight text-[var(--color-ink)] sm:text-5xl">
          AI-native casework for royalties nobody has claimed yet.
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-[var(--color-ink)]/80">
          Royalist is a fully simulated demonstration &mdash; a portfolio build of what an
          AI-native royalty-rights casework product could look like. It never scrapes real
          royalty data, never contacts real songwriters or performers, and is not affiliated
          with, powered by, or endorsed by The MLC or SoundExchange. It was inspired by public
          reporting about unclaimed royalties in the music industry, and every dollar figure,
          case, and outcome on this site is fictional and marked{" "}
          <SimulatedBadge className="align-middle" />.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/search"
            className="rounded-md bg-[var(--color-brass-dark)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--color-brass)]"
          >
            Try the search tool
          </Link>
          <Link
            href="/faq"
            className="rounded-md border border-[var(--color-brass-dark)] px-5 py-2.5 text-sm font-medium text-[var(--color-brass-dark)] transition hover:bg-[var(--color-brass-dark)]/10"
          >
            Read the FAQ &amp; methodology
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="flex flex-col gap-8">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[var(--color-ink)]">
            How the simulation works
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink)]/70">
            Four steps, each backed by demo data end to end. Every step of the agent chain is
            visible &mdash; see the full run-by-run{" "}
            <Link href="/trace" className="underline decoration-[var(--color-brass)] underline-offset-2">
              agent-trace viewer
            </Link>{" "}
            for a real walkthrough of the reasoning, not just the outcome.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div
              key={step.n}
              className="flex flex-col gap-2 rounded-lg border border-[var(--color-brass)]/30 bg-white/50 p-5"
            >
              <span className="font-serif text-2xl text-[var(--color-brass)]">{step.n}</span>
              <h3 className="font-semibold text-[var(--color-ink)]">{step.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--color-ink)]/70">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Two-workflow explainer */}
      <section className="flex flex-col gap-8">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[var(--color-ink)]">
            Two royalty types, two separate workflows
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-[var(--color-ink)]/70">
            Mechanical and performance royalties are different rights, paid by different
            organizations, out of different unclaimed-fund pools. Royalist keeps them as two
            distinct workflows throughout the product &mdash; a match in one is never treated as
            evidence of a match in the other.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-[var(--color-brass)]/30 bg-white/50 p-6">
            <span className="inline-block rounded-full bg-[var(--color-brass)]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-brass-dark)]">
              Mechanical (MLC-style)
            </span>
            <h3 className="mt-3 font-serif text-lg font-semibold text-[var(--color-ink)]">
              Musical-work / publishing royalties
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink)]/70">
              Paid to songwriters and publishers for reproductions of the underlying musical
              work &mdash; the composition itself. In the real world, this is the domain the
              Mechanical Licensing Collective administers. Public reporting has described a
              meaningful pool of unmatched mechanical royalties sitting with the MLC; Royalist
              treats that as background context, not a guarantee, and holds no real MLC data.
            </p>
          </div>
          <div className="rounded-lg border border-[var(--color-brass)]/30 bg-white/50 p-6">
            <span className="inline-block rounded-full bg-[var(--color-brass)]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-brass-dark)]">
              Performance (SoundExchange-style)
            </span>
            <h3 className="mt-3 font-serif text-lg font-semibold text-[var(--color-ink)]">
              Master-recording / performance royalties
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink)]/70">
              Paid to performers and master-recording owners for digital performances of a
              specific recording &mdash; not the composition. In the real world, this is the
              domain SoundExchange administers. Royalist's demo workflow for this royalty type
              is entirely separate from the mechanical workflow above, with its own synthetic
              records and its own matching logic.
            </p>
          </div>
        </div>
      </section>

      {/* Fictional case study */}
      <section className="flex flex-col gap-6 rounded-xl border border-[var(--color-brass)]/30 bg-white/40 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-2xl font-semibold text-[var(--color-ink)]">
            Illustrative case: Delta Session Publishing, LLC
          </h2>
          <SimulatedBadge label="Fully fictional" />
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-ink)]/70">
          This walkthrough is a composite, fictional example built to demonstrate the product
          &mdash; it does not describe any real person, catalog, or estate.
        </p>
        <ol className="flex flex-col gap-5">
          <li className="flex gap-4">
            <span className="mt-1 font-serif text-sm text-[var(--color-brass)]">1. Search</span>
            <p className="flex-1 text-sm leading-relaxed text-[var(--color-ink)]/80">
              A user searches the fictional songwriter name &ldquo;R. Weller&rdquo; (deceased) and
              gets one candidate match: a mechanical-royalty catalog credited to{" "}
              <span className="font-medium">Delta Session Publishing, LLC</span>, confidence 92%{" "}
              <SimulatedBadge className="align-middle" />.
            </p>
          </li>
          <li className="flex gap-4">
            <span className="mt-1 font-serif text-sm text-[var(--color-brass)]">2. Agent enrichment</span>
            <p className="flex-1 text-sm leading-relaxed text-[var(--color-ink)]/80">
              The agent chain assembles a synthetic probate record and confirms a fictional heir,
              &ldquo;J. Weller,&rdquo; as the matching claimant &mdash; visible step by step on{" "}
              <Link href="/trace" className="underline decoration-[var(--color-brass)] underline-offset-2">
                /trace
              </Link>
              .
            </p>
          </li>
          <li className="flex gap-4">
            <span className="mt-1 font-serif text-sm text-[var(--color-brass)]">3. Attorney referral</span>
            <p className="flex-1 text-sm leading-relaxed text-[var(--color-ink)]/80">
              The case is routed to a demo entertainment-law attorney in Royalist&rsquo;s{" "}
              <Link href="/attorneys" className="underline decoration-[var(--color-brass)] underline-offset-2">
                simulated attorney network
              </Link>{" "}
              for review and fictional filing.
            </p>
          </li>
          <li className="flex gap-4">
            <span className="mt-1 font-serif text-sm text-[var(--color-brass)]">4. Simulated recovery</span>
            <p className="flex-1 text-sm leading-relaxed text-[var(--color-ink)]/80">
              The case resolves as recovered (simulated) for{" "}
              <span className="font-medium">$14,280</span> <SimulatedBadge className="align-middle" />, with a
              15% simulated success fee of <span className="font-medium">$2,142</span>{" "}
              <SimulatedBadge className="align-middle" /> payable to Royalist under the fictional
              fee model.
            </p>
          </li>
        </ol>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-ink)]/70">
          Separately &mdash; and never mixed into the mechanical thread above &mdash; a fictional
          performing act, <span className="font-medium">The Gravel Road Trio</span>, appears in
          Royalist&rsquo;s performance-royalty demo with its own unmatched SoundExchange-style
          balance of <span className="font-medium">$3,610</span>{" "}
          <SimulatedBadge className="align-middle" />. The two threads are unrelated rights
          held by unrelated fictional parties, demonstrating why Royalist never lets a match on
          one workflow imply a match on the other.
        </p>
      </section>

      {/* Fee model */}
      <section className="flex flex-col gap-8">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[var(--color-ink)]">
            Fee model
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink)]/70">
            Part of the simulated business model &mdash; not a real, live offer. Shown to
            illustrate how a contingency-fee royalty-recovery product might price itself.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-lg border-2 border-[var(--color-brass-dark)] bg-white/60 p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold uppercase tracking-wide text-[var(--color-brass-dark)]">
                Royalist (simulated)
              </span>
              <SimulatedBadge />
            </div>
            <span className="font-serif text-4xl font-semibold text-[var(--color-ink)]">
              {Math.round(FEE_RATE * 100)}%
            </span>
            <p className="text-sm leading-relaxed text-[var(--color-ink)]/70">
              Contingency fee taken only on simulated recoveries, in the demo model.
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-lg border border-[var(--color-brass)]/30 bg-white/30 p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold uppercase tracking-wide text-[var(--color-ink)]/70">
                Illustrative industry standard
              </span>
              <SimulatedBadge />
            </div>
            <span className="font-serif text-4xl font-semibold text-[var(--color-ink)]/70">
              ~{Math.round(INDUSTRY_FEE_RATE * 100)}%
            </span>
            <p className="text-sm leading-relaxed text-[var(--color-ink)]/70">
              A commonly cited contingency range for royalty and rights-recovery services,
              shown here for illustrative comparison only.
            </p>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="flex flex-col items-start gap-4 rounded-xl border border-[var(--color-brass)]/30 bg-white/40 p-8">
        <h2 className="font-serif text-2xl font-semibold text-[var(--color-ink)]">
          Explore the simulation
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-ink)]/70">
          Walk through the demo search tool, browse the simulated attorney network, or read the
          full methodology and legal disclaimer before you dig in.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/search"
            className="rounded-md bg-[var(--color-brass-dark)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--color-brass)]"
          >
            Try the search tool
          </Link>
          <Link
            href="/attorneys"
            className="rounded-md border border-[var(--color-brass-dark)] px-5 py-2.5 text-sm font-medium text-[var(--color-brass-dark)] transition hover:bg-[var(--color-brass-dark)]/10"
          >
            View attorney network
          </Link>
          <Link
            href="/faq"
            className="rounded-md border border-[var(--color-brass-dark)] px-5 py-2.5 text-sm font-medium text-[var(--color-brass-dark)] transition hover:bg-[var(--color-brass-dark)]/10"
          >
            FAQ &amp; methodology
          </Link>
        </div>
      </section>
    </div>
  );
}
