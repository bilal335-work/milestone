"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  Download,
  Keyboard,
  Mail,
  MapPin,
  MessageSquare,
  Plus,
  UserPlus,
} from "lucide-react";

const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

type RangeKey = "7D" | "30D" | "90D";
type DeptFilter = "All" | "Engineering" | "Design" | "QA" | "Operations";
type HelpTopic = "All" | "Getting started" | "Client portal" | "Billing & gates" | "Shortcuts";

const ANALYTICS_DATA: Record<
  RangeKey,
  {
    completed: number;
    completedDelta: string;
    hours: number;
    hoursDelta: string;
    onTime: number;
    onTimeDelta: string;
    cycleDays: string;
    cycleDelta: string;
    bars: { label: string; current: number; prev: number }[];
  }
> = {
  "7D": {
    completed: 18,
    completedDelta: "+4 vs last week",
    hours: 142,
    hoursDelta: "+11h vs last week",
    onTime: 94,
    onTimeDelta: "+3% vs last week",
    cycleDays: "1.8d",
    cycleDelta: "-0.4d faster",
    bars: [
      { label: "Mon", current: 64, prev: 48 },
      { label: "Tue", current: 82, prev: 62 },
      { label: "Wed", current: 95, prev: 71 },
      { label: "Thu", current: 78, prev: 68 },
      { label: "Fri", current: 88, prev: 60 },
      { label: "Sat", current: 42, prev: 35 },
      { label: "Sun", current: 30, prev: 24 },
    ],
  },
  "30D": {
    completed: 74,
    completedDelta: "+12 vs last month",
    hours: 586,
    hoursDelta: "+34h vs last month",
    onTime: 92,
    onTimeDelta: "+5% vs last month",
    cycleDays: "2.1d",
    cycleDelta: "-0.3d faster",
    bars: [
      { label: "W1", current: 72, prev: 58 },
      { label: "W2", current: 86, prev: 70 },
      { label: "W3", current: 79, prev: 65 },
      { label: "W4", current: 94, prev: 74 },
    ],
  },
  "90D": {
    completed: 216,
    completedDelta: "+38 vs prev quarter",
    hours: 1710,
    hoursDelta: "+112h vs prev quarter",
    onTime: 91,
    onTimeDelta: "+4% vs prev quarter",
    cycleDays: "2.3d",
    cycleDelta: "-0.5d faster",
    bars: [
      { label: "Oct", current: 74, prev: 62 },
      { label: "Nov", current: 88, prev: 71 },
      { label: "Dec", current: 96, prev: 80 },
    ],
  },
};

const CONTRIBUTORS = [
  { name: "Muhammad Bilal", role: "Agency Owner", tint: "#cdeedb", shipped: 22, pct: 92 },
  { name: "Priya Raman", role: "Lead Designer", tint: "#f6c6c2", shipped: 19, pct: 84 },
  { name: "Mateo Silva", role: "Backend Engineer", tint: "#cdeccf", shipped: 16, pct: 76 },
  { name: "Hana Kobayashi", role: "Frontend Engineer", tint: "#cfd6f7", shipped: 14, pct: 68 },
  { name: "Owen Mercer", role: "Product QA", tint: "#f5dfb5", shipped: 11, pct: 55 },
];

const HEATMAP_CELLS = Array.from({ length: 140 }, (_, i) => {
  const v = Math.abs(Math.sin((i + 7) * 12.9898) * 43758.5453) % 1;
  return v > 0.78 ? 4 : v > 0.56 ? 3 : v > 0.34 ? 2 : v > 0.16 ? 1 : 0;
});

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export function AnalyticsView({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const [range, setRange] = useState<RangeKey>("7D");
  const data = ANALYTICS_DATA[range];

  const exportCsv = () => {
    const rows = [
      ["Period", "Current %", "Previous %"],
      ...data.bars.map((b) => [b.label, String(b.current), String(b.prev)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `milestone-analytics-${range.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Exported ${range} analytics CSV`);
  };

  const heatColor = [
    "bg-muted",
    "bg-[color-mix(in_srgb,var(--fy-400)_35%,var(--card))]",
    "bg-[color-mix(in_srgb,var(--fy-600)_55%,var(--card))]",
    "bg-[var(--fy-700)]",
    "bg-[var(--fy-950)]",
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 px-1 sm:px-0">
        <div>
          <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[36px]">
            Analytics
          </h1>
          <p className="mt-1.5 text-muted-foreground">
            How the team is shipping, and where the time goes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-full bg-card p-1 shadow-[var(--fy-shadow)]">
            {(["7D", "30D", "90D"] as RangeKey[]).map((k) => {
              const active = range === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setRange(k)}
                  className={`fy-focus-in h-9 rounded-full px-4 text-[13.5px] font-medium transition-colors ${
                    active
                      ? "fy-primary text-[#f2f8f4]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {k}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={exportCsv}
            className="fy-ghost fy-focus inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-medium"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <article className="fy-hero relative flex flex-col justify-between rounded-[20px] p-5">
          <span className="text-[14px] font-medium text-[#d5efe0]">
            Tasks Completed
          </span>
          <p className="mt-3 text-[40px] font-semibold leading-none tracking-[-0.04em]">
            {data.completed}
          </p>
          <span className="mt-2.5 text-[12.5px] text-[#b9e6cb]">
            {data.completedDelta}
          </span>
        </article>

        <article className="flex flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <span className="text-[14px] font-medium text-muted-foreground">
            Hours Tracked
          </span>
          <p className="mt-3 text-[40px] font-semibold leading-none tracking-[-0.04em]">
            {data.hours}h
          </p>
          <span className="mt-2.5 text-[12.5px] text-[var(--fy-text)]">
            {data.hoursDelta}
          </span>
        </article>

        <article className="flex flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <span className="text-[14px] font-medium text-muted-foreground">
            On-Time Delivery
          </span>
          <p className="mt-3 text-[40px] font-semibold leading-none tracking-[-0.04em]">
            {data.onTime}%
          </p>
          <span className="mt-2.5 text-[12.5px] text-[var(--fy-text)]">
            {data.onTimeDelta}
          </span>
        </article>

        <article className="flex flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <span className="text-[14px] font-medium text-muted-foreground">
            Avg Cycle Time
          </span>
          <p className="mt-3 text-[40px] font-semibold leading-none tracking-[-0.04em]">
            {data.cycleDays}
          </p>
          <span className="mt-2.5 text-[12.5px] text-[var(--fy-text)]">
            {data.cycleDelta}
          </span>
        </article>
      </div>

      {/* Middle Row: Throughput Chart + Top Contributors */}
      <div className="grid gap-4 xl:grid-cols-12">
        <section className="flex flex-col rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">
              Throughput vs previous period
            </h2>
            <div className="flex items-center gap-4 text-[12.5px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--fy-700)]" />
                Current ({range})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#d4e0d8]" />
                Previous
              </span>
            </div>
          </div>

          <div className="mt-6 grid h-[200px] items-end gap-3" style={{ gridTemplateColumns: `repeat(${data.bars.length}, minmax(0, 1fr))` }}>
            {data.bars.map((b) => (
              <div key={b.label} className="flex h-full flex-col items-center justify-end gap-2">
                <div className="flex h-full w-full items-end justify-center gap-1.5">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${b.prev}%` }}
                    transition={{ duration: 0.55, ease: E_OUT }}
                    className="w-4 rounded-t-[8px] bg-[#dde6e0] sm:w-5"
                    title={`Previous: ${b.prev}%`}
                  />
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${b.current}%` }}
                    transition={{ duration: 0.65, ease: E_OUT }}
                    className="w-4 rounded-t-[8px] bg-[var(--fy-700)] sm:w-5"
                    title={`Current: ${b.current}%`}
                  />
                </div>
                <span className="text-[12px] font-medium text-muted-foreground">
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em]">
            Top Contributors
          </h2>
          <ul className="mt-4 grid gap-3.5">
            {CONTRIBUTORS.map((c) => (
              <li key={c.name} className="flex items-center gap-3">
                <span
                  className="grid h-9 w-9 flex-none place-items-center rounded-full text-[12px] font-semibold text-[#131a15]"
                  style={{ background: c.tint }}
                >
                  {getInitials(c.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2 text-[13.5px]">
                    <span className="truncate font-medium">{c.name}</span>
                    <span className="flex-none font-mono text-[12px] text-muted-foreground">
                      {c.shipped} tasks
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[var(--fy-700)]"
                      style={{ width: `${c.pct}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Bottom Row: 20-Week Activity Heatmap */}
      <section className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em]">
            20-Week Delivery Activity
          </h2>
          <span className="text-[12.5px] text-muted-foreground">
            Deliverables, reviews, and approvals across all projects
          </span>
        </div>
        <div className="fy-heat mt-4 h-[108px]">
          {HEATMAP_CELLS.map((lvl, idx) => (
            <span
              key={idx}
              className={`rounded-[4px] ${heatColor[lvl]}`}
              title={`Activity level ${lvl}`}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

interface Teammate {
  id: string;
  name: string;
  role: string;
  dept: Exclude<DeptFilter, "All">;
  status: "online" | "focus" | "away";
  location: string;
  workload: number;
  tint: string;
  task: string;
  avatar?: string;
}

const BASE_TEAMMATES: Teammate[] = [
  {
    id: "tm-owner",
    name: "Muhammad Bilal",
    role: "Agency Owner",
    dept: "Operations",
    status: "online",
    location: "Lahore · PKT",
    workload: 72,
    tint: "#cdeedb",
    task: "Client Delivery Portal Launch",
    avatar: "/avatar-bilal.jpg",
  },
  {
    id: "tm-1",
    name: "Priya Raman",
    role: "Lead Product Designer",
    dept: "Design",
    status: "online",
    location: "London · GMT",
    workload: 84,
    tint: "#f6c6c2",
    task: "Design System Tokens",
  },
  {
    id: "tm-2",
    name: "Mateo Silva",
    role: "Senior Backend Engineer",
    dept: "Engineering",
    status: "focus",
    location: "Lisbon · WET",
    workload: 78,
    tint: "#cdeccf",
    task: "Passkey Sign-in & Auth",
  },
  {
    id: "tm-3",
    name: "Hana Kobayashi",
    role: "Frontend Engineer",
    dept: "Engineering",
    status: "online",
    location: "Tokyo · JST",
    workload: 62,
    tint: "#cfd6f7",
    task: "Saved Filters for Projects",
  },
  {
    id: "tm-4",
    name: "Owen Mercer",
    role: "QA Lead",
    dept: "QA",
    status: "away",
    location: "Toronto · EST",
    workload: 54,
    tint: "#f5dfb5",
    task: "Safari & Firefox Regression Pass",
  },
  {
    id: "tm-5",
    name: "Maya Kovac",
    role: "Brand Designer",
    dept: "Design",
    status: "online",
    location: "Berlin · CET",
    workload: 68,
    tint: "#c9ebf0",
    task: "Brand Illustration Set",
  },
];

export function TeamView({
  q,
  extraMembers,
  onAddMember,
}: {
  q: string;
  extraMembers: { id: string; name: string; tint: string; task: string }[];
  onAddMember: () => void;
}) {
  const [dept, setDept] = useState<DeptFilter>("All");
  const [selectedId, setSelectedId] = useState<string>("tm-owner");

  const allMembers = useMemo<Teammate[]>(() => {
    const existingNames = new Set(BASE_TEAMMATES.map((m) => m.name.toLowerCase()));
    const added: Teammate[] = extraMembers
      .filter((m) => !existingNames.has(m.name.toLowerCase()))
      .map((m) => ({
        id: m.id,
        name: m.name,
        role: "Studio Member",
        dept: "Engineering",
        status: "online",
        location: "Remote",
        workload: 45,
        tint: m.tint,
        task: m.task,
      }));
    return [...BASE_TEAMMATES, ...added];
  }, [extraMembers]);

  const filtered = allMembers.filter((m) => {
    if (dept !== "All" && m.dept !== dept) return false;
    if (q && !`${m.name} ${m.role} ${m.task} ${m.dept}`.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  const onlineCount = allMembers.filter((m) => m.status === "online").length;
  const activeMember = allMembers.find((m) => m.id === selectedId) ?? filtered[0] ?? allMembers[0];

  const statusMeta = {
    online: { label: "Online", dot: "bg-[#1d7347]" },
    focus: { label: "In focus", dot: "bg-[#d98a1b]" },
    away: { label: "Away", dot: "bg-[#9ba69f]" },
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 px-1 sm:px-0">
        <div>
          <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[36px]">
            Team
          </h1>
          <p className="mt-1.5 text-muted-foreground">
            {allMembers.length} workspace members ·{" "}
            <span className="font-medium text-[var(--fy-text)]">
              {onlineCount} online right now
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onAddMember}
          className="fy-primary fy-focus inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-medium"
        >
          <UserPlus className="h-4 w-4" />
          Add Member
        </button>
      </div>

      {/* Department Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(["All", "Engineering", "Design", "QA", "Operations"] as DeptFilter[]).map((d) => {
          const on = dept === d;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setDept(d)}
              className={`fy-focus h-9 rounded-full px-4 text-[13.5px] font-medium transition-colors ${
                on
                  ? "fy-primary text-[#f2f8f4]"
                  : "bg-card text-muted-foreground shadow-[var(--fy-shadow)] hover:text-foreground"
              }`}
            >
              {d}
            </button>
          );
        })}
      </div>

      {/* Grid + Active Member Side Panel */}
      <div className="grid gap-4 xl:grid-cols-12">
        <div className="grid gap-3.5 sm:grid-cols-2 xl:col-span-8">
          {filtered.map((m) => {
            const st = statusMeta[m.status];
            const isSelected = activeMember?.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`fy-focus flex flex-col rounded-[20px] bg-card p-5 text-left shadow-[var(--fy-shadow)] transition-all ${
                  isSelected ? "ring-2 ring-[var(--fy-700)]" : "hover:-translate-y-0.5"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {m.avatar ? (
                      <img
                        src={m.avatar}
                        alt={m.name}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        className="grid h-11 w-11 flex-none place-items-center rounded-full text-[13px] font-semibold text-[#131a15]"
                        style={{ background: m.tint }}
                      >
                        {getInitials(m.name)}
                      </span>
                    )}
                    <div>
                      <p className="text-[15px] font-semibold leading-tight">
                        {m.name}
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                        {m.role}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground">
                    <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                    {st.label}
                  </span>
                </div>

                <p className="mt-4 truncate text-[13px] text-muted-foreground">
                  Working on <b className="font-semibold text-foreground">{m.task}</b>
                </p>

                <div className="mt-3.5">
                  <div className="flex items-center justify-between text-[11.5px] text-muted-foreground">
                    <span>{m.dept}</span>
                    <span className="font-mono font-semibold text-foreground">
                      {m.workload}% load
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[var(--fy-700)]"
                      style={{ width: `${m.workload}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Member Detail Panel */}
        {activeMember ? (
          <aside className="flex flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-4">
            <div>
              <div className="flex items-center gap-3.5">
                {activeMember.avatar ? (
                  <img
                    src={activeMember.avatar}
                    alt={activeMember.name}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                ) : (
                  <span
                    className="grid h-14 w-14 flex-none place-items-center rounded-full text-[16px] font-semibold text-[#131a15]"
                    style={{ background: activeMember.tint }}
                  >
                    {getInitials(activeMember.name)}
                  </span>
                )}
                <div>
                  <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
                    {activeMember.name}
                  </h2>
                  <p className="text-[13px] text-muted-foreground">
                    {activeMember.role}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 border-y border-border py-4 text-[13.5px]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    Location
                  </span>
                  <span className="font-medium">{activeMember.location}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Department</span>
                  <span className="rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--fy-text)]">
                    {activeMember.dept}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Current workload</span>
                  <span className="font-mono font-semibold">{activeMember.workload}%</span>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  Assigned Focus
                </p>
                <div className="mt-2 rounded-[14px] bg-muted p-3.5 text-[13.5px] font-medium">
                  {activeMember.task}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onAddMember}
              className="fy-ghost fy-focus mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full text-[13.5px] font-medium"
            >
              <Plus className="h-4 w-4" />
              Invite another teammate
            </button>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

const HELP_FAQS: { topic: Exclude<HelpTopic, "All">; q: string; a: string }[] = [
  {
    topic: "Getting started",
    q: "How do I invite a client to their scoped portal?",
    a: "Create a project, attach the client record, and generate a single-use 7-day invite link. Once they set a password, they land inside their own scoped view without seeing your other accounts.",
  },
  {
    topic: "Client portal",
    q: "Can a client see other clients or studio management pages?",
    a: "No. Every query is scoped by organisationId and clientId on the server. Requesting another client's project URL returns 404.",
  },
  {
    topic: "Billing & gates",
    q: "How does the final file payment gate work?",
    a: "Draft deliverables stay open so clients can comment and request revisions. Deliverables marked as final check their linked invoice on the server and unlock the moment the invoice is paid.",
  },
  {
    topic: "Getting started",
    q: "How do I move tasks across Kanban stages?",
    a: "Drag any card across To do, In progress, In review, and Done on the Tasks board, or open the card's three-dot menu to move it with the keyboard.",
  },
  {
    topic: "Shortcuts",
    q: "What keyboard shortcuts are available in Milestone?",
    a: "Press ⌘K (or Ctrl+K) to jump to search, Esc to close any open modal or menu, and use arrow keys inside the Calendar month grid to step across dates.",
  },
];

const SHORTCUTS = [
  { keys: "⌘ K", desc: "Focus workspace search" },
  { keys: "Esc", desc: "Close open dialog or popover" },
  { keys: "← ↑ → ↓", desc: "Navigate Calendar dates" },
  { keys: "Tab", desc: "Move through cards & menus" },
];

export function HelpView({
  q,
  onToast,
}: {
  q: string;
  onToast: (msg: string) => void;
}) {
  const [topic, setTopic] = useState<HelpTopic>("All");
  const [openIdx, setOpenIdx] = useState<number>(0);

  const faqs = HELP_FAQS.filter((item) => {
    if (topic !== "All" && item.topic !== topic) return false;
    if (q && !`${item.q} ${item.a} ${item.topic}`.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="px-1 sm:px-0">
        <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[36px]">
          Help Center
        </h1>
        <p className="mt-1.5 text-muted-foreground">
          Answers, keyboard shortcuts, and support for your workspace.
        </p>
      </div>

      {/* Topic Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(["All", "Getting started", "Client portal", "Billing & gates", "Shortcuts"] as HelpTopic[]).map((t) => {
          const on = topic === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTopic(t);
                setOpenIdx(0);
              }}
              className={`fy-focus h-9 rounded-full px-4 text-[13.5px] font-medium transition-colors ${
                on
                  ? "fy-primary text-[#f2f8f4]"
                  : "bg-card text-muted-foreground shadow-[var(--fy-shadow)] hover:text-foreground"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {/* FAQ Accordion */}
        <section className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-8">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em]">
            Frequently asked questions
          </h2>

          <div className="mt-4 divide-y divide-border">
            {faqs.map((item, i) => {
              const isOpen = openIdx === i;
              return (
                <div key={item.q} className="py-3.5 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : i)}
                    className="flex w-full items-center justify-between gap-4 text-left text-[15px] font-semibold text-foreground"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 flex-none text-muted-foreground transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[var(--fy-text)]" : ""
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <p className="mt-2.5 pr-6 text-[14px] leading-[1.6] text-muted-foreground">
                      {item.a}
                    </p>
                  ) : null}
                </div>
              );
            })}
            {faqs.length === 0 ? (
              <p className="py-6 text-[14px] text-muted-foreground">
                No help articles match your search.
              </p>
            ) : null}
          </div>
        </section>

        {/* Right Column: Shortcuts + Contact Support */}
        <div className="flex flex-col gap-4 xl:col-span-4">
          <section className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <div className="flex items-center gap-2">
              <Keyboard className="h-4 w-4 text-[var(--fy-text)]" />
              <h2 className="text-[16px] font-semibold tracking-[-0.02em]">
                Keyboard shortcuts
              </h2>
            </div>
            <ul className="mt-4 grid gap-2.5 text-[13.5px]">
              {SHORTCUTS.map((s) => (
                <li key={s.keys} className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">{s.desc}</span>
                  <kbd className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11.5px] font-semibold text-foreground">
                    {s.keys}
                  </kbd>
                </li>
              ))}
            </ul>
          </section>

          <section className="fy-hero relative rounded-[20px] p-5">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">
              Need a hand?
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#d4ebdd]">
              Reach out directly if you need help setting up client portals or
              custom domains.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onToast("Support chat opened for Muhammad Bilal")}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[13.5px] font-semibold text-[#0f291c] transition-opacity hover:opacity-90"
              >
                <MessageSquare className="h-4 w-4" />
                Start chat
              </button>
              <a
                href="mailto:support@milestone.app"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 text-[13.5px] font-medium text-white no-underline hover:bg-white/20"
              >
                <Mail className="h-4 w-4" />
                Email
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
