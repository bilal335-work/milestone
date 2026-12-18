"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FERNLY_INPUT_CLS,
  FERNLY_LABEL_CLS,
} from "@/components/ui/fernly-shared";
import { PortalCollapsible } from "./PortalUI";
import ProgressButton from "./ProgressButton";

export default function NewClientForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "The client didn't save. Try again.");
      return;
    }
    setName("");
    setContactName("");
    setContactEmail("");
    router.refresh();
  }

  return (
    <PortalCollapsible
      title="New client"
      description="Add a client record so you can create projects and invite them."
      actionLabel="Add client"
    >
      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-3">
          <label htmlFor="client-name" className={FERNLY_LABEL_CLS}>
            Client name
            <input
              id="client-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Oakridge Books"
              required
              minLength={2}
              className={FERNLY_INPUT_CLS}
            />
          </label>
          <label htmlFor="contact-name" className={FERNLY_LABEL_CLS}>
            Contact name
            <input
              id="contact-name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="e.g. Maya Patel"
              required
              minLength={2}
              className={FERNLY_INPUT_CLS}
            />
          </label>
          <label htmlFor="contact-email" className={FERNLY_LABEL_CLS}>
            Contact email
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              onBlur={(e) => {
                if (e.currentTarget.value.trim()) e.currentTarget.reportValidity();
              }}
              placeholder="e.g. maya@oakridgebooks.co.uk"
              required
              className={FERNLY_INPUT_CLS}
            />
          </label>
        </div>

        {error && (
          <div
            className="rounded-xl bg-[var(--fy-rose-bg)] px-3.5 py-2.5 text-[13.5px] font-medium text-[var(--fy-rose)]"
            role="alert"
          >
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <ProgressButton
            type="submit"
            busy={busy}
            label="Add client"
            busyLabel="Adding client"
          />
        </div>
      </form>
    </PortalCollapsible>
  );
}
