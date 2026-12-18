"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { motion } from "motion/react";
import {
  Briefcase,
  CalendarDays,
  ChartNoAxesColumn,
  CheckCircle2,
  CreditCard,
  History,
  LayoutDashboard,
  LifeBuoy,
  Receipt,
  Settings,
  SquareCheckBig,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ types */

export type FernlyFullView = "analytics" | "team" | "help";
export type FernlyView =
  | "dashboard"
  | "tasks"
  | "calendar"
  | "settings"
  | FernlyFullView;
export type FernlyTheme = "light" | "dark";

export const FERNLY_VIEWS: FernlyView[] = [
  "dashboard",
  "tasks",
  "calendar",
  "analytics",
  "team",
  "settings",
  "help",
];

export function isFernlyView(value: unknown): value is FernlyView {
  return (
    typeof value === "string" && FERNLY_VIEWS.includes(value as FernlyView)
  );
}

export interface FernlyPerson {
  id: string;
  name: string;
  tint: string;
  src?: string;
}

export interface FernlyNotice {
  id: string;
  who: string;
  verb: string;
  what: string;
  tail: string;
  ago: string;
  unread: boolean;
  view?: FernlyView;
  href?: string;
}

export interface FernlyNavItem {
  id: FernlyView;
  label: string;
  icon: LucideIcon;
  full?: boolean;
}

export interface FernlyPortalLink {
  href: string;
  label: string;
  icon: LucideIcon;
  teamOnly?: boolean;
}

/* ------------------------------------------------------------------- data */

export const FERNLY_TINTS = [
  "#f6c6c2",
  "#cdeccf",
  "#cfd6f7",
  "#f5dfb5",
  "#e5d3f5",
  "#c9ebf0",
];

export const FERNLY_NAV_GROUPS: {
  id: string;
  label: string;
  items: FernlyNavItem[];
}[] = [
  {
    id: "menu",
    label: "Menu",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "tasks", label: "Tasks", icon: SquareCheckBig },
      { id: "calendar", label: "Calendar", icon: CalendarDays },
      { id: "analytics", label: "Analytics", icon: ChartNoAxesColumn },
      { id: "team", label: "Team", icon: Users },
    ],
  },
  {
    id: "general",
    label: "General",
    items: [
      { id: "settings", label: "Settings", icon: Settings },
      { id: "help", label: "Help", icon: LifeBuoy },
    ],
  },
];

export const FERNLY_NAV: FernlyNavItem[] = FERNLY_NAV_GROUPS.flatMap(
  (g) => g.items,
);

export const FERNLY_PORTAL_LINKS: FernlyPortalLink[] = [
  { href: "/projects", label: "Projects", icon: Briefcase },
  { href: "/clients", label: "Clients", icon: Users, teamOnly: true },
  { href: "/approvals", label: "Approvals", icon: CheckCircle2 },
  { href: "/invoices", label: "Invoices", icon: Receipt },
  {
    href: "/billing",
    label: "Billing and plan",
    icon: CreditCard,
    teamOnly: true,
  },
  {
    href: "/team",
    label: "Team and invites",
    icon: UserPlus,
    teamOnly: true,
  },
  { href: "/activity", label: "Activity", icon: History },
];

export const FERNLY_PHONE_IDS: FernlyView[] = [
  "dashboard",
  "tasks",
  "calendar",
];
export const FERNLY_PHONE_MAIN = FERNLY_NAV.filter((n) =>
  FERNLY_PHONE_IDS.includes(n.id),
);
export const FERNLY_PHONE_MORE = FERNLY_NAV_GROUPS.map((g) => ({
  ...g,
  items: g.items.filter((n) => !FERNLY_PHONE_IDS.includes(n.id)),
})).filter((g) => g.items.length > 0);

export const FERNLY_E_OUT: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];
export const FERNLY_E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const FERNLY_E_IN: [number, number, number, number] = [0.4, 0, 1, 1];
export const FERNLY_E_INOUT: [number, number, number, number] = [
  0.65, 0, 0.35, 1,
];

export const FERNLY_INPUT_CLS =
  "h-11 w-full rounded-xl border-[1.5px] border-border bg-muted px-3.5 text-[14.5px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-[var(--fy-faint)] focus-visible:border-[var(--fy-600)] focus-visible:shadow-[0_0_0_3px_color-mix(in_srgb,var(--fy-600)_20%,transparent)]";

export const FERNLY_LABEL_CLS =
  "grid min-w-0 gap-1.5 text-[13px] font-medium text-muted-foreground";

export function fernlyInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export function fernlyAgoLabel(iso: string, now: number): string {
  const mins = Math.max(0, Math.floor((now - Date.parse(iso)) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day" : `${days} days`;
}

export function fernlyDashboardHref(view: FernlyView): string {
  return view === "dashboard" ? "/dashboard" : `/dashboard/${view}`;
}

/* ------------------------------------------------------------------ styles */

export const FERNLY_STYLE = `
.fy-root{
  --fy-950:color-mix(in srgb,var(--fy-a) 46%,#000);--fy-800:color-mix(in srgb,var(--fy-a) 76%,#000);
  --fy-700:var(--fy-a);--fy-600:color-mix(in oklab,var(--fy-a) 86%,#fff);
  --fy-400:color-mix(in oklab,var(--fy-a) 60%,#fff);--fy-100:color-mix(in oklab,var(--fy-a) 13%,#fff);
  --background:#e9ebe9;--muted:#f5f6f5;--card:#fdfdfc;--card-foreground:#131a15;--foreground:#131a15;
  --muted-foreground:#646d67;--border:#e3e7e4;--ring:var(--fy-600);
  --fy-faint:#6c756f;--fy-hatch:#8d9a92;--fy-text:var(--fy-800);--fy-mark:var(--fy-700);--fy-strong:var(--fy-950);
  --fy-line:var(--fy-950);--fy-soft:var(--fy-100);--fy-mark-bg:#cdeedb;
  --fy-amber:#b06d0a;--fy-amber-bg:#fdf3e2;--fy-rose:#c23b3b;--fy-rose-bg:#fdeceb;
  --fy-shadow:0 1px 2px rgb(19 26 21/.04),0 8px 24px -12px rgb(19 26 21/.10);
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(19 26 21/.35);
  --fy-deep:color-mix(in srgb,var(--fy-950) 55%,#000);--fy-swirl:color-mix(in srgb,var(--fy-400) 22%,transparent);
  font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  font-size:15px;line-height:1.45;color:var(--foreground);background:var(--background);
  font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;color-scheme:light;
}
.fy-root.fy-dark{
  --background:#0a0e0b;--muted:#111712;--card:#172019;--card-foreground:#e7eee9;--foreground:#e7eee9;
  --muted-foreground:#9ba69f;--border:#243029;--fy-faint:#8d9891;--fy-hatch:#5f6d65;
  --fy-text:var(--fy-400);--fy-mark:var(--fy-400);--fy-strong:color-mix(in oklab,var(--fy-400) 38%,#eef4f0);
  --fy-line:color-mix(in oklab,var(--fy-400) 60%,transparent);--fy-soft:color-mix(in oklab,var(--fy-a) 24%,#172019);
  --fy-mark-bg:color-mix(in oklab,var(--fy-a) 45%,transparent);
  --fy-amber:#f0b45a;--fy-amber-bg:rgb(240 180 90/.12);--fy-rose:#f39191;--fy-rose-bg:rgb(243 145 145/.12);
  --fy-shadow:0 1px 2px rgb(0 0 0/.3),0 14px 30px -16px rgb(0 0 0/.7);
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(0 0 0/.8);color-scheme:dark;
}
.fy-root *,.fy-root *::before,.fy-root *::after{box-sizing:border-box}
.fy-focus:focus-visible{outline:none;box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--fy-600)}
.fy-focus-in:focus-visible{outline:none;box-shadow:inset 0 0 0 2px var(--fy-600)}
.fy-scroll{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--fy-hatch) 55%,transparent) transparent}
.fy-noscroll{scrollbar-width:none}.fy-noscroll::-webkit-scrollbar{display:none}
.fy-primary{color:#f2f8f4;background:linear-gradient(180deg,var(--fy-700),var(--fy-950))}
.fy-primary:hover:not(:disabled){background:linear-gradient(180deg,var(--fy-600),var(--fy-800));color:#f2f8f4}
.fy-ghost{color:var(--foreground);background:var(--card);box-shadow:inset 0 0 0 1.5px var(--fy-line)}
.fy-ghost:hover:not(:disabled){background:var(--fy-soft);color:var(--foreground)}
.fy-chip{box-shadow:inset 0 0 0 1.5px var(--fy-line)}.fy-chip:hover:not(:disabled){background:var(--fy-soft)}
.fy-hero{color:#f1f8f3;background:linear-gradient(135deg,var(--fy-800) 0%,var(--fy-950) 100%);box-shadow:0 14px 30px -16px color-mix(in srgb,var(--fy-950) 70%,transparent)}
.fy-hero::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(90% 80% at 100% 100%,color-mix(in srgb,var(--fy-400) 28%,transparent),transparent 60%)}
.fy-stat-title,.fy-stat-num,.fy-stat-note{transform-origin:left center;will-change:transform;transition:transform 450ms ease-in-out}
.fy-stat-btn{will-change:transform;transition:transform 450ms ease-in-out,background-color 300ms ease-in-out,color 300ms ease-in-out}
.fy-stat-card:hover .fy-stat-title{transform:scale(1.04)}
.fy-stat-card:hover .fy-stat-num{transform:scale(1.07)}
.fy-stat-card:hover .fy-stat-note{transform:scale(1.03)}
.fy-stat-card:hover .fy-stat-btn{transform:scale(1.1) rotate(45deg)}
.fy-swirl{position:relative;isolation:isolate;overflow:hidden;color:#eef6f1;background:var(--fy-deep)}
.fy-swirl::before{content:"";position:absolute;inset:-40%;z-index:-1;background:
  repeating-radial-gradient(circle at 78% 70%,transparent 0 14px,var(--fy-swirl) 15px 16px),
  radial-gradient(70% 60% at 85% 85%,var(--fy-700),transparent 70%),
  radial-gradient(60% 50% at 10% 0%,var(--fy-950),transparent 70%)}
.fy-hatch{background:color-mix(in srgb,var(--fy-700) 14%,var(--muted));box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--fy-700) 26%,transparent)}
.fy-sw-hatch{background:color-mix(in srgb,var(--fy-700) 18%,var(--muted));box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--fy-700) 32%,transparent)}
.fy-stem::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:10px;transform:translateX(-50%);background:var(--fy-hatch)}
.fy-grid{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));
  grid-template-areas:"s1 s2" "s3 s4" "an an" "re re" "pr pr" "tm tm" "pg pg" "tr tr"}
.fy-side{display:contents}
@media (min-width:768px){.fy-grid{gap:16px;grid-template-areas:"s1 s2" "s3 s4" "an an" "re pr" "tm tm" "pg tr"}}
@media (min-width:1280px){
  .fy-grid{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:auto minmax(0,0.92fr) minmax(0,1.08fr);gap:12px;grid-template-areas:
    "s1 s1 s1 s2 s2 s2 s3 s3 s3 s4 s4 s4" "an an an an an an re re re sd sd sd" "tm tm tm tm tm pg pg pg pg sd sd sd"}
  .fy-grid{flex:1;min-height:0}
  .fy-side{display:flex;flex-direction:column;gap:12px;grid-area:sd;min-width:0;min-height:0}
  .fy-side>.fy-grow{flex:1;min-height:0}
}
.fy-kanban{display:grid;gap:14px;grid-template-columns:repeat(4,84%);align-items:start;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory}
.fy-kanban>*{scroll-snap-align:start}
@media (min-width:768px){.fy-kanban{gap:16px;grid-template-columns:repeat(4,minmax(204px,1fr))}}
.fy-cal{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);grid-template-areas:"month" "agenda" "next"}
@media (min-width:768px){.fy-cal{gap:16px;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:"month month" "agenda next"}}
@media (min-width:1280px){.fy-cal{grid-template-columns:minmax(0,2fr) minmax(280px,1fr);grid-template-rows:auto 1fr;grid-template-areas:"month agenda" "month next";flex:1}}
.fy-pico{position:relative;flex:none;width:28px;height:28px;border-radius:8px}
.fy-pico-api{border-radius:4px;background:repeating-linear-gradient(-60deg,transparent 0 4px,#3b5bdb 4px 7px,transparent 7px 9px)}
.fy-pico-flow{border-radius:50%;background:conic-gradient(#1f9e8f 0 33%,#0b5f6b 0 66%,#6bd1c2 0)}
.fy-pico-dash{background:linear-gradient(#f08c3c,#f08c3c) 50% 0/6px 11px no-repeat,linear-gradient(#4ab6e8,#4ab6e8) 50% 100%/6px 11px no-repeat,linear-gradient(#e64980,#e64980) 0 50%/11px 6px no-repeat,linear-gradient(#40c057,#40c057) 100% 50%/11px 6px no-repeat}
.fy-pico-speed{border-radius:50%;background:conic-gradient(from 200deg,#f59f00 0 50%,#fd7e14 0 75%,transparent 0)}
.fy-pico-qa{background:radial-gradient(circle at 50% 30%,#e8590c 0 6px,transparent 6.5px),radial-gradient(circle at 28% 70%,#6741d9 0 6px,transparent 6.5px),radial-gradient(circle at 72% 70%,#364fc7 0 6px,transparent 6.5px)}
.fy-pico-new{border-radius:50%;background:radial-gradient(circle,var(--fy-400) 0 5px,transparent 5.5px),var(--fy-soft)}
.fy-tag-design{color:#a6457a;background:#fbe9f2}.fy-tag-backend{color:#2f55c9;background:#e8eefd}
.fy-tag-frontend{color:var(--fy-text);background:var(--fy-soft)}.fy-tag-qa{color:#7a4bc9;background:#f0e9fc}
.fy-tag-marketing{color:#a5620a;background:#fdf3e2}
.fy-dark .fy-tag-design{color:#f39cc8;background:rgb(243 156 200/.13)}.fy-dark .fy-tag-backend{color:#9db3ff;background:rgb(157 179 255/.13)}
.fy-dark .fy-tag-qa{color:#c7a9ff;background:rgb(199 169 255/.13)}.fy-dark .fy-tag-marketing{color:#f0b45a;background:rgb(240 180 90/.13)}
.fy-k-meeting{--c:var(--fy-600)}.fy-k-team{--c:#3b5bdb}.fy-k-review{--c:#b06d0a}.fy-k-deadline{--c:#c23b3b}.fy-k-social{--c:#7a4bc9}
.fy-dark .fy-k-meeting{--c:var(--fy-400)}.fy-dark .fy-k-team{--c:#9db3ff}.fy-dark .fy-k-review{--c:#f0b45a}.fy-dark .fy-k-deadline{--c:#f39191}.fy-dark .fy-k-social{--c:#c7a9ff}
.fy-evt{color:var(--c);background:color-mix(in srgb,var(--c) 13%,transparent)}
.fy-agenda{box-shadow:inset 4px 0 0 var(--c)}
.fy-root mark{background:var(--fy-mark-bg);color:inherit;border-radius:3px}
.fy-root input[type=date]::-webkit-calendar-picker-indicator{opacity:.6;cursor:pointer}
.fy-root input[type=file]{padding:0;background:transparent;border:0}
.fy-root input[type=file]::file-selector-button{
  margin-right:12px;height:36px;padding:0 16px;border-radius:9999px;border:0;
  background:var(--fy-soft);color:var(--fy-text);font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fy-600) 28%,transparent);
  transition:background-color 180ms ease;
}
.fy-root input[type=file]::file-selector-button:hover{background:color-mix(in srgb,var(--fy-700) 18%,var(--card))}
.fy-root input[type=checkbox]{
  width:18px;height:18px;min-height:18px;accent-color:var(--fy-700);border-radius:5px;
}
.fy-root .btn-hold{
  display:inline-flex;align-items:center;justify-content:center;
  height:36px;min-width:96px;padding:0 14px;border-radius:9999px;
  font-size:13px;font-weight:600;
  color:var(--fy-rose);background:var(--fy-rose-bg);
  border:0;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fy-rose) 28%,transparent);
}
.fy-root .btn-hold:hover:not(:disabled){
  color:var(--fy-rose);background:color-mix(in srgb,var(--fy-rose) 18%,transparent);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fy-rose) 48%,transparent);
}
.fy-root .btn-hold-fill{background:color-mix(in srgb,var(--fy-rose) 26%,transparent)}
.fy-root .btn-progress-fill{background:color-mix(in srgb,#ffffff 22%,transparent)}
.fy-root .fy-ghost .btn-progress-fill{background:var(--fy-soft)}
.fy-locked{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media (min-width:768px){.fy-locked{gap:16px}}
@media (min-width:1280px){.fy-locked{grid-template-columns:minmax(300px,1fr) minmax(0,2fr);flex:1}}
.fy-set{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);align-items:start}
@media (min-width:768px){.fy-set{gap:16px;grid-template-columns:220px minmax(0,1fr)}}
@media (min-width:1280px){.fy-set{grid-template-columns:260px minmax(0,1fr);max-width:1080px}}
.fy-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,minmax(0,1fr));grid-template-columns:repeat(20,minmax(0,1fr));gap:3px}
`;

/* ------------------------------------------------------------------ atoms */

export function FernlyLogo({ className = "" }: { className?: string }) {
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

export function FernlyAvatar({
  name,
  tint,
  size = 44,
  ring,
  src,
}: {
  name: string;
  tint: string;
  size?: number;
  ring?: string;
  src?: string;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="flex-none rounded-full object-cover object-top"
        style={{
          width: size,
          height: size,
          boxShadow: ring ? `0 0 0 2px ${ring}` : undefined,
        }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="grid flex-none place-items-center rounded-full font-semibold tracking-[0.02em] text-[rgb(19_26_21/0.78)]"
      style={{
        width: size,
        height: size,
        background: tint,
        fontSize: Math.round(size * 0.31),
        boxShadow: ring ? `0 0 0 2px ${ring}` : undefined,
      }}
    >
      {fernlyInitials(name)}
    </span>
  );
}

export function FernlyTray({
  notes,
  people,
  onRead,
  onOpen,
  onClose,
  bellRef,
}: {
  notes: FernlyNotice[];
  people: FernlyPerson[];
  onRead: () => void;
  onOpen: (n: FernlyNotice) => void;
  onClose: () => void;
  bellRef: RefObject<HTMLButtonElement | null>;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (
        !ref.current?.contains(e.target as Node) &&
        !bellRef.current?.contains(e.target as Node)
      )
        onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        bellRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [onClose, bellRef]);

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-label="Notifications"
      initial={{ opacity: 0, scale: 0.92, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.15 } }}
      transition={{ type: "spring", bounce: 0, duration: 0.45 }}
      className="fixed inset-x-3 top-[76px] z-50 origin-top-right rounded-[20px] bg-card p-4 shadow-[var(--fy-pop)] sm:absolute sm:inset-x-auto sm:right-[-8px] sm:top-[calc(100%+12px)] sm:w-[360px]"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <p className="font-semibold">Notifications</p>
        <button
          type="button"
          onClick={onRead}
          className="fy-focus rounded-md text-[13.5px] font-semibold text-[var(--fy-text)] hover:underline hover:underline-offset-[3px]"
        >
          Mark all read
        </button>
      </div>
      <ul className="grid gap-1">
        {notes.length === 0 ? (
          <li className="p-2.5 text-[13.5px] text-muted-foreground">
            No activity yet. Approvals, comments and payments will show up here.
          </li>
        ) : null}
        {notes.map((n, i) => {
          const p = people.find((x) => x.id === n.who);
          return (
            <motion.li
              key={n.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.04 + i * 0.04, duration: 0.3, ease: FERNLY_E_OUT }}
            >
              <button
                type="button"
                onClick={() => onOpen(n)}
                className={`fy-focus flex w-full items-start gap-3 rounded-[14px] p-2.5 text-left text-[13.5px] leading-[1.4] text-muted-foreground transition-colors hover:bg-muted ${
                  n.unread ? "bg-[var(--fy-soft)]" : ""
                }`}
              >
                {p ? <FernlyAvatar name={p.name} tint={p.tint} size={36} src={p.src} /> : null}
                <span className="min-w-0">
                  <b className="font-semibold text-foreground">{p?.name}</b>{" "}
                  {n.verb}{" "}
                  <b className="font-semibold text-foreground">{n.what}</b>{" "}
                  {n.tail}
                  <span className="mt-0.5 block text-xs text-[var(--fy-faint)]">
                    {n.ago} ago
                  </span>
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>
    </motion.div>
  );
}

export function FernlyPageHeader({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-1 sm:px-0">
      <div className="min-w-0">
        <h1 className="text-[26px] font-semibold leading-[1.1] tracking-[-0.035em] text-foreground sm:text-[30px] xl:text-[32px]">
          {title}
        </h1>
        <p className="mt-1 max-w-[64ch] text-[13.5px] text-muted-foreground">
          {sub}
        </p>
      </div>
      {children ? (
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function FernlyCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`relative min-w-0 rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] sm:p-5 ${className}`}
    >
      {children}
    </section>
  );
}

export function FernlyEmpty({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[20px] border border-dashed border-border bg-card/70 px-5 py-7 text-[14px] leading-relaxed text-muted-foreground ${className}`}
    >
      {children}
    </div>
  );
}

export function FernlySectionTitle({
  children,
  count,
  className = "",
}: {
  children: ReactNode;
  count?: number;
  className?: string;
}) {
  return (
    <div className={`mb-3 flex items-center gap-2 ${className}`}>
      <h2 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
        {children}
      </h2>
      {typeof count === "number" ? (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[var(--fy-soft)] px-1.5 text-[11px] font-semibold text-[var(--fy-text)]">
          {count}
        </span>
      ) : null}
    </div>
  );
}
