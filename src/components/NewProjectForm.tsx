"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FERNLY_INPUT_CLS,
  FERNLY_LABEL_CLS,
} from "@/components/ui/fernly-shared";
import { PortalCollapsible } from "./PortalUI";
import ProgressButton from "./ProgressButton";

export default function NewProjectForm({
  clients,
}: {
  clients: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        clientId: form.get("clientId"),
        summary: form.get("summary") ?? "",
        dueDate: form.get("dueDate"),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "The project didn't save. Try again.");
      return;
    }
    router.push(`/projects/${data.project.id}`);
    router.refresh();
  }

  return (
    <PortalCollapsible
      title="New project"
      description="Link a client, add a brief, and set a due date."
      actionLabel="Add project"
    >
      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label htmlFor="name" className={FERNLY_LABEL_CLS}>
            Project name
            <input
              id="name"
              name="name"
              required
              minLength={3}
              placeholder="e.g. Spring menu redesign"
              className={FERNLY_INPUT_CLS}
            />
          </label>
          <label htmlFor="clientId" className={FERNLY_LABEL_CLS}>
            Client
            <select id="clientId" name="clientId" required className={FERNLY_INPUT_CLS}>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
          <label htmlFor="summary" className={FERNLY_LABEL_CLS}>
            Summary
            <textarea
              id="summary"
              name="summary"
              rows={2}
              placeholder="What are you making, in plain words?"
              className={`${FERNLY_INPUT_CLS} h-auto min-h-[76px] resize-y py-2.5`}
            />
          </label>
          <label htmlFor="dueDate" className={FERNLY_LABEL_CLS}>
            Due date
            <input
              id="dueDate"
              name="dueDate"
              type="date"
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
            label="Create project"
            busyLabel="Creating project"
          />
        </div>
      </form>
    </PortalCollapsible>
  );
}
