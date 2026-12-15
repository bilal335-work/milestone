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
  const clientName = (id: string) => store.clients.find((c) => c.id === id)?.name ?? "";

  return (
    <Shell user={user}>
      <h1>Projects</h1>
      <p className="sub">
        {isTeam(user)
          ? `You're on the ${PLANS[store.organisation.plan].name} plan: ${store.projects.length} of ${PLANS[store.organisation.plan].maxProjects} projects used.`
          : "Projects we're working on for you."}
      </p>
      {projects.length === 0 ? (
        <div className="empty">No projects yet. {isTeam(user) ? "Create the first one below." : ""}</div>
      ) : (
        <div className="list">
          {projects.map((p) => {
            const open = store.deliverables.filter(
              (d) => d.projectId === p.id && d.status !== "approved",
            ).length;
            return (
              <div className="row-card" key={p.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title"><Link href={`/projects/${p.id}`}>{p.name}</Link></div>
                    <div className="meta">{clientName(p.clientId)} · due {p.dueDate} · {open} deliverable{open === 1 ? "" : "s"} still open</div>
                  </div>
                </div>
                <p className="meta">{p.summary}</p>
              </div>
            );
          })}
        </div>
      )}
      {isTeam(user) && (
        <>
          <h2>Add a project</h2>
          <NewProjectForm clients={store.clients.map((c) => ({ id: c.id, name: c.name }))} />
        </>
      )}
    </Shell>
  );
}
