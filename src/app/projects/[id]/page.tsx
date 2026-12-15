import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import DeliverableActions from "@/components/DeliverableActions";
import CommentForm from "@/components/CommentForm";
import { CheckIcon, LockIcon, UnlockIcon } from "@/components/Icons";
import { currentUser } from "@/lib/auth";
import { allowedTransitions, canDownload, formatMoney, isTeam } from "@/lib/domain";
import { getStore, visibleProject } from "@/lib/store";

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
  const project = visibleProject(user, id);
  if (!project) notFound();
  const store = getStore();
  const client = store.clients.find((c) => c.id === project.clientId);
  const milestones = store.milestones.filter((m) => m.projectId === project.id);
  const deliverables = store.deliverables.filter(
    (d) => d.projectId === project.id,
  );
  const comments = store.comments.filter((c) => c.projectId === project.id);
  const invoices = store.invoices.filter((i) => i.projectId === project.id);

  const doneCount = milestones.filter((m) => m.done).length;
  const pct = milestones.length
    ? Math.round((doneCount / milestones.length) * 100)
    : 0;

  return (
    <Shell user={user}>
      <div className="breadcrumb">
        <Link href="/projects">Projects</Link>
        <span className="sep">/</span>
        <span>{project.name}</span>
      </div>

      <div className="page-head">
        <div>
          <h1>{project.name}</h1>
          <div className="meta-row">
            <span>{client?.name}</span>
            <span className="sep">/</span>
            <span className="mono">due {project.dueDate}</span>
          </div>
        </div>
        {milestones.length > 0 && (
          <div className="progress-wrap" style={{ marginTop: 0 }}>
            <div className="progress-track" aria-hidden="true">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="progress-label">
              {doneCount}/{milestones.length} milestones
            </span>
          </div>
        )}
      </div>

      <p style={{ marginTop: 0, maxWidth: "68ch" }}>{project.summary}</p>

      <h2>Milestones</h2>
      {milestones.length === 0 ? (
        <div className="empty">No milestones on this project yet.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Milestone</th>
                <th>Due</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {milestones.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 500 }}>{m.title}</td>
                  <td className="mono">{m.dueDate}</td>
                  <td>
                    {m.done ? (
                      <span className="badge approved">
                        <CheckIcon size={12} />
                        Done
                      </span>
                    ) : (
                      <span className="badge draft">
                        <span className="badge-dot" aria-hidden="true" />
                        To do
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Deliverables</h2>
      {deliverables.length === 0 ? (
        <div className="empty">
          Nothing delivered yet. Files and approvals will show up here.
        </div>
      ) : (
        <div className="list">
          {deliverables.map((d) => {
            const invoice = invoices.find((i) => i.id === d.invoiceId);
            const downloadable = canDownload(user, project, d, invoice);
            const latestVersion = d.files.reduce(
              (max, file) => Math.max(max, file.version),
              0,
            );
            return (
              <div className="panel" key={d.id}>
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
                          <th>Size</th>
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
                            <td className="mono">
                              {Math.round(f.sizeKb / 102.4) / 10} MB
                            </td>
                            <td>
                              {downloadable ? (
                                <span className="badge unlocked">
                                  <UnlockIcon size={12} />
                                  Download available (demo)
                                </span>
                              ) : (
                                <span className="badge locked">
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
                  <div
                    className={
                      !downloadable
                        ? "gate-bar locked"
                        : invoice.status === "paid"
                          ? "gate-bar unlocked"
                          : "gate-bar team-info"
                    }
                  >
                    <span className="gate-left">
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
                            : `Payment gate active for client: linked to ${invoice.number} (${formatMoney(invoice.amountCents, invoice.currency)}), currently ${invoice.status}.`}
                      </span>
                    </span>
                    {!downloadable && (
                      <Link href="/invoices" className="mono" style={{ fontSize: 12.5, fontWeight: 500 }}>
                        Go to invoices
                      </Link>
                    )}
                  </div>
                )}

                <DeliverableActions
                  deliverableId={d.id}
                  transitions={allowedTransitions(user, project, d)}
                />
              </div>
            );
          })}
        </div>
      )}

      <h2>Comments</h2>
      {comments.length === 0 ? (
        <div className="empty">No comments yet. Start the conversation below.</div>
      ) : (
        <div className="comment-list">
          {comments.map((c) => (
            <div className="comment" key={c.id}>
              <div className="avatar-box" aria-hidden="true">
                {initials(c.authorName)}
              </div>
              <div className="comment-body">
                <div className="comment-head">
                  <span className="who">{c.authorName}</span>
                  <span className="when">
                    {new Date(c.createdAt).toLocaleString("en-GB")}
                  </span>
                </div>
                <p>{c.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="panel" style={{ marginTop: 18 }}>
        <CommentForm projectId={project.id} />
      </div>
    </Shell>
  );
}
