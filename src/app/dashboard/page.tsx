import { redirect } from "next/navigation";
import DashboardClient from "@/components/DashboardClient";
import type {
  AnalyticsData,
  Contributor,
  Teammate,
} from "@/components/ui/milestone-extra-views";
import { listInvites } from "@/lib/accounts";
import { currentUser } from "@/lib/auth";
import { isTeam } from "@/lib/domain";
import {
  getShellSummary,
  getTimeTracker,
  getUserSettings,
  listTasks,
  listTimeEntries,
  listWorkspaceUsers,
  visibleActivity,
  visibleClients,
  visibleDeliverables,
  visibleInvoices,
  visibleMilestones,
  visibleProjects,
} from "@/lib/store";

export const dynamic = "force-dynamic";

const ME = "tm";
const TINTS = ["#f6c6c2", "#cdeccf", "#cfd6f7", "#f5dfb5", "#e5d3f5", "#c9ebf0"];
const PICOS = ["api", "flow", "dash", "speed", "qa", "new"] as const;
const TAGS = ["Design", "Backend", "Frontend", "QA", "Marketing"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  return d;
}

function dayOffsetFromToday(isoDate: string, today: Date): number {
  const target = new Date(`${isoDate}T12:00:00Z`);
  return Math.round((target.getTime() - today.getTime()) / DAY_MS);
}

// "Today" in the user's own timezone, as a UTC-noon anchor date. The server
// runs in UTC, so using its calendar day shifts due dates by one for users
// ahead of UTC (for example Asia/Karachi in the evening).
function todayInTimezone(timezone: string): Date {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    return new Date(`${parts}T12:00:00Z`);
  } catch {
    return startOfDay(new Date());
  }
}

function agoLabel(iso: string, now: number): string {
  const mins = Math.max(0, Math.floor((now - Date.parse(iso)) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day" : `${days} days`;
}

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");

  const team = isTeam(user);
  const [
    shell,
    settings,
    clients,
    projects,
    users,
    tasks,
    milestones,
    deliverables,
    invoices,
    activity,
    timeEntries,
    tracker,
    invitesResult,
  ] = await Promise.all([
    getShellSummary(user),
    getUserSettings(user),
    team ? visibleClients(user) : Promise.resolve([]),
    visibleProjects(user),
    listWorkspaceUsers(user),
    listTasks(user),
    visibleMilestones(user),
    visibleDeliverables(user),
    visibleInvoices(user),
    visibleActivity(user, 30),
    listTimeEntries(user),
    getTimeTracker(user),
    user.role === "owner" ? listInvites(user) : Promise.resolve(null),
  ]);

  const now = Date.now();
  const today = todayInTimezone(settings.timezone);
  const clientNameById = new Map(clients.map((c) => [c.id, c.name]));
  const projectNameById = new Map(projects.map((p) => [p.id, p.name]));
  const userById = new Map(users.map((u) => [u.id, u]));
  const personId = (id?: string) => (id === user.id ? ME : (id ?? ME));

  const people = users.map((u, i) => ({
    id: personId(u.id),
    name: u.name,
    tint: TINTS[i % TINTS.length],
    src:
      u.email === "owner@demo.milestone.app" ? "/avatar-bilal.jpg" : undefined,
  }));
  if (!people.some((p) => p.id === ME)) {
    people.unshift({ id: ME, name: user.name, tint: TINTS[0], src: undefined });
  }

  const initialTasks = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    tag: (TAGS.includes(t.tag as (typeof TAGS)[number])
      ? t.tag
      : "Frontend") as (typeof TAGS)[number],
    pri: t.priority,
    status: t.status,
    due: dayOffsetFromToday(t.dueDate, today),
    who: [personId(t.assigneeId)],
    prog: Math.max(0, Math.min(1, t.progress / 100)),
    notes: 0,
  }));

  const initialProjects = projects.map((p, i) => ({
    id: p.id,
    name: p.name,
    due: dayOffsetFromToday(p.dueDate, today),
    pico: PICOS[i % PICOS.length],
    href: `/projects/${p.id}`,
    clientId: p.clientId,
  }));

  const ended = projects.filter((p) => {
    const own = deliverables.filter((d) => d.projectId === p.id);
    return own.length > 0 && own.every((d) => d.status === "approved");
  }).length;
  const running = projects.filter((p) => {
    const ownDeliverables = deliverables.filter((d) => d.projectId === p.id);
    const isEnded =
      ownDeliverables.length > 0 &&
      ownDeliverables.every((d) => d.status === "approved");
    if (isEnded) return false;
    return (
      ownDeliverables.some((d) => d.status !== "approved") ||
      tasks.some((t) => t.projectId === p.id && t.status !== "done")
    );
  }).length;
  const stats = {
    total: projects.length,
    ended,
    running,
    pending: Math.max(0, projects.length - ended - running),
  };

  const completedTasks = tasks.filter((t) => t.completedAt);
  const weekCounts = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today.getTime() - (6 - i) * DAY_MS);
    return completedTasks.filter(
      (t) =>
        startOfDay(new Date(t.completedAt as string)).getTime() ===
        day.getTime(),
    ).length;
  });
  const weekMax = Math.max(1, ...weekCounts);
  const weekBars = weekCounts.map((count, i) => {
    const day = new Date(today.getTime() - (6 - i) * DAY_MS);
    return {
      d: day.toLocaleDateString("en-US", { weekday: "narrow" }),
      full: day.toLocaleDateString("en-US", { weekday: "long" }),
      v: Math.round((count / weekMax) * 100),
      kind: (i === 6 ? "dark" : count > 0 ? "mid" : "light") as
        | "dark"
        | "mid"
        | "light",
    };
  });

  const events = [
    ...milestones
      .filter((m) => !m.done)
      .map((m) => ({
        d: dayOffsetFromToday(m.dueDate, today),
        from: "09:00",
        to: "10:00",
        title: `${m.title} · ${projectNameById.get(m.projectId) ?? "Project"}`,
        kind: "deadline" as const,
        who: [ME],
      })),
    ...projects.map((p) => ({
      d: dayOffsetFromToday(p.dueDate, today),
      from: "17:00",
      to: "18:00",
      title: `${p.name} due`,
      kind: "deadline" as const,
      who: [ME],
    })),
    ...tasks
      .filter((t) => t.status !== "done")
      .map((t) => ({
        d: dayOffsetFromToday(t.dueDate, today),
        from: "12:00",
        to: "13:00",
        title: t.title,
        kind: "team" as const,
        who: [personId(t.assigneeId)],
      })),
    ...invoices
      .filter((i) => i.status === "open")
      .map((i) => ({
        d: dayOffsetFromToday(i.dueDate, today),
        from: "15:00",
        to: "16:00",
        title: `${i.number} due · ${i.description}`,
        kind: "review" as const,
        who: [ME],
      })),
  ].sort((a, b) => a.d - b.d);

  const nextEvent = events.find((e) => e.d >= 0);
  const nextReminder = nextEvent
    ? {
        title: nextEvent.title,
        detail:
          nextEvent.d === 0
            ? "Due today"
            : nextEvent.d === 1
              ? "Due tomorrow"
              : `Due in ${nextEvent.d} days`,
      }
    : null;

  const notices = activity.slice(0, 6).map((entry) => {
    const actor = users.find((u) => u.name === entry.actorName);
    return {
      id: entry.id,
      who: personId(actor?.id),
      verb: "·",
      what: entry.detail,
      tail: "",
      ago: agoLabel(entry.createdAt, now),
      unread:
        entry.actorName !== user.name &&
        now - Date.parse(entry.createdAt) < 7 * DAY_MS,
      view: "dashboard" as const,
    };
  });

  function rangeData(days: number, buckets: number) {
    const from = now - days * DAY_MS;
    const prevFrom = now - days * 2 * DAY_MS;
    const doneIn = (start: number, end: number) =>
      completedTasks.filter((t) => {
        const at = Date.parse(t.completedAt as string);
        return at >= start && at < end;
      });
    const current = doneIn(from, now + 1);
    const previous = doneIn(prevFrom, from);
    const hoursIn = (start: number, end: number) =>
      timeEntries
        .filter((e) => {
          const at = Date.parse(e.createdAt);
          return at >= start && at < end;
        })
        .reduce((sum, e) => sum + e.seconds, 0) / 3600;
    const hours = hoursIn(from, now + 1);
    const prevHours = hoursIn(prevFrom, from);
    const onTimeCount = current.filter(
      (t) =>
        startOfDay(new Date(t.completedAt as string)).getTime() <=
        new Date(`${t.dueDate}T12:00:00`).getTime(),
    ).length;
    const cycle = current.length
      ? current.reduce(
          (sum, t) =>
            sum +
            Math.max(
              0,
              (Date.parse(t.completedAt as string) -
                Date.parse(t.createdAt)) /
                DAY_MS,
            ),
          0,
        ) / current.length
      : 0;
    const bucketCounts = Array.from({ length: buckets }, (_, i) => {
      const start = from + (days * DAY_MS * i) / buckets;
      const end = from + (days * DAY_MS * (i + 1)) / buckets;
      return doneIn(start, end).length;
    });
    const prevBucketCounts = Array.from({ length: buckets }, (_, i) => {
      const start = prevFrom + (days * DAY_MS * i) / buckets;
      const end = prevFrom + (days * DAY_MS * (i + 1)) / buckets;
      return doneIn(start, end).length;
    });
    const max = Math.max(1, ...bucketCounts, ...prevBucketCounts);
    const bucketLabels =
      days === 7
        ? weekBars.map((b) => b.full.slice(0, 3))
        : Array.from({ length: buckets }, (_, i) => `W${i + 1}`);
    const delta = (value: number, prev: number, unit = "") =>
      value === 0 && prev === 0
        ? "No data in this period yet"
        : `${value - prev >= 0 ? "+" : ""}${Math.round((value - prev) * 10) / 10}${unit} vs previous period`;
    return {
      completed: current.length,
      completedDelta: delta(current.length, previous.length),
      hours: Math.round(hours * 10) / 10,
      hoursDelta: delta(Math.round(hours), Math.round(prevHours), "h"),
      onTime: current.length
        ? Math.round((onTimeCount / current.length) * 100)
        : 0,
      onTimeDelta: current.length
        ? `${onTimeCount} of ${current.length} finished by their due date`
        : "Nothing completed in this period yet",
      cycleDays: `${Math.round(cycle * 10) / 10}d`,
      cycleDelta: current.length
        ? "Average from task created to done"
        : "No cycle data yet",
      bars: bucketCounts.map((count, i) => ({
        label: bucketLabels[i] ?? `P${i + 1}`,
        current: Math.round((count / max) * 100),
        prev: Math.round((prevBucketCounts[i] / max) * 100),
      })),
    };
  }

  const analytics: AnalyticsData = {
    "7D": rangeData(7, 7),
    "30D": rangeData(30, 4),
    "90D": rangeData(90, 6),
  };

  const shippedByUser = new Map<string, number>();
  for (const t of completedTasks) {
    if (t.assigneeId) {
      shippedByUser.set(
        t.assigneeId,
        (shippedByUser.get(t.assigneeId) ?? 0) + 1,
      );
    }
  }
  const maxShipped = Math.max(1, ...shippedByUser.values());
  const contributors: Contributor[] = [...shippedByUser.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, shipped], i) => {
      const person = userById.get(id);
      return {
        name: person?.name ?? "Workspace member",
        role:
          person?.role === "owner"
            ? "Owner"
            : person?.role === "client"
              ? "Client"
              : "Team member",
        tint: TINTS[i % TINTS.length],
        shipped,
        pct: Math.round((shipped / maxShipped) * 100),
      };
    });

  const heatmap = Array.from({ length: 140 }, (_, i) => {
    const day = startOfDay(new Date(today.getTime() - (139 - i) * DAY_MS));
    const count = activity.filter(
      (entry) =>
        startOfDay(new Date(entry.createdAt)).getTime() === day.getTime(),
    ).length;
    return count === 0
      ? 0
      : count === 1
        ? 1
        : count === 2
          ? 2
          : count <= 4
            ? 3
            : 4;
  });

  const pendingInvites =
    invitesResult && invitesResult.ok
      ? invitesResult.value.filter((i) => i.status === "pending")
      : [];

  const roleLabel = (role: string, clientId?: string) =>
    role === "owner"
      ? "Owner"
      : role === "client"
        ? `Client${clientId && clientNameById.get(clientId) ? ` · ${clientNameById.get(clientId)}` : ""}`
        : "Team member";

  const deptFor = (role: string): Teammate["dept"] =>
    role === "owner"
      ? "Operations"
      : role === "client"
        ? "Design"
        : "Engineering";

  const openTaskFor = (userId: string) =>
    tasks.find((t) => t.assigneeId === userId && t.status !== "done");

  const teammates: Teammate[] = [
    ...users.map((u, i) => {
      const open = tasks.filter(
        (t) => t.assigneeId === u.id && t.status !== "done",
      ).length;
      return {
        id: u.id,
        name: u.name,
        role: roleLabel(u.role, u.clientId),
        dept: deptFor(u.role),
        status: (u.id === user.id ? "online" : "focus") as Teammate["status"],
        location: u.id === user.id ? settings.timezone : "Remote",
        workload: Math.min(95, open * 20),
        tint: TINTS[i % TINTS.length],
        task: openTaskFor(u.id)?.title ?? "No open tasks",
        avatar:
          u.email === "owner@demo.milestone.app"
            ? "/avatar-bilal.jpg"
            : undefined,
      };
    }),
    ...pendingInvites.map((invite, i) => ({
      id: invite.id,
      name: invite.email,
      role:
        invite.role === "client"
          ? `Client user (invited)${invite.clientName ? ` · ${invite.clientName}` : ""}`
          : "Team member (invited)",
      dept: deptFor(invite.role),
      status: "away" as Teammate["status"],
      location: "Remote",
      workload: 0,
      tint: TINTS[(users.length + i) % TINTS.length],
      task: "Invite pending",
    })),
  ];

  const initialTeam = teammates.map((m) => ({
    id: m.id,
    name: m.name,
    tint: m.tint,
    task: m.task,
    state: (m.status === "away"
      ? "pend"
      : m.task === "No open tasks"
        ? "done"
        : "prog") as "done" | "prog" | "pend",
  }));

  return (
    <div className="min-h-screen w-full">
      <DashboardClient
        accent={settings.accent}
        workspaceName={shell.organisation.name}
        userName={settings.name}
        userEmail={settings.email}
        userRole={roleLabel(user.role, user.clientId)}
        userAvatar={
          user.email === "owner@demo.milestone.app"
            ? "/avatar-bilal.jpg"
            : undefined
        }
        theme="light"
        clients={clients.map((c) => ({ id: c.id, name: c.name }))}
        initialTasks={initialTasks}
        initialProjects={initialProjects}
        initialTeam={initialTeam}
        people={people}
        stats={stats}
        weekBars={weekBars}
        events={events}
        notices={notices}
        analytics={analytics}
        contributors={contributors}
        heatmap={heatmap}
        teammates={teammates}
        profileBio={settings.bio}
        profileTimezone={settings.timezone}
        notifications={settings.notifications}
        weekStart={settings.weekStart}
        trackerAccumulatedSeconds={tracker.accumulatedSeconds}
        trackerRunningSince={tracker.runningSince}
        canManage={team}
        canInvite={user.role === "owner"}
        nextReminder={nextReminder}
      />
    </div>
  );
}
