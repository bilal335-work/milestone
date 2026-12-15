import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { payInvoiceDemo } from "@/lib/store";

// Demo payment only. No card is taken and no money moves. The production
// version creates a Stripe Checkout session here and marks the invoice paid
// from a verified webhook, never from the browser.
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { id } = await params;
  const result = await payInvoiceDemo(user, id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ invoice: result.value, demo: true });
}
