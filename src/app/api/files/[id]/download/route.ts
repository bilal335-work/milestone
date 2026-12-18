import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getFileForDownload } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { id } = await params;
  const result = await getFileForDownload(user, id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  const safeName = result.fileName.replace(/["\r\n]/g, "_");
  return new NextResponse(new Uint8Array(result.data), {
    headers: {
      "Content-Type": result.mimeType,
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Content-Length": String(result.data.length),
      "Cache-Control": "private, no-store",
    },
  });
}
