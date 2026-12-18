"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

type TabId = "dashboard" | "tasks" | "calendar" | "settings";

interface ShowcaseTab {
  id: TabId;
  badge: string;
  heading: string;
  body: string;
  cta: string;
  href: string;
  screenshot: string;
  alt: string;
}

const TABS: ShowcaseTab[] = [
  {
    id: "dashboard",
    badge: "Dashboard",
    heading: "See every active project without chasing updates",
    body: "Track live project counts, weekly progress candles, team workload, and your built-in session timer on one screen. Nothing is hidden across separate spreadsheets or status emails.",
    cta: "Explore dashboard",
    href: "/login",
    screenshot: "/screenshots/dashboard.png?v=4",
    alt: "Milestone live dashboard showing project metrics, weekly progress candles, team collaboration, and time tracker",
  },
  {
    id: "tasks",
    badge: "Kanban Board",
    heading: "Move deliverables from draft to signed off",
    body: "Drag cards across To do, In progress, In review, and Done, or filter by priority and owner. Every card keeps its progress bar, due date, and notes in one place.",
    cta: "Open tasks board",
    href: "/login",
    screenshot: "/screenshots/tasks.png?v=4",
    alt: "Milestone four-column Kanban tasks board with filters and priority flags",
  },
  {
    id: "calendar",
    badge: "Schedule",
    heading: "Keep client reviews and deadlines on one grid",
    body: "Meetings, design reviews, and handoff deadlines sit on the same monthly calendar. Click any date to check the day's agenda and who is joining.",
    cta: "View calendar",
    href: "/login",
    screenshot: "/screenshots/calendar.png?v=4",
    alt: "Milestone monthly calendar view with daily agenda and upcoming deadlines",
  },
  {
    id: "settings",
    badge: "Workspace",
    heading: "Set up your studio profile and accent in seconds",
    body: "Update your team profile, choose which notifications actually reach you, and tune the workspace accent color to match your studio's brand.",
    cta: "Try workspace settings",
    href: "/login",
    screenshot: "/screenshots/settings.png?v=4",
    alt: "Milestone workspace settings page showing profile details and customization controls",
  },
];

/** Bespoke two-tone squircle icons crafted specifically for Milestone */
function MilestoneTabIcon({
  id,
  active,
}: {
  id: TabId;
  active: boolean;
}) {
  const stroke = active ? "#0f3d26" : "rgba(241, 248, 243, 0.9)";
  const accentFill = active ? "rgba(29, 115, 71, 0.22)" : "rgba(255, 255, 255, 0.16)";

  switch (id) {
    case "dashboard":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3.5" y="3.5" width="7.5" height="9.5" rx="2.2" fill={accentFill} stroke={stroke} strokeWidth="1.75" />
          <rect x="13" y="3.5" width="7.5" height="6" rx="2.2" stroke={stroke} strokeWidth="1.75" />
          <rect x="13" y="11.5" width="7.5" height="9" rx="2.2" fill={accentFill} stroke={stroke} strokeWidth="1.75" />
          <rect x="3.5" y="15" width="7.5" height="5.5" rx="2.2" stroke={stroke} strokeWidth="1.75" />
        </svg>
      );
    case "tasks":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3.5" y="4" width="5" height="16" rx="2" fill={accentFill} stroke={stroke} strokeWidth="1.75" />
          <rect x="10.2" y="4" width="5" height="11.5" rx="2" stroke={stroke} strokeWidth="1.75" />
          <rect x="16.8" y="4" width="3.8" height="8" rx="1.7" stroke={stroke} strokeWidth="1.75" />
          <path d="M12.5 18.8 14.3 20.5 18.5 16.2" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "calendar":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke={stroke} strokeWidth="1.75" />
          <path d="M3.5 9.8h17" stroke={stroke} strokeWidth="1.75" />
          <path d="M8 3.2v3.2M16 3.2v3.2" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="7.5" y="13" width="4" height="4" rx="1.2" fill={accentFill} stroke={stroke} strokeWidth="1.5" />
          <circle cx="15.2" cy="15" r="1.4" fill={stroke} />
        </svg>
      );
    case "settings":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8.5" r="3.5" fill={accentFill} stroke={stroke} strokeWidth="1.75" />
          <path d="M5.5 19.5c.8-3.2 3.3-5 6.5-5s5.7 1.8 6.5 5" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="18.2" cy="7.2" r="2.1" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
  }
}

export default function LandingShowcase() {
  const [index, setIndex] = useState(0);
  const current = TABS[index];

  const prev = () => setIndex((i) => (i - 1 + TABS.length) % TABS.length);
  const next = () => setIndex((i) => (i + 1) % TABS.length);

  return (
    <div className="mt-10 flex flex-col items-center">
      {/* 4 Custom Squircle Icon Switcher (matches reference switcher + active pointer) */}
      <div className="flex items-center gap-3 sm:gap-4" role="tablist" aria-label="Milestone product views">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous view"
          className="grid h-9 w-9 place-items-center rounded-full border-0 bg-transparent text-white/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {TABS.map((tab, i) => {
            const active = i === index;
            return (
              <div key={tab.id} className="relative flex flex-col items-center">
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={tab.badge}
                  title={tab.badge}
                  onClick={() => setIndex(i)}
                  className={`relative grid h-[52px] w-[52px] place-items-center rounded-[16px] transition-all duration-300 ${
                    active
                      ? "scale-105 border-2 border-white bg-[#e4f3ea] shadow-[0_10px_24px_-8px_rgba(7,26,16,0.55)]"
                      : "border border-white/25 bg-white/12 hover:bg-white/20"
                  }`}
                >
                  <MilestoneTabIcon id={tab.id} active={active} />
                </button>
                {/* Small downward pointer notch under active squircle */}
                <span
                  aria-hidden="true"
                  className={`mt-1.5 h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#fdfdfc] transition-opacity duration-200 ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next view"
          className="grid h-9 w-9 place-items-center rounded-full border-0 bg-transparent text-white/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Floating White Showcase Card with Preloaded Cross-Dissolving Real Dashboard Screenshots */}
      <div className="-mt-1.5 w-full max-w-[1340px] overflow-hidden rounded-t-[26px] rounded-b-[20px] bg-[#fdfdfc] p-6 text-left text-[#131a15] shadow-[0_24px_60px_-24px_rgba(7,26,16,0.45)] sm:p-8 lg:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left Copy Column — clean opacity dissolve */}
          <div className="lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: "easeInOut" }}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-[#edf5f0] px-3.5 py-1.5 text-[13px] font-semibold text-[#165736]">
                  <span className="inline-flex h-5 w-5 items-center justify-center">
                    <MilestoneTabIcon id={current.id} active={true} />
                  </span>
                  {current.badge}
                </div>

                <h2 className="mt-4 font-[family-name:var(--font-display)] text-[30px] font-bold leading-[1.1] tracking-[-0.03em] text-[#131a15] sm:text-[36px]">
                  {current.heading}
                </h2>

                <p className="mt-4 text-[15.5px] leading-[1.65] text-[#526158]">
                  {current.body}
                </p>

                <Link
                  href={current.href}
                  className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-[#1d7347] no-underline transition-colors hover:text-[#0e3d25]"
                >
                  {current.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Big Real Screenshot Frame — single clean border, all 4 preloaded & stacked for instant pure dissolve */}
          <div className="lg:col-span-8">
            <div className="relative aspect-[1440/860] w-full overflow-hidden rounded-[18px] border border-[#dce4de] bg-[#e9ebe9] shadow-[0_14px_36px_-16px_rgba(19,26,21,0.18)]">
              {TABS.map((tab, i) => {
                const isActive = i === index;
                return (
                  <img
                    key={tab.id}
                    src={tab.screenshot}
                    alt={tab.alt}
                    loading="eager"
                    decoding="sync"
                    aria-hidden={!isActive}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-[450ms] ease-in-out ${
                      isActive
                        ? "z-10 opacity-100"
                        : "pointer-events-none z-0 opacity-0"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
