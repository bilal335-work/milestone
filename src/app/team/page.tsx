import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import InviteForm from "@/components/InviteForm";
import RevokeInviteButton from "@/components/RevokeInviteButton";
import { currentUser } from "@/lib/auth";
import { canInviteUsers, isTeam } from "@/lib/domain";
import { listInvites, listTeamMembers } from "@/lib/accounts";
import { visibleClients } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!isTeam(user)) redirect("/dashboard");

  const isOwner = canInviteUsers(user);
  const [membersResult, clients, invitesResult] = await Promise.all([
    listTeamMembers(user),
    visibleClients(user),
    isOwner ? listInvites(user) : Promise.resolve(null),
  ]);

  const members = membersResult.ok ? membersResult.value : [];
  const invites = invitesResult && invitesResult.ok ? invitesResult.value : [];
  const clientName = (id?: string) =>
    id ? clients.find((c) => c.id === id)?.name : undefined;

  return (
    <Shell user={user}>
      <div className="page-head">
        <div>
          <h1>Team and invites</h1>
          <p className="sub">
            Workspace members and client users. Email sending isn't wired up
            yet, so owners share invite links directly.
          </p>
        </div>
      </div>

      <h2>Members</h2>
      <div className="sheet">
        {members.map((member) => {
          const scopedClient = clientName(member.clientId);
          return (
            <div className="sheet-row" key={member.id}>
              <div className="row-head">
                <div>
                  <div className="row-title">{member.name}</div>
                  <div className="meta-row">
                    <span className="mono">{member.email}</span>
                    {scopedClient && (
                      <>
                        <span className="sep">/</span>
                        <span>{scopedClient}</span>
                      </>
                    )}
                  </div>
                </div>
                <span className="badge draft">{member.role}</span>
              </div>
            </div>
          );
        })}
      </div>

      {isOwner ? (
        <>
          <h2>Invite someone</h2>
          <InviteForm
            clients={clients.map((c) => ({ id: c.id, name: c.name }))}
          />

          <h2>Sent invites</h2>
          {invites.length === 0 ? (
            <div className="empty">
              No invites sent yet. Create one above and share the link directly.
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Expires</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {invites.map((invite) => (
                    <tr key={invite.id}>
                      <td className="mono">{invite.email}</td>
                      <td>
                        {invite.role}
                        {invite.clientName ? ` (${invite.clientName})` : ""}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            invite.status === "accepted"
                              ? "approved"
                              : invite.status === "expired"
                                ? "void"
                                : "in_review"
                          }`}
                        >
                          <span className="badge-dot" aria-hidden="true" />
                          {invite.status}
                        </span>
                      </td>
                      <td className="mono">
                        {new Date(invite.expiresAt).toLocaleDateString("en-GB")}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        {invite.status !== "accepted" && (
                          <RevokeInviteButton inviteId={invite.id} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <p className="meta" style={{ marginTop: 18 }}>
          Only the workspace owner can send invites. You're signed in as a team
          member.
        </p>
      )}
    </Shell>
  );
}
