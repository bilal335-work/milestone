import { redirect } from "next/navigation";
import { CheckCircle2, Info } from "lucide-react";
import Shell from "@/components/Shell";
import UpgradeButton from "@/components/UpgradeButton";
import { PortalStatusChip } from "@/components/PortalUI";
import {
  FernlyCard,
  FernlyPageHeader,
} from "@/components/ui/fernly-shared";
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
  const projectPct = Math.min(
    100,
    Math.round((projectCount / Math.max(1, plan.maxProjects)) * 100),
  );
  const clientPct = Math.min(
    100,
    Math.round((clientCount / Math.max(1, plan.maxClients)) * 100),
  );

  return (
    <Shell user={user}>
      <FernlyPageHeader
        title="Billing and plan"
        sub="Your workspace plan and how much of it you are using. Limits are checked on the server, not just hidden in the interface."
      >
        <PortalStatusChip tone={planId === "pro" ? "success" : "neutral"}>
          {plan.name} plan
        </PortalStatusChip>
      </FernlyPageHeader>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <article className="fy-hero relative flex flex-col justify-between rounded-[20px] p-5">
          <span className="text-[13.5px] font-medium text-[#d5efe0]">
            Current plan
          </span>
          <p className="mt-2.5 text-[34px] font-semibold leading-none tracking-[-0.035em]">
            {plan.name}
          </p>
          <span className="mt-2 text-[12.5px] text-[#b9e6cb]">
            {plan.priceLabel}
          </span>
        </article>

        <article className="flex flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <span className="text-[13.5px] font-medium text-muted-foreground">
            Projects used
          </span>
          <p className="mt-2.5 text-[34px] font-semibold leading-none tracking-[-0.035em] text-foreground">
            {projectCount}
            <span className="ml-1 text-[18px] font-medium text-muted-foreground">
              / {plan.maxProjects}
            </span>
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-[var(--fy-700)] transition-[width] duration-300"
              style={{ width: `${projectPct}%` }}
            />
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <span className="text-[13.5px] font-medium text-muted-foreground">
            Clients used
          </span>
          <p className="mt-2.5 text-[34px] font-semibold leading-none tracking-[-0.035em] text-foreground">
            {clientCount}
            <span className="ml-1 text-[18px] font-medium text-muted-foreground">
              / {plan.maxClients}
            </span>
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-[var(--fy-700)] transition-[width] duration-300"
              style={{ width: `${clientPct}%` }}
            />
          </div>
        </article>
      </div>

      {planId === "free" ? (
        <FernlyCard className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">
                Upgrade to {PLANS.pro.name}
              </h2>
              <p className="mt-1.5 max-w-[66ch] text-[14px] leading-relaxed text-muted-foreground">
                Pro raises the limits to {PLANS.pro.maxProjects} projects and{" "}
                {PLANS.pro.maxClients} clients for {PLANS.pro.priceLabel}. In
                this demo the upgrade is instant and free, so you can see the
                plan limits lift. The production version runs through Stripe
                Checkout and the Billing Portal.
              </p>
            </div>
            <span className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-[13px] font-semibold text-[var(--fy-text)]">
              {PLANS.pro.priceLabel}
            </span>
          </div>

          <div className="border-t border-border pt-4">
            {user.role === "owner" ? (
              <UpgradeButton />
            ) : (
              <p className="text-[13.5px] text-muted-foreground">
                Only the workspace owner can change the plan. You are signed in
                as a team member.
              </p>
            )}
          </div>
        </FernlyCard>
      ) : (
        <div className="flex items-start gap-3 rounded-[20px] bg-[var(--fy-soft)] px-5 py-4 text-[14px] text-[var(--fy-text)]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none" />
          <div>
            <p className="font-semibold">You are on Pro in demo mode.</p>
            <p className="mt-0.5 text-[13.5px] opacity-90">
              No card was charged. Limits are raised to {PLANS.pro.maxProjects}{" "}
              projects and {PLANS.pro.maxClients} clients.
            </p>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl bg-card/80 px-4 py-3 text-[13px] leading-relaxed text-muted-foreground shadow-[var(--fy-shadow)]">
        <Info className="mt-0.5 h-4 w-4 flex-none text-[var(--fy-text)]" />
        <p>
          Plan quotas are enforced server-side when creating clients and
          projects, so upgrading lifts the limits right away.
        </p>
      </div>
    </Shell>
  );
}
