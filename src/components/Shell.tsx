import Link from "next/link";
import { User, isTeam } from "@/lib/domain";
import { DEMO_ORG_ID } from "@/lib/demo-data";
import { getShellSummary } from "@/lib/store";
import { BrandMark } from "./Icons";
import LogoutButton from "./LogoutButton";
import SidebarNav, { NavItem } from "./SidebarNav";

export default async function Shell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const { organisation, approvalCount, openInvoiceCount } =
    await getShellSummary(user);

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/projects", label: "Projects" },
    { href: "/approvals", label: "Approvals", count: approvalCount },
    { href: "/invoices", label: "Invoices", count: openInvoiceCount },
    { href: "/activity", label: "Activity" },
  ];

  if (isTeam(user)) {
    navItems.push(
      { href: "/clients", label: "Clients" },
      { href: "/team", label: "Team" },
      { href: "/billing", label: "Billing and plan" },
    );
  }

  const isDemoWorkspace = organisation.id === DEMO_ORG_ID;

  return (
    <div className="shell">
      <nav className="sidebar" aria-label="Main">
        <div className="sidebar-top">
          <Link href="/dashboard" className="brand-row">
            <span className="brand-mark">
              <BrandMark size={19} />
            </span>
            <span className="brand-text">
              <span className="brand">Milestone</span>
              <span className="org">{organisation.name}</span>
            </span>
          </Link>
        </div>

        <SidebarNav items={navItems} />

        <div className="spacer" />
        <div className="sidebar-footer">
          <div className="who">
            <div className="who-name">{user.name}</div>
            <div className="who-role">
              {user.role === "client" ? "Client account" : `${user.role} account`}
            </div>
          </div>
          <LogoutButton />
        </div>
      </nav>

      <div className="workspace">
        {isDemoWorkspace && (
          <div className="demo-strip">
            <span className="demo-dot" aria-hidden="true" />
            <span>
              Demo workspace. Fernwood Studio and its clients are fictional, and
              payments here don't move real money.
            </span>
          </div>
        )}
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
