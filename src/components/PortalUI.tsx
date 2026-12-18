"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Plus } from "lucide-react";
import { FERNLY_E_OUT } from "@/components/ui/fernly-shared";
import { usePortalSearch } from "./PortalFrame";

export function PortalCollapsible({
  title,
  description,
  defaultOpen = false,
  actionLabel,
  className = "",
  children,
}: {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  actionLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      className={`relative min-w-0 overflow-hidden rounded-[20px] bg-card shadow-[var(--fy-shadow)] ${className}`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="fy-focus-in flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-muted/60 sm:p-5"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className={`grid h-9 w-9 flex-none place-items-center rounded-full transition-colors ${
              open
                ? "bg-[var(--fy-700)] text-[#f2f8f4]"
                : "bg-[var(--fy-soft)] text-[var(--fy-text)]"
            }`}
          >
            <Plus
              className={`h-4 w-4 transition-transform duration-200 ${
                open ? "rotate-45" : ""
              }`}
              strokeWidth={2.2}
            />
          </span>
          <div className="min-w-0">
            <h3 className="text-[15.5px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
              {title}
            </h3>
            {description ? (
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        <span className="flex flex-none items-center gap-2 text-[13px] font-semibold text-[var(--fy-text)]">
          {actionLabel ? (
            <span className="hidden sm:inline">
              {open ? "Close" : actionLabel}
            </span>
          ) : null}
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
              open ? "rotate-180 text-[var(--fy-text)]" : ""
            }`}
            strokeWidth={2}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: FERNLY_E_OUT }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-4 pb-5 pt-4 sm:px-5 sm:pb-6">
              {children}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export function PortalSearchItem({
  haystack,
  children,
}: {
  haystack: string;
  children: ReactNode;
}) {
  const q = usePortalSearch();
  if (q && !haystack.toLowerCase().includes(q)) return null;
  return <>{children}</>;
}

export type PortalChipTone = "neutral" | "info" | "success" | "warning" | "danger";

const CHIP_TONES: Record<PortalChipTone, { wrap: string; dot: string }> = {
  neutral: {
    wrap: "bg-muted text-muted-foreground",
    dot: "bg-[var(--fy-hatch)]",
  },
  info: {
    wrap: "bg-[#e8eefd] text-[#2f55c9] dark:bg-[rgb(157_179_255/0.14)] dark:text-[#9db3ff]",
    dot: "bg-[#3b5bdb]",
  },
  success: {
    wrap: "bg-[var(--fy-soft)] text-[var(--fy-text)]",
    dot: "bg-[var(--fy-600)]",
  },
  warning: {
    wrap: "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]",
    dot: "bg-[var(--fy-amber)]",
  },
  danger: {
    wrap: "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]",
    dot: "bg-[var(--fy-rose)]",
  },
};

export function PortalStatusChip({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: PortalChipTone;
  children: ReactNode;
  className?: string;
}) {
  const style = CHIP_TONES[tone];
  return (
    <span
      className={`inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none ${style.wrap} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 flex-none rounded-full ${style.dot}`}
        aria-hidden="true"
      />
      {children}
    </span>
  );
}
