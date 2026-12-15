import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import UpgradeButton from "@/components/UpgradeButton";
import { currentUser } from "@/lib/auth";
import { PLANS } from "@/lib/domain";
import { getBillingSummary } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role === "client") redirect("/dashboard");

  const { organisation, projectCount, clientCount } =
    await getBillingSummary(user);
  const planId = organisation?.plan ?? "free";
  const plan = PLANS[planId];

  return (
    <Shell user={user}>
      <div className="page-head">
        <div>
          <h1>Billing and plan</h1>
          <p className="sub">
            Your workspace plan and how much of it you're using. Limits are
            checked on the server, not just hidden in the interface.
          </p>
        </div>
      </div>

      <div className="stat-strip three">
        <div className="stat-cell">
          <div className="stat-label">Current plan</div>
          <div className="stat-value">{plan.name}</div>
          <div className="stat-sub mono">{plan.priceLabel}</div>
        </div>
        <div className="stat-cell">
          <div className="stat-label">Projects</div>
          <div className="stat-value">
            {projectCount} / {plan.maxProjects}
          </div>
        </div>
        <div className="stat-cell">
          <div className="stat-label">Clients</div>
          <div className="stat-value">
            {clientCount} / {plan.maxClients}
          </div>
        </div>
      </div>

      {planId === "free" ? (
        <>
          <h2>Upgrade</h2>
          <div className="panel">
            <p style={{ marginTop: 0, maxWidth: "66ch" }}>
              Pro raises the limits to {PLANS.pro.maxProjects} projects and{" "}
              {PLANS.pro.maxClients} clients for {PLANS.pro.priceLabel}. In
              this demo the upgrade is instant and free, so you can see the
              plan limits lift. The production version runs through Stripe
              Checkout and the Billing Portal.
            </p>
            {user.role === "owner" ? (
              <UpgradeButton />
            ) : (
              <p className="meta" style={{ marginBottom: 0 }}>
                Only the workspace owner can change the plan. You're signed in
                as a team member.
              </p>
            )}
          </div>
        </>
      ) : (
        <p className="meta" style={{ marginTop: 20 }}>
          You're on Pro in demo mode. No card was charged.
        </p>
      )}
    </Shell>
  );
}
