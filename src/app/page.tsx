import Link from "next/link";
import { ArrowRight, CalendarDays, FolderPlus, SlidersHorizontal, SquareCheckBig } from "lucide-react";
import ClientPortalShowcase from "@/components/ClientPortalShowcase";
import DownloadCtaSection from "@/components/DownloadCtaSection";
import LandingShowcase from "@/components/LandingShowcase";
import MilestoneFooter from "@/components/MilestoneFooter";
import PricingSection from "@/components/PricingSection";
import SecurityBento from "@/components/SecurityBento";
import SmoothScroll from "@/components/SmoothScroll";

function MilestoneLogo({ className = "" }: { className?: string }) {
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

const STEPS = [
  {
    num: "01",
    pill: "Add Project",
    icon: FolderPlus,
    screenshot: "/screenshots/mobile-dashboard.png?v=4",
    alt: "Milestone mobile dashboard showing Add Project button and live project counters",
    title: "Create & invite",
    body: "Map out milestones and send a 7-day invite link into a scoped client portal.",
  },
  {
    num: "02",
    pill: "Move to Review",
    icon: SquareCheckBig,
    screenshot: "/screenshots/mobile-tasks.png?v=4",
    alt: "Milestone mobile Kanban tasks board showing cards across stages",
    title: "Review & approve",
    body: "Drag drafts across Kanban stages and log dated client sign-offs on record.",
  },
  {
    num: "03",
    pill: "Design Review",
    icon: CalendarDays,
    screenshot: "/screenshots/mobile-calendar.png?v=4",
    alt: "Milestone mobile calendar view showing monthly schedule and event dots",
    title: "Track every date",
    body: "Keep check-ins, design reviews, and launch deadlines on one monthly grid.",
  },
  {
    num: "04",
    pill: "Save Workspace",
    icon: SlidersHorizontal,
    screenshot: "/screenshots/mobile-settings.png?v=4",
    alt: "Milestone mobile settings view showing profile and workspace controls",
    title: "Tune your studio",
    body: "Set your profile, notification rules, and workspace accent in one place.",
  },
] as const;

const HERO_GREEN_GRADIENT =
  "radial-gradient(65% 55% at 14% 16%, rgba(25, 118, 72, 0.78), transparent 70%), radial-gradient(60% 55% at 88% 26%, rgba(74, 163, 114, 0.56), transparent 68%), radial-gradient(70% 60% at 75% 92%, rgba(164, 214, 184, 0.52), transparent 65%), linear-gradient(145deg, #0b2418 0%, #154d32 52%, #246c49 100%)";

function PointerCursor() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-3 right-3 drop-shadow-[0_3px_6px_rgba(19,26,21,0.2)]"
    >
      <path
        d="M8.5 3.5v9.2l-1.9-1.9a1.45 1.45 0 0 0-2.05 2.05l5.1 5.1c.95.95 2.24 1.55 3.6 1.55h2.25a4.5 4.5 0 0 0 4.5-4.5v-4.2a1.6 1.6 0 0 0-3.2 0v-.6a1.6 1.6 0 0 0-3.2 0v-.7a1.6 1.6 0 0 0-3.2 0V3.5a1.45 1.45 0 0 0-2.9 0Z"
        fill="#ffffff"
        stroke="#131a15"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 13.5v2.2M15.2 13.5v2.2"
        stroke="#131a15"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const FAQS = [
  {
    q: "What does a client see when they sign in?",
    a: "Only their own projects, milestones, deliverables, comments, and invoices. Other clients and studio management pages stay completely hidden and return 404 if requested directly.",
  },
  {
    q: "Are draft files locked behind invoices too?",
    a: "No. Team members can always download any file, and non-final drafts stay open so clients can review work early. Only deliverables marked as final wait for their linked invoice to be paid.",
  },
  {
    q: "Do payments in the demo charge a real card?",
    a: "No. Demo payments and plan upgrades update the database in simulated mode so you can test the lock-to-unlock flow without entering card details.",
  },
  {
    q: "Can I create my own clean workspace?",
    a: "Yes. Sign up at /signup to spin up a fresh workspace as its owner, add your own clients and projects, and copy invite links for teammates or clients.",
  },
] as const;

const GRAIN_TEXTURE_SVG =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)'/%3E%3C/svg%3E\")";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#ffffff] text-[#131a15] antialiased">
      <SmoothScroll />
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {/* Top Navigation — cleanly inset inward to align with content */}
      <header className="mx-auto flex max-w-[1220px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[#131a15] no-underline hover:text-[#131a15]"
          >
            <MilestoneLogo className="h-8 w-8 text-[#1d7347]" />
            <span className="font-[family-name:var(--font-display)] text-[21px] font-bold tracking-[-0.03em]">
              Milestone
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-[14.5px] font-medium text-[#3b4740] md:flex"
          >
            <a
              href="#features"
              className="text-[#3b4740] no-underline transition-colors hover:text-[#131a15]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-[#3b4740] no-underline transition-colors hover:text-[#131a15]"
            >
              How it works
            </a>
            <a
              href="#security"
              className="text-[#3b4740] no-underline transition-colors hover:text-[#131a15]"
            >
              Security
            </a>
            <a
              href="#pricing"
              className="text-[#3b4740] no-underline transition-colors hover:text-[#131a15]"
            >
              Pricing
            </a>
            <a
              href="#faq"
              className="text-[#3b4740] no-underline transition-colors hover:text-[#131a15]"
            >
              FAQ
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-[#cfd6d1] bg-white px-4 text-[14px] font-semibold text-[#131a15] no-underline transition-colors hover:bg-[#f2f5f3] hover:text-[#131a15]"
          >
            Log In
          </Link>
          <Link
            href="/signup"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#0f291c] px-4 text-[14px] font-semibold text-white no-underline transition-colors hover:bg-[#163b29] hover:text-white"
          >
            Get started free
          </Link>
        </div>
      </header>

      <main id="main" className="w-full">
        {/* Section 1: Hero & Product Showcase (full width with crisp white side gutters + subtle grain texture) */}
        <div className="w-full px-3 sm:px-5">
          <section
            id="features"
            className="relative overflow-hidden rounded-[28px] px-5 pb-8 pt-14 text-center text-white sm:px-10 sm:pt-16 lg:pb-12 lg:pt-20"
            style={{
              background:
                "radial-gradient(65% 55% at 14% 16%, rgba(25, 118, 72, 0.78), transparent 70%), radial-gradient(60% 55% at 88% 26%, rgba(74, 163, 114, 0.56), transparent 68%), radial-gradient(70% 60% at 75% 92%, rgba(164, 214, 184, 0.52), transparent 65%), linear-gradient(145deg, #0b2418 0%, #154d32 52%, #246c49 100%)",
            }}
          >
            {/* Fine speckled grain texture overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.26] mix-blend-overlay"
              style={{
                backgroundImage: GRAIN_TEXTURE_SVG,
                backgroundSize: "160px 160px",
              }}
            />

            <div className="relative z-10 mx-auto max-w-[740px]">
              <h1 className="font-[family-name:var(--font-display)] text-[42px] font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-[58px]">
                All the work around client delivery, handled.
              </h1>

              <p className="mx-auto mt-5 max-w-[54ch] text-[16.5px] leading-[1.6] text-[#e3f2e9]">
                Milestones, Kanban tasks, client sign-offs, and payment-gated
                final zips in one portal, so nothing gets lost between email
                threads and WhatsApp.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-[#0f291c] no-underline shadow-[0_8px_24px_-8px_rgba(7,26,16,0.45)] transition-transform hover:-translate-y-0.5 hover:text-[#0f291c]"
                >
                  Create workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 bg-white/15 px-6 text-[15px] font-semibold text-white no-underline backdrop-blur-sm transition-colors hover:bg-white/25 hover:text-white"
                >
                  Open live demo
                </Link>
              </div>

              <p className="mt-3.5 text-[12.5px] text-[#cfe7d8]">
                Try the fictional studio demo right away · No credit card needed
              </p>
            </div>

            <div className="relative z-10">
              <LandingShowcase />
            </div>
          </section>
        </div>

        {/* Standard Content Container */}
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          {/* Section 2: How It Works */}
          <section id="how-it-works" className="py-20">
            <div className="max-w-[60ch]">
              <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#1d7347]">
                How it works
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-[32px] font-bold leading-[1.12] tracking-[-0.03em] text-[#131a15] sm:text-[38px]">
                Four steps from kickoff to final handoff
              </h2>
              <p className="mt-3 text-[16px] leading-[1.65] text-[#526158]">
                No shared folder chaos or chasing approvals over chat. Every
                project follows the same clear track from first draft to paid
                archive.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <article key={step.num} className="group flex flex-col">
                    {/* Square Green Textured Card (same hero forest-green gradient + fine speckled grain texture) */}
                    <div
                      className="relative flex aspect-[1/1.08] w-full flex-col justify-between overflow-hidden rounded-[24px] px-4 pt-5 shadow-[0_14px_34px_-18px_rgba(11,36,24,0.45)]"
                      style={{ background: HERO_GREEN_GRADIENT }}
                    >
                      {/* Same fine speckled grain texture overlay as hero */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-[0.26] mix-blend-overlay"
                        style={{
                          backgroundImage: GRAIN_TEXTURE_SVG,
                          backgroundSize: "160px 160px",
                        }}
                      />

                      {/* Floating Row inside the green square card */}
                      <div className="relative z-10 mb-3.5 flex items-center justify-center gap-2">
                        <span
                          className="grid h-9 w-9 flex-none place-items-center rounded-full border border-white/60 bg-white text-[#1d7347] shadow-[0_8px_20px_-6px_rgba(7,26,16,0.35)]"
                          aria-hidden="true"
                        >
                          <Icon className="h-[17px] w-[17px]" strokeWidth={2} />
                        </span>

                        <div className="relative inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#131a15]/85 bg-white px-3 text-[13px] font-semibold tracking-[-0.01em] text-[#131a15] shadow-[0_10px_22px_-10px_rgba(7,26,16,0.4)]">
                          <Icon className="h-3.5 w-3.5 flex-none text-[#131a15]" strokeWidth={2} />
                          <span>{step.pill}</span>
                          <PointerCursor />
                        </div>
                      </div>

                      {/* Real Mobile Dashboard Card rising from bottom of the green square */}
                      <div className="relative z-10 mt-auto overflow-hidden rounded-t-[18px] border-[1.5px] border-b-0 border-[#131a15]/85 bg-white p-1.5 pb-0 shadow-[0_16px_36px_-14px_rgba(7,26,16,0.5)]">
                        <div className="overflow-hidden rounded-t-[13px] bg-[#f5f6f5]">
                          <img
                            src={step.screenshot}
                            alt={step.alt}
                            className="block h-[230px] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                          />
                        </div>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/70 to-transparent"
                        />
                      </div>
                    </div>

                    {/* Clean Minimal Copy Below */}
                    <div className="mt-4 px-1">
                      <h3 className="text-[17px] font-semibold leading-snug tracking-[-0.02em] text-[#131a15]">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-[1.55] text-[#526158]">
                        {step.body}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Section 3: Client Portal Showcase */}
          <ClientPortalShowcase />

          {/* Section 4: Security & Architecture Bento Grid */}
          <SecurityBento />

          {/* Section 5: Pricing */}
          <PricingSection />

          {/* Section 6: FAQ */}
          <section id="faq" className="py-20">
            <div className="max-w-[56ch]">
              <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#1d7347]">
                FAQ
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-[32px] font-bold tracking-[-0.03em] text-[#131a15] sm:text-[36px]">
                Common questions
              </h2>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-[20px] border border-[#e3e7e4] bg-[#f5f6f5] p-6"
                >
                  <h3 className="text-[16.5px] font-semibold text-[#131a15]">
                    {item.q}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#526158]">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 7: Final CTA Banner */}
          <DownloadCtaSection />
        </div>

        {/* Section 8: Full-Width Architectural Footer */}
        <MilestoneFooter />
      </main>
    </div>
  );
}
