import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import DeliverableActions from "@/components/DeliverableActions";
import CommentForm from "@/components/CommentForm";
import MilestoneTrack from "@/components/MilestoneTrack";
import {
  MilestoneDoneButton,
  NewDeliverableForm,
  NewInvoiceForm,
  NewMilestoneForm,
  UploadFileForm,
} from "@/components/ProjectForms";
import { CheckIcon, LockIcon, UnlockIcon } from "@/components/Icons";
import { currentUser } from "@/lib/auth";
import { allowedTransitions, canDownload, formatMoney, isTeam } from "@/lib/domain";
import { getProjectDetail, getUserSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const [detail, settings] = await Promise.all([
    getProjectDetail(user, id),
    getUserSettings(user),
  ]);
  if (!detail) notFound();

  const { project, client, milestones, deliverables, comments, invoices } =
    detail;

  return (
    <Shell user={user}>
      <div className="breadcrumb">
        <Link href="/projects">Projects</Link>
        <span className="sep" aria-hidden="true">·</span>
        <span>{project.name}</span>
      </div>

      <div className="page-head project-head">
        <div>
          <h1>{project.name}</h1>
          <p className="sub">{project.summary}</p>
          <p className="summary-line">
            {client?.name ?? "Client not set"} · Due{" "}
            <span className="mono">{project.dueDate}</span> ·{" "}
            {milestones.filter((m) => m.done).length} of {milestones.length}{" "}
            milestones done · {deliverables.length}{" "}
            {deliverables.length === 1 ? "deliverable" : "deliverables"}
          </p>
        </div>
        <MilestoneTrack items={milestones} unit="milestones" />
      </div>

      <h2>Milestones</h2>
      {milestones.length === 0 ? (
        <div className="empty">
          No milestones on this project yet. Milestones and due dates will be
          listed here once added.
        </div>
      ) : (
        <div className="milestone-list">
          {milestones.map((m, index) => {
            const current = !m.done && milestones.slice(0, index).every((x) => x.done);
            return (
              <div
                key={m.id}
                className={`milestone-item${m.done ? " done" : current ? " current" : ""}`}
              >
                <div className="milestone-item-top" aria-hidden="true">
                  <span className="milestone-node">
                    {m.done ? <CheckIcon size={10} /> : null}
                  </span>
                  <span className="milestone-line" />
                </div>
                <div className="milestone-item-title">{m.title}</div>
                <div className="milestone-item-meta">
                  <span>Due <span className="mono">{m.dueDate}</span></span>
                  <span>{m.done ? "Done" : current ? "Current" : "To do"}</span>
                  {isTeam(user) && (
                    <MilestoneDoneButton milestoneId={m.id} done={m.done} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isTeam(user) && <NewMilestoneForm projectId={project.id} />}

      <h2>Deliverables</h2>
      {deliverables.length === 0 ? (
        <div className="empty">
          Nothing delivered yet. Files and approvals will show up here.
        </div>
      ) : (
        <div className="deliverable-list">
          {deliverables.map((d) => {
            const invoice = invoices.find((i) => i.id === d.invoiceId);
            const downloadable = canDownload(user, project, d, invoice);
            const latestVersion = d.files.reduce(
              (max, file) => Math.max(max, file.version),
              0,
            );
            return (
              <section className="deliverable" key={d.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">{d.title}</div>
                    <div className="meta">{d.description}</div>
                  </div>
                  <StatusBadge status={d.status} />
                </div>

                {d.files.length === 0 ? (
                  <p className="meta" style={{ marginTop: 10, marginBottom: 0 }}>
                    No files uploaded yet.
                  </p>
                ) : (
                  <div className="file-table">
                    <table>
                      <thead>
                        <tr>
                          <th>File</th>
                          <th>Version</th>
                          <th className="num-right">Size</th>
                          <th>Access</th>
                        </tr>
                      </thead>
                      <tbody>
                        {d.files.map((f) => (
                          <tr
                            key={f.id}
                            className={
                              f.version < latestVersion ? "file-older" : undefined
                            }
                          >
                            <td className="mono">{f.fileName}</td>
                            <td className="mono">v{f.version}</td>
                            <td className="mono num-right">
                              {f.sizeKb < 1024
                                ? `${f.sizeKb} KB`
                                : `${Math.round(f.sizeKb / 102.4) / 10} MB`}
                            </td>
                            <td>
                              {downloadable ? (
                                <a
                                  className="access-note"
                                  href={`/api/files/${f.id}/download`}
                                >
                                  <UnlockIcon size={12} />
                                  Download
                                </a>
                              ) : (
                                <span className="access-note">
                                  <LockIcon size={12} />
                                  Locked until {invoice?.number ?? "the invoice"} is paid
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {d.isFinal && invoice && (
                  <div className="gate-note-block">
                    <span className="gate-note">
                      {!downloadable || (isTeam(user) && invoice.status !== "paid") ? (
                        <LockIcon size={14} />
                      ) : (
                        <UnlockIcon size={14} />
                      )}
                      <span>
                        {!downloadable
                          ? `Final files locked until ${invoice.number} (${formatMoney(invoice.amountCents, invoice.currency)}) is paid.`
                          : invoice.status === "paid"
                            ? `Final files unlocked (${invoice.number} paid, ${formatMoney(invoice.amountCents, invoice.currency)}).`
                            : `For the client, final files are linked to ${invoice.number} (${formatMoney(invoice.amountCents, invoice.currency)}), currently ${invoice.status}.`}
                      </span>
                    </span>
                    {!downloadable && (
                      <Link href="/invoices" className="text-link">
                        Go to invoices
                      </Link>
                    )}
                  </div>
                )}

                <DeliverableActions
                  deliverableId={d.id}
                  transitions={allowedTransitions(user, project, d)}
                />
                {isTeam(user) && <UploadFileForm deliverableId={d.id} />}
                <div className="comment-form-wrap">
                  <CommentForm projectId={project.id} deliverableId={d.id} />
                </div>
              </section>
            );
          })}
        </div>
      )}

      {isTeam(user) && (
        <>
          <NewDeliverableForm projectId={project.id} invoices={invoices} />
          <NewInvoiceForm projectId={project.id} />
        </>
      )}

      <h2>Comments</h2>
      {comments.length === 0 ? (
        <div className="empty">No comments yet. Start the conversation below.</div>
      ) : (
        <div className="comment-list">
          {comments.map((c) => (
            <div className="comment" key={c.id}>
              <div className="avatar" aria-hidden="true">
                {initials(c.authorName)}
              </div>
              <div className="comment-body">
                <div className="comment-head">
                  <span className="who">{c.authorName}</span>
                  <span className="when">
                    {new Date(c.createdAt).toLocaleString("en-GB", {
                          timeZone: settings.timezone,
                        })}
                  </span>
                </div>
                <p>{c.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="comment-form-wrap">
        <CommentForm projectId={project.id} />
      </div>
    </Shell>
  );
}
