"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Invite links are stored only as hashes, so an old link cannot be shown
// again. This creates a fresh link for the same person and revokes the old
// invite, then shows the new link ready to copy.
export default function NewInviteLinkButton({
  inviteId,
  email,
  role,
  clientId,
}: {
  inviteId: string;
  email: string;
  role: string;
  clientId?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function create() {
    setBusy(true);
    setError("");
    setCopied(false);
    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          role,
          clientId: role === "client" ? clientId : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not create a new link. Try again.");
        return;
      }
      await fetch(`/api/invites/${inviteId}`, { method: "DELETE" }).catch(
        () => null,
      );
      setUrl(`${window.location.origin}${data.invitePath}`);
      router.refresh();
    } catch {
      setError("Network problem. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (url) {
    return (
      <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
        <input
          readOnly
          value={url}
          aria-label={`New invite link for ${email}`}
          onFocus={(event) => event.currentTarget.select()}
          style={{ width: 180, fontSize: 12 }}
        />
        <button type="button" className="secondary" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </span>
    );
  }

  return (
    <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
      <button
        type="button"
        className="secondary"
        disabled={busy}
        onClick={create}
      >
        {busy ? "Creating..." : "New link"}
      </button>
      {error ? (
        <span role="alert" style={{ fontSize: 12 }}>
          {error}
        </span>
      ) : null}
    </span>
  );
}
