"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Link2 } from "lucide-react";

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
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <input
          readOnly
          value={url}
          aria-label={`New invite link for ${email}`}
          onFocus={(event) => event.currentTarget.select()}
          className="h-9 w-44 rounded-full border-[1.5px] border-border bg-muted px-3 font-mono text-[12px] text-foreground outline-none focus-visible:border-[var(--fy-600)]"
        />
        <button
          type="button"
          className="fy-chip fy-focus inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold text-foreground"
          onClick={copy}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[var(--fy-text)]" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        className="fy-chip fy-focus inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-semibold text-foreground disabled:opacity-50"
        disabled={busy}
        onClick={create}
      >
        <Link2 className="h-3.5 w-3.5" />
        {busy ? "Creating..." : "New link"}
      </button>
      {error ? (
        <span
          role="alert"
          className="rounded-lg bg-[var(--fy-rose-bg)] px-2 py-1 text-[12px] font-medium text-[var(--fy-rose)]"
        >
          {error}
        </span>
      ) : null}
    </span>
  );
}
