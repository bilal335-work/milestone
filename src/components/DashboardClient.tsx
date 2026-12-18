"use client";

import dynamic from "next/dynamic";
import type { FernlyDashboardProps } from "@/components/ui/fernly-project-dashboard";
import DashboardSkeleton from "./DashboardSkeleton";

const FernlyDashboard = dynamic(
  () => import("@/components/ui/fernly-project-dashboard"),
  {
    ssr: false,
    loading: () => <DashboardSkeleton />,
  },
);

export default function DashboardClient(props: FernlyDashboardProps) {
  return <FernlyDashboard {...props} />;
}
