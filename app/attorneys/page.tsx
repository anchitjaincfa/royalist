import type { DemoAttorney } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SimulatedBadge } from "@/components/simulated-badge";
import { WaitlistForm } from "@/app/attorneys/_lib/waitlist-form";

export const metadata = {
  title: "Demo Attorney Network — Royalist",
};

async function getDemoAttorneys(): Promise<DemoAttorney[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .schema("royalist")
    .rpc("list_demo_attorneys");

  if (error) {
    throw new Error(`Failed to load demo attorneys: ${error.message}`);
  }

  return (data ?? []) as DemoAttorney[];
}

function groupByCity(attorneys: DemoAttorney[]): Map<string, DemoAttorney[]> {
  const groups = new Map<string, DemoAttorney[]>();
  for (const attorney of attorneys) {
    const existing = groups.get(attorney.city);
    if (existing) {
      existing.push(attorney);
    } else {
      groups.set(attorney.city, [attorney]);
    }
  }
  return groups;
}

export default async function AttorneysPage() {
  const attorneys = await getDemoAttorneys();
  const grouped = groupByCity(attorneys);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-serif text-2xl font-semibold text-[var(--color-brass-dark)]">
          Demo probate-attorney network
        </h1>
        <SimulatedBadge />
      </div>
      <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink)]/80">
        Nashville / Memphis / Atlanta — fictional entries for illustration,
        not real law firms or a real referral relationship.
      </p>

      <div className="mt-8 space-y-8">
        {attorneys.length === 0 && (
          <p className="text-sm text-[var(--color-ink)]/70">
            No demo attorneys are available right now.
          </p>
        )}

        {Array.from(grouped.entries()).map(([city, cityAttorneys]) => (
          <section key={city}>
            <h2 className="font-serif text-lg font-semibold text-[var(--color-ink)]">
              {city}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cityAttorneys.map((attorney) => (
                <article
                  key={attorney.id}
                  className="rounded-lg border border-black/10 bg-white/60 p-4"
                >
                  <h3 className="font-semibold text-[var(--color-ink)]">
                    {attorney.name}
                  </h3>
                  <p className="text-sm text-[var(--color-ink)]/80">
                    {attorney.firm}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-wide text-[var(--color-ink)]/50">
                    {attorney.city}, {attorney.state}
                  </p>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 max-w-md">
        <WaitlistForm />
      </div>
    </main>
  );
}
