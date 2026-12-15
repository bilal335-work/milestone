import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticateUser, setSessionCookie } from "@/lib/auth";

const schema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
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
  const user = await authenticateUser(parsed.data.email, parsed.data.password);
  if (!user) {
    return NextResponse.json(
      { error: "That email and password didn't match an account." },
      { status: 401 },
    );
  }
  await setSessionCookie(user.id);
  return NextResponse.json({ ok: true, role: user.role });
}
