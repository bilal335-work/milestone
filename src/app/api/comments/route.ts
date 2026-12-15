import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { addComment, visibleComments } from "@/lib/store";

const schema = z.object({
  projectId: z.string().min(1),
  deliverableId: z.string().optional(),
  body: z.string().trim().min(1, "Write something first.").max(2000),
});

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const projectId = new URL(request.url).searchParams.get("projectId") ?? "";
  const comments = await visibleComments(user, projectId);
  if (!comments) {
    return NextResponse.json({ error: "That project doesn't exist." }, { status: 404 });
  }
  return NextResponse.json({ comments });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check the form and try again." },
      { status: 400 },
    );
  }
  const result = await addComment(user, parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ comment: result.value }, { status: 201 });
}
