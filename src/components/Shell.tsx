import { User, isTeam } from "@/lib/domain";
import { getShellSummary } from "@/lib/store";
import ShellFrame from "./ShellFrame";
import { NavGroup } from "./SidebarNav";

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default async function Shell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const { organisation, approvalCount, openInvoiceCount } =
    await getShellSummary(user);

  const team = isTeam(user);

  const navGroups: NavGroup[] = [
    {
      label: "Work",
      items: [
        { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
        { href: "/projects", label: "Projects", icon: "projects" },
        {
          href: "/approvals",
          label: "Approvals",
          icon: "approvals",
          count: approvalCount,
        },
        { href: "/activity", label: "Activity", icon: "activity" },
      ],
    },
    {
      label: "Money",
      items: [
        {
          href: "/invoices",
          label: "Invoices",
          icon: "invoices",
          count: openInvoiceCount,
        },
        ...(team
          ? [
              {
                href: "/billing",
                label: "Billing and plan",
                icon: "billing" as const,
              },
            ]
          : []),
      ],
    },
  ];

  if (team) {
    navGroups.push({
      label: "Studio",
      items: [
        { href: "/clients", label: "Clients", icon: "clients" },
        { href: "/team", label: "Team", icon: "team" },
      ],
    });
  }

  const roleLabel =
    user.role === "client"
      ? "Client"
      : user.role === "owner"
        ? "Owner"
        : "Team member";

  return (
    <ShellFrame
      organisationName={organisation.name}
      plan={organisation.plan}
      userName={user.name}
      userInitials={initialsOf(user.name)}
      roleLabel={roleLabel}
      approvalCount={approvalCount}
      openInvoiceCount={openInvoiceCount}
      navGroups={navGroups}
    >
      {children}
    </ShellFrame>
  );
}
