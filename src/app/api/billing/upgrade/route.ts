import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { upgradePlanDemo } from "@/lib/store";

// Demo upgrade only. Production billing will use Stripe Checkout and the
// Billing Portal, with plan state driven by verified webhooks.
export async function POST() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const result = await upgradePlanDemo(user);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ organisation: result.value, demo: true });
}
