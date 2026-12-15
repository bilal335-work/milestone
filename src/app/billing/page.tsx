import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import UpgradeButton from "@/components/UpgradeButton";
import { currentUser } from "@/lib/auth";
import { PLANS } from "@/lib/domain";
import { getStore } from "@/lib/store";

export default async function BillingPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role === "client") redirect("/dashboard");
  const store = getStore();
  const plan = PLANS[store.organisation.plan];

  return (
    <Shell user={user}>
      <h1>Billing and plan</h1>
      <p className="sub">Your workspace plan and how much of it you're using. Limits are checked on the server, not just hidden in the interface.</p>
      <div className="grid">
        <div className="card">
          <div className="label">Current plan</div>
          <div className="value">{plan.name}</div>
          <div className="meta">{plan.priceLabel}</div>
        </div>
        <div className="card">
          <div className="label">Projects</div>
          <div className="value">{store.projects.length} / {plan.maxProjects}</div>
        </div>
        <div className="card">
          <div className="label">Clients</div>
          <div className="value">{store.clients.length} / {plan.maxClients}</div>
        </div>
      </div>

      {store.organisation.plan === "free" ? (
        <>
          <h2>Upgrade</h2>
          <div className="row-card">
            <p style={{ marginTop: 0 }}>
              Pro raises the limits to {PLANS.pro.maxProjects} projects and{" "}
              {PLANS.pro.maxClients} clients for {PLANS.pro.priceLabel}. In
              this demo the upgrade is instant and free, so you can see the
              plan limits lift. The production version runs through Stripe
              Checkout and the Billing Portal.
            </p>
            {user.role === "owner" ? (
              <UpgradeButton />
            ) : (
              <p className="meta">Only the workspace owner can change the plan. You're signed in as a team member.</p>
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
