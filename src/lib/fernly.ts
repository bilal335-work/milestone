/* Server-safe constants, types, and pure helpers shared by server and client code. */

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

export const FERNLY_TINTS = [
  "#f6c6c2",
  "#cdeccf",
  "#cfd6f7",
  "#f5dfb5",
  "#e5d3f5",
  "#c9ebf0",
];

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
