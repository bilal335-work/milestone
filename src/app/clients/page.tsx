import Link from "next/link";
import { redirect } from "next/navigation";
import { Briefcase, Mail, UserPlus } from "lucide-react";
import Shell from "@/components/Shell";
import NewClientForm from "@/components/NewClientForm";
import { PortalSearchItem } from "@/components/PortalUI";
import { FERNLY_TINTS } from "@/lib/fernly";
import {
  FernlyAvatar,
  FernlyCard,
  FernlyEmpty,
  FernlyPageHeader,
} from "@/components/ui/fernly-shared";
import { currentUser } from "@/lib/auth";
import { isTeam, PLANS } from "@/lib/domain";
import {
  getUserOrganisation,
  visibleClients,
  visibleProjects,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!isTeam(user)) redirect("/dashboard");

  const [org, clients, projects] = await Promise.all([
    getUserOrganisation(user),
    visibleClients(user),
    visibleProjects(user),
  ]);
  const plan = org ? PLANS[org.plan] : PLANS.free;

  return (
    <Shell user={user}>
      <FernlyPageHeader
        title="Clients"
        sub={`You're on the ${plan.name} plan: ${clients.length} of ${plan.maxClients} clients used.`}
      >
        {user.role === "owner" ? (
          <Link
            href="/team"
            className="fy-ghost fy-focus inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-medium no-underline"
          >
            <UserPlus className="h-4 w-4" />
            Invite a client user
          </Link>
        ) : null}
      </FernlyPageHeader>

      {clients.length === 0 ? (
        <FernlyEmpty>
          No clients yet. Add your first client below so you can create projects
          and invite them.
        </FernlyEmpty>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {clients.map((client, i) => {
            const count = projects.filter(
              (p) => p.clientId === client.id,
            ).length;
            return (
              <PortalSearchItem
                key={client.id}
                haystack={`${client.name} ${client.contactName} ${client.contactEmail}`}
              >
                <FernlyCard className="flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <FernlyAvatar
                        name={client.name}
                        tint={FERNLY_TINTS[i % FERNLY_TINTS.length]}
                        size={44}
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-[16px] font-semibold tracking-[-0.015em] text-foreground">
                          {client.name}
                        </h3>
                        <p className="truncate text-[13px] text-muted-foreground">
                          {client.contactName}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex flex-none items-center gap-1.5 rounded-full bg-[var(--fy-soft)] px-2.5 py-1 text-[12px] font-semibold text-[var(--fy-text)]">
                      <Briefcase className="h-3.5 w-3.5" />
                      {count} project{count === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 border-t border-border pt-3 text-[13px] text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 flex-none" />
                    <span className="truncate">{client.contactEmail}</span>
                  </div>
                </FernlyCard>
              </PortalSearchItem>
            );
          })}
        </div>
      )}

      <NewClientForm />
    </Shell>
  );
}
