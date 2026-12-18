import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { getTimeTracker, setTimeTracker } from "@/lib/store";

const schema = z.object({ action: z.enum(["start", "pause", "stop"]) });

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  return NextResponse.json({ tracker: await getTimeTracker(user) });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "That timer action isn't valid." }, { status: 400 });
  }
  const result = await setTimeTracker(user, parsed.data.action);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ tracker: result.value });
}
