"use client";

import { useState } from "react";
import type { FormEvent } from "react";

/**
 * Name of the honeypot field. Real visitors never see or fill this input;
 * a non-empty value on submit marks the request as bot traffic.
 */
const HONEYPOT_FIELD = "middle_name";

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; message: string }
  | { kind: "error"; message: string };

interface WaitlistApiResponse {
  ok: boolean;
  status?: "added" | "already_on_list";
  error?: string;
}

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [state, setState] = useState<SubmitState>({ kind: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!consent) {
      setState({
        kind: "error",
        message: "Please check the consent box to join the waitlist.",
      });
      return;
    }

    setState({ kind: "submitting" });

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          consent,
          [HONEYPOT_FIELD]: honeypot,
        }),
      });

      const data = (await response.json()) as WaitlistApiResponse;

      if (!response.ok || !data.ok) {
        setState({
          kind: "error",
          message: data.error ?? "Something went wrong. Please try again.",
        });
        return;
      }

      setState({
        kind: "success",
        message:
          data.status === "already_on_list"
            ? "You're already on the list — thanks!"
            : "You're on the list. Thanks for your interest.",
      });
      setEmail("");
      setConsent(false);
    } catch {
      setState({
        kind: "error",
        message: "Something went wrong. Please try again.",
      });
    }
  }

  const submitting = state.kind === "submitting";

  return (
    <div className="rounded-lg border border-black/10 bg-white/60 p-5">
      <h3 className="font-serif text-lg font-semibold text-[var(--color-brass-dark)]">
        Join the waitlist
      </h3>
      <p className="mt-1 text-sm text-[var(--color-ink)]/70">
        Royalist is a demo project, not a real service. Leave your email if
        you&apos;d like to hear about it — that&apos;s the only information we
        ask for.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
        <div>
          <label htmlFor="waitlist-email" className="block text-sm font-medium text-[var(--color-ink)]">
            Email address
          </label>
          <input
            id="waitlist-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={submitting}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-md border border-black/20 bg-[var(--color-parchment)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)] disabled:opacity-60"
          />
        </div>

        {/*
          Honeypot: hidden from real visitors (sighted or screen-reader) and
          excluded from tab order and autofill. Bots that blindly fill every
          input will populate this and get silently rejected server-side.
        */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="waitlist-middle-name">Middle name</label>
          <input
            id="waitlist-middle-name"
            name={HONEYPOT_FIELD}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>

        <div className="flex items-start gap-2">
          <input
            id="waitlist-consent"
            name="consent"
            type="checkbox"
            required
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            disabled={submitting}
            className="mt-1 h-4 w-4 rounded border-black/30"
          />
          <label htmlFor="waitlist-consent" className="text-sm text-[var(--color-ink)]/80">
            I&apos;d like to hear about Royalist — a demo project, not a real
            service.
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-[var(--color-brass-dark)] px-4 py-2 text-sm font-semibold text-[var(--color-parchment)] hover:bg-[var(--color-brass)] disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Join waitlist"}
        </button>

        {state.kind === "success" && (
          <p role="status" className="text-sm font-medium text-green-700">
            {state.message}
          </p>
        )}
        {state.kind === "error" && (
          <p role="alert" className="text-sm font-medium text-[var(--color-simulated)]">
            {state.message}
          </p>
        )}
      </form>

      <p className="mt-3 text-xs text-[var(--color-ink)]/60">
        Emails are stored only to notify you about this demo project and are
        never shared or sold. You can ask to have yours deleted at any time
        by emailing{" "}
        <a href="mailto:hello@example.com" className="underline">
          hello@example.com
        </a>
        .
      </p>
    </div>
  );
}
