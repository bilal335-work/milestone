"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const DEMO_ACCOUNTS = [
  { label: "Agency owner demo", email: "owner@demo.milestone.app", password: "demo-owner" },
  { label: "Team member demo", email: "member@demo.milestone.app", password: "demo-member" },
  { label: "Client demo (Harbour Dental)", email: "client@demo.milestone.app", password: "demo-client" },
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
    <main className="login-card">
      <h1>Sign in to Milestone</h1>
      <p className="sub">Use a demo account below, or type one in yourself. The demo data is fictional.</p>
      {error && <div className="error" role="alert">{error}</div>}
      <div className="demo-logins">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            className="secondary"
            disabled={busy}
            onClick={() => login(account.email, account.password)}
          >
            {account.label}
          </button>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          login(email, password);
        }}
      >
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" disabled={busy}>Sign in</button>
      </form>
      <p className="meta" style={{ marginTop: 16 }}>
        Demo passwords are listed in the README. Real accounts with email
        invites are on the roadmap.
      </p>
    </main>
  );
}
