"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/Icons";

const DEMO_ACCOUNTS = [
  {
    label: "Agency owner",
    detail: "Fernwood Studio · owner@demo.milestone.app",
    email: "owner@demo.milestone.app",
    password: "demo-owner",
  },
  {
    label: "Team member",
    detail: "Fernwood Studio · member@demo.milestone.app",
    email: "member@demo.milestone.app",
    password: "demo-member",
  },
  {
    label: "Client (Harbour Dental)",
    detail: "Priya Shah · client@demo.milestone.app",
    email: "client@demo.milestone.app",
    password: "demo-client",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function login(loginEmail: string, loginPassword: string) {
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Sign in didn't work. Try again.");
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
        <div className="login-kicker">Workspace access</div>
        <h1 style={{ fontSize: 28 }}>Sign in</h1>
        <p className="sub" style={{ marginBottom: 16 }}>
          Sign in to your workspace, or pick a fictional demo account below to
          explore.
        </p>

        <div className="demo-logins">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              className="secondary demo-account-btn"
              disabled={busy}
              onClick={() => login(account.email, account.password)}
            >
              <span>
                <span style={{ display: "block", fontWeight: 600 }}>
                  {account.label}
                </span>
                <span className="demo-account-sub">{account.detail}</span>
              </span>
              <span className="mono" style={{ fontSize: 12 }}>
                Enter
              </span>
            </button>
          ))}
        </div>

        <div className="divider-label">or email and password</div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            login(email.trim(), password);
          }}
        >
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          <button type="submit" disabled={busy} style={{ width: "100%" }}>
            Sign in
          </button>
        </form>
      </div>

      <p className="meta" style={{ marginTop: 14 }}>
        Need a new workspace? <Link href="/signup">Create an account</Link>.
        Demo passwords are listed in the README.
      </p>
    </main>
  );
}
