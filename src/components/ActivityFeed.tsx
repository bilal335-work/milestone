"use client";

import { useEffect, useState } from "react";

interface Entry {
  id: string;
  actorName: string;
  action: string;
  detail: string;
  createdAt: string;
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
      <div className="empty">
        No activity yet. Approvals, payments and comments will show up here.
      </div>
    );
  }
  return (
    <div className="activity-log" aria-live="polite">
      {entries.map((entry) => (
        <div className="activity-entry" key={entry.id}>
          <span className="activity-rail-dot" aria-hidden="true" />
          <div className="activity-time">
            {new Date(entry.createdAt).toLocaleString("en-GB", {
              timeZone: timezone,
            })}
          </div>
          <div className="activity-body">
            <div className="row-title">{entry.detail}</div>
            <div className="meta-row">
              <span>{entry.actorName}</span>
            </div>
          </div>
          <span className="plain-action">{entry.action.replace(/[._]/g, " ")}</span>
        </div>
      ))}
    </div>
  );
}
