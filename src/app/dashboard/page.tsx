import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import MilestoneTrack from "@/components/MilestoneTrack";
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
              : "Your projects, what is waiting on you, and what is ready to download."}
          </p>
          <p className="summary-line">
            <strong>{awaiting.length}</strong>{" "}
            {awaiting.length === 1 ? "deliverable" : "deliverables"} awaiting
            approval · <strong>{projects.length}</strong> active{" "}
            {projects.length === 1 ? "project" : "projects"} ·{" "}
            <strong>{changes.length}</strong>{" "}
            {changes.length === 1 ? "change" : "changes"} requested ·{" "}
            <strong>{unpaid.length}</strong> unpaid{" "}
            {unpaid.length === 1 ? "invoice" : "invoices"}
            {unpaid.length > 0 && (
              <>
                {" "}
                totalling <strong>{formatMoney(unpaidTotal, "GBP")}</strong>
              </>
            )}
          </p>
        </div>
      </div>

      <h2>Waiting on approval</h2>
      {awaiting.length === 0 ? (
        <div className="empty">Nothing is waiting on approval right now.</div>
      ) : (
        <div className="rows">
          {awaiting.map((d) => {
            const project = projects.find((p) => p.id === d.projectId);
            return (
              <div className="row" key={d.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">{d.title}</div>
                    <div className="meta-row">
                      <span>{project?.name}</span>
                      <span className="sep" aria-hidden="true">
                        ·
                      </span>
                      <span>{project ? clientName(project.clientId) : ""}</span>
                    </div>
                  </div>
                  <div className="row-actions">
                    <StatusBadge status={d.status} />
                    <Link className="text-link" href={`/projects/${d.projectId}`}>
                      Open project <span aria-hidden="true">→</span>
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
        <div className="rows">
          {projects.map((p) => {
            const ms = milestones.filter((m) => m.projectId === p.id);
            return (
              <div className="row" key={p.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">
                      <Link href={`/projects/${p.id}`}>{p.name}</Link>
                    </div>
                    <div className="meta-row">
                      <span>{clientName(p.clientId)}</span>
                      <span className="sep" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        Due <span className="mono">{p.dueDate}</span>
                      </span>
                    </div>
                  </div>
                  <MilestoneTrack items={ms} unit="milestones" />
                </div>
                <p className="meta row-summary">{p.summary}</p>
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}
