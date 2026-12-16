import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import DeliverableActions from "@/components/DeliverableActions";
import CommentForm from "@/components/CommentForm";
import MilestoneTrack from "@/components/MilestoneTrack";
import { CheckIcon, LockIcon, UnlockIcon } from "@/components/Icons";
import { currentUser } from "@/lib/auth";
import { allowedTransitions, canDownload, formatMoney, isTeam } from "@/lib/domain";
import { getProjectDetail } from "@/lib/store";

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
  const detail = await getProjectDetail(user, id);
  if (!detail) notFound();

  const { project, client, milestones, deliverables, comments, invoices } =
    detail;

  return (
    <Shell user={user}>
      <div className="breadcrumb">
        <Link href="/projects">Projects</Link>
        <span className="sep">/</span>
        <span>{project.name}</span>
      </div>

      <div className="title-block-head">
        <div className="title-block-main">
          <div>
            <div className="page-kicker">Project record</div>
            <h1>{project.name}</h1>
            <p className="sub" style={{ marginBottom: 0 }}>{project.summary}</p>
          </div>
          <MilestoneTrack items={milestones} unit="milestones" />
        </div>
        <div className="title-block-cells">
          <div className="title-block-cell">
            <div className="title-block-cell-key">Client</div>
            <div className="title-block-cell-val">{client?.name ?? "Not set"}</div>
          </div>
          <div className="title-block-cell">
            <div className="title-block-cell-key">Due</div>
            <div className="title-block-cell-val">{project.dueDate}</div>
          </div>
          <div className="title-block-cell">
            <div className="title-block-cell-key">Milestones</div>
            <div className="title-block-cell-val">
              {milestones.filter((m) => m.done).length} of {milestones.length} done
            </div>
          </div>
          <div className="title-block-cell">
            <div className="title-block-cell-key">Deliverables</div>
            <div className="title-block-cell-val">
              {deliverables.length} on sheet
            </div>
          </div>
        </div>
      </div>

      <h2>Milestones</h2>
      {milestones.length === 0 ? (
        <div className="empty">
          No milestones on this project yet. Milestones and due dates will be
          listed here once added.
        </div>
      ) : (
        <div className="milestone-rail">
          {milestones.map((m, index) => {
            const current = !m.done && milestones.slice(0, index).every((x) => x.done);
            return (
              <div
                key={m.id}
                className={`milestone-station${m.done ? " done" : current ? " current" : ""}`}
              >
                <div className="milestone-station-top" aria-hidden="true">
                  <span className="milestone-node">
                    {m.done ? <CheckIcon size={10} /> : null}
                  </span>
                  <span className="milestone-line" />
                </div>
                <div className="milestone-station-title">{m.title}</div>
                <div className="milestone-station-meta">
                  <span>due {m.dueDate}</span>
                  <span>{m.done ? "Done" : current ? "Current" : "To do"}</span>
                </div>
              </div>
            );
          })}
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
              <div className="panel approval-sheet" key={d.id}>
                <div className="approval-sheet-bar">
                  <span>Approval sheet</span>
                  <span>{d.isFinal ? "Final files" : "For review"}</span>
                </div>
                <div className="approval-sheet-body">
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
