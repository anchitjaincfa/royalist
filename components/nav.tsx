import Link from "next/link";
import { SimulatedBadge } from "@/components/simulated-badge";

const LINKS = [
  { href: "/search", label: "Search" },
  { href: "/attorneys", label: "Attorney Network" },
  { href: "/trace", label: "Agent Trace" },
  { href: "/ops", label: "Ops" },
  { href: "/faq", label: "FAQ & Methodology" },
];

export function Nav() {
  return (
    <header className="border-b border-black/10 bg-[var(--color-parchment)]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg font-semibold text-[var(--color-brass-dark)]">
          Royalist
          <SimulatedBadge />
        </Link>
        <nav className="flex flex-wrap gap-4 text-sm">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-[var(--color-ink)]/80 hover:text-[var(--color-brass-dark)]">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
