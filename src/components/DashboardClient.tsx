"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { FernlyDashboardProps } from "@/components/ui/fernly-project-dashboard";
import { DashboardViewSkeleton } from "./PageSkeletons";

let cachedComponent: ComponentType<FernlyDashboardProps> | null = null;
let loadPromise: Promise<ComponentType<FernlyDashboardProps>> | null = null;

function loadDashboard() {
  if (!loadPromise) {
    loadPromise = import("@/components/ui/fernly-project-dashboard").then(
      (mod) => {
        cachedComponent = mod.default;
        return mod.default;
      },
    );
  }
  return loadPromise;
}

export default function DashboardClient(props: FernlyDashboardProps) {
  const [Comp, setComp] = useState<ComponentType<FernlyDashboardProps> | null>(
    () => cachedComponent,
  );

  useEffect(() => {
    if (Comp) return;
    let active = true;
    void loadDashboard().then((loaded) => {
      if (active) setComp(() => loaded);
    });
    return () => {
      active = false;
    };
  }, [Comp]);

  if (!Comp) {
    return <DashboardViewSkeleton view={props.initialView ?? "dashboard"} />;
  }

  return <Comp {...props} />;
}
