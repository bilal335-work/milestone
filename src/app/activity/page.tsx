import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import ActivityFeed from "@/components/ActivityFeed";
import { PortalStatusChip } from "@/components/PortalUI";
import { FernlyPageHeader } from "@/components/ui/fernly-shared";
import { currentUser } from "@/lib/auth";
import { getUserSettings, visibleActivity } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const [initial, settings] = await Promise.all([
    visibleActivity(user, 30),
    getUserSettings(user),
  ]);

  return (
    <Shell user={user}>
      <FernlyPageHeader
        title="Activity"
        sub="Approvals, payments, comments and changes, newest first. This list refreshes itself every few seconds."
      >
        <PortalStatusChip tone="success">Live polling · 5s</PortalStatusChip>
      </FernlyPageHeader>
      <ActivityFeed initial={initial} timezone={settings.timezone} />
    </Shell>
  );
}
