"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProgressButton from "./ProgressButton";

function useSubmit() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(
    request: () => Promise<Response>,
    fallback: string,
  ): Promise<boolean> {
    setBusy(true);
    setError("");
    try {
      const res = await request();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? fallback);
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError(fallback);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { error, busy, run };
}

export function NewMilestoneForm({ projectId }: { projectId: string }) {
  const { error, busy, run } = useSubmit();
  return (
    <form
      className="panel"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const ok = await run(
          () =>
            fetch(`/api/projects/${projectId}/milestones`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: data.get("title"),
                dueDate: data.get("dueDate"),
              }),
            }),
          "The milestone didn't save. Try again.",
        );
        if (ok) form.reset();
      }}
    >
      <div className="row-title">Add milestone</div>
      <div className="field" style={{ marginTop: 12 }}>
        <label htmlFor="milestone-title">Milestone title</label>
        <input
          id="milestone-title"
          name="title"
          required
          minLength={2}
          placeholder="e.g. Design sign-off"
        />
      </div>
      <div className="field">
        <label htmlFor="milestone-due">Due date</label>
        <input id="milestone-due" name="dueDate" type="date" required />
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <ProgressButton
        type="submit"
        busy={busy}
        label="Add milestone"
        busyLabel="Adding milestone"
      />
    </form>
  );
}

export function MilestoneDoneButton({
  milestoneId,
  done,
}: {
  milestoneId: string;
  done: boolean;
}) {
  const { error, busy, run } = useSubmit();
  return (
    <span>
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          run(
            () =>
              fetch(`/api/milestones/${milestoneId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ done: !done }),
              }),
            "That didn't update. Try again.",
          )
        }
      >
        {done ? "Reopen" : "Mark done"}
      </button>
      {error && (
        <span className="error" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}

export function NewInvoiceForm({
  projectId,
  projects,
}: {
  projectId?: string;
  projects?: { id: string; name: string }[];
}) {
  const { error, busy, run } = useSubmit();
  return (
    <form
      className="panel"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const targetProject = projectId ?? String(data.get("projectId") ?? "");
        const ok = await run(
          () =>
            fetch(`/api/projects/${targetProject}/invoices`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                description: data.get("description"),
                amount: Number(data.get("amount")),
                currency: data.get("currency"),
                dueDate: data.get("dueDate"),
              }),
            }),
          "The invoice didn't save. Try again.",
        );
        if (ok) form.reset();
      }}
    >
      <div className="row-title">Raise invoice</div>
      {!projectId && projects && (
        <div className="field" style={{ marginTop: 12 }}>
          <label htmlFor="invoice-project">Project</label>
          <select id="invoice-project" name="projectId" required>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div
        className="field"
        style={!projectId && projects ? undefined : { marginTop: 12 }}
      >
        <label htmlFor="invoice-description">Description</label>
        <input
          id="invoice-description"
          name="description"
          required
          minLength={2}
          placeholder="e.g. Website build, final payment"
        />
      </div>
      <div className="field">
        <label htmlFor="invoice-amount">Amount</label>
        <input
          id="invoice-amount"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          required
          placeholder="e.g. 1200"
        />
      </div>
      <div className="field">
        <label htmlFor="invoice-currency">Currency</label>
        <select id="invoice-currency" name="currency" defaultValue="USD">
          <option value="GBP">GBP (£)</option>
          <option value="USD">USD ($)</option>
          <option value="EUR">EUR (€)</option>
          <option value="PKR">PKR (Rs)</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="invoice-due">Due date</label>
        <input id="invoice-due" name="dueDate" type="date" required />
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <ProgressButton
        type="submit"
        busy={busy}
        label="Raise invoice"
        busyLabel="Raising invoice"
      />
    </form>
  );
}

export function NewDeliverableForm({
  projectId,
  invoices,
}: {
  projectId: string;
  invoices: { id: string; number: string; description: string; status: string }[];
}) {
  const { error, busy, run } = useSubmit();
  const [isFinal, setIsFinal] = useState(false);
  return (
    <form
      className="panel"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        data.set("isFinal", isFinal ? "true" : "false");
        const ok = await run(
          () =>
            fetch(`/api/projects/${projectId}/deliverables`, {
              method: "POST",
              body: data,
            }),
          "The deliverable didn't save. Try again.",
        );
        if (ok) {
          form.reset();
          setIsFinal(false);
        }
      }}
    >
      <div className="row-title">Add deliverable</div>
      <div className="field" style={{ marginTop: 12 }}>
        <label htmlFor="deliverable-title">Title</label>
        <input
          id="deliverable-title"
          name="title"
          required
          minLength={2}
          placeholder="e.g. Homepage design draft"
        />
      </div>
      <div className="field">
        <label htmlFor="deliverable-description">Description</label>
        <textarea
          id="deliverable-description"
          name="description"
          rows={2}
          placeholder="What should the client look at?"
        />
      </div>
      <div className="field">
        <label htmlFor="deliverable-file">File (up to 10 MB)</label>
        <input id="deliverable-file" name="file" type="file" />
      </div>
      <div className="field">
        <label htmlFor="deliverable-final">
          <input
            id="deliverable-final"
            type="checkbox"
            checked={isFinal}
            onChange={(e) => setIsFinal(e.target.checked)}
            style={{ width: "auto", marginRight: 8 }}
          />
          Final deliverable, locked until its invoice is paid
        </label>
      </div>
      {isFinal && (
        <div className="field">
          <label htmlFor="deliverable-invoice">Unlocking invoice</label>
          {invoices.length === 0 ? (
            <p className="meta">
              Raise an invoice for this project first, then link it here.
            </p>
          ) : (
            <select id="deliverable-invoice" name="invoiceId" required>
              {invoices.map((invoice) => (
                <option key={invoice.id} value={invoice.id}>
                  {invoice.number} · {invoice.description} ({invoice.status})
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
      <ProgressButton
        type="submit"
        busy={busy}
        label="Add deliverable"
        busyLabel="Adding deliverable"
      />
    </form>
  );
}

export function UploadFileForm({ deliverableId }: { deliverableId: string }) {
  const { error, busy, run } = useSubmit();
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const ok = await run(
          () =>
            fetch(`/api/deliverables/${deliverableId}/files`, {
              method: "POST",
              body: new FormData(form),
            }),
          "The file didn't upload. Try again.",
        );
        if (ok) form.reset();
      }}
      style={{ marginTop: 12 }}
    >
      <div className="field">
        <label htmlFor={`upload-${deliverableId}`}>
          Upload a new version (up to 10 MB)
        </label>
        <input id={`upload-${deliverableId}`} name="file" type="file" required />
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <ProgressButton
        type="submit"
        busy={busy}
        label="Upload new version"
        busyLabel="Uploading"
      />
    </form>
  );
}
