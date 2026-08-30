import type { AgentRunStepRecord, AgentStepName, AgentStepStatus } from "@/lib/types";
import { SimulatedBadge } from "@/components/simulated-badge";
import { STEP_META } from "@/app/trace/_lib/step-meta";
import { formatConfidence, formatTimestamp } from "@/app/trace/_lib/format";
import { SnapshotList } from "@/app/trace/_lib/snapshot-list";
import { OutreachDraftPreview } from "@/app/trace/_lib/outreach-draft-preview";

const STATUS_STYLE: Record<AgentStepStatus, { dot: string; label: string; text: string }> = {
  ok: { dot: "bg-green-600", label: "Completed", text: "text-green-700" },
  error: { dot: "bg-red-700", label: "Error", text: "text-red-700" },
  pending: { dot: "bg-amber-500", label: "Pending", text: "text-amber-700" },
};

/** One stage of the agent-trace stepper. `step` is null when this stage of
 *  the canonical pipeline has no recorded row yet (rendered as pending). */
export function StepCard({
  stepName,
  step,
  index,
}: {
  stepName: AgentStepName;
  step: AgentRunStepRecord | null;
  index: number;
}) {
  const meta = STEP_META[stepName];
  const status: AgentStepStatus = step?.status ?? "pending";
  const statusStyle = STATUS_STYLE[status];

  return (
    <li className="relative rounded-lg border border-black/10 bg-white/50 p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brass)]">
            Step {index + 1} · {meta.technicalName}
          </p>
          <h3 className="mt-0.5 font-serif text-lg font-semibold text-[var(--color-ink)]">
            {meta.title}
          </h3>
          <p className="mt-1 max-w-prose text-sm text-[var(--color-ink)]/70">{meta.description}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <SimulatedBadge />
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusStyle.text}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusStyle.dot}`} />
            {statusStyle.label}
          </span>
          <span className="text-xs text-[var(--color-ink)]/50">
            Confidence: {formatConfidence(step?.confidence ?? null)}
          </span>
        </div>
      </div>

      {step ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SnapshotList title="Input" snapshot={step.input_snapshot} />
          <SnapshotList title="Output" snapshot={step.output_snapshot} />
        </div>
      ) : (
        <p className="mt-4 text-sm text-[var(--color-ink)]/50">
          This step has not run yet in this trace.
        </p>
      )}

      {step?.error && (
        <p className="mt-3 rounded border border-red-700/30 bg-red-50 p-2 text-sm text-red-800">
          Error: {step.error}
        </p>
      )}

      {step && stepName === "outreach_draft" && (
        <OutreachDraftPreview outputSnapshot={step.output_snapshot} />
      )}

      {step?.created_at && (
        <p className="mt-3 text-right text-xs text-[var(--color-ink)]/40">
          Recorded {formatTimestamp(step.created_at)}
        </p>
      )}
    </li>
  );
}
