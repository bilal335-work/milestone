import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import NewProjectForm from "@/components/NewProjectForm";
import MilestoneTrack from "@/components/MilestoneTrack";
import ScrollMemory from "@/components/ScrollMemory";
import { currentUser } from "@/lib/auth";
import { isTeam, PLANS } from "@/lib/domain";
import {
  getUserOrganisation,
  visibleClients,
  visibleDeliverables,
  visibleMilestones,
  visibleProjects,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");

  const [org, projects, clients, deliverables, milestones] = await Promise.all([
    getUserOrganisation(user),
    visibleProjects(user),
    visibleClients(user),
    visibleDeliverables(user),
    visibleMilestones(user),
  ]);

  const clientName = (id: string) =>
    clients.find((c) => c.id === id)?.name ?? "";
  const plan = org ? PLANS[org.plan] : PLANS.free;

  return (
    <Shell user={user}>
      <div className="page-head">
        <div>
          <div className="page-kicker">Project index</div>
          <h1>Projects</h1>
          <p className="sub">
            {isTeam(user)
              ? `You're on the ${plan.name} plan: ${projects.length} of ${plan.maxProjects} projects used.`
              : "Projects we're working on for you."}
          </p>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="empty">
          No projects yet.{" "}
          {isTeam(user)
            ? "Create the first one below."
            : "Your studio will add your project here when work starts."}
        </div>
      ) : (
        <div className="sheet numbered">
          <div className="sheet-head-row">
            <span>Project &amp; open work</span>
            <span>Milestones</span>
          </div>
          {projects.map((p) => {
            const open = deliverables.filter(
              (d) => d.projectId === p.id && d.status !== "approved",
            ).length;
            const ms = milestones.filter((m) => m.projectId === p.id);
            return (
              <div className="sheet-row" key={p.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">
                      <ScrollMemory>
                        <Link href={`/projects/${p.id}`}>{p.name}</Link>
                      </ScrollMemory>
                    </div>
                    <div className="meta-row">
                      <span>{clientName(p.clientId)}</span>
                      <span className="sep">/</span>
                      <span className="mono">due {p.dueDate}</span>
                      <span className="sep">/</span>
                      <span className="mono">
                        {open} open deliverable{open === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>
                  <MilestoneTrack items={ms} unit="milestones" />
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
          {clients.length === 0 ? (
            <div className="panel">
              <p style={{ marginTop: 0 }}>
                Add a client first so you can link the new project to them.
              </p>
              <Link href="/clients" className="btn">
                Add a client
              </Link>
            </div>
          ) : (
            <NewProjectForm
              clients={clients.map((c) => ({ id: c.id, name: c.name }))}
            />
          )}
        </>
      )}
    </Shell>
  );
}
