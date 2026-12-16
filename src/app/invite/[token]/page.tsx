import Link from "next/link";
import AuthSheet from "@/components/AuthSheet";
import AcceptInviteForm from "@/components/AcceptInviteForm";
import { currentUser } from "@/lib/auth";
import { lookupInviteByToken } from "@/lib/accounts";

export const dynamic = "force-dynamic";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [result, signedInUser] = await Promise.all([
    lookupInviteByToken(token),
    currentUser(),
  ]);

  return (
    <AuthSheet kicker="Workspace invite">
        {!result.ok ? (
          <>
            <h1 className="auth-title">Invite unavailable</h1>
            <p className="sub" style={{ marginBottom: 18 }}>
              {result.error}
            </p>
            <Link href="/login" className="btn">
              Go to sign in
            </Link>
          </>
        ) : (
          <>
            <h1 className="auth-title">
              Join {result.value.organisationName}
            </h1>
            <p className="sub" style={{ marginBottom: 16 }}>
              {result.value.role === "client"
                ? `You've been invited as a client user for ${result.value.clientName ?? "your company"}.`
                : "You've been invited as a team member."}
            </p>

            {signedInUser && (
              <div className="notice" style={{ marginBottom: 14 }}>
                You're currently signed in as {signedInUser.name} (
                <span className="mono">{signedInUser.email}</span>). Accepting
                this invite switches your session to the new account.
              </div>
            )}

            <AcceptInviteForm token={token} email={result.value.email} />
          </>
        )}
    </AuthSheet>
  );
}
