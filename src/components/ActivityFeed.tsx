"use client";

import { useEffect, useState } from "react";
import {
  FERNLY_TINTS,
  FernlyAvatar,
  FernlyCard,
  FernlyEmpty,
} from "@/components/ui/fernly-shared";
import { usePortalSearch } from "./PortalFrame";

interface Entry {
  id: string;
  actorName: string;
  action: string;
  detail: string;
  createdAt: string;
}

function tintFor(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return FERNLY_TINTS[sum % FERNLY_TINTS.length];
}

// Polls the activity API every five seconds. It's a simple stand-in for
// realtime updates that needs no extra services. The roadmap replaces it
// with sockets, and the API shape already matches what that needs.
export default function ActivityFeed({
  initial,
  timezone = "UTC",
}: {
  initial: Entry[];
  timezone?: string;
}) {
  const [entries, setEntries] = useState(initial);
  const q = usePortalSearch();

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch("/api/activity");
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.activity)) setEntries(data.activity);
      } catch {
        // Keep showing the last good list if a poll fails.
      }
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  if (entries.length === 0) {
    return (
      <FernlyEmpty>
        No activity yet. Approvals, payments and comments will show up here.
      </FernlyEmpty>
    );
  }

  const filtered = q
    ? entries.filter((e) =>
        `${e.detail} ${e.actorName} ${e.action}`.toLowerCase().includes(q),
      )
    : entries;

  if (filtered.length === 0) {
    return (
      <FernlyEmpty>
        No activity matches &ldquo;{q}&rdquo;.
      </FernlyEmpty>
    );
  }

  return (
    <FernlyCard className="p-2 sm:p-3">
      <ul className="divide-y divide-border" aria-live="polite">
        {filtered.map((entry) => (
          <li
            key={entry.id}
            className="flex flex-col gap-3 px-2 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-3"
          >
            <div className="flex min-w-0 items-start gap-3">
              <FernlyAvatar
                name={entry.actorName}
                tint={tintFor(entry.actorName)}
                size={38}
              />
              <div className="min-w-0">
                <p className="text-[14.5px] font-medium leading-snug text-foreground">
                  {entry.detail}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-muted-foreground">
                  <span className="font-medium text-foreground/80">
                    {entry.actorName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[12px]">
                    {new Date(entry.createdAt).toLocaleString("en-GB", {
                      timeZone: timezone,
                    })}
                  </span>
                </div>
              </div>
            </div>

            <span className="inline-flex w-fit flex-none items-center rounded-full bg-muted px-2.5 py-1 text-[11.5px] font-semibold capitalize text-muted-foreground sm:ml-4">
              {entry.action.replace(/[._]/g, " ")}
            </span>
          </li>
        ))}
      </ul>
    </FernlyCard>
  );
}
