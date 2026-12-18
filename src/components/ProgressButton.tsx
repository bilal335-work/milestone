"use client";

import { useEffect, useRef } from "react";

export interface ProgressButtonProps {
  busy: boolean;
  label: string;
  busyLabel: string;
  type?: "button" | "submit" | "reset";
  className?: string;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

export default function ProgressButton({
  busy,
  label,
  busyLabel,
  type = "button",
  className,
  disabled = false,
  onClick,
}: ProgressButtonProps) {
  const fillRef = useRef<HTMLSpanElement>(null);
  const animRef = useRef<Animation | null>(null);
  const wasBusyRef = useRef(false);

  useEffect(() => {
    const el = fillRef.current;
    const wasBusy = wasBusyRef.current;
    wasBusyRef.current = busy;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof el.animate !== "function") {
      animRef.current?.cancel();
      animRef.current = null;
      el.style.opacity = "0";
      el.style.transform = "scaleX(0)";
      return;
    }

    if (busy && !wasBusy) {
      animRef.current?.cancel();
      el.style.opacity = "1";
      el.style.transform = "scaleX(0.88)";
      animRef.current = el.animate(
        [{ transform: "scaleX(0)" }, { transform: "scaleX(0.88)" }],
        {
          duration: 2000,
          easing: "cubic-bezier(0.1, 0.85, 0.2, 1)",
          fill: "forwards",
        },
      );
    } else if (!busy && wasBusy) {
      const currentTransform = getComputedStyle(el).transform;
      animRef.current?.cancel();
      el.style.opacity = "0";
      el.style.transform = "scaleX(0)";

      const startTransform =
        currentTransform && currentTransform !== "none"
          ? currentTransform
          : "scaleX(0.88)";
      const finishAnim = el.animate(
        [
          { transform: startTransform, opacity: 1, offset: 0 },
          { transform: "scaleX(1)", opacity: 1, offset: 0.55 },
          { transform: "scaleX(1)", opacity: 0, offset: 1 },
        ],
        {
          duration: 280,
          easing: "ease-out",
        },
      );
      animRef.current = finishAnim;
      finishAnim.onfinish = () => {
        if (animRef.current === finishAnim) {
          animRef.current = null;
        }
      };
    }
  }, [busy]);

  useEffect(() => {
    return () => {
      animRef.current?.cancel();
      animRef.current = null;
    };
  }, []);

  const isSecondary = className?.includes("secondary") || className?.includes("fy-ghost");
  const variant = isSecondary ? "fy-ghost" : "fy-primary";
  const classes = [
    "btn-progress fy-focus inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full px-5 text-[14px] font-medium transition-[background-color,box-shadow,color,opacity] disabled:cursor-not-allowed disabled:opacity-50",
    variant,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      data-busy={busy ? "true" : undefined}
      onClick={onClick}
    >
      <span ref={fillRef} className="btn-progress-fill" aria-hidden="true" />
      <span className="btn-progress-labels">
        <span className="btn-progress-label" aria-hidden={busy || undefined}>
          {label}
        </span>
        <span
          className="btn-progress-label btn-progress-label-busy"
          aria-hidden={!busy || undefined}
        >
          {busyLabel}
        </span>
      </span>
    </button>
  );
}
