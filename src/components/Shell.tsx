import { User, isTeam } from "@/lib/domain";
import {
  getShellSummary,
  getUserSettings,
  listTasks,
  listWorkspaceUsers,
  visibleActivity,
} from "@/lib/store";
import {
  FERNLY_TINTS,
  fernlyAgoLabel,
  type FernlyNotice,
  type FernlyPerson,
} from "@/components/ui/fernly-shared";
import PortalFrame from "./PortalFrame";

const DAY_MS = 24 * 60 * 60 * 1000;

export default async function Shell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const [shell, settings, tasks, users, activity] = await Promise.all([
    getShellSummary(user),
    getUserSettings(user),
    listTasks(user),
    listWorkspaceUsers(user),
    visibleActivity(user, 10),
  ]);

  const now = Date.now();
  const people: FernlyPerson[] = users.map((u, i) => ({
    id: u.id,
    name: u.name,
    tint: FERNLY_TINTS[i % FERNLY_TINTS.length],
    src:
      u.email === "owner@demo.milestone.app" ? "/avatar-bilal.jpg" : undefined,
  }));
  if (!people.some((p) => p.id === user.id)) {
    people.unshift({
      id: user.id,
      name: settings.name,
      tint: FERNLY_TINTS[0],
      src:
        user.email === "owner@demo.milestone.app"
          ? "/avatar-bilal.jpg"
          : undefined,
    });
  }

  const notices: FernlyNotice[] = activity.slice(0, 6).map((entry) => {
    const actor = users.find((u) => u.name === entry.actorName);
    return {
      id: entry.id,
      who: actor?.id ?? user.id,
      verb: "·",
      what: entry.detail,
      tail: "",
      ago: fernlyAgoLabel(entry.createdAt, now),
      unread:
        entry.actorName !== user.name &&
        now - Date.parse(entry.createdAt) < 7 * DAY_MS,
      href: "/activity",
    };
  });

  const openCount = tasks.filter((t) => t.status !== "done").length;
  const sprintPct = tasks.length
    ? Math.round(
        (tasks.filter((t) => t.status === "done").length / tasks.length) * 100,
      )
    : 0;

  return (
    <PortalFrame
      accent={settings.accent}
      workspaceName={shell.organisation.name}
      userName={settings.name}
      userEmail={settings.email}
      userAvatar={
        user.email === "owner@demo.milestone.app"
          ? "/avatar-bilal.jpg"
          : undefined
      }
      openCount={openCount}
      sprintPct={sprintPct}
      canManage={isTeam(user)}
      people={people}
      notices={notices}
    >
      {children}
    </PortalFrame>
  );
}
