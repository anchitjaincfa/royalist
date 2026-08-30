import type { Metadata } from "next";
import { Nav } from "@/components/nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Royalist — a simulated royalty-rights casework sandbox",
  description:
    "A fully simulated demo of an AI-native royalty-recovery casework product. No real MLC or SoundExchange data; nothing here is a real financial claim.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <Nav />
        <div className="border-b border-black/10 bg-red-50 px-4 py-2 text-center text-xs font-medium text-[var(--color-simulated)]">
          Every figure and record on this site is SIMULATED demo data. Royalist is a
          portfolio/demo build, not a real royalty-recovery service.
        </div>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 py-10 text-xs text-[var(--color-ink)]/60">
          Royalist is a demonstration product. It is not a registered or licensed
          royalty-recovery service, is not affiliated with The MLC or SoundExchange,
          and does not represent any real client, estate, or claim.{" "}
          <a href="/faq" className="underline">Read the full methodology &amp; disclaimer.</a>
        </footer>
      </body>
    </html>
  );
}
