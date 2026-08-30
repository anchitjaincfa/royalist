import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SimulatedBadge } from "@/components/simulated-badge";
import { FEE_RATE, INDUSTRY_FEE_RATE } from "@/lib/types";

export const metadata: Metadata = {
  title: "FAQ & Methodology — Royalist",
  description:
    "Frequently asked questions, methodology, and the full legal disclaimer for Royalist, a simulated royalty-recovery casework demo.",
};

interface FaqEntry {
  question: string;
  answer: ReactNode;
}

const FAQS: FaqEntry[] = [
  {
    question: "Is this a real service?",
    answer: (
      <p>
        No. Royalist is a simulated portfolio build, not a real, licensed, or registered
        royalty-recovery service. Nothing on this site represents an active business, and no
        real recovery has ever taken place through it.
      </p>
    ),
  },
  {
    question: "Is my data real, or can I submit a real claim here?",
    answer: (
      <p>
        No. The public search tool only ever returns synthetic, demo royalty records &mdash; it
        is never connected to real MLC, SoundExchange, or any other rights-society data. The
        only real-world data Royalist ever collects is an optional waitlist email address, used
        solely to notify interested visitors about the project. No claim you submit here is
        processed, filed, or acted on in the real world.
      </p>
    ),
  },
  {
    question: "What's the difference between MLC and SoundExchange royalties?",
    answer: (
      <p>
        They are different rights entirely. Mechanical (MLC-style) royalties are paid to
        songwriters and publishers for the underlying musical composition. Performance
        (SoundExchange-style) royalties are paid to performers and master-recording owners for
        digital performances of a specific recording. Royalist models these as two separate
        workflows with separate demo data sets &mdash; a match found in one is never treated as
        evidence for the other.
      </p>
    ),
  },
  {
    question: `How does the ${Math.round(FEE_RATE * 100)}% fee model work?`,
    answer: (
      <p>
        In the simulated business model, Royalist takes a {Math.round(FEE_RATE * 100)}%
        contingency fee <SimulatedBadge className="align-middle" /> on any recovery marked
        recovered (simulated) &mdash; compared against an illustrative industry-standard fee of
        roughly {Math.round(INDUSTRY_FEE_RATE * 100)}%{" "}
        <SimulatedBadge className="align-middle" /> used elsewhere in royalty-recovery
        services. Both figures describe the fictional economics of the demo product only; no
        real fee is ever charged or collected.
      </p>
    ),
  },
  {
    question: "What is the 'agent trace' viewer showing?",
    answer: (
      <p>
        The{" "}
        <Link href="/trace" className="underline decoration-[var(--color-brass)] underline-offset-2">
          agent-trace viewer
        </Link>{" "}
        is a step-by-step replay of the AI agent chain Royalist uses in its simulation &mdash;
        scrape, enrichment, estate/attorney lookup, and outreach-draft steps &mdash; each shown
        with its inputs, outputs, and a confidence score. It exists to make the reasoning behind
        a simulated match transparent, not to represent a live agent working on real data.
      </p>
    ),
  },
];

export default function FaqPage() {
  return (
    <div className="flex flex-col gap-16 pb-16">
      <section className="flex flex-col gap-4 pt-6">
        <div className="flex items-center gap-2">
          <SimulatedBadge label="Portfolio demo" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-ink)] sm:text-4xl">
          FAQ &amp; methodology
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-[var(--color-ink)]/80">
          Everything on this page describes how the Royalist simulation works and what it is
          not. Read it before exploring the{" "}
          <Link href="/search" className="underline decoration-[var(--color-brass)] underline-offset-2">
            search tool
          </Link>{" "}
          or the{" "}
          <Link href="/trace" className="underline decoration-[var(--color-brass)] underline-offset-2">
            agent trace
          </Link>
          .
        </p>
      </section>

      <section className="flex flex-col gap-3">
        {FAQS.map((faq) => (
          <details
            key={faq.question}
            className="group rounded-lg border border-[var(--color-brass)]/30 bg-white/50 p-5 open:bg-white/70"
          >
            <summary className="cursor-pointer list-none font-serif text-lg font-semibold text-[var(--color-ink)] marker:content-none">
              <span className="flex items-center justify-between gap-4">
                {faq.question}
                <span className="shrink-0 text-[var(--color-brass-dark)] transition group-open:rotate-45">
                  +
                </span>
              </span>
            </summary>
            <div className="mt-3 text-sm leading-relaxed text-[var(--color-ink)]/80">
              {faq.answer}
            </div>
          </details>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-[var(--color-brass)]/30 bg-white/40 p-6 sm:p-8">
        <h2 className="font-serif text-xl font-semibold text-[var(--color-ink)]">
          Legal &amp; methodology disclaimer
        </h2>
        <p className="text-sm leading-relaxed text-[var(--color-ink)]/80">
          Royalist is a demonstration and portfolio product built to illustrate what an
          AI-native royalty-rights casework tool could look like. It is <strong>not</strong>{" "}
          affiliated with, endorsed by, powered by, or officially connected to The Mechanical
          Licensing Collective (MLC) or SoundExchange in any way; any resemblance to their
          public reporting is used purely as illustrative background context, not as a
          guarantee of any fact, dollar figure, or timeline. Royalist is <strong>not</strong> a
          licensed, registered, or otherwise authorized royalty-recovery, legal, or financial
          services provider in any jurisdiction. No real financial claims, recoveries, or fees
          are made, processed, or collected through this site, and no content here should be
          relied upon as legal, tax, or financial advice. Every case, name, dollar amount, and
          outcome shown &mdash; including the Delta Session Publishing, R. Weller, J. Weller,
          and Gravel Road Trio examples &mdash; is entirely fictional and does not describe any
          real person, estate, catalog, or transaction. The only real-world data collected by
          this site is an optional waitlist email address. Royalist's source code and system
          architecture are available on request as a portfolio piece.
        </p>
      </section>
    </div>
  );
}
