import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import { currentUser } from "@/lib/auth";
import { formatMoney, isTeam } from "@/lib/domain";
import { getStore, visibleInvoices, visibleProjects } from "@/lib/store";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const store = getStore();
  const projects = visibleProjects(user);
  const projectIds = new Set(projects.map((p) => p.id));
  const deliverables = store.deliverables.filter((d) => projectIds.has(d.projectId));
  const awaiting = deliverables.filter((d) => d.status === "in_review");
  const changes = deliverables.filter((d) => d.status === "changes_requested");
  const invoices = visibleInvoices(user);
  const unpaid = invoices.filter((i) => i.status === "open");
  const unpaidTotal = unpaid.reduce((sum, i) => sum + i.amountCents, 0);
  const clientName = (id: string) => store.clients.find((c) => c.id === id)?.name ?? "";

  return (
    <Shell user={user}>
      <h1>{isTeam(user) ? "Dashboard" : `Welcome, ${user.name.split(" ")[0]}`}</h1>
      <p className="sub">
        {isTeam(user)
          ? "What needs attention across your client projects."
          : "Your projects, what's waiting on you, and what's ready to download."}
      </p>

      <div className="grid">
        <div className="card"><div className="label">Active projects</div><div className="value">{projects.length}</div></div>
        <div className="card"><div className="label">Awaiting approval</div><div className="value">{awaiting.length}</div></div>
        <div className="card"><div className="label">Changes requested</div><div className="value">{changes.length}</div></div>
        <div className="card"><div className="label">Unpaid invoices</div><div className="value">{unpaid.length}</div><div className="meta">{unpaid.length ? formatMoney(unpaidTotal, "GBP") : "Nothing outstanding"}</div></div>
      </div>

      <h2>Waiting on approval</h2>
      {awaiting.length === 0 ? (
        <div className="empty">Nothing is waiting on approval right now.</div>
      ) : (
        <div className="list">
          {awaiting.map((d) => {
            const project = projects.find((p) => p.id === d.projectId);
            return (
              <div className="row-card" key={d.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">{d.title}</div>
                    <div className="meta">{project?.name} · {project ? clientName(project.clientId) : ""}</div>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                <div className="actions">
                  <Link className="btn secondary" href={`/projects/${d.projectId}`}>Open project</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h2>Projects</h2>
      {projects.length === 0 ? (
        <div className="empty">No projects yet.</div>
      ) : (
        <div className="list">
          {projects.map((p) => (
            <div className="row-card" key={p.id}>
              <div className="row-head">
                <div>
                  <div className="row-title"><Link href={`/projects/${p.id}`}>{p.name}</Link></div>
                  <div className="meta">{clientName(p.clientId)} · due {p.dueDate}</div>
                </div>
              </div>
              <p className="meta">{p.summary}</p>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}
