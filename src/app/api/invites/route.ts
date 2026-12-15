import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { createInvite, listInvites } from "@/lib/accounts";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  role: z.enum(["member", "client"], {
    message: "Pick either team member or client user.",
  }),
  clientId: z.string().optional(),
});

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const result = await listInvites(user);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ invites: result.value });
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
  const result = await createInvite(user, parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(
    {
      invite: result.value.invite,
      invitePath: `/invite/${result.value.rawToken}`,
    },
    { status: 201 },
  );
}
