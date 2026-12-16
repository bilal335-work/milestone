"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
    <form onSubmit={submit} className="panel">
      <div className="row-title">New project</div>
      {error && (
        <div className="error" role="alert" style={{ marginTop: 12 }}>
          {error}
        </div>
      )}
      <div className="field" style={{ marginTop: 12 }}>
        <label htmlFor="name">Project name</label>
        <input
          id="name"
          name="name"
          required
          minLength={3}
          placeholder="e.g. Spring menu redesign"
        />
      </div>
      <div className="field">
        <label htmlFor="clientId">Client</label>
        <select id="clientId" name="clientId" required>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="summary">Summary</label>
        <textarea
          id="summary"
          name="summary"
          rows={2}
          placeholder="What are you making, in plain words?"
        />
      </div>
      <div className="field">
        <label htmlFor="dueDate">Due date</label>
        <input id="dueDate" name="dueDate" type="date" required />
      </div>
      <ProgressButton
        type="submit"
        busy={busy}
        label="Create project"
        busyLabel="Creating project"
      />
    </form>
  );
}
