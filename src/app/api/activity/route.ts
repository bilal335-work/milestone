import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getStore, visibleProjects } from "@/lib/store";
import { isTeam } from "@/lib/domain";

// Polled by the activity page every few seconds. A socket based version is
// on the roadmap. Polling keeps the demo free of extra services while the
// API shape stays the same.
export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const store = getStore();
  if (isTeam(user)) {
    return NextResponse.json({ activity: store.audit.slice(0, 30) });
  }
  const names = visibleProjects(user).map((p) => p.name);
  const activity = store.audit
    .filter((entry) => names.some((name) => entry.detail.includes(name)) || entry.actorName === user.name)
    .slice(0, 30);
  return NextResponse.json({ activity });
}
