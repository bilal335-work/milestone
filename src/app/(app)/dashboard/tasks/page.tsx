import DashboardClient from "@/components/DashboardClient";
import { loadDashboardProps } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function DashboardTasksPage() {
  const props = await loadDashboardProps();
  return <DashboardClient key="tasks" {...props} initialView="tasks" />;
}
