import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Info } from "lucide-react";
import Shell from "@/components/Shell";
import InviteForm from "@/components/InviteForm";
import RevokeInviteButton from "@/components/RevokeInviteButton";
import NewInviteLinkButton from "@/components/NewInviteLinkButton";
import { PortalSearchItem, PortalStatusChip } from "@/components/PortalUI";
import { FERNLY_TINTS } from "@/lib/fernly";
import {
  FernlyAvatar,
  FernlyCard,
  FernlyEmpty,
  FernlyPageHeader,
  FernlySectionTitle,
} from "@/components/ui/fernly-shared";
import { currentUser } from "@/lib/auth";
import { canInviteUsers, isTeam } from "@/lib/domain";
import { listInvites, listTeamMembers } from "@/lib/accounts";
import { getUserSettings, visibleClients } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!isTeam(user)) redirect("/dashboard");

  const isOwner = canInviteUsers(user);
  const [membersResult, clients, invitesResult, settings] = await Promise.all([
    listTeamMembers(user),
    visibleClients(user),
    isOwner ? listInvites(user) : Promise.resolve(null),
    getUserSettings(user),
  ]);

  const members = membersResult.ok ? membersResult.value : [];
  const invites = invitesResult && invitesResult.ok ? invitesResult.value : [];
  const clientName = (id?: string) =>
    id ? clients.find((c) => c.id === id)?.name : undefined;

  return (
    <Shell user={user}>
      <FernlyPageHeader
        title="Team and invites"
        sub="Workspace members and client users. Email sending isn't wired up yet, so owners share invite links directly."
      >
        <Link
          href="/dashboard/team"
          className="fy-ghost fy-focus inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-5 text-[14px] font-medium no-underline"
        >
          Team directory
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </FernlyPageHeader>

      <section className="flex flex-col gap-3">
        <FernlySectionTitle count={members.length}>Members</FernlySectionTitle>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {members.map((member, i) => {
            const scopedClient = clientName(member.clientId);
            const roleLabel =
              member.role === "owner"
                ? "Owner"
                : member.role === "member"
                  ? "Team member"
                  : "Client";
            const roleTone =
              member.role === "owner"
                ? "success"
                : member.role === "member"
                  ? "info"
                  : "neutral";
            return (
              <PortalSearchItem
                key={member.id}
                haystack={`${member.name} ${member.email} ${roleLabel} ${scopedClient ?? ""}`}
              >
                <FernlyCard className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <FernlyAvatar
                      name={member.name}
                      tint={FERNLY_TINTS[i % FERNLY_TINTS.length]}
                      size={42}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-foreground">
                        {member.name}
                      </p>
                      <p className="truncate text-[13px] text-muted-foreground">
                        {member.email}
                      </p>
                      {scopedClient ? (
                        <p className="mt-0.5 truncate text-[12px] font-medium text-[var(--fy-text)]">
                          {scopedClient}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <PortalStatusChip tone={roleTone}>
                    {roleLabel}
                  </PortalStatusChip>
                </FernlyCard>
              </PortalSearchItem>
            );
          })}
        </div>
      </section>

      {isOwner ? (
        <>
          <InviteForm
            clients={clients.map((c) => ({ id: c.id, name: c.name }))}
          />

          <section className="flex flex-col gap-3">
            <FernlySectionTitle count={invites.length}>
              Sent invites
            </FernlySectionTitle>
            {invites.length === 0 ? (
              <FernlyEmpty>
                No invites sent yet. Create one above and share the link
                directly.
              </FernlyEmpty>
            ) : (
              <FernlyCard className="overflow-hidden p-0 sm:p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse text-left text-[13.5px]">
                    <thead className="bg-muted text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                      <tr>
                        <th className="px-5 py-3">Email</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Expires</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card">
                      {invites.map((invite) => {
                        const statusTone =
                          invite.status === "accepted"
                            ? "success"
                            : invite.status === "expired"
                              ? "danger"
                              : "info";
                        return (
                          <tr key={invite.id}>
                            <td className="px-5 py-3.5 font-medium text-foreground">
                              {invite.email}
                            </td>
                            <td className="px-4 py-3.5 text-muted-foreground">
                              <span className="capitalize">{invite.role}</span>
                              {invite.clientName
                                ? ` (${invite.clientName})`
                                : ""}
                            </td>
                            <td className="px-4 py-3.5">
                              <PortalStatusChip tone={statusTone}>
                                {invite.status}
                              </PortalStatusChip>
                            </td>
                            <td className="px-4 py-3.5 font-mono text-[12.5px] text-muted-foreground">
                              {new Date(invite.expiresAt).toLocaleDateString(
                                "en-GB",
                                {
                                  timeZone: settings.timezone,
                                },
                              )}
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                {invite.status === "pending" && (
                                  <NewInviteLinkButton
                                    inviteId={invite.id}
                                    email={invite.email}
                                    role={invite.role}
                                    clientId={invite.clientId}
                                  />
                                )}
                                {invite.status !== "accepted" && (
                                  <RevokeInviteButton inviteId={invite.id} />
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </FernlyCard>
            )}
          </section>
        </>
      ) : (
        <div className="flex items-start gap-2.5 rounded-2xl bg-card/80 px-4 py-3 text-[13.5px] text-muted-foreground shadow-[var(--fy-shadow)]">
          <Info className="mt-0.5 h-4 w-4 flex-none text-[var(--fy-text)]" />
          <p>
            Only the workspace owner can send invites. You&apos;re signed in as
            a team member.
          </p>
        </div>
      )}
    </Shell>
  );
}
