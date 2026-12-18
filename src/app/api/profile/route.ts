import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { getUserSettings, updateUserSettings } from "@/lib/store";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100).optional(),
  email: z.string().trim().email("Enter a valid email address.").optional(),
  bio: z.string().trim().max(300).optional(),
  timezone: z.string().trim().min(1).max(80).optional(),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a valid accent colour.").optional(),
  weekStart: z.union([z.literal(0), z.literal(1)]).optional(),
  notifications: z.array(z.boolean()).max(5).optional(),
});

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  return NextResponse.json({ profile: await getUserSettings(user) });
}

export async function PATCH(request: Request) {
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
  const result = await updateUserSettings(user, parsed.data);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ profile: result.value });
}
