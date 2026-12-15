import Link from "next/link";

export default function NotFound() {
  return (
    <main className="hero">
      <h1>That page doesn't exist.</h1>
      <p className="sub">
        It might have been moved, or you might not have access to it. Client
        accounts can only see their own projects.
      </p>
      <Link className="btn" href="/dashboard">Back to dashboard</Link>
    </main>
  );
}
