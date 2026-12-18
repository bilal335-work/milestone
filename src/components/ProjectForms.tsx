"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, RotateCcw, Upload } from "lucide-react";
import {
  FERNLY_INPUT_CLS,
  FERNLY_LABEL_CLS,
} from "@/components/ui/fernly-shared";
import { PortalCollapsible } from "./PortalUI";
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
    <PortalCollapsible
      title="Add milestone"
      description="Break the project into dated checkpoints."
      actionLabel="New milestone"
    >
      <form
        className="grid gap-4"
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
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
          <label htmlFor="milestone-title" className={FERNLY_LABEL_CLS}>
            Milestone title
            <input
              id="milestone-title"
              name="title"
              required
              minLength={2}
              placeholder="e.g. Design sign-off"
              className={FERNLY_INPUT_CLS}
            />
          </label>
          <label htmlFor="milestone-due" className={FERNLY_LABEL_CLS}>
            Due date
            <input
              id="milestone-due"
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

        <div className="flex justify-end">
          <ProgressButton
            type="submit"
            busy={busy}
            label="Add milestone"
            busyLabel="Adding milestone"
          />
        </div>
      </form>
    </PortalCollapsible>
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
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={busy}
        className={`fy-focus inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[12.5px] font-semibold transition-colors disabled:opacity-50 ${
          done
            ? "fy-chip text-foreground"
            : "bg-[var(--fy-soft)] text-[var(--fy-text)] hover:bg-[color-mix(in_srgb,var(--fy-700)_20%,var(--card))]"
        }`}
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
        {done ? (
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
        ) : (
          <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
        )}
        {done ? "Reopen" : "Mark done"}
      </button>
      {error && (
        <span
          className="rounded-lg bg-[var(--fy-rose-bg)] px-2 py-0.5 text-[12px] font-medium text-[var(--fy-rose)]"
          role="alert"
        >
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
    <PortalCollapsible
      title="Raise invoice"
      description="Create an invoice clients can pay to unlock linked final files."
      actionLabel="New invoice"
    >
      <form
        className="grid gap-4"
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
        <div className={`grid gap-4 ${!projectId && projects ? "md:grid-cols-2" : ""}`}>
          {!projectId && projects && (
            <label htmlFor="invoice-project" className={FERNLY_LABEL_CLS}>
              Project
              <select id="invoice-project" name="projectId" required className={FERNLY_INPUT_CLS}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label htmlFor="invoice-description" className={FERNLY_LABEL_CLS}>
            Description
            <input
              id="invoice-description"
              name="description"
              required
              minLength={2}
              placeholder="e.g. Website build, final payment"
              className={FERNLY_INPUT_CLS}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label htmlFor="invoice-amount" className={FERNLY_LABEL_CLS}>
            Amount
            <input
              id="invoice-amount"
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              required
              placeholder="e.g. 1200"
              className={FERNLY_INPUT_CLS}
            />
          </label>
          <label htmlFor="invoice-currency" className={FERNLY_LABEL_CLS}>
            Currency
            <select
              id="invoice-currency"
              name="currency"
              defaultValue="USD"
              className={FERNLY_INPUT_CLS}
            >
              <option value="GBP">GBP (£)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="PKR">PKR (Rs)</option>
            </select>
          </label>
          <label htmlFor="invoice-due" className={FERNLY_LABEL_CLS}>
            Due date
            <input
              id="invoice-due"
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

        <div className="flex justify-end">
          <ProgressButton
            type="submit"
            busy={busy}
            label="Raise invoice"
            busyLabel="Raising invoice"
          />
        </div>
      </form>
    </PortalCollapsible>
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
    <PortalCollapsible
      title="Add deliverable"
      description="Upload a draft for review or lock a final handoff behind an invoice."
      actionLabel="New deliverable"
    >
      <form
        className="grid gap-4"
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
        <div className="grid gap-4 md:grid-cols-2">
          <label htmlFor="deliverable-title" className={FERNLY_LABEL_CLS}>
            Title
            <input
              id="deliverable-title"
              name="title"
              required
              minLength={2}
              placeholder="e.g. Homepage design draft"
              className={FERNLY_INPUT_CLS}
            />
          </label>
          <label htmlFor="deliverable-file" className={FERNLY_LABEL_CLS}>
            File (up to 10 MB)
            <input
              id="deliverable-file"
              name="file"
              type="file"
              className="mt-0.5 text-[13.5px] text-muted-foreground"
            />
          </label>
        </div>

        <label htmlFor="deliverable-description" className={FERNLY_LABEL_CLS}>
          Description
          <textarea
            id="deliverable-description"
            name="description"
            rows={2}
            placeholder="What should the client look at?"
            className={`${FERNLY_INPUT_CLS} h-auto min-h-[76px] resize-y py-2.5`}
          />
        </label>

        <label
          htmlFor="deliverable-final"
          className="flex cursor-pointer items-center gap-3 rounded-2xl bg-muted px-4 py-3 text-[13.5px] font-medium text-foreground"
        >
          <input
            id="deliverable-final"
            type="checkbox"
            checked={isFinal}
            onChange={(e) => setIsFinal(e.target.checked)}
            className="flex-none"
          />
          <span>Final deliverable, locked until its invoice is paid</span>
        </label>

        {isFinal && (
          <label htmlFor="deliverable-invoice" className={FERNLY_LABEL_CLS}>
            Unlocking invoice
            {invoices.length === 0 ? (
              <p className="rounded-xl bg-[var(--fy-amber-bg)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--fy-amber)]">
                Raise an invoice for this project first, then link it here.
              </p>
            ) : (
              <select
                id="deliverable-invoice"
                name="invoiceId"
                required
                className={FERNLY_INPUT_CLS}
              >
                {invoices.map((invoice) => (
                  <option key={invoice.id} value={invoice.id}>
                    {invoice.number} · {invoice.description} ({invoice.status})
                  </option>
                ))}
              </select>
            )}
          </label>
        )}

        {error && (
          <div
            className="rounded-xl bg-[var(--fy-rose-bg)] px-3.5 py-2.5 text-[13.5px] font-medium text-[var(--fy-rose)]"
            role="alert"
          >
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <ProgressButton
            type="submit"
            busy={busy}
            label="Add deliverable"
            busyLabel="Adding deliverable"
          />
        </div>
      </form>
    </PortalCollapsible>
  );
}

export function UploadFileForm({ deliverableId }: { deliverableId: string }) {
  const { error, busy, run } = useSubmit();
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl bg-muted/70 p-3 sm:p-3.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="fy-focus inline-flex items-center gap-2 rounded-full text-[13px] font-semibold text-[var(--fy-text)] hover:underline hover:underline-offset-[3px]"
      >
        <Upload className="h-3.5 w-3.5" strokeWidth={2.2} />
        {open ? "Hide version upload" : "Upload a new version"}
      </button>

      {open ? (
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
            if (ok) {
              form.reset();
              setOpen(false);
            }
          }}
          className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <label
            htmlFor={`upload-${deliverableId}`}
            className="grid min-w-0 gap-1.5 text-[12.5px] font-medium text-muted-foreground"
          >
            Upload a new version (up to 10 MB)
            <input
              id={`upload-${deliverableId}`}
              name="file"
              type="file"
              required
              className="text-[13px] text-muted-foreground"
            />
          </label>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            {error && (
              <div
                className="rounded-xl bg-[var(--fy-rose-bg)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--fy-rose)]"
                role="alert"
              >
                {error}
              </div>
            )}
            <ProgressButton
              type="submit"
              className="fy-ghost"
              busy={busy}
              label="Upload new version"
              busyLabel="Uploading"
            />
          </div>
        </form>
      ) : null}
    </div>
  );
}
