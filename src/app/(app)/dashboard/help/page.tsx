import DashboardClient from "@/components/DashboardClient";
import { loadDashboardProps } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function DashboardHelpPage() {
  const props = await loadDashboardProps();
  return <DashboardClient key="help" {...props} initialView="help" />;
}
