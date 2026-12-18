"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BellIcon, BrandMark } from "./Icons";
import LogoutButton from "./LogoutButton";
import SidebarNav, { NavGroup } from "./SidebarNav";
import BlurText from "./reactbits/BlurText";

export interface ShellFrameProps {
  organisationName: string;
  plan: string;
  userName: string;
  userInitials: string;
  roleLabel: string;
  approvalCount: number;
  openInvoiceCount: number;
  navGroups: NavGroup[];
  children: React.ReactNode;
}

const STORAGE_KEY = "milestone.sidebar.collapsed";

export default function ShellFrame({
  organisationName,
  plan,
  userName,
  userInitials,
  roleLabel,
  approvalCount,
  openInvoiceCount,
  navGroups,
  children,
}: ShellFrameProps) {
  const pathname = usePathname();
  const isDashboard = pathname === "/dashboard";
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "false") setCollapsed(false);
      else if (saved === "true") setCollapsed(true);
    } catch {
      // Ignore storage access issues
    }
  }, []);

  function toggleSidebar() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage access issues
      }
      return next;
    });
  }

  return (
    <div className={`shell-dock${collapsed ? " is-collapsed" : " is-expanded"}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <aside className="dock-column" aria-label="Main">
        <nav className="dock-sidebar">
          <div className="dock-top">
            {collapsed ? (
              <button
                type="button"
                className="dock-brand dock-brand-btn"
                onClick={toggleSidebar}
                aria-expanded={false}
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <span className="dock-brand-mark">
                  <BrandMark size={20} />
                </span>
              </button>
            ) : (
              <>
                <Link
                  href="/dashboard"
                  className="dock-brand"
                  title="Milestone"
                >
                  <span className="dock-brand-mark">
                    <BrandMark size={20} />
                  </span>
                  <span className="dock-brand-text">
                    <span className="dock-brand-name">Milestone</span>
                    <span className="dock-brand-org">{organisationName}</span>
                  </span>
                </Link>

                <button
                  type="button"
                  className="dock-toggle"
                  onClick={toggleSidebar}
                  aria-expanded={true}
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="dock-toggle-icon"
                  >
                    <path d="M10 3.5 5.5 8 10 12.5" />
                  </svg>
                </button>
              </>
            )}
          </div>

          <SidebarNav groups={navGroups} collapsed={collapsed} />

          <div className="spacer" />

          <div className="dock-footer">
            <div className="dock-account" title={`${userName} · ${roleLabel}`}>
              <span className="dock-account-avatar" aria-hidden="true">
                {userInitials}
              </span>
              <div className="dock-account-text">
                <span className="dock-account-name">{userName}</span>
                <span className="dock-account-meta">{roleLabel}</span>
              </div>
            </div>
            <div className="dock-signout-wrap">
              <LogoutButton />
            </div>
          </div>
        </nav>
      </aside>

      <div className="workspace">
        <header className={`topbar${isDashboard ? " topbar-dashboard" : ""}`}>
          <div className="topbar-left">
            {isDashboard ? (
              <h1 className="topbar-welcome">
                <BlurText text={`Welcome, ${userName}`} />
              </h1>
            ) : (
              <>
                <span className="topbar-org">{organisationName}</span>
                <span className="topbar-plan">
                  {plan === "pro" ? "Pro" : "Free"} plan
                </span>
              </>
            )}
          </div>

          <div className="topbar-right">
            <Link
              href="/approvals"
              className="topbar-icon-btn"
              aria-label="Approvals queue"
              title={
                approvalCount > 0
                  ? `${approvalCount} approvals waiting`
                  : "Approvals queue"
              }
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5v6.5a1.5 1.5 0 0 1-1.5 1.5H7.2L4 15v-2.5h-.5A1.5 1.5 0 0 1 2 11V4.5" />
                <path d="M6 7.5h6M6 10h3.5" />
              </svg>
              {approvalCount > 0 && (
                <span className="topbar-badge" aria-hidden="true">
                  {approvalCount}
                </span>
              )}
            </Link>

            <Link
              href="/activity"
              className="topbar-icon-btn"
              aria-label="Activity feed"
              title="Activity feed"
            >
              <BellIcon size={16} />
              {openInvoiceCount > 0 && (
                <span className="topbar-badge topbar-badge-green" aria-hidden="true">
                  {openInvoiceCount}
                </span>
              )}
            </Link>

            <Link
              href="/team"
              className="topbar-user-pill"
              title={`${userName} (${roleLabel})`}
            >
              <span className="topbar-avatar" aria-hidden="true">
                {userInitials}
              </span>
              <span className="topbar-user-name">{userName}</span>
            </Link>
          </div>
        </header>

        <main className="main" id="main">
          {children}
        </main>
      </div>
    </div>
  );
}
