import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import DeliverableActions from "@/components/DeliverableActions";
import { currentUser } from "@/lib/auth";
import { allowedTransitions, isTeam } from "@/lib/domain";
import { getStore, visibleProjects } from "@/lib/store";

export default async function ApprovalsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const store = getStore();
  const projects = visibleProjects(user);
  const byId = new Map(projects.map((p) => [p.id, p]));
  const queue = store.deliverables.filter(
    (d) => byId.has(d.projectId) && d.status !== "approved" && d.status !== "draft",
  );

  return (
    <Shell user={user}>
      <h1>Approvals</h1>
      <p className="sub">
        {isTeam(user)
          ? "Work that's with clients for review, and work that came back with changes requested."
          : "Work that's ready for your review. Approve it, or ask for changes and say what you'd like different."}
      </p>
      {queue.length === 0 ? (
        <div className="empty">Nothing needs approval right now. Nice and quiet.</div>
      ) : (
        <div className="list">
          {queue.map((d) => {
            const project = byId.get(d.projectId)!;
            return (
              <div className="row-card" key={d.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">{d.title}</div>
                    <div className="meta">
                      <Link href={`/projects/${project.id}`}>{project.name}</Link>
                    </div>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                <p className="meta">{d.description}</p>
                <DeliverableActions
                  deliverableId={d.id}
                  transitions={allowedTransitions(user, project, d)}
                />
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}
