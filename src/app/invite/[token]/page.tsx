import Link from "next/link";
import { BrandMark } from "@/components/Icons";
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
    <main className="login-wrap">
      <div style={{ marginBottom: 18 }}>
        <Link href="/" className="landing-brand">
          <span className="landing-brand-mark">
            <BrandMark size={19} />
          </span>
          <span>Milestone</span>
        </Link>
      </div>

      <div className="login-sheet">
        <div className="login-kicker">Workspace invite</div>
        {!result.ok ? (
          <>
            <h1 style={{ fontSize: 28 }}>Invite unavailable</h1>
            <p className="sub" style={{ marginBottom: 18 }}>
              {result.error}
            </p>
            <Link href="/login" className="btn">
              Go to sign in
            </Link>
          </>
        ) : (
          <>
            <h1 style={{ fontSize: 28 }}>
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
      </div>
    </main>
  );
}
