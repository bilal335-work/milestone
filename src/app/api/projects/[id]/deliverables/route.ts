import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { createDeliverable, type UploadedFile } from "@/lib/store";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

async function readUpload(form: FormData): Promise<
  | { ok: true; file?: UploadedFile }
  | { ok: false; error: string }
> {
  const entry = form.get("file");
  if (!entry || typeof entry === "string" || entry.size === 0) {
    return { ok: true, file: undefined };
  }
  if (entry.size > MAX_FILE_BYTES) {
    return { ok: false, error: "That file is over the 10 MB upload limit." };
  }
  return {
    ok: true,
    file: {
      fileName: entry.name.slice(0, 180) || "upload",
      mimeType: entry.type || "application/octet-stream",
      data: Buffer.from(await entry.arrayBuffer()),
    },
  };
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Check the form and try again." }, { status: 400 });
  }
  const title = String(form.get("title") ?? "").trim();
  if (title.length < 2) {
    return NextResponse.json({ error: "Give the deliverable a title." }, { status: 400 });
  }
  const upload = await readUpload(form);
  if (!upload.ok) return NextResponse.json({ error: upload.error }, { status: 400 });
  const { id } = await params;
  const result = await createDeliverable(user, id, {
    title,
    description: String(form.get("description") ?? "").trim().slice(0, 1000),
    isFinal: form.get("isFinal") === "true",
    invoiceId: String(form.get("invoiceId") ?? "").trim() || undefined,
    file: upload.file,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ deliverable: result.value }, { status: 201 });
}
