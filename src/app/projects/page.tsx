import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import NewProjectForm from "@/components/NewProjectForm";
import { currentUser } from "@/lib/auth";
import { isTeam, PLANS } from "@/lib/domain";
import { getStore, visibleProjects } from "@/lib/store";

export default async function ProjectsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const store = getStore();
  const projects = visibleProjects(user);
  const clientName = (id: string) =>
    store.clients.find((c) => c.id === id)?.name ?? "";

  return (
    <Shell user={user}>
      <div className="page-head">
        <div>
          <h1>Projects</h1>
          <p className="sub">
            {isTeam(user)
              ? `You're on the ${PLANS[store.organisation.plan].name} plan: ${store.projects.length} of ${PLANS[store.organisation.plan].maxProjects} projects used.`
              : "Projects we're working on for you."}
          </p>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="empty">
          No projects yet. {isTeam(user) ? "Create the first one below." : ""}
        </div>
      ) : (
        <div className="sheet">
          {projects.map((p) => {
            const open = store.deliverables.filter(
              (d) => d.projectId === p.id && d.status !== "approved",
            ).length;
            const ms = store.milestones.filter((m) => m.projectId === p.id);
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
                      <span className="sep">/</span>
                      <span>
                        {open} deliverable{open === 1 ? "" : "s"} still open
                      </span>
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

      {isTeam(user) && (
        <>
          <h2>Add a project</h2>
          <NewProjectForm
            clients={store.clients.map((c) => ({ id: c.id, name: c.name }))}
          />
        </>
      )}
    </Shell>
  );
}
