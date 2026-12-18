"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Info } from "lucide-react";
import {
  FERNLY_INPUT_CLS,
  FERNLY_LABEL_CLS,
} from "@/components/ui/fernly-shared";
import { PortalCollapsible } from "./PortalUI";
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
    <PortalCollapsible
      title="Invite someone"
      description="Create a single-use 7-day invite link for a teammate or client user."
      actionLabel="Create invite"
      defaultOpen
    >
      <div className="mb-4 flex items-start gap-2.5 rounded-2xl bg-muted px-4 py-3 text-[13.5px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 flex-none text-[var(--fy-text)]" />
        <span>
          Email sending isn&apos;t wired up yet. Copy the invite link below and send
          it directly.
        </span>
      </div>

      {inviteUrl && (
        <div className="mb-5 rounded-2xl bg-[var(--fy-soft)] p-4">
          <p className="text-[13.5px] font-semibold text-foreground">
            Invite link ready
          </p>
          <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              aria-label="Invite link"
              onClick={(e) => e.currentTarget.select()}
              className="h-11 min-w-0 flex-1 rounded-xl border-[1.5px] border-border bg-card px-3.5 font-mono text-[13px] text-foreground outline-none focus-visible:border-[var(--fy-600)]"
            />
            <button
              type="button"
              onClick={copyLink}
              className="fy-ghost fy-focus inline-flex h-11 flex-none items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[13.5px] font-semibold"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[var(--fy-text)]" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          <p className="mt-2 text-[12.5px] text-muted-foreground">
            Copy this link now. Only a hash of the token is stored, so it won&apos;t
            be shown again after you leave this page.
          </p>
        </div>
      )}

      <form onSubmit={submit} className="grid gap-4">
        <div className={`grid gap-4 ${role === "client" ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          <label htmlFor="invite-email" className={FERNLY_LABEL_CLS}>
            Email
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
              className={FERNLY_INPUT_CLS}
            />
          </label>

          <label htmlFor="invite-role" className={FERNLY_LABEL_CLS}>
            Role
            <select
              id="invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value as "member" | "client")}
              className={FERNLY_INPUT_CLS}
            >
              <option value="client">Client user (scoped to one client)</option>
              <option value="member">Team member (sees all clients)</option>
            </select>
          </label>

          {role === "client" && (
            <label htmlFor="invite-client" className={FERNLY_LABEL_CLS}>
              Client
              {clients.length === 0 ? (
                <span className="flex h-11 items-center rounded-xl bg-[var(--fy-amber-bg)] px-3.5 text-[13px] font-medium text-[var(--fy-amber)]">
                  No clients yet.{" "}
                  <Link
                    href="/clients"
                    className="ml-1 font-semibold underline underline-offset-[3px]"
                  >
                    Add a client first
                  </Link>
                </span>
              ) : (
                <select
                  id="invite-client"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  required
                  className={FERNLY_INPUT_CLS}
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </label>
          )}
        </div>

        {error && (
          <div
            className="rounded-xl bg-[var(--fy-rose-bg)] px-3.5 py-2.5 text-[13.5px] font-medium text-[var(--fy-rose)]"
            role="alert"
          >
            {error}
          </div>
        )}

        {needsClient && (
          <p className="text-[13px] text-muted-foreground">
            <Link
              href="/clients"
              className="font-semibold text-[var(--fy-text)] underline underline-offset-[3px]"
            >
              Add a client first
            </Link>
            , then you can invite a client user.
          </p>
        )}

        <div className="flex justify-end pt-1">
          <ProgressButton
            type="submit"
            busy={busy}
            disabled={needsClient}
            label="Create invite link"
            busyLabel="Creating link"
          />
        </div>
      </form>
    </PortalCollapsible>
  );
}
