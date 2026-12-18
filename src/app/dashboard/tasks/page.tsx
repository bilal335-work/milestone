import DashboardClient from "@/components/DashboardClient";
import { loadDashboardProps } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function DashboardTasksPage() {
  const props = await loadDashboardProps();
  return (
    <div className="min-h-screen w-full">
      <DashboardClient {...props} initialView="tasks" />
    </div>
  );
}
