"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RevokeInviteButton({
  inviteId,
}: {
  inviteId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function revoke() {
    setBusy(true);
    await fetch(`/api/invites/${inviteId}`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      className="secondary"
      disabled={busy}
      onClick={revoke}
      style={{ padding: "5px 10px", fontSize: 12.5 }}
    >
      Revoke
    </button>
  );
}
