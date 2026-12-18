"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProgressButton from "./ProgressButton";

const BUSY_LABELS: Record<string, string> = {
  "Send for review": "Sending for review",
  Approve: "Approving",
  "Request changes": "Requesting changes",
  "Send updated version": "Sending updated version",
};

export default function DeliverableActions({
  deliverableId,
  transitions,
}: {
  deliverableId: string;
  transitions: { to: string; label: string }[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busyTo, setBusyTo] = useState<string | null>(null);
  const busy = busyTo !== null;

  if (transitions.length === 0) return null;

  async function act(to: string) {
    setBusyTo(to);
    setError("");
    const res = await fetch(`/api/deliverables/${deliverableId}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyTo(null);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong. Try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      {error && (
        <div
          className="rounded-xl bg-[var(--fy-rose-bg)] px-3.5 py-2.5 text-[13.5px] font-medium text-[var(--fy-rose)]"
          role="alert"
        >
          {error}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2.5">
        {transitions.map((t) => (
          <ProgressButton
            key={t.to}
            type="button"
            className={t.to === "changes_requested" ? "fy-ghost" : undefined}
            busy={busyTo === t.to}
            disabled={busy}
            label={t.label}
            busyLabel={BUSY_LABELS[t.label] ?? "Saving"}
            onClick={() => act(t.to)}
          />
        ))}
      </div>
    </div>
  );
}
