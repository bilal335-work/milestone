import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { createInvoice } from "@/lib/store";

const schema = z.object({
  description: z.string().trim().min(2, "Describe what this invoice is for.").max(200),
  amount: z.number().positive("Enter an amount above zero.").max(1000000),
  currency: z.string().trim().length(3).default("USD"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a due date."),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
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
  const { id } = await params;
  const result = await createInvoice(user, id, {
    description: parsed.data.description,
    amountCents: Math.round(parsed.data.amount * 100),
    currency: parsed.data.currency,
    dueDate: parsed.data.dueDate,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ invoice: result.value }, { status: 201 });
}
