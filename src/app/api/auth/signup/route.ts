import { NextResponse } from "next/server";
import { z } from "zod";
import { setSessionCookie } from "@/lib/auth";
import { signupOwner } from "@/lib/accounts";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name (at least 2 characters).").max(100),
  organisationName: z
    .string()
    .trim()
    .min(2, "Enter a workspace name (at least 2 characters).")
    .max(120),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Use a password of at least 8 characters.")
    .max(200),
  timezone: z.string().trim().max(60).optional(),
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
  const result = await signupOwner(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  await setSessionCookie(result.value.user.id);
  return NextResponse.json(
    {
      ok: true,
      user: result.value.user,
      organisation: result.value.organisation,
    },
    { status: 201 },
  );
}
