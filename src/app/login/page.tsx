"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import AuthSheet from "@/components/AuthSheet";
import RouteLoader from "@/components/RouteLoader";

const DEMO_ACCOUNTS = [
  {
    label: "Agency owner",
    detail: "Muhammad Bilal · owner@demo.milestone.app",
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
    label: "Client portal",
    detail: "Harbour Dental · client@demo.milestone.app",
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
    let res: Response;
    try {
      res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
    } catch {
      setBusy(false);
      setError("Network problem. Check your connection and try again.");
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setBusy(false);
      setError(data.error ?? "Sign in didn't work. Try again.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthSheet>
      {busy && <RouteLoader label="Opening your workspace..." />}
      <div className="text-center">
        <h1 className="font-[family-name:var(--font-display)] text-[22px] font-bold tracking-[-0.025em] text-[#131a15]">
          Sign in to Milestone
        </h1>
        <p className="mt-1.5 text-[13.5px] text-[#647268]">
          Need a new workspace?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#1d7347] no-underline hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>

      {/* One-click Demo Accounts */}
      <div className="mt-6 grid gap-2">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            disabled={busy}
            onClick={() => login(account.email, account.password)}
            className="group flex w-full cursor-pointer items-center justify-between rounded-[11px] border border-[#dce4de] bg-white px-3.5 py-2.5 text-left transition-colors hover:border-[#1d7347]/45 hover:bg-[#f4faf6] disabled:opacity-60"
          >
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-[#131a15]">
                {account.label}
              </span>
              <span className="block truncate text-[11.5px] text-[#647268]">
                {account.detail}
              </span>
            </span>
            <ArrowRight className="ml-2 h-4 w-4 flex-none text-[#7b8a80] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1d7347]" />
          </button>
        ))}
      </div>

      {/* Clean "or" divider */}
      <div className="my-5 flex items-center gap-3 text-[12px] text-[#8a978f]">
        <span className="h-px flex-1 bg-[#e8edea]" />
        <span>or</span>
        <span className="h-px flex-1 bg-[#e8edea]" />
      </div>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          login(email.trim(), password);
        }}
      >
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-[12.5px] font-semibold text-[#2e3b33]"
          >
            Work email<span className="text-[#1d7347]">*</span>
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@studio.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={(e) => {
              if (e.currentTarget.value.trim()) e.currentTarget.reportValidity();
            }}
            required
            className="h-11 w-full rounded-[10px] border border-[#d6e0d9] bg-white px-3.5 text-[14px] text-[#131a15] placeholder:text-[#98a69d] outline-none transition-all focus:border-[#1d7347] focus:ring-4 focus:ring-[#1d7347]/12"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-[12.5px] font-semibold text-[#2e3b33]"
          >
            Password<span className="text-[#1d7347]">*</span>
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="h-11 w-full rounded-[10px] border border-[#d6e0d9] bg-white px-3.5 text-[14px] text-[#131a15] placeholder:text-[#98a69d] outline-none transition-all focus:border-[#1d7347] focus:ring-4 focus:ring-[#1d7347]/12"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-[10px] border border-[#f2c6c2] bg-[#fdf1f0] px-3.5 py-2.5 text-[13px] font-medium text-[#b42c22]"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-[10px] bg-[#1d7347] text-[14px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(29,115,71,0.65)] transition-colors hover:bg-[#165c38] disabled:opacity-60"
        >
          {busy ? "Signing in..." : "Continue"}
        </button>
      </form>
    </AuthSheet>
  );
}
