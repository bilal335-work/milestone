import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import ActivityFeed from "@/components/ActivityFeed";
import { currentUser } from "@/lib/auth";
import { visibleActivity } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const initial = await visibleActivity(user, 30);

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
