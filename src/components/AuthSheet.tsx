import Link from "next/link";
import { ArrowUpRight, ChevronLeft, Globe } from "lucide-react";

function MilestoneMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="25" height="25" rx="8.5" />
      <path d="M16 23.5v-9" />
      <path d="M16 16c0-4.2 2.9-6.9 7-6.9 0 4.2-2.9 6.9-7 6.9Z" />
      <path d="M16 19c0-3.3-2.3-5.4-5.6-5.4 0 3.3 2.3 5.4 5.6 5.4Z" />
    </svg>
  );
}

export default function AuthSheet({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#ffffff] text-[#131a15] antialiased">
      {/* Soft misty sage-emerald diagonal silk-ribbon atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(52% 48% at 14% 12%, rgba(167, 232, 195, 0.44), transparent 70%), radial-gradient(46% 52% at 88% 18%, rgba(186, 238, 208, 0.36), transparent 72%), radial-gradient(50% 42% at 62% 38%, rgba(214, 245, 227, 0.35), transparent 72%), linear-gradient(128deg, rgba(204, 241, 220, 0.45) 0%, rgba(255, 255, 255, 0) 36%, rgba(214, 244, 226, 0.32) 60%, rgba(255, 255, 255, 0.96) 86%)",
        }}
      />
      {/* Subtle diagonal soft light streaks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-[520px] w-[720px] -rotate-[26deg] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "linear-gradient(90deg, rgba(29, 115, 71, 0.16), rgba(134, 239, 172, 0.24), transparent 75%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-[460px] w-[660px] -rotate-[24deg] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            "linear-gradient(90deg, transparent 15%, rgba(110, 231, 183, 0.22), rgba(29, 115, 71, 0.14))",
        }}
      />

      {/* Minimal Top Bar: < Home (left) + Milestone logo (right) */}
      <header className="relative z-10 flex w-full items-center justify-between px-6 py-5 sm:px-9">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#4a5950] no-underline transition-colors hover:text-[#131a15]"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Home</span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#131a15] no-underline hover:text-[#131a15]"
        >
          <MilestoneMark className="h-6 w-6 text-[#1d7347]" />
          <span className="font-[family-name:var(--font-display)] text-[18px] font-bold tracking-[-0.03em]">
            Milestone
          </span>
        </Link>
      </header>

      {/* Centered White Auth Card + Under-Card Utility Row */}
      <main className="relative z-10 mx-auto flex w-full max-w-[440px] flex-1 flex-col items-center justify-center px-5 py-8">
        <div className="w-full rounded-[20px] border border-[#e3eae5] bg-white p-7 shadow-[0_22px_54px_-24px_rgba(15,41,28,0.16)] sm:p-8">
          {children}
        </div>

        {/* Under-card utility row matching reference */}
        <div className="mt-4 flex w-full items-center justify-between px-1 text-[12.5px] text-[#647268]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#526158]">
            <Globe className="h-3.5 w-3.5 text-[#1d7347]" />
            English
          </span>

          <div className="flex items-center gap-4">
            <Link
              href="/#security"
              className="inline-flex items-center gap-0.5 font-medium text-[#1d7347] no-underline hover:text-[#145534]"
            >
              Security
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <Link
              href="/#pricing"
              className="inline-flex items-center gap-0.5 font-medium text-[#1d7347] no-underline hover:text-[#145534]"
            >
              Pricing
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <Link
              href="/#faq"
              className="inline-flex items-center gap-0.5 font-medium text-[#1d7347] no-underline hover:text-[#145534]"
            >
              Help
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {footer ? <div className="mt-3 w-full text-center">{footer}</div> : null}
      </main>

      {/* Subtle Bottom Legal Line */}
      <footer className="relative z-10 px-6 pb-6 pt-2 text-center text-[12px] text-[#7a877f]">
        By continuing to Milestone, you agree to our{" "}
        <Link
          href="/#security"
          className="text-[#526158] underline decoration-[#cbd6cf] underline-offset-2 hover:text-[#131a15]"
        >
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link
          href="/#security"
          className="text-[#526158] underline decoration-[#cbd6cf] underline-offset-2 hover:text-[#131a15]"
        >
          Privacy Policy
        </Link>
        .
      </footer>
    </div>
  );
}
