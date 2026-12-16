import Link from "next/link";
import { User, isTeam } from "@/lib/domain";
import { DEMO_ORG_ID } from "@/lib/demo-data";
import { getShellSummary } from "@/lib/store";
import { BrandMark } from "./Icons";
import LogoutButton from "./LogoutButton";
import SidebarNav, { NavGroup } from "./SidebarNav";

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
        { href: "/dashboard", label: "Dashboard" },
        { href: "/projects", label: "Projects" },
        { href: "/approvals", label: "Approvals", count: approvalCount },
        { href: "/activity", label: "Activity" },
      ],
    },
    {
      label: "Money",
      items: [
        { href: "/invoices", label: "Invoices", count: openInvoiceCount },
        ...(team ? [{ href: "/billing", label: "Billing and plan" }] : []),
      ],
    },
  ];

  if (team) {
    navGroups.push({
      label: "Studio",
      items: [
        { href: "/clients", label: "Clients" },
        { href: "/team", label: "Team" },
      ],
    });
  }

  const isDemoWorkspace = organisation.id === DEMO_ORG_ID;

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <nav className="sidebar" aria-label="Main">
        <div className="sidebar-top">
          <Link href="/dashboard" className="brand-row">
            <span className="brand-mark">
              <BrandMark size={20} />
            </span>
            <span className="brand-text">
              <span className="brand">Milestone</span>
              <span className="org">{organisation.name}</span>
            </span>
          </Link>
        </div>

        <SidebarNav groups={navGroups} />

        <div className="spacer" />
        <div className="sidebar-footer">
          <div className="account-line">
            <span className="account-name">{user.name}</span>
            <span className="account-meta">
              {user.role === "client" ? "Client" : user.role === "owner" ? "Owner" : "Team member"} · {organisation.name}
            </span>
          </div>
          {isDemoWorkspace && (
            <p className="demo-note">
              Demo workspace. Fernwood Studio and its clients are fictional,
              and payments here do not move real money.
            </p>
          )}
          <LogoutButton />
        </div>
      </nav>

      <div className="workspace">
        <main className="main" id="main">{children}</main>
      </div>
    </div>
  );
}
