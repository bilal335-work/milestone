import { redirect } from "next/navigation";
import DashboardClient from "@/components/DashboardClient";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen w-full">
      <DashboardClient
        accent="#1d7347"
        workspaceName="Milestone"
        userName={user.name}
        userAvatar="/avatar-bilal.jpg"
        theme="light"
      />
    </div>
  );
}
