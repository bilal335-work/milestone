import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { isTeam } from "@/lib/domain";
import { createClient, visibleClients } from "@/lib/store";

const schema = z.object({
  name: z.string().trim().min(2, "Enter a client name of at least 2 characters.").max(120),
  contactName: z.string().trim().min(2, "Enter the contact person's name.").max(100),
  contactEmail: z.string().trim().email("Enter a valid contact email."),
});

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!isTeam(user)) {
    return NextResponse.json(
      { error: "Client accounts can't view the client list." },
      { status: 403 },
    );
  }
  const clients = await visibleClients(user);
  return NextResponse.json({ clients });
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
  const result = await createClient(user, parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ client: result.value }, { status: 201 });
}
