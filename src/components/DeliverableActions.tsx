"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeliverableActions({
  deliverableId,
  transitions,
}: {
  deliverableId: string;
  transitions: { to: string; label: string }[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (transitions.length === 0) return null;

  async function act(to: string) {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/deliverables/${deliverableId}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong. Try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      {error && <div className="error" role="alert">{error}</div>}
      <div className="actions">
        {transitions.map((t) => (
          <button
            key={t.to}
            type="button"
            className={t.to === "changes_requested" ? "secondary" : ""}
            disabled={busy}
            onClick={() => act(t.to)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
