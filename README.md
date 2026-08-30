# Royalist

A **simulated royalty-rights casework sandbox** — a portfolio/demo build of
an AI-native "services-as-software" concept inspired by the idea that
roughly \$160M in unclaimed streaming royalties sits at The MLC, waiting
for artists and heirs to claim it.

## What this is

Royalist is a working demonstration of what a royalty-recovery casework
product could look like: a public search tool, a demo attorney-referral
network, an event-sourced case pipeline, and an "agent trace" viewer
showing a simulated Firecrawl → Exa → ACTEC → outreach pipeline.

## What this is not

**Royalist is a permanent simulation, not a real recovery service.**

- Every artist name, royalty amount, case, and agent-trace step is
  synthetic demo data (`is_demo_data = true` everywhere in the schema),
  built around a fictional composite catalog ("Delta Session Publishing,
  LLC"). None of it represents a real person, a real estate, or a real claim.
- It does not scrape or connect to the real MLC or SoundExchange, is not
  affiliated with either, and its `LiveAdapter` is a documented stub that
  always throws — see `lib/adapters/live.ts`.
- No outreach draft anywhere in this app is ever sendable; every one is
  watermarked `FICTIONAL — DO NOT SEND` in both the UI and the stored data.
- The only real-world PII this app ever collects is an optional waitlist
  email, gated by a server-side rate limit and honeypot, never a direct
  client-side table write.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · Supabase
(Postgres, isolated `royalist` schema, event-sourced case pipeline, RLS +
SECURITY DEFINER RPCs for public reads).

## Architecture notes

- `supabase/migrations/0001_schema.sql` — full schema: demo catalog tables,
  an append-only `case_events` log with a concurrency-safe trigger
  (`fn_apply_case_event`, advisory-locked per case) that derives
  `case_state_projection`, RLS policies scoped to a single seeded
  `app_admins` row, and the public `search_royalty_records` /
  `list_demo_attorneys` RPCs (zero direct table grants to `anon`).
- `lib/adapters/` — `RoyaltySourceAdapter` interface with `SimulatedAdapter`
  (the only enabled implementation) and the `LiveAdapter` stub.
- No committed lockfile — see the note at the bottom of this file.

## Reproducibility trade-off (disclosed)

This repo intentionally ships without a `package-lock.json`. That's not an
oversight: it was built with a hard constraint against any local or
scratchpad `npm install`, and GitHub Actions was unavailable on the
building account at the time (billing-blocked), so there was no remote
runner available to generate one either. Every direct dependency is pinned
to an exact version instead. The mitigation: exactly one Vercel build runs
per release (on a preview deployment), it's verified end-to-end, and that
*exact* deployment — never a rebuild — is promoted to production. The
disclosed residual risk is that a future release's build could resolve
slightly different transitive versions than the last one.
