"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProgressButton from "./ProgressButton";

export default function UpgradeButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function upgrade() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/billing/upgrade", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "The upgrade didn't go through. Try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col items-start gap-2.5">
      {error && (
        <div
          className="rounded-xl bg-[var(--fy-rose-bg)] px-3.5 py-2.5 text-[13.5px] font-medium text-[var(--fy-rose)]"
          role="alert"
        >
          {error}
        </div>
      )}
      <ProgressButton
        type="button"
        busy={busy}
        onClick={upgrade}
        label="Upgrade to Pro (demo, no real charge)"
        busyLabel="Upgrading"
      />
    </div>
  );
}
