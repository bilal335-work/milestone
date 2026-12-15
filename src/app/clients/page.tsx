import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import NewClientForm from "@/components/NewClientForm";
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
      <div className="page-head">
        <div>
          <h1>Clients</h1>
          <p className="sub">
            You're on the {plan.name} plan: {clients.length} of{" "}
            {plan.maxClients} clients used.
          </p>
        </div>
        {user.role === "owner" && (
          <Link href="/team" className="btn secondary">
            Invite a client user
          </Link>
        )}
      </div>

      {clients.length === 0 ? (
        <div className="empty">
          No clients yet. Add your first client below so you can create
          projects and invite them.
        </div>
      ) : (
        <div className="sheet">
          {clients.map((client) => {
            const count = projects.filter(
              (p) => p.clientId === client.id,
            ).length;
            return (
              <div className="sheet-row" key={client.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">{client.name}</div>
                    <div className="meta-row">
                      <span>{client.contactName}</span>
                      <span className="sep">/</span>
                      <span className="mono">{client.contactEmail}</span>
                    </div>
                  </div>
                  <span className="mono meta">
                    {count} project{count === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h2>Add a client</h2>
      <NewClientForm />
    </Shell>
  );
}
