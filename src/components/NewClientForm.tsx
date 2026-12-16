"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
      body: JSON.stringify({ name: name.trim(), contactName: contactName.trim(), contactEmail: contactEmail.trim() }),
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
    <form onSubmit={submit} className="panel">
      <div className="row-title">New client</div>
      <div className="field" style={{ marginTop: 12 }}>
        <label htmlFor="client-name">Client name</label>
        <input
          id="client-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Oakridge Books"
          required
          minLength={2}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-name">Contact name</label>
        <input
          id="contact-name"
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          placeholder="e.g. Maya Patel"
          required
          minLength={2}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-email">Contact email</label>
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
        />
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <button type="submit" disabled={busy}>
        Add client
      </button>
    </form>
  );
}
