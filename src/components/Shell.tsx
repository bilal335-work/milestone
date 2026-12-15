import Link from "next/link";
import { User } from "@/lib/domain";
import { getStore, visibleInvoices, visibleProjects } from "@/lib/store";
import { BrandMark } from "./Icons";
import LogoutButton from "./LogoutButton";
import SidebarNav, { NavItem } from "./SidebarNav";

export default function Shell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const store = getStore();
  const org = store.organisation;
  const projectIds = new Set(visibleProjects(user).map((p) => p.id));
  const approvalCount = store.deliverables.filter(
    (d) =>
      projectIds.has(d.projectId) &&
      (d.status === "in_review" || d.status === "changes_requested"),
  ).length;
  const openInvoiceCount = visibleInvoices(user).filter(
    (i) => i.status === "open",
  ).length;

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/projects", label: "Projects" },
    { href: "/approvals", label: "Approvals", count: approvalCount },
    { href: "/invoices", label: "Invoices", count: openInvoiceCount },
    { href: "/activity", label: "Activity" },
  ];

  if (user.role !== "client") {
    navItems.push({ href: "/billing", label: "Billing and plan" });
  }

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
              <span className="org">{org.name}</span>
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
        <div className="demo-strip">
          <span className="demo-dot" aria-hidden="true" />
          <span>
            Demo workspace. Fernwood Studio and its clients are fictional, and
            payments here don't move real money.
          </span>
        </div>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
