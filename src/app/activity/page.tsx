import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import ActivityFeed from "@/components/ActivityFeed";
import { currentUser } from "@/lib/auth";
import { isTeam } from "@/lib/domain";
import { getStore, visibleProjects } from "@/lib/store";

export default async function ActivityPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const store = getStore();
  const initial = isTeam(user)
    ? store.audit.slice(0, 30)
    : store.audit
        .filter(
          (entry) =>
            visibleProjects(user).some((p) => entry.detail.includes(p.name)) ||
            entry.actorName === user.name,
        )
        .slice(0, 30);

  return (
    <Shell user={user}>
      <div className="page-head">
        <div>
          <h1>Activity</h1>
          <p className="sub">
            Approvals, payments, comments and changes, newest first. This list
            refreshes itself every few seconds.
          </p>
        </div>
      </div>
      <ActivityFeed initial={initial} />
    </Shell>
  );
}
