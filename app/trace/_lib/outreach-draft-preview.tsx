import { getStringField } from "@/app/trace/_lib/format";

/**
 * Renders the outreach_draft step's output as an inert email-preview box.
 *
 * IMPORTANT — simulation boundary: this content (already prefixed
 * "[FICTIONAL — DO NOT SEND]" in the seed fixture) must never be presented
 * as actionable. There is deliberately no "Send", "Copy as ready-to-send",
 * or similar affordance here — only a plain, non-interactive preview and a
 * caption explaining why.
 */
export function OutreachDraftPreview({
  outputSnapshot,
}: {
  outputSnapshot: Record<string, unknown>;
}) {
  const subject = getStringField(outputSnapshot, "draft_subject");
  const body = getStringField(outputSnapshot, "draft_body");
  const replyTo = getStringField(outputSnapshot, "reply_to_fixture");

  if (!subject && !body) return null;

  return (
    <div className="mt-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink)]/50">
        Draft preview
      </p>
      <div className="mt-1 rounded-md border border-dashed border-[var(--color-simulated)]/60 bg-white/60 p-3 font-mono text-xs leading-relaxed text-[var(--color-ink)]">
        {replyTo && <p className="text-[var(--color-ink)]/50">Reply-to: {replyTo}</p>}
        {subject && (
          <p className="mt-1">
            <span className="text-[var(--color-ink)]/50">Subject: </span>
            {subject}
          </p>
        )}
        {body && <p className="mt-2 whitespace-pre-wrap">{body}</p>}
      </div>
      <p className="mt-1 text-xs italic text-[var(--color-ink)]/50">
        This is inert, pre-recorded fixture text. It cannot be sent, copied as a ready-to-send
        message, or linked to a real inbox from this page.
      </p>
    </div>
  );
}
