"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FERNLY_INPUT_CLS,
  FERNLY_LABEL_CLS,
} from "@/components/ui/fernly-shared";
import ProgressButton from "./ProgressButton";

export default function CommentForm({
  projectId,
  deliverableId,
}: {
  projectId: string;
  deliverableId?: string;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, deliverableId, body }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Your comment didn't post. Try again.");
      return;
    }
    setBody("");
    router.refresh();
  }

  const isEmpty = body.trim().length === 0;

  return (
    <form onSubmit={submit} className="grid gap-3">
      {error && (
        <div
          className="rounded-xl bg-[var(--fy-rose-bg)] px-3.5 py-2.5 text-[13.5px] font-medium text-[var(--fy-rose)]"
          role="alert"
        >
          {error}
        </div>
      )}
      <label
        htmlFor={`comment-${deliverableId ?? projectId}`}
        className={FERNLY_LABEL_CLS}
      >
        Add a comment
        <textarea
          id={`comment-${deliverableId ?? projectId}`}
          rows={deliverableId ? 2 : 3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write it the way you'd say it. The other side sees it here."
          required
          className={`${FERNLY_INPUT_CLS} h-auto resize-y py-2.5 ${
            deliverableId ? "min-h-[68px]" : "min-h-[88px]"
          }`}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <ProgressButton
          type="submit"
          className={deliverableId ? "fy-ghost" : undefined}
          busy={busy}
          disabled={isEmpty}
          label="Post comment"
          busyLabel="Posting"
        />
        {isEmpty && !busy && (
          <span className="text-[12.5px] text-muted-foreground">
            Write a comment to post it.
          </span>
        )}
      </div>
    </form>
  );
}
