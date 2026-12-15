import { NextResponse } from "next/server";
import { z } from "zod";
import { setSessionCookie } from "@/lib/auth";
import { acceptInvite } from "@/lib/accounts";

const schema = z.object({
  token: z.string().min(1, "Missing invite token."),
  name: z.string().trim().min(2, "Enter your name (at least 2 characters).").max(100),
  password: z
    .string()
    .min(8, "Use a password of at least 8 characters.")
    .max(200),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check the form and try again." },
      { status: 400 },
    );
  }
  const result = await acceptInvite(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  await setSessionCookie(result.value.id);
  return NextResponse.json({ ok: true, role: result.value.role }, { status: 201 });
}
