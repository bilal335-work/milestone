import Link from "next/link";
import { User } from "@/lib/domain";
import { getStore } from "@/lib/store";
import LogoutButton from "./LogoutButton";

export default function Shell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const org = getStore().organisation;
  return (
    <div className="shell">
      <nav className="sidebar" aria-label="Main">
        <div className="brand">Milestone</div>
        <div className="org">{org.name}</div>
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/projects">Projects</Link>
        <Link href="/approvals">Approvals</Link>
        <Link href="/invoices">Invoices</Link>
        <Link href="/activity">Activity</Link>
        {user.role !== "client" && <Link href="/billing">Billing and plan</Link>}
        <div className="spacer" />
        <div className="who">
          {user.name}
          <br />
          {user.role === "client" ? "Client account" : `${user.role} account`}
        </div>
        <LogoutButton />
      </nav>
      <main className="main">
        <div className="demo-banner">
          Demo workspace. Northwind Studio and its clients are fictional, and
          payments here don't move real money.
        </div>
        {children}
      </main>
    </div>
  );
}
