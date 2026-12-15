import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { visibleActivity } from "@/lib/store";

// Polled by the activity page every few seconds. A socket based version is
// on the roadmap.
export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const activity = await visibleActivity(user, 30);
  return NextResponse.json({ activity });
}
