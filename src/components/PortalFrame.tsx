"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Bell, Search } from "lucide-react";
import {
  FERNLY_E_OUT,
  FERNLY_STYLE,
  FernlyAvatar,
  FernlyLogo,
  FernlyTray,
  type FernlyNotice,
  type FernlyPerson,
  type FernlyTheme,
  type FernlyView,
} from "@/components/ui/fernly-shared";
import { FernlySidebar, FernlyTabBar } from "@/components/ui/fernly-shell";

const PortalSearchContext = createContext("");

export function usePortalSearch(): string {
  return useContext(PortalSearchContext);
}

export interface PortalShellContextValue {
  query: string;
  theme: FernlyTheme;
  setTheme: (theme: FernlyTheme) => void;
  accent: string;
  setAccent: (hex: string) => void;
  setCounts: (counts: { openCount: number; sprintPct: number }) => void;
  setUserInfo: (info: { name: string; email: string }) => void;
}

const PortalShellContext = createContext<PortalShellContextValue | null>(null);

export function usePortalShell(): PortalShellContextValue | null {
  return useContext(PortalShellContext);
}

export interface PortalFrameProps {
  accent?: string;
  workspaceName: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  openCount: number;
  sprintPct: number;
  canManage: boolean;
  people: FernlyPerson[];
  notices: FernlyNotice[];
  children: ReactNode;
}

function viewFromPathname(pathname: string): FernlyView | null {
  if (pathname === "/dashboard") return "dashboard";
  if (pathname === "/dashboard/tasks") return "tasks";
  if (pathname === "/dashboard/calendar") return "calendar";
  if (pathname === "/dashboard/analytics") return "analytics";
  if (pathname === "/dashboard/team") return "team";
  if (pathname === "/dashboard/settings") return "settings";
  if (pathname === "/dashboard/help") return "help";
  return null;
}

function searchPlaceholder(pathname: string, view: FernlyView | null): string {
  if (view === "dashboard") return "Search projects";
  if (view === "tasks") return "Search tasks";
  if (view === "calendar") return "Search events";
  if (view === "team") return "Search team";
  if (view === "help") return "Search help";
  if (pathname.startsWith("/projects/")) return "Search project";
  if (pathname === "/projects") return "Search projects";
  if (pathname === "/clients") return "Search clients";
  if (pathname === "/approvals") return "Search approvals";
  if (pathname === "/invoices") return "Search invoices";
  if (pathname === "/team") return "Search members and invites";
  if (pathname === "/activity") return "Search activity";
  return "Search";
}

export default function PortalFrame({
  accent: initialAccent = "#1d7347",
  workspaceName,
  userName: initialUserName,
  userEmail: initialUserEmail,
  userAvatar,
  openCount: initialOpenCount,
  sprintPct: initialSprintPct,
  canManage,
  people,
  notices: initialNotices,
  children,
}: PortalFrameProps) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const activeView = viewFromPathname(pathname);
  const isDashboardRoute = activeView !== null;

  const [dark, setDark] = useState(false);
  const [accent, setAccentState] = useState(initialAccent);
  const [userName, setUserName] = useState(initialUserName);
  const [userEmail, setUserEmail] = useState(initialUserEmail);
  const [openCount, setOpenCount] = useState(initialOpenCount);
  const [sprintPct, setSprintPct] = useState(initialSprintPct);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState<FernlyNotice[]>(initialNotices);
  const [tray, setTray] = useState(false);
  const bellRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setNotes(initialNotices);
  }, [initialNotices]);

  useEffect(() => {
    setAccentState(initialAccent);
  }, [initialAccent]);

  useEffect(() => {
    setUserName(initialUserName);
  }, [initialUserName]);

  useEffect(() => {
    setUserEmail(initialUserEmail);
  }, [initialUserEmail]);

  useEffect(() => {
    setOpenCount(initialOpenCount);
  }, [initialOpenCount]);

  useEffect(() => {
    setSprintPct(initialSprintPct);
  }, [initialSprintPct]);

  useEffect(() => {
    setQuery("");
    setTray(false);
    mainRef.current?.scrollTo({ top: 0 });
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches
    ) {
      window.scrollTo({ top: 0 });
    }
  }, [pathname]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("fernly.sidebar.collapsed");
      if (saved === "true") setSidebarCollapsed(true);
      const savedTheme = window.localStorage.getItem("milestone.theme");
      if (savedTheme === "dark") setDark(true);
      else if (savedTheme === "light") setDark(false);
    } catch {
      // ignore storage issues
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("fernly.sidebar.collapsed", String(next));
      } catch {
        // ignore storage issues
      }
      return next;
    });
  };

  const setTheme = useCallback((next: FernlyTheme) => {
    setDark(next === "dark");
    try {
      window.localStorage.setItem("milestone.theme", next);
    } catch {
      // ignore storage issues
    }
  }, []);

  const setAccent = useCallback((hex: string) => {
    setAccentState(hex);
  }, []);

  const setCounts = useCallback(
    (counts: { openCount: number; sprintPct: number }) => {
      setOpenCount(counts.openCount);
      setSprintPct(counts.sprintPct);
    },
    [],
  );

  const setUserInfo = useCallback((info: { name: string; email: string }) => {
    setUserName(info.name);
    setUserEmail(info.email);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const shellValue = useMemo<PortalShellContextValue>(
    () => ({
      query: normalizedQuery,
      theme: dark ? "dark" : "light",
      setTheme,
      accent,
      setAccent,
      setCounts,
      setUserInfo,
    }),
    [normalizedQuery, dark, setTheme, accent, setAccent, setCounts, setUserInfo],
  );

  const unread = notes.some((n) => n.unread);
  const rootStyle = { "--fy-a": accent } as CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      <PortalShellContext.Provider value={shellValue}>
        <PortalSearchContext.Provider value={normalizedQuery}>
          <div
            className={`fy-root ${dark ? "fy-dark" : ""} min-h-[100dvh] w-full overflow-x-clip`}
            style={rootStyle}
          >
            <style>{FERNLY_STYLE}</style>
            <a className="skip-link" href="#main">
              Skip to content
            </a>
            <div className="flex min-h-[100dvh] w-full gap-[14px] p-2.5 sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden">
              <FernlySidebar
                activeView={activeView}
                activePath={pathname}
                workspaceName={workspaceName}
                openCount={openCount}
                sprintPct={sprintPct}
                collapsed={sidebarCollapsed}
                onToggle={toggleSidebar}
                canManage={canManage}
              />

              <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
                <motion.header
                  initial={{ opacity: 0, y: -14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: FERNLY_E_OUT }}
                  className="relative z-30 flex items-center gap-2 rounded-[22px] bg-muted p-2.5 sm:gap-3 sm:rounded-[26px] sm:px-4 sm:py-3"
                >
                  <Link
                    href="/dashboard"
                    prefetch={true}
                    className="fy-focus grid h-11 w-11 flex-none place-items-center rounded-2xl lg:hidden"
                    title={workspaceName}
                  >
                    <FernlyLogo className="h-9 w-9 text-[var(--fy-mark)]" />
                    <span className="sr-only">{workspaceName}</span>
                  </Link>
                  <form
                    role="search"
                    className="relative min-w-0 flex-1 sm:max-w-[380px]"
                    onSubmit={(e) => e.preventDefault()}
                  >
                    <label htmlFor="fy-search" className="sr-only">
                      Search projects, tasks and people
                    </label>
                    <Search
                      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchRef}
                      id="fy-search"
                      type="search"
                      autoComplete="off"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setQuery("");
                      }}
                      placeholder={searchPlaceholder(pathname, activeView)}
                      className="h-11 w-full rounded-full border-0 bg-card pl-11 pr-4 text-[15px] text-foreground outline-none placeholder:text-[var(--fy-faint)] focus-visible:shadow-[0_0_0_3px_var(--muted),0_0_0_5px_var(--fy-600)] sm:h-12 sm:pl-12 [&::-webkit-search-cancel-button]:hidden"
                    />
                  </form>
                  <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
                    <div className="sm:relative">
                      <motion.button
                        ref={bellRef}
                        type="button"
                        whileHover={{ y: -2 }}
                        onClick={() => setTray((o) => !o)}
                        aria-expanded={tray}
                        aria-label={
                          unread
                            ? `Notifications, ${notes.filter((n) => n.unread).length} new`
                            : "Notifications"
                        }
                        className="fy-focus relative grid h-11 w-11 place-items-center rounded-full bg-card sm:h-12 sm:w-12"
                      >
                        <Bell className="h-5 w-5" strokeWidth={1.8} />
                        <AnimatePresence>
                          {unread ? (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              aria-hidden="true"
                              className="absolute right-[11px] top-[10px] h-2 w-2 rounded-full bg-[var(--fy-rose)] shadow-[0_0_0_2px_var(--card)] sm:right-[13px] sm:top-3"
                            />
                          ) : null}
                        </AnimatePresence>
                      </motion.button>
                      <AnimatePresence>
                        {tray ? (
                          <FernlyTray
                            notes={notes}
                            people={people}
                            bellRef={bellRef}
                            onClose={() => setTray(false)}
                            onRead={() =>
                              setNotes((ns) =>
                                ns.map((n) => ({ ...n, unread: false })),
                              )
                            }
                            onOpen={(n) => {
                              setNotes((ns) =>
                                ns.map((x) =>
                                  x.id === n.id ? { ...x, unread: false } : x,
                                ),
                              );
                              setTray(false);
                              router.push(n.href ?? "/activity");
                            }}
                          />
                        ) : null}
                      </AnimatePresence>
                    </div>
                    <Link
                      href="/dashboard/settings"
                      prefetch={true}
                      aria-label={`Account settings for ${userName}`}
                      className="fy-focus hidden items-center gap-3 rounded-full py-0.5 pl-0.5 pr-1.5 text-left text-foreground no-underline hover:text-foreground sm:flex"
                    >
                      <FernlyAvatar
                        name={userName}
                        tint="#f4c9b4"
                        size={44}
                        src={userAvatar}
                      />
                      <span className="hidden xl:grid">
                        <span className="max-w-[180px] truncate text-[15px] font-medium leading-tight">
                          {userName}
                        </span>
                        <span className="max-w-[180px] truncate text-[13px] text-muted-foreground">
                          {userEmail}
                        </span>
                      </span>
                    </Link>
                  </div>
                </motion.header>

                <main
                  id="main"
                  ref={mainRef}
                  aria-labelledby={activeView ? `fy-h-${activeView}` : undefined}
                  className={
                    isDashboardRoute
                      ? "fy-scroll flex min-w-0 flex-1 flex-col rounded-[22px] bg-muted px-2.5 pb-28 pt-3.5 sm:rounded-[26px] sm:px-[18px] lg:min-h-0 lg:overflow-y-auto lg:pb-[14px]"
                      : "fy-scroll min-w-0 flex-1 rounded-[22px] bg-muted px-2.5 pb-28 pt-3.5 sm:rounded-[26px] sm:px-[18px] sm:pt-5 lg:min-h-0 lg:overflow-y-auto lg:pb-6"
                  }
                >
                  {isDashboardRoute ? (
                    children
                  ) : (
                    <div className="mx-auto flex w-full max-w-[1200px] min-w-0 flex-col gap-5">
                      {children}
                    </div>
                  )}
                </main>
              </div>
            </div>

            <FernlyTabBar
              activeView={activeView}
              activePath={pathname}
              openCount={openCount}
              canManage={canManage}
            />
          </div>
        </PortalSearchContext.Provider>
      </PortalShellContext.Provider>
    </MotionConfig>
  );
}
