"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { NavIcon, NavIconName } from "./Icons";

export interface NavItem {
  href: string;
  label: string;
  icon: NavIconName;
  count?: number;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

interface IndicatorSnapshot {
  left: number;
  top: number;
  width: number;
  height: number;
  containerWidth: number;
}

// Keep previous rect across Shell remounts so navigation glides from it.
let previousIndicator: IndicatorSnapshot | null = null;

function measureActive(
  container: HTMLDivElement,
  activeLink: HTMLAnchorElement,
): IndicatorSnapshot {
  const containerRect = container.getBoundingClientRect();
  const linkRect = activeLink.getBoundingClientRect();
  return {
    left: linkRect.left - containerRect.left,
    top: linkRect.top - containerRect.top,
    width: linkRect.width,
    height: linkRect.height,
    containerWidth: containerRect.width,
  };
}

function applyIndicator(
  indicator: HTMLDivElement,
  snap: IndicatorSnapshot,
) {
  indicator.style.width = `${snap.width}px`;
  indicator.style.height = `${snap.height}px`;
  indicator.style.transform = `translate(${snap.left}px, ${snap.top}px)`;
  indicator.style.opacity = "1";
}

export default function SidebarNav({
  groups,
  collapsed = false,
}: {
  groups: NavGroup[];
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const activeLinkRef = useRef<HTMLAnchorElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const indicator = indicatorRef.current;
    const activeLink = activeLinkRef.current;
    if (!container || !indicator || !activeLink) {
      if (indicator) indicator.style.opacity = "0";
      setReady(false);
      return;
    }

    const next = measureActive(container, activeLink);
    if (next.width === 0 || next.height === 0) return;

    animationRef.current?.cancel();
    animationRef.current = null;
    applyIndicator(indicator, next);
    setReady(true);

    const prev = previousIndicator;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sameLayout =
      prev !== null && Math.abs(prev.containerWidth - next.containerWidth) < 1;
    const moved =
      prev !== null &&
      (Math.abs(prev.left - next.left) > 0.5 ||
        Math.abs(prev.top - next.top) > 0.5 ||
        Math.abs(prev.width - next.width) > 0.5 ||
        Math.abs(prev.height - next.height) > 0.5);

    if (
      !reduced &&
      sameLayout &&
      moved &&
      typeof indicator.animate === "function"
    ) {
      const midLeft = Math.min(prev.left, next.left);
      const midTop = Math.min(prev.top, next.top);
      const midRight = Math.max(prev.left + prev.width, next.left + next.width);
      const midBottom = Math.max(
        prev.top + prev.height,
        next.top + next.height,
      );
      const midWidth = midRight - midLeft;
      const midHeight = midBottom - midTop;

      const startTransform = `translate(${prev.left}px, ${prev.top}px) scale(${prev.width / next.width}, ${prev.height / next.height})`;
      const midTransform = `translate(${midLeft}px, ${midTop}px) scale(${midWidth / next.width}, ${midHeight / next.height})`;
      const endTransform = `translate(${next.left}px, ${next.top}px) scale(1, 1)`;

      animationRef.current = indicator.animate(
        [
          {
            transform: startTransform,
            offset: 0,
            easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
          },
          {
            transform: midTransform,
            offset: 0.42,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          },
          { transform: endTransform, offset: 1 },
        ],
        { duration: 300 },
      );
    }

    previousIndicator = next;

    const settleTimer = window.setTimeout(() => {
      const c = containerRef.current;
      const ind = indicatorRef.current;
      const link = activeLinkRef.current;
      if (!c || !ind || !link) return;
      const settled = measureActive(c, link);
      if (settled.width === 0 || settled.height === 0) return;
      applyIndicator(ind, settled);
      previousIndicator = settled;
    }, 340);

    return () => {
      window.clearTimeout(settleTimer);
      animationRef.current?.cancel();
      animationRef.current = null;
    };
  }, [pathname, groups, collapsed]);

  useLayoutEffect(() => {
    function handleResize() {
      const container = containerRef.current;
      const indicator = indicatorRef.current;
      const activeLink = activeLinkRef.current;
      if (!container || !indicator || !activeLink) return;

      animationRef.current?.cancel();
      animationRef.current = null;
      const snap = measureActive(container, activeLink);
      if (snap.width === 0 || snap.height === 0) return;
      applyIndicator(indicator, snap);
      previousIndicator = snap;
    }

    window.addEventListener("resize", handleResize);
    // Font swap can shift link heights after first measure, but never
    // cut a glide short to do it.
    document.fonts?.ready
      .then(() => {
        const anim = animationRef.current;
        if (anim && anim.playState === "running") {
          anim.finished.then(handleResize).catch(() => {});
        } else {
          handleResize();
        }
      })
      .catch(() => {});
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="nav-groups"
      data-indicator-ready={ready ? "true" : undefined}
    >
      <div ref={indicatorRef} className="nav-indicator" aria-hidden="true" />
      {groups.map((group) => (
        <div className="nav-group" key={group.label}>
          <div className="nav-group-label">{group.label}</div>
          <div className="nav-links">
            {group.items.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  ref={active ? activeLinkRef : undefined}
                  href={item.href}
                  className={active ? "nav-link active" : "nav-link"}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="nav-link-main">
                    <span className="nav-icon">
                      <NavIcon name={item.icon} size={17} />
                    </span>
                    <span className="nav-label">{item.label}</span>
                  </span>
                  {typeof item.count === "number" && item.count > 0 && (
                    <span className="nav-count">{item.count}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
