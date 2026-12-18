import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { addDeliverableFile } from "@/lib/store";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const form = await request.formData().catch(() => null);
  const entry = form?.get("file");
  if (!entry || typeof entry === "string" || entry.size === 0) {
    return NextResponse.json({ error: "Pick a file to upload." }, { status: 400 });
  }
  if (entry.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "That file is over the 10 MB upload limit." },
      { status: 400 },
    );
  }
  const { id } = await params;
  const result = await addDeliverableFile(user, id, {
    fileName: entry.name.slice(0, 180) || "upload",
    mimeType: entry.type || "application/octet-stream",
    data: Buffer.from(await entry.arrayBuffer()),
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ deliverable: result.value }, { status: 201 });
}
