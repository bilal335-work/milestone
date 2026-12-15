"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
    <div>
      {error && <div className="error" role="alert">{error}</div>}
      <button type="button" disabled={busy} onClick={upgrade}>
        Upgrade to Pro (demo, no real charge)
      </button>
    </div>
  );
}
