import { notFound, redirect } from "next/navigation";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import DeliverableActions from "@/components/DeliverableActions";
import CommentForm from "@/components/CommentForm";
import { currentUser } from "@/lib/auth";
import { allowedTransitions, canDownload, formatMoney } from "@/lib/domain";
import { getStore, visibleProject } from "@/lib/store";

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
  const deliverables = store.deliverables.filter((d) => d.projectId === project.id);
  const comments = store.comments.filter((c) => c.projectId === project.id);
  const invoices = store.invoices.filter((i) => i.projectId === project.id);

  return (
    <Shell user={user}>
      <h1>{project.name}</h1>
      <p className="sub">{client?.name} · due {project.dueDate}</p>
      <p>{project.summary}</p>

      <h2>Milestones</h2>
      {milestones.length === 0 ? (
        <div className="empty">No milestones on this project yet.</div>
      ) : (
        <table>
          <thead><tr><th>Milestone</th><th>Due</th><th>Status</th></tr></thead>
          <tbody>
            {milestones.map((m) => (
              <tr key={m.id}>
                <td>{m.title}</td>
                <td>{m.dueDate}</td>
                <td>{m.done ? <span className="badge approved">Done</span> : <span className="badge draft">To do</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Deliverables</h2>
      {deliverables.length === 0 ? (
        <div className="empty">Nothing delivered yet. Files and approvals will show up here.</div>
      ) : (
        <div className="list">
          {deliverables.map((d) => {
            const invoice = invoices.find((i) => i.id === d.invoiceId);
            const downloadable = canDownload(user, project, d, invoice);
            return (
              <div className="row-card" key={d.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">{d.title}</div>
                    <div className="meta">{d.description}</div>
                  </div>
                  <StatusBadge status={d.status} />
                </div>

                {d.files.length === 0 ? (
                  <p className="meta">No files uploaded yet.</p>
                ) : (
                  <table style={{ marginTop: 12 }}>
                    <thead><tr><th>File</th><th>Version</th><th>Size</th><th>Access</th></tr></thead>
                    <tbody>
                      {d.files.map((f) => (
                        <tr key={f.id}>
                          <td>{f.fileName}</td>
                          <td>v{f.version}</td>
                          <td>{Math.round(f.sizeKb / 102.4) / 10} MB</td>
                          <td>
                            {downloadable ? (
                              <span className="badge unlocked">Download available (demo)</span>
                            ) : (
                              <span className="badge locked">
                                Locked until {invoice?.number ?? "the invoice"} is paid
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {d.isFinal && invoice && (
                  <p className="meta" style={{ marginTop: 10 }}>
                    Final files linked to {invoice.number} ({formatMoney(invoice.amountCents, invoice.currency)}), currently {invoice.status}.
                  </p>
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
        comments.map((c) => (
          <div className="comment" key={c.id}>
            <span className="who">{c.authorName}</span>{" "}
            <span className="when">{new Date(c.createdAt).toLocaleString("en-GB")}</span>
            <p>{c.body}</p>
          </div>
        ))
      )}
      <div style={{ marginTop: 18 }}>
        <CommentForm projectId={project.id} />
      </div>
    </Shell>
  );
}
