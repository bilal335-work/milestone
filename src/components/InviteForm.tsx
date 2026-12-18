"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ProgressButton from "./ProgressButton";

export default function InviteForm({
  clients,
}: {
  clients: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"member" | "client">("client");
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [inviteUrl, setInviteUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const needsClient = role === "client" && clients.length === 0;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setCopied(false);
    setInviteUrl("");

    let res: Response;
    try {
      res = await fetch("/api/invites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        role,
          clientId: role === "client" ? clientId : undefined,
        }),
      });
    } catch {
      setBusy(false);
      setError("Network problem. Check your connection and try again.");
      return;
    }
    const data = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setError(data.error ?? "Could not create the invite. Try again.");
      return;
    }

    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${data.invitePath}`
        : data.invitePath;
    setInviteUrl(fullUrl);
    setEmail("");
    router.refresh();
  }

  async function copyLink() {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="panel">
      <div className="row-title">Create an invite</div>
      <div className="notice" style={{ marginTop: 10 }}>
        Email sending isn't wired up yet. Copy the invite link below and send
        it directly.
      </div>

      {inviteUrl && (
        <div className="invite-box" style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 6 }}>
            Invite link ready
          </div>
          <div className="invite-url-row">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              aria-label="Invite link"
              className="mono"
              onClick={(e) => e.currentTarget.select()}
            />
            <button
              type="button"
              className="secondary"
              onClick={copyLink}
              style={{ whiteSpace: "nowrap" }}
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          <p className="meta" style={{ fontSize: 12.5, marginBottom: 0 }}>
            Copy this link now. Only a hash of the token is stored, so it won't
            be shown again after you leave this page.
          </p>
        </div>
      )}

      <form onSubmit={submit} style={{ marginTop: 14 }}>
        <div className="field">
          <label htmlFor="invite-email">Email</label>
          <input
            id="invite-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={(e) => {
              if (e.currentTarget.value.trim()) e.currentTarget.reportValidity();
            }}
            placeholder="e.g. maya@oakridgebooks.co.uk"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="invite-role">Role</label>
          <select
            id="invite-role"
            value={role}
            onChange={(e) => setRole(e.target.value as "member" | "client")}
          >
            <option value="client">Client user (scoped to one client)</option>
            <option value="member">Team member (sees all clients)</option>
          </select>
        </div>

        {role === "client" && (
          <div className="field">
            <label htmlFor="invite-client">Client</label>
            {clients.length === 0 ? (
              <p className="meta" style={{ marginTop: 4 }}>
                No clients yet. <Link href="/clients">Add a client first</Link>{" "}
                before inviting a client user.
              </p>
            ) : (
              <select
                id="invite-client"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                required
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}

        {needsClient && (
          <p className="meta" style={{ marginTop: 0, marginBottom: 10 }}>
            <Link href="/clients">Add a client first</Link>, then you can invite
            a client user.
          </p>
        )}

        <ProgressButton
          type="submit"
          busy={busy}
          disabled={needsClient}
          label="Create invite link"
          busyLabel="Creating link"
        />
      </form>
    </div>
  );
}
