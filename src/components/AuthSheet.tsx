import Link from "next/link";
import { BrandMark } from "./Icons";

// Split sheet for sign in, signup, invite and not-found.
// The dark side states what the portal is for, the light side does the task.
export default function AuthSheet({
  kicker,
  children,
  footer,
}: {
  kicker: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="auth-page">
      <div className="auth-split">
        <aside className="auth-aside">
          <div>
            <Link href="/" className="landing-brand">
              <span className="landing-brand-mark">
                <BrandMark size={19} />
              </span>
              <span>Milestone</span>
            </Link>
            <div className="auth-aside-kicker">{kicker}</div>
            <p className="auth-aside-copy">
              Client projects, approvals and final files, kept on one sheet
              per job.
            </p>
          </div>
          <div className="auth-aside-meta" aria-hidden="true">
            <span>Scope: clients see only their own work</span>
            <span>Record: versions and approvals dated</span>
            <span>Release: files unlock when paid</span>
          </div>
        </aside>
        <div className="auth-main">
          {children}
          {footer}
        </div>
      </div>
    </main>
  );
}
