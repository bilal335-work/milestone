"use client";

import { useEffect, type ReactNode } from "react";

const STORAGE_KEY = "milestone:projects-scroll-y";

export default function ScrollMemory({ children }: { children: ReactNode }) {
  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved === null) return;
      window.sessionStorage.removeItem(STORAGE_KEY);
      const y = Number(saved);
      if (Number.isFinite(y) && y >= 0) {
        window.scrollTo(0, y);
      }
    } catch {
      // Ignore storage access errors in restricted environments.
    }
  }, []);

  function saveScroll() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, String(window.scrollY));
    } catch {
      // Ignore storage access errors in restricted environments.
    }
  }

  return <span onClick={saveScroll}>{children}</span>;
}
