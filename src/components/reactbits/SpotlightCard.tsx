"use client";

import { useRef, type MouseEvent, type ReactNode, type CSSProperties } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  style?: CSSProperties;
  as?: "section" | "div";
  "aria-label"?: string;
}

export default function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(30, 86, 63, 0.065)",
  style,
  as = "section",
  "aria-label": ariaLabel,
}: SpotlightCardProps) {
  const ref = useRef<HTMLElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    el.style.setProperty("--spot-color", spotlightColor);
  };

  const Tag = as;
  return (
    <Tag
      ref={ref as never}
      onMouseMove={handleMouseMove}
      className={`rb-spotlight-card ${className}`.trim()}
      style={style}
      aria-label={ariaLabel}
    >
      {children}
    </Tag>
  );
}
