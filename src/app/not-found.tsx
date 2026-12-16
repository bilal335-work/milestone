import Link from "next/link";
import AuthSheet from "@/components/AuthSheet";

export default function NotFound() {
  return (
    <AuthSheet kicker="Sheet not found">
      <h1 className="auth-title">That page does not exist.</h1>
      <p className="sub">
        It might have been moved, or you might not have access to it. Client
        accounts can only see their own projects.
      </p>
      <Link className="btn" href="/dashboard">
        Back to dashboard
      </Link>
    </AuthSheet>
  );
}
