import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  if (!user) redirect("/login");

  return <Shell user={user}>{children}</Shell>;
}
