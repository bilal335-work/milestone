"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProgressButton from "./ProgressButton";

export default function PayInvoiceButton({ invoiceId }: { invoiceId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function pay() {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/invoices/${invoiceId}/pay`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Payment didn't go through. Try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      {error && <div className="error" role="alert">{error}</div>}
      <ProgressButton
        type="button"
        busy={busy}
        onClick={pay}
        label="Pay now (demo, no real charge)"
        busyLabel="Paying"
      />
    </div>
  );
}
