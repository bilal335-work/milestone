"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/Icons";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [organisationName, setOrganisationName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), organisationName: organisationName.trim(), email: email.trim(), password }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Could not create your workspace. Try again.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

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
        <div className="login-kicker">New workspace</div>
        <h1 style={{ fontSize: 28 }}>Create a workspace</h1>
        <p className="sub" style={{ marginBottom: 16 }}>
          You'll start as the workspace owner. You can add clients and invite
          team members next.
        </p>

        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Claire Bennett"
              required
              minLength={2}
            />
          </div>
          <div className="field">
            <label htmlFor="organisationName">Workspace name</label>
            <input
              id="organisationName"
              type="text"
              autoComplete="organization"
              value={organisationName}
              onChange={(e) => setOrganisationName(e.target.value)}
              placeholder="e.g. Cedar Design"
              required
              minLength={2}
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={(e) => {
                if (e.currentTarget.value.trim()) e.currentTarget.reportValidity();
              }}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
            <div className="meta" style={{ fontSize: 12, marginTop: 4 }}>
              At least 8 characters.
            </div>
          </div>
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          <button type="submit" disabled={busy} style={{ width: "100%" }}>
            Create workspace
          </button>
        </form>
      </div>

      <p className="meta" style={{ marginTop: 14 }}>
        Already have an account? <Link href="/login">Sign in</Link>.
      </p>
    </main>
  );
}
