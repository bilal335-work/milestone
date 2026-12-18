import { redirect } from "next/navigation";
import DashboardClient from "@/components/DashboardClient";
import { fernlyDashboardHref, isFernlyView } from "@/components/ui/fernly-shared";
import { loadDashboardProps } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  if (view && view !== "dashboard" && isFernlyView(view)) {
    redirect(fernlyDashboardHref(view));
  }

  const props = await loadDashboardProps();
  return (
    <div className="min-h-screen w-full">
      <DashboardClient {...props} initialView="dashboard" />
    </div>
  );
}
