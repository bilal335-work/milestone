import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { transitionDeliverable } from "@/lib/store";

const schema = z.object({
  to: z.enum(["draft", "in_review", "changes_requested", "approved"]),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "That status change isn't valid." }, { status: 400 });
  }
  const { id } = await params;
  const result = await transitionDeliverable(user, id, parsed.data.to);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ deliverable: result.value });
}
