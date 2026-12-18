"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthSheet from "@/components/AuthSheet";
import RouteLoader from "@/components/RouteLoader";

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
    let res: Response;
    try {
      res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        organisationName: organisationName.trim(),
        email: email.trim(),
        password,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });
    } catch {
      setBusy(false);
      setError("Network problem. Check your connection and try again.");
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setBusy(false);
      setError(data.error ?? "Could not create your workspace. Try again.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthSheet>
      {busy && <RouteLoader label="Creating your workspace..." />}
      <div className="text-center">
        <h1 className="font-[family-name:var(--font-display)] text-[22px] font-bold tracking-[-0.025em] text-[#131a15]">
          Get Started with Milestone
        </h1>
        <p className="mt-1.5 text-[13.5px] text-[#647268]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#1d7347] no-underline hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>

      <form className="mt-6 space-y-4" onSubmit={submit}>
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-[12.5px] font-semibold text-[#2e3b33]"
          >
            Your name<span className="text-[#1d7347]">*</span>
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Muhammad Bilal"
            required
            minLength={2}
            className="h-11 w-full rounded-[10px] border border-[#d6e0d9] bg-white px-3.5 text-[14px] text-[#131a15] placeholder:text-[#98a69d] outline-none transition-all focus:border-[#1d7347] focus:ring-4 focus:ring-[#1d7347]/12"
          />
        </div>

        <div>
          <label
            htmlFor="organisationName"
            className="mb-1.5 block text-[12.5px] font-semibold text-[#2e3b33]"
          >
            Studio or workspace name<span className="text-[#1d7347]">*</span>
          </label>
          <input
            id="organisationName"
            type="text"
            autoComplete="organization"
            value={organisationName}
            onChange={(e) => setOrganisationName(e.target.value)}
            placeholder="e.g. Cedar Design"
            required
            minLength={2}
            className="h-11 w-full rounded-[10px] border border-[#d6e0d9] bg-white px-3.5 text-[14px] text-[#131a15] placeholder:text-[#98a69d] outline-none transition-all focus:border-[#1d7347] focus:ring-4 focus:ring-[#1d7347]/12"
          />
        </div>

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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@studio.com"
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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            minLength={8}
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
          {busy ? "Creating workspace..." : "Continue"}
        </button>
      </form>
    </AuthSheet>
  );
}
