import DashboardClient from "@/components/DashboardClient";
import { loadDashboardProps } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function DashboardTeamPage() {
  const props = await loadDashboardProps();
  return <DashboardClient key="team" {...props} initialView="team" />;
}
