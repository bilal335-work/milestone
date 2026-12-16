"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
    <form onSubmit={submit}>
      {error && <div className="error" role="alert">{error}</div>}
      <div className="field">
        <label htmlFor={`comment-${deliverableId ?? projectId}`}>Add a comment</label>
        <textarea
          id={`comment-${deliverableId ?? projectId}`}
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write it the way you'd say it. The other side sees it here."
          required
        />
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <button type="submit" disabled={busy || isEmpty}>
          Post comment
        </button>
        {isEmpty && !busy && (
          <span className="meta" style={{ fontSize: 12.5, marginTop: 0 }}>
            Write a comment to post it.
          </span>
        )}
      </div>
    </form>
  );
}
