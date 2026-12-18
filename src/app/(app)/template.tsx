"use client";

import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { FERNLY_E_OUT } from "@/lib/fernly";

export default function AppTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const reduce = useReducedMotion();
  const isBento = pathname === "/dashboard";
  const isDashboard =
    isBento || pathname.startsWith("/dashboard/");

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.2, ease: FERNLY_E_OUT }}
      className={
        isBento
          ? "flex min-h-0 flex-1 flex-col lg:h-full"
          : isDashboard
            ? "flex min-h-0 flex-1 flex-col"
            : "flex min-w-0 flex-col gap-5"
      }
    >
      {children}
    </motion.div>
  );
}
