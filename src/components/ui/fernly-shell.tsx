"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import {
  Ellipsis,
  Flag,
  Lock,
  PanelLeftClose,
  X,
} from "lucide-react";
import {
  FERNLY_E_INOUT,
  FERNLY_E_OUT,
  FERNLY_NAV,
  FERNLY_NAV_GROUPS,
  FERNLY_PHONE_IDS,
  FERNLY_PHONE_MAIN,
  FERNLY_PHONE_MORE,
  FERNLY_PORTAL_LINKS,
  FernlyLogo,
  fernlyDashboardHref,
  type FernlyView,
} from "./fernly-shared";

export function FernlySidebar({
  activeView,
  activePath,
  onGoView,
  workspaceName,
  openCount,
  sprintPct,
  collapsed,
  onToggle,
  canManage,
}: {
  activeView?: FernlyView | null;
  activePath?: string | null;
  onGoView?: (v: FernlyView) => void;
  workspaceName: string;
  openCount: number;
  sprintPct: number;
  collapsed: boolean;
  onToggle: () => void;
  canManage: boolean;
}) {
  const reduce = useReducedMotion();
  const [scope, run] = useAnimate<HTMLSpanElement>();
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const lastY = useRef<number | null>(null);

  const isPortalActive = (href: string) => {
    if (!activePath) return false;
    return activePath === href || activePath.startsWith(`${href}/`);
  };

  const activeKey = activeView
    ? `view:${activeView}`
    : FERNLY_PORTAL_LINKS.find((l) => isPortalActive(l.href))?.href ?? null;

  useLayoutEffect(() => {
    const place = () => {
      const rail = scope.current;
      if (!rail) return;
      const el = activeKey ? refs.current[activeKey] : null;
      if (!el) {
        run(rail, { opacity: 0 }, { duration: 0 });
        lastY.current = null;
        return;
      }
      const y = el.offsetTop + (el.offsetHeight - 36) / 2;
      if (lastY.current === null || reduce) {
        run(rail, { y, opacity: 1 }, { duration: 0 });
        if (lastY.current === null && !reduce) {
          run(rail, { scaleY: [0, 1] }, { duration: 0.6, delay: 0.25, ease: FERNLY_E_OUT });
        }
      } else {
        run(rail, { y, opacity: 1 }, { duration: 0.4, ease: FERNLY_E_INOUT });
      }
      lastY.current = y;
    };
    place();
    const timer = window.setTimeout(place, 320);
    return () => window.clearTimeout(timer);
  }, [activeKey, collapsed, reduce, run, scope]);

  const portalLinks = FERNLY_PORTAL_LINKS.filter((l) => canManage || !l.teamOnly);

  return (
    <motion.aside
      aria-label="Primary"
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: FERNLY_E_OUT }}
      className={`hidden h-full flex-none flex-col overflow-hidden rounded-[26px] bg-muted pb-[16px] pt-[18px] transition-[width] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] lg:flex ${
        collapsed ? "w-[78px]" : "w-[228px] xl:w-[252px]"
      }`}
    >
      <div className={`flex shrink-0 items-center ${collapsed ? "justify-center px-2" : "justify-between gap-2 px-4"}`}>
        {collapsed ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={false}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="fy-focus grid h-11 w-11 place-items-center rounded-2xl transition-colors hover:bg-[var(--fy-soft)]"
          >
            <FernlyLogo className="h-9 w-9 text-[var(--fy-mark)]" />
          </button>
        ) : (
          <>
            <Link
              href="/dashboard"
              prefetch={true}
              title={
                workspaceName && workspaceName !== "Milestone"
                  ? `Milestone · ${workspaceName}`
                  : "Milestone"
              }
              className="fy-focus flex min-w-0 flex-1 items-center gap-2.5 rounded-xl text-foreground no-underline hover:text-foreground"
            >
              <FernlyLogo className="h-8 w-8 flex-none text-[var(--fy-mark)]" />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[17px] font-semibold leading-[1.1] tracking-[-0.03em]">
                  Milestone
                </span>
                {workspaceName && workspaceName !== "Milestone" ? (
                  <span className="mt-0.5 truncate text-[11px] font-medium leading-tight text-muted-foreground">
                    {workspaceName}
                  </span>
                ) : null}
              </span>
            </Link>
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={true}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="fy-focus grid h-8 w-8 flex-none place-items-center rounded-xl bg-card text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] transition-colors hover:bg-[var(--fy-soft)] hover:text-foreground"
            >
              <PanelLeftClose className="h-[17px] w-[17px]" strokeWidth={1.9} />
            </button>
          </>
        )}
      </div>

      <div className="fy-noscroll relative mt-4 min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pb-2 pt-2">
        <span
          ref={scope}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-[1] h-9 w-[4px] origin-center rounded-r-md bg-[var(--fy-700)] opacity-0"
        />

        {FERNLY_NAV_GROUPS.map((g, gi) => (
          <nav
            key={g.id}
            aria-labelledby={`fy-nav-${g.id}`}
            className={gi ? (collapsed ? "mt-3" : "mt-5") : ""}
          >
            {!collapsed ? (
              <p
                id={`fy-nav-${g.id}`}
                className="px-6 pb-2.5 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fy-faint)]"
              >
                {g.label}
              </p>
            ) : (
              <span id={`fy-nav-${g.id}`} className="sr-only">
                {g.label}
              </span>
            )}
            <ul className={collapsed ? "grid gap-1" : ""}>
              {g.items.map((n) => {
                const on = activeView === n.id;
                const Icon = n.icon;
                const href = fernlyDashboardHref(n.id);
                const cls = `fy-focus-in relative flex w-full items-center no-underline transition-colors duration-200 ${
                  collapsed
                    ? "h-11 justify-center px-0"
                    : "gap-3.5 px-6 py-2.5 text-left text-base"
                } ${
                  on
                    ? "font-semibold text-foreground hover:text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`;
                return (
                  <li key={n.id}>
                    <Link
                      ref={(el) => {
                        refs.current[`view:${n.id}`] = el;
                      }}
                      href={href}
                      prefetch={true}
                      aria-current={on ? "page" : undefined}
                      title={collapsed ? n.label : undefined}
                      onClick={(e) => {
                        if (onGoView && activeView) {
                          e.preventDefault();
                          onGoView(n.id);
                        }
                      }}
                      className={cls}
                    >
                      <Icon
                        className={`h-[21px] w-[21px] flex-none transition-colors ${
                          on ? "text-[var(--fy-mark)]" : ""
                        }`}
                        strokeWidth={1.7}
                      />
                      {!collapsed ? (
                        <>
                          <span className="truncate">{n.label}</span>
                          {n.id === "tasks" ? (
                            <motion.span
                              key={openCount}
                              initial={{ scale: 0.6 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", bounce: 0, duration: 0.45 }}
                              className="ml-auto rounded-md bg-[var(--fy-950)] px-[7px] py-0.5 text-[10.5px] font-semibold text-[#f0f7f2]"
                            >
                              {openCount}
                            </motion.span>
                          ) : null}
                          {n.full ? (
                            <>
                              <Lock
                                aria-hidden="true"
                                className="ml-auto h-3.5 w-3.5 flex-none text-[var(--fy-faint)] opacity-70"
                                strokeWidth={2}
                              />
                              <span className="sr-only">, full template page</span>
                            </>
                          ) : null}
                        </>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}

        <nav aria-label="Client portal" className={collapsed ? "mt-3" : "mt-5"}>
          {!collapsed ? (
            <p className="px-6 pb-2.5 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fy-faint)]">
              Client portal
            </p>
          ) : null}
          <ul className={collapsed ? "grid gap-1" : ""}>
            {portalLinks.map((l) => {
              const Icon = l.icon;
              const on = isPortalActive(l.href);
              return (
                <li key={l.href}>
                  <Link
                    ref={(el) => {
                      refs.current[l.href] = el;
                    }}
                    href={l.href}
                    prefetch={true}
                    aria-current={on ? "page" : undefined}
                    title={collapsed ? l.label : undefined}
                    className={`fy-focus-in relative flex w-full items-center no-underline transition-colors duration-200 ${
                      collapsed
                        ? "h-11 justify-center px-0"
                        : "gap-3.5 px-6 py-2.5 text-left text-base"
                    } ${
                      on
                        ? "font-semibold text-foreground hover:text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon
                      className={`h-[21px] w-[21px] flex-none transition-colors ${
                        on ? "text-[var(--fy-mark)]" : ""
                      }`}
                      strokeWidth={1.7}
                    />
                    {!collapsed ? <span className="truncate">{l.label}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {!collapsed ? (
        <div className="fy-swirl mx-4 mt-3 shrink-0 rounded-[20px] px-4 pb-4 pt-[18px]">
          <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-[#eef6f1] text-[#071a10]">
            <Flag className="h-[14px] w-[14px]" strokeWidth={2} />
          </span>
          <p className="mt-3 max-w-[9em] text-[18px] leading-[1.15] tracking-[-0.02em]">
            Workspace progress
          </p>
          <p className="mt-1.5 text-xs text-[#b9d4c3]">
            {openCount} open tasks · {sprintPct}% shipped
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[rgb(238_246_241/0.18)]">
            <motion.div
              className="h-full origin-left rounded-full bg-[#eef6f1]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: sprintPct / 100 }}
              transition={{ duration: 1, ease: FERNLY_E_OUT, delay: 0.4 }}
            />
          </div>
          <Link
            href="/dashboard/tasks"
            prefetch={true}
            onClick={(e) => {
              if (onGoView && activeView) {
                e.preventDefault();
                onGoView("tasks");
              }
            }}
            className="mt-4 block w-full rounded-full bg-[var(--fy-800)] p-2.5 text-center text-[13.5px] font-semibold text-[#eef6f1] no-underline transition-colors hover:bg-[var(--fy-700)] hover:text-[#eef6f1] focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_#eef6f1]"
          >
            Open board
          </Link>
        </div>
      ) : null}
    </motion.aside>
  );
}

export function FernlyTabBar({
  activeView,
  activePath,
  onGoView,
  openCount,
  canManage,
}: {
  activeView?: FernlyView | null;
  activePath?: string | null;
  onGoView?: (v: FernlyView) => void;
  openCount: number;
  canManage: boolean;
}) {
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const sheetId = useId();

  const isPortalActive = (href: string) => {
    if (!activePath) return false;
    return activePath === href || activePath.startsWith(`${href}/`);
  };

  const portalMatch = FERNLY_PORTAL_LINKS.find((l) => isPortalActive(l.href));
  const moreOn = !activeView || !FERNLY_PHONE_IDS.includes(activeView);
  const moreLabel = activeView
    ? FERNLY_NAV.find((n) => n.id === activeView)?.label
    : portalMatch?.label;

  useEffect(() => {
    if (!open) return;
    sheetRef.current?.querySelector<HTMLElement>("[data-sheet-item]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        moreRef.current?.focus();
      }
      if (e.key === "Tab" && sheetRef.current) {
        const els = [
          ...sheetRef.current.querySelectorAll<HTMLElement>("button, a[href]"),
        ];
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const wide = () => {
      if (mq.matches) setOpen(false);
    };
    document.addEventListener("keydown", key);
    mq.addEventListener("change", wide);
    return () => {
      document.removeEventListener("keydown", key);
      mq.removeEventListener("change", wide);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    moreRef.current?.focus();
  };

  const cell = (on: boolean) =>
    `fy-focus-in relative flex h-14 w-full flex-col items-center justify-center gap-1 rounded-full text-[11.5px] font-semibold leading-none no-underline transition-colors sm:text-[12.5px] ${
      on
        ? "text-[#f2f8f4] hover:text-[#f2f8f4]"
        : "text-muted-foreground hover:text-foreground"
    }`;
  const pill = (
    <motion.span
      layoutId="fy-tab-pill"
      className="fy-primary absolute inset-0 rounded-full"
      transition={{ type: "spring", bounce: 0, duration: 0.45 }}
    />
  );

  return (
    <div className="lg:hidden">
      <AnimatePresence>
        {open ? (
          <motion.button
            key="scrim"
            type="button"
            tabIndex={-1}
            aria-label="Close more pages"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[39] cursor-default bg-[rgb(13_24_17/0.32)] backdrop-blur-[2px]"
          />
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="sheet"
            ref={sheetRef}
            id={sheetId}
            role="dialog"
            aria-modal="true"
            aria-label="More pages"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            className="fy-scroll fixed inset-x-4 bottom-[calc(92px+env(safe-area-inset-bottom))] z-[41] mx-auto max-h-[70dvh] max-w-[360px] origin-bottom-right overflow-y-auto rounded-[22px] bg-card p-2.5 shadow-[var(--fy-pop)]"
          >
            <div className="flex items-center justify-between px-2.5 pb-1 pt-1">
              <p className="text-[15px] font-semibold">More</p>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="fy-focus grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>
            <nav aria-label="Client portal" className="mt-1">
              <p className="px-3 pb-1.5 pt-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--fy-faint)]">
                Client portal
              </p>
              <ul className="grid gap-0.5">
                {FERNLY_PORTAL_LINKS.filter((l) => canManage || !l.teamOnly).map((l) => {
                  const Icon = l.icon;
                  const on = isPortalActive(l.href);
                  return (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        prefetch={true}
                        data-sheet-item
                        aria-current={on ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={`fy-focus-in flex h-12 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] no-underline transition-colors ${
                          on
                            ? "bg-[var(--fy-soft)] font-semibold text-foreground hover:text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 flex-none ${on ? "text-[var(--fy-mark)]" : ""}`}
                          strokeWidth={1.8}
                        />
                        {l.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            {FERNLY_PHONE_MORE.map((g) => (
              <nav key={g.id} aria-labelledby={`fy-more-${g.id}`} className="mt-1">
                <p
                  id={`fy-more-${g.id}`}
                  className="px-3 pb-1.5 pt-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--fy-faint)]"
                >
                  {g.label}
                </p>
                <ul className="grid gap-0.5">
                  {g.items.map((n) => {
                    const on = activeView === n.id;
                    const Icon = n.icon;
                    return (
                      <li key={n.id}>
                        <Link
                          href={fernlyDashboardHref(n.id)}
                          prefetch={true}
                          data-sheet-item
                          aria-current={on ? "page" : undefined}
                          onClick={(e) => {
                            if (onGoView && activeView) {
                              e.preventDefault();
                              onGoView(n.id);
                            }
                            setOpen(false);
                          }}
                          className={`fy-focus-in flex h-12 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] no-underline transition-colors ${
                            on
                              ? "bg-[var(--fy-soft)] font-semibold text-foreground hover:text-foreground"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground"
                          }`}
                        >
                          <Icon
                            className={`h-5 w-5 flex-none ${
                              on ? "text-[var(--fy-mark)]" : ""
                            }`}
                            strokeWidth={1.8}
                          />
                          {n.label}
                          {n.full ? (
                            <>
                              <Lock
                                aria-hidden="true"
                                className="ml-auto h-3.5 w-3.5 flex-none text-[var(--fy-faint)] opacity-70"
                                strokeWidth={2}
                              />
                              <span className="sr-only">, full template page</span>
                            </>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="grid w-full max-w-[360px] grid-cols-4 gap-1 rounded-full bg-card p-1.5 shadow-[0_0_0_1px_var(--border),0_18px_40px_-14px_rgb(19_26_21/0.35)]">
          {FERNLY_PHONE_MAIN.map((n) => {
            const on = activeView === n.id;
            const Icon = n.icon;
            return (
              <li key={n.id}>
                <Link
                  href={fernlyDashboardHref(n.id)}
                  prefetch={true}
                  aria-current={on ? "page" : undefined}
                  onClick={(e) => {
                    if (onGoView && activeView) {
                      e.preventDefault();
                      onGoView(n.id);
                    }
                  }}
                  className={cell(on)}
                >
                  {on ? pill : null}
                  <span className="relative">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                    {n.id === "tasks" ? (
                      <span className="absolute -right-3.5 -top-1.5 rounded-md bg-[var(--fy-950)] px-1 text-[9.5px] leading-[14px] text-[#f0f7f2] shadow-[0_0_0_2px_var(--card)]">
                        {openCount}
                      </span>
                    ) : null}
                  </span>
                  <span className="relative">{n.label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button
              ref={moreRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={open ? sheetId : undefined}
              onClick={() => setOpen((o) => !o)}
              className={cell(moreOn)}
            >
              {moreOn ? pill : null}
              <Ellipsis className="relative h-5 w-5" strokeWidth={1.8} />
              <span className="relative">More</span>
              {moreOn && moreLabel ? (
                <span className="sr-only">, showing {moreLabel}</span>
              ) : null}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
