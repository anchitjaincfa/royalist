"use client";

import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Status = "idle" | "sending" | "sent" | "error";

export default function OpsSignInPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setErrorMessage(null);

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/ops`,
      },
    });

    if (error) {
      setStatus("error");
      setErrorMessage(error.message);
      return;
    }

    setStatus("sent");
  }

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-sm flex-col justify-center px-4 py-16">
      <h1 className="mb-1 font-serif text-2xl font-semibold text-[var(--color-brass-dark)]">
        Ops sign-in
      </h1>
      <p className="mb-6 text-sm text-[var(--color-ink)]/70">
        Owner-only. Enter your email for a magic sign-in link.
      </p>

      {status === "sent" ? (
        <div className="rounded border border-[var(--color-brass)]/40 bg-white/60 p-4 text-sm">
          Check your email for a sign-in link. You can close this tab.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="text-sm">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 block w-full rounded border border-black/20 bg-white px-3 py-2 text-sm text-[var(--color-ink)]"
              placeholder="you@example.com"
            />
          </label>
          <button
            type="submit"
            disabled={status === "sending"}
            className="rounded bg-[var(--color-brass-dark)] px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {status === "sending" ? "Sending…" : "Send magic link"}
          </button>
          {status === "error" && errorMessage ? (
            <p className="text-xs text-[var(--color-simulated)]">{errorMessage}</p>
          ) : null}
        </form>
      )}
    </main>
  );
}
