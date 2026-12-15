import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getProjectDetail } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { id } = await params;
  const detail = await getProjectDetail(user, id);
  if (!detail) {
    return NextResponse.json({ error: "That project doesn't exist." }, { status: 404 });
  }
  return NextResponse.json(detail);
}
