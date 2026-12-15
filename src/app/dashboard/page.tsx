import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import { currentUser } from "@/lib/auth";
import { formatMoney, isTeam } from "@/lib/domain";
import {
  visibleClients,
  visibleDeliverables,
  visibleInvoices,
  visibleMilestones,
  visibleProjects,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");

  const [projects, deliverables, invoices, milestones, clients] =
    await Promise.all([
      visibleProjects(user),
      visibleDeliverables(user),
      visibleInvoices(user),
      visibleMilestones(user),
      visibleClients(user),
    ]);

  const awaiting = deliverables.filter((d) => d.status === "in_review");
  const changes = deliverables.filter(
    (d) => d.status === "changes_requested",
  );
  const unpaid = invoices.filter((i) => i.status === "open");
  const unpaidTotal = unpaid.reduce((sum, i) => sum + i.amountCents, 0);
  const clientName = (id: string) =>
    clients.find((c) => c.id === id)?.name ?? "";

  return (
    <Shell user={user}>
      <div className="page-head">
        <div>
          <h1>
            {isTeam(user) ? "Dashboard" : `Welcome, ${user.name.split(" ")[0]}`}
          </h1>
          <p className="sub">
            {isTeam(user)
              ? "What needs attention across your client projects."
              : "Your projects, what's waiting on you, and what's ready to download."}
          </p>
        </div>
      </div>

      <div className="stat-strip">
        <div className="stat-cell">
          <div className="stat-label">Active projects</div>
          <div className="stat-value">{projects.length}</div>
        </div>
        <div className="stat-cell">
          <div className="stat-label">Awaiting approval</div>
          <div className="stat-value">{awaiting.length}</div>
        </div>
        <div className="stat-cell">
          <div className="stat-label">Changes requested</div>
          <div className="stat-value">{changes.length}</div>
        </div>
        <div className="stat-cell">
          <div className="stat-label">Unpaid invoices</div>
          <div className="stat-value">{unpaid.length}</div>
          <div className="stat-sub mono">
            {unpaid.length
              ? formatMoney(unpaidTotal, "GBP")
              : "Nothing outstanding"}
          </div>
        </div>
      </div>

      <h2>Waiting on approval</h2>
      {awaiting.length === 0 ? (
        <div className="empty">Nothing is waiting on approval right now.</div>
      ) : (
        <div className="sheet">
          {awaiting.map((d) => {
            const project = projects.find((p) => p.id === d.projectId);
            return (
              <div className="sheet-row" key={d.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">{d.title}</div>
                    <div className="meta-row">
                      <span>{project?.name}</span>
                      <span className="sep">/</span>
                      <span>{project ? clientName(project.clientId) : ""}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <StatusBadge status={d.status} />
                    <Link
                      className="btn secondary"
                      href={`/projects/${d.projectId}`}
                    >
                      Open project
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h2>Projects</h2>
      {projects.length === 0 ? (
        <div className="empty">
          No projects yet.{" "}
          {isTeam(user) && (
            <Link href="/projects">Create your first project</Link>
          )}
        </div>
      ) : (
        <div className="sheet">
          {projects.map((p) => {
            const ms = milestones.filter((m) => m.projectId === p.id);
            const doneCount = ms.filter((m) => m.done).length;
            const pct = ms.length ? Math.round((doneCount / ms.length) * 100) : 0;
            return (
              <div className="sheet-row" key={p.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">
                      <Link href={`/projects/${p.id}`}>{p.name}</Link>
                    </div>
                    <div className="meta-row">
                      <span>{clientName(p.clientId)}</span>
                      <span className="sep">/</span>
                      <span className="mono">due {p.dueDate}</span>
                    </div>
                  </div>
                  {ms.length > 0 && (
                    <div className="progress-wrap" style={{ marginTop: 0 }}>
                      <div className="progress-track" aria-hidden="true">
                        <div
                          className="progress-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="progress-label">
                        {doneCount}/{ms.length} milestones
                      </span>
                    </div>
                  )}
                </div>
                <p className="meta" style={{ marginTop: 6, marginBottom: 0 }}>
                  {p.summary}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}
