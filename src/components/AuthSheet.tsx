import Link from "next/link";
import { BrandMark } from "./Icons";

export default function AuthSheet({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="auth-page">
      <div className="auth-column">
        <Link href="/" className="landing-brand auth-brand">
          <span className="landing-brand-mark">
            <BrandMark size={19} />
          </span>
          <span>Milestone</span>
        </Link>
        <div className="auth-main">
          {children}
          {footer}
        </div>
      </div>
    </main>
  );
}
