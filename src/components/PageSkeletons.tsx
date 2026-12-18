import type { FernlyView } from "@/lib/fernly";

function HeaderSkeleton({
  titleWidth = "w-44",
  subWidth = "w-72",
  actions = 0,
}: {
  titleWidth?: string;
  subWidth?: string;
  actions?: number;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-1 sm:px-0">
      <div className="grid gap-2">
        <span className={`skel-bar h-8 rounded-lg ${titleWidth}`} />
        <span className={`skel-bar h-4 max-w-full rounded-full ${subWidth}`} />
      </div>
      {actions > 0 ? (
        <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
          {Array.from({ length: actions }, (_, i) => (
            <span
              key={i}
              className="skel-bar h-11 flex-1 rounded-full sm:h-12 sm:w-36 sm:flex-none"
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function DashboardContentSkeleton() {
  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <span className="sr-only">Loading dashboard</span>
      <HeaderSkeleton titleWidth="w-40" subWidth="w-72" actions={2} />

      <div className="fy-grid">
        {/* Hero stat card */}
        <div
          style={{ gridArea: "s1" }}
          className="fy-hero flex min-h-[104px] flex-col justify-between rounded-[20px] p-4 xl:min-h-[108px]"
        >
          <div className="flex items-start justify-between gap-2.5">
            <span className="skel-bar h-4 w-28 rounded-full opacity-30" />
            <span className="skel-bar h-[30px] w-[30px] rounded-full opacity-30 sm:h-[34px] sm:w-[34px]" />
          </div>
          <span className="skel-bar mt-2 h-10 w-14 rounded-lg opacity-35" />
          <span className="skel-bar mt-1.5 h-3 w-32 rounded-full opacity-25" />
        </div>

        {/* 3 stat cards */}
        {(["s2", "s3", "s4"] as const).map((area) => (
          <div
            key={area}
            style={{ gridArea: area }}
            className="flex min-h-[104px] flex-col justify-between rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] xl:min-h-[108px]"
          >
            <div className="flex items-start justify-between gap-2.5">
              <span className="skel-bar h-4 w-28 rounded-full" />
              <span className="skel-bar h-[30px] w-[30px] rounded-full sm:h-[34px] sm:w-[34px]" />
            </div>
            <span className="skel-bar mt-2 h-10 w-12 rounded-lg" />
            <span className="skel-bar mt-1.5 h-3 w-32 rounded-full" />
          </div>
        ))}

        {/* Project Analytics 7 capsule bars */}
        <div
          style={{ gridArea: "an" }}
          className="flex min-h-0 flex-col rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]"
        >
          <span className="skel-bar h-5 w-36 rounded-full" />
          <div className="mt-3 grid min-h-[140px] flex-1 grid-cols-7 items-end gap-3 sm:gap-4 xl:min-h-0">
            {[42, 74, 58, 92, 64, 48, 80].map((h, i) => (
              <div
                key={i}
                className="flex h-full flex-col items-center justify-end gap-2"
              >
                <div className="flex h-full w-full max-w-[68px] items-end rounded-[22px] bg-muted p-0">
                  <span
                    className="skel-bar w-full rounded-[18px]"
                    style={{ height: `${h}%` }}
                  />
                </div>
                <span className="skel-bar h-3 w-3 rounded-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Reminders */}
        <div
          style={{ gridArea: "re" }}
          className="flex flex-col rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]"
        >
          <span className="skel-bar h-5 w-24 rounded-full" />
          <div className="mt-5 grid gap-2.5">
            <span className="skel-bar h-5 w-4/5 rounded-full" />
            <span className="skel-bar h-4 w-1/2 rounded-full" />
          </div>
          <span className="skel-bar mt-auto h-12 w-full rounded-full" />
        </div>

        {/* Right column: Projects + Time Tracker */}
        <div className="fy-side">
          <div
            style={{ gridArea: "pr" }}
            className="fy-grow flex flex-col rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="skel-bar h-5 w-20 rounded-full" />
              <span className="skel-bar h-9 w-16 rounded-full" />
            </div>
            <div className="mt-4 grid gap-3.5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3.5">
                  <span className="skel-bar h-7 w-7 flex-none rounded-lg" />
                  <div className="grid flex-1 gap-1.5">
                    <span className="skel-bar h-3.5 w-3/4 rounded-full" />
                    <span className="skel-bar h-2.5 w-1/2 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{ gridArea: "tr" }}
            className="fy-swirl flex min-h-[156px] flex-col justify-between rounded-[20px] p-4 shadow-[var(--fy-shadow)]"
          >
            <span className="skel-bar h-4 w-28 rounded-full opacity-25" />
            <span className="skel-bar mx-auto mt-auto h-9 w-40 rounded-lg opacity-30" />
            <div className="mt-3 flex justify-center gap-3.5">
              <span className="skel-bar h-[50px] w-[50px] rounded-full opacity-30" />
              <span className="skel-bar h-[50px] w-[50px] rounded-full opacity-30" />
            </div>
          </div>
        </div>

        {/* Team Collaboration */}
        <div
          style={{ gridArea: "tm" }}
          className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="skel-bar h-5 w-40 rounded-full" />
            <span className="skel-bar h-9 w-28 rounded-full" />
          </div>
          <div className="mt-3 grid gap-2.5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2.5">
                <span className="skel-bar h-8 w-8 flex-none rounded-full" />
                <div className="grid flex-1 gap-1.5">
                  <span className="skel-bar h-3.5 w-1/3 rounded-full" />
                  <span className="skel-bar h-3 w-2/3 rounded-full" />
                </div>
                <span className="skel-bar h-5 w-16 flex-none rounded-md" />
              </div>
            ))}
          </div>
        </div>

        {/* Project Progress Gauge */}
        <div
          style={{ gridArea: "pg" }}
          className="flex flex-col justify-between rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]"
        >
          <span className="skel-bar h-5 w-36 rounded-full" />
          <div className="mx-auto my-3 flex flex-col items-center">
            <span className="skel-bar h-24 w-48 rounded-t-full" />
          </div>
          <div className="flex justify-center gap-4">
            <span className="skel-bar h-3.5 w-20 rounded-full" />
            <span className="skel-bar h-3.5 w-20 rounded-full" />
            <span className="skel-bar h-3.5 w-16 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TasksSkeleton() {
  const columns = [3, 2, 2, 3];
  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      aria-busy="true"
      aria-label="Loading tasks"
    >
      <span className="sr-only">Loading tasks</span>
      <HeaderSkeleton titleWidth="w-28" subWidth="w-80" actions={1} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex gap-1 rounded-full bg-card p-[5px] shadow-[var(--fy-shadow)]">
          {[52, 76, 92, 96].map((w, i) => (
            <span
              key={i}
              className="skel-bar h-10 rounded-full"
              style={{ width: w }}
            />
          ))}
        </div>
        <span className="skel-bar h-4 w-24 rounded-full" />
      </div>

      <div className="fy-kanban">
        {columns.map((count, colIdx) => (
          <section
            key={colIdx}
            className="flex min-h-[420px] min-w-0 flex-col rounded-[20px] bg-[color-mix(in_srgb,var(--card)_55%,transparent)] p-3.5 shadow-[inset_0_0_0_1px_var(--border)]"
          >
            <div className="flex items-center gap-2.5 px-1 pb-3 pt-1">
              <span className="skel-bar h-2.5 w-2.5 rounded-full" />
              <span className="skel-bar h-4 w-20 rounded-full" />
              <span className="skel-bar ml-auto h-6 w-7 rounded-full" />
            </div>
            <div className="grid content-start gap-3">
              {Array.from({ length: count }, (_, cardIdx) => (
                <div
                  key={cardIdx}
                  className="rounded-2xl bg-card px-3.5 pb-3 pt-3.5 shadow-[var(--fy-shadow)]"
                >
                  <div className="flex items-center gap-2">
                    <span className="skel-bar h-5 w-16 rounded-full" />
                    <span className="skel-bar h-4 w-12 rounded-full" />
                    <span className="skel-bar ml-auto h-6 w-6 rounded-lg" />
                  </div>
                  <span className="skel-bar mt-3 h-4 w-4/5 rounded-full" />
                  <span className="skel-bar mt-1.5 h-3.5 w-3/5 rounded-full" />
                  <span className="skel-bar mt-3 h-1.5 w-full rounded-full" />
                  <div className="mt-3 flex items-center justify-between">
                    <span className="skel-bar h-3.5 w-16 rounded-full" />
                    <span className="skel-bar h-7 w-7 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      aria-busy="true"
      aria-label="Loading calendar"
    >
      <span className="sr-only">Loading calendar</span>
      <HeaderSkeleton titleWidth="w-36" subWidth="w-80" actions={1} />

      <div className="fy-cal">
        <section
          style={{ gridArea: "month" }}
          className="flex flex-col rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="skel-bar h-7 w-44 rounded-lg" />
            <div className="flex gap-2">
              <span className="skel-bar h-10 w-10 rounded-full" />
              <span className="skel-bar h-10 w-10 rounded-full" />
            </div>
          </div>
          <div className="mb-2 mt-4 grid grid-cols-7 gap-1 md:gap-1.5">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className="skel-bar mx-auto h-3 w-8 rounded-full" />
            ))}
          </div>
          <div className="grid auto-rows-[52px] grid-cols-7 gap-1 md:auto-rows-[minmax(84px,1fr)] md:gap-1.5">
            {Array.from({ length: 35 }, (_, i) => (
              <div
                key={i}
                className="flex flex-col gap-1.5 rounded-[12px] bg-muted p-2 md:rounded-[14px]"
              >
                <span className="skel-bar h-6 w-6 rounded-full" />
                {i % 4 === 1 ? (
                  <span className="skel-bar hidden h-4 w-4/5 rounded-md md:block" />
                ) : null}
                {i % 7 === 3 ? (
                  <span className="skel-bar hidden h-4 w-3/5 rounded-md md:block" />
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section
          style={{ gridArea: "agenda" }}
          className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]"
        >
          <span className="skel-bar h-5 w-36 rounded-full" />
          <span className="skel-bar mt-1.5 h-3.5 w-24 rounded-full" />
          <div className="mt-4 grid gap-2.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="grid gap-1.5 rounded-[14px] bg-muted p-3"
              >
                <span className="skel-bar h-3.5 w-3/4 rounded-full" />
                <span className="skel-bar h-3 w-1/2 rounded-full" />
              </div>
            ))}
          </div>
        </section>

        <section
          style={{ gridArea: "next" }}
          className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]"
        >
          <span className="skel-bar h-5 w-28 rounded-full" />
          <div className="mt-4 grid gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="skel-bar h-10 w-10 flex-none rounded-xl" />
                <div className="grid flex-1 gap-1.5">
                  <span className="skel-bar h-3.5 w-4/5 rounded-full" />
                  <span className="skel-bar h-3 w-1/2 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading analytics"
    >
      <span className="sr-only">Loading analytics</span>
      <div className="flex flex-wrap items-end justify-between gap-4 px-1 sm:px-0">
        <div className="grid gap-2">
          <span className="skel-bar h-9 w-40 rounded-lg" />
          <span className="skel-bar h-4 w-72 max-w-full rounded-full" />
        </div>
        <div className="flex items-center gap-2.5">
          <span className="skel-bar h-11 w-44 rounded-full" />
          <span className="skel-bar h-11 w-32 rounded-full" />
        </div>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="fy-hero flex min-h-[132px] flex-col justify-between rounded-[20px] p-5">
          <span className="skel-bar h-4 w-28 rounded-full opacity-30" />
          <span className="skel-bar h-10 w-16 rounded-lg opacity-35" />
          <span className="skel-bar h-3 w-36 rounded-full opacity-25" />
        </div>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex min-h-[132px] flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
          >
            <span className="skel-bar h-4 w-28 rounded-full" />
            <span className="skel-bar h-10 w-16 rounded-lg" />
            <span className="skel-bar h-3 w-36 rounded-full" />
          </div>
        ))}
      </div>

      {/* Throughput chart + Top contributors */}
      <div className="grid gap-4 xl:grid-cols-12">
        <section className="flex flex-col rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <span className="skel-bar h-5 w-48 rounded-full" />
            <span className="skel-bar h-4 w-32 rounded-full" />
          </div>
          <div className="mt-6 grid h-[200px] grid-cols-7 items-end gap-3">
            {[45, 70, 52, 88, 60, 40, 76].map((h, i) => (
              <div
                key={i}
                className="flex h-full flex-col items-center justify-end gap-2"
              >
                <div className="flex h-full w-full items-end justify-center gap-1.5">
                  <span
                    className="skel-bar w-4 rounded-t-[8px] opacity-60 sm:w-5"
                    style={{ height: `${Math.max(20, h - 18)}%` }}
                  />
                  <span
                    className="skel-bar w-4 rounded-t-[8px] sm:w-5"
                    style={{ height: `${h}%` }}
                  />
                </div>
                <span className="skel-bar h-3 w-7 rounded-full" />
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
          <span className="skel-bar h-5 w-36 rounded-full" />
          <div className="mt-4 grid gap-4">
            {[84, 62, 48, 34].map((w, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="skel-bar h-9 w-9 flex-none rounded-full" />
                <div className="grid flex-1 gap-2">
                  <div className="flex justify-between">
                    <span className="skel-bar h-3.5 w-28 rounded-full" />
                    <span className="skel-bar h-3 w-14 rounded-full" />
                  </div>
                  <span
                    className="skel-bar h-1.5 rounded-full"
                    style={{ width: `${w}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 20-week heatmap */}
      <section className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="skel-bar h-5 w-44 rounded-full" />
          <span className="skel-bar h-3.5 w-60 rounded-full" />
        </div>
        <span className="skel-bar mt-4 block h-[108px] w-full rounded-[12px]" />
      </section>
    </div>
  );
}

export function DashboardTeamSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading team"
    >
      <span className="sr-only">Loading team</span>
      <HeaderSkeleton titleWidth="w-28" subWidth="w-56" actions={1} />

      <div className="flex flex-wrap gap-2">
        {[52, 96, 72, 48, 92].map((w, i) => (
          <span
            key={i}
            className="skel-bar h-9 rounded-full"
            style={{ width: w }}
          />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="grid gap-3.5 sm:grid-cols-2 xl:col-span-8">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="skel-bar h-11 w-11 flex-none rounded-full" />
                  <div className="grid gap-1.5">
                    <span className="skel-bar h-4 w-28 rounded-full" />
                    <span className="skel-bar h-3 w-20 rounded-full" />
                  </div>
                </div>
                <span className="skel-bar h-6 w-16 rounded-full" />
              </div>
              <span className="skel-bar mt-4 h-3.5 w-4/5 rounded-full" />
              <div className="mt-3.5 grid gap-1.5">
                <div className="flex justify-between">
                  <span className="skel-bar h-3 w-16 rounded-full" />
                  <span className="skel-bar h-3 w-14 rounded-full" />
                </div>
                <span className="skel-bar h-1.5 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>

        <aside className="flex flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-4">
          <div>
            <div className="flex items-center gap-3.5">
              <span className="skel-bar h-14 w-14 flex-none rounded-full" />
              <div className="grid gap-2">
                <span className="skel-bar h-5 w-32 rounded-full" />
                <span className="skel-bar h-3.5 w-24 rounded-full" />
              </div>
            </div>
            <div className="mt-5 grid gap-3.5 border-y border-border py-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex justify-between">
                  <span className="skel-bar h-3.5 w-20 rounded-full" />
                  <span className="skel-bar h-3.5 w-24 rounded-full" />
                </div>
              ))}
            </div>
            <span className="skel-bar mt-4 h-3 w-28 rounded-full" />
            <span className="skel-bar mt-2 h-12 w-full rounded-[14px]" />
          </div>
          <span className="skel-bar mt-6 h-10 w-full rounded-full" />
        </aside>
      </div>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      aria-busy="true"
      aria-label="Loading settings"
    >
      <span className="sr-only">Loading settings</span>
      <HeaderSkeleton titleWidth="w-36" subWidth="w-80" />

      <div className="fy-set">
        <div className="rounded-[20px] bg-card p-2.5 shadow-[var(--fy-shadow)]">
          <div className="grid grid-cols-3 gap-1 md:flex md:flex-col">
            {[0, 1, 2].map((i) => (
              <span key={i} className="skel-bar h-11 w-full rounded-full" />
            ))}
          </div>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-center gap-4">
            <span className="skel-bar h-16 w-16 flex-none rounded-full" />
            <div className="grid gap-2">
              <span className="skel-bar h-5 w-24 rounded-full" />
              <span className="skel-bar h-3.5 w-64 max-w-full rounded-full" />
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="grid gap-2">
                <span className="skel-bar h-3.5 w-20 rounded-full" />
                <span className="skel-bar h-12 w-full rounded-xl" />
              </div>
            ))}
            <div className="grid gap-2 sm:col-span-2">
              <span className="skel-bar h-3.5 w-12 rounded-full" />
              <span className="skel-bar h-24 w-full rounded-xl" />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <span className="skel-bar h-11 w-28 rounded-full" />
            <div className="flex gap-2.5">
              <span className="skel-bar h-11 w-24 rounded-full" />
              <span className="skel-bar h-11 w-32 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HelpSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading help center"
    >
      <span className="sr-only">Loading help center</span>
      <HeaderSkeleton titleWidth="w-44" subWidth="w-80" />

      <div className="flex flex-wrap gap-2">
        {[52, 112, 96, 108, 84].map((w, i) => (
          <span
            key={i}
            className="skel-bar h-9 rounded-full"
            style={{ width: w }}
          />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <section className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-8">
          <span className="skel-bar h-5 w-48 rounded-full" />
          <div className="mt-4 divide-y divide-border">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="grid gap-2 py-4 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-4">
                  <span className="skel-bar h-4 w-3/4 rounded-full" />
                  <span className="skel-bar h-4 w-4 flex-none rounded-md" />
                </div>
                {i === 0 ? (
                  <>
                    <span className="skel-bar h-3.5 w-full rounded-full" />
                    <span className="skel-bar h-3.5 w-4/5 rounded-full" />
                  </>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-4 xl:col-span-4">
          <section className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <span className="skel-bar h-5 w-40 rounded-full" />
            <div className="mt-4 grid gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between gap-3">
                  <span className="skel-bar h-3.5 w-3/5 rounded-full" />
                  <span className="skel-bar h-6 w-14 rounded-md" />
                </div>
              ))}
            </div>
          </section>

          <section className="fy-hero rounded-[20px] p-5">
            <span className="skel-bar h-5 w-28 rounded-full opacity-30" />
            <span className="skel-bar mt-2.5 h-3.5 w-full rounded-full opacity-25" />
            <span className="skel-bar mt-1.5 h-3.5 w-4/5 rounded-full opacity-25" />
            <div className="mt-4 flex gap-2.5">
              <span className="skel-bar h-10 w-32 rounded-full opacity-35" />
              <span className="skel-bar h-10 w-24 rounded-full opacity-25" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export function DashboardViewSkeleton({ view }: { view: FernlyView }) {
  switch (view) {
    case "tasks":
      return <TasksSkeleton />;
    case "calendar":
      return <CalendarSkeleton />;
    case "analytics":
      return <AnalyticsSkeleton />;
    case "team":
      return <DashboardTeamSkeleton />;
    case "settings":
      return <SettingsSkeleton />;
    case "help":
      return <HelpSkeleton />;
    case "dashboard":
    default:
      return <DashboardContentSkeleton />;
  }
}

export function ProjectsSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading projects"
    >
      <span className="sr-only">Loading projects</span>
      <HeaderSkeleton titleWidth="w-32" subWidth="w-72" actions={1} />

      <div className="grid gap-3.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="flex min-w-0 flex-1 items-start gap-3.5">
                <span className="skel-bar mt-0.5 h-7 w-7 flex-none rounded-lg" />
                <div className="grid min-w-0 flex-1 gap-2">
                  <span className="skel-bar h-5 w-48 rounded-full" />
                  <div className="flex flex-wrap gap-3">
                    <span className="skel-bar h-3.5 w-24 rounded-full" />
                    <span className="skel-bar h-3.5 w-28 rounded-full" />
                    <span className="skel-bar h-3.5 w-32 rounded-full" />
                  </div>
                  <span className="skel-bar mt-1 h-3.5 w-4/5 max-w-[520px] rounded-full" />
                </div>
              </div>
              <span className="skel-bar h-6 w-36 flex-none rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectDetailSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading project"
    >
      <span className="sr-only">Loading project</span>
      <div className="flex items-center gap-2">
        <span className="skel-bar h-8 w-24 rounded-full" />
        <span className="skel-bar h-4 w-32 rounded-full" />
      </div>

      <HeaderSkeleton titleWidth="w-60" subWidth="w-80" actions={1} />

      <div className="flex flex-wrap gap-2">
        {[120, 132, 160, 112].map((w, i) => (
          <span
            key={i}
            className="skel-bar h-8 rounded-full"
            style={{ width: w }}
          />
        ))}
      </div>

      {/* Milestones */}
      <div className="grid gap-3">
        <span className="skel-bar h-5 w-32 rounded-full" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex flex-col justify-between gap-3 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="skel-bar h-6 w-6 flex-none rounded-full" />
                  <div className="grid gap-1.5">
                    <span className="skel-bar h-4 w-32 rounded-full" />
                    <span className="skel-bar h-3 w-24 rounded-full" />
                  </div>
                </div>
                <span className="skel-bar h-6 w-16 rounded-full" />
              </div>
              <div className="flex justify-end border-t border-border pt-3">
                <span className="skel-bar h-8 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deliverable + file table */}
      <div className="grid gap-3">
        <span className="skel-bar h-5 w-32 rounded-full" />
        <div className="grid gap-4 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-start justify-between gap-3">
            <div className="grid gap-2">
              <span className="skel-bar h-5 w-48 rounded-full" />
              <span className="skel-bar h-3.5 w-72 max-w-full rounded-full" />
            </div>
            <span className="skel-bar h-6 w-24 rounded-full" />
          </div>
          <div className="overflow-hidden rounded-2xl border border-border">
            <div className="grid grid-cols-4 gap-4 bg-muted px-4 py-3">
              {[48, 56, 40, 56].map((w, i) => (
                <span
                  key={i}
                  className="skel-bar h-3 rounded-full"
                  style={{ width: w }}
                />
              ))}
            </div>
            {[0, 1].map((r) => (
              <div
                key={r}
                className="grid grid-cols-4 items-center gap-4 border-t border-border px-4 py-3.5"
              >
                <span className="skel-bar h-3.5 w-4/5 rounded-full" />
                <span className="skel-bar h-3.5 w-10 rounded-full" />
                <span className="skel-bar h-3.5 w-16 rounded-full" />
                <span className="skel-bar h-6 w-24 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ClientsSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading clients"
    >
      <span className="sr-only">Loading clients</span>
      <HeaderSkeleton titleWidth="w-28" subWidth="w-72" actions={1} />

      <div className="grid gap-3.5 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex flex-col justify-between gap-4 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="skel-bar h-11 w-11 flex-none rounded-full" />
                <div className="grid gap-1.5">
                  <span className="skel-bar h-4 w-32 rounded-full" />
                  <span className="skel-bar h-3 w-24 rounded-full" />
                </div>
              </div>
              <span className="skel-bar h-6 w-20 rounded-full" />
            </div>
            <div className="border-t border-border pt-3">
              <span className="skel-bar h-3.5 w-48 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      <span className="skel-bar h-16 w-full rounded-[20px]" />
    </div>
  );
}

export function ApprovalsSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading approvals"
    >
      <span className="sr-only">Loading approvals</span>
      <HeaderSkeleton titleWidth="w-36" subWidth="w-80" actions={1} />

      <div className="grid gap-3.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex flex-col gap-3.5 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="grid gap-2">
                <span className="skel-bar h-5 w-52 rounded-full" />
                <div className="flex gap-3">
                  <span className="skel-bar h-4 w-28 rounded-full" />
                  <span className="skel-bar h-5 w-36 rounded-full" />
                </div>
              </div>
              <span className="skel-bar h-6 w-24 rounded-full" />
            </div>
            <span className="skel-bar h-3.5 w-3/4 rounded-full" />
            <div className="flex gap-2.5 border-t border-border pt-3.5">
              <span className="skel-bar h-10 w-28 rounded-full" />
              <span className="skel-bar h-10 w-36 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InvoicesSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading invoices"
    >
      <span className="sr-only">Loading invoices</span>
      <HeaderSkeleton titleWidth="w-32" subWidth="w-80" />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="fy-hero flex min-h-[118px] flex-col justify-between rounded-[20px] p-5">
          <span className="skel-bar h-3.5 w-24 rounded-full opacity-30" />
          <span className="skel-bar h-8 w-28 rounded-lg opacity-35" />
          <span className="skel-bar h-3 w-28 rounded-full opacity-25" />
        </div>
        {[0, 1].map((i) => (
          <div
            key={i}
            className="flex min-h-[118px] flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
          >
            <span className="skel-bar h-3.5 w-24 rounded-full" />
            <span className="skel-bar h-8 w-28 rounded-lg" />
            <span className="skel-bar h-3 w-28 rounded-full" />
          </div>
        ))}
      </div>

      <div className="grid gap-3.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex flex-col gap-4 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="grid gap-2">
                <span className="skel-bar h-5 w-56 rounded-full" />
                <div className="flex flex-wrap gap-2.5">
                  <span className="skel-bar h-5 w-20 rounded-full" />
                  <span className="skel-bar h-4 w-24 rounded-full" />
                  <span className="skel-bar h-4 w-28 rounded-full" />
                </div>
              </div>
              <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                <span className="skel-bar h-6 w-24 rounded-lg" />
                <span className="skel-bar h-6 w-16 rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3.5">
              <span className="skel-bar h-3.5 w-64 max-w-full rounded-full" />
              <span className="skel-bar h-9 w-28 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BillingSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading billing"
    >
      <span className="sr-only">Loading billing and plan</span>
      <HeaderSkeleton titleWidth="w-52" subWidth="w-80" actions={1} />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="fy-hero flex min-h-[126px] flex-col justify-between rounded-[20px] p-5">
          <span className="skel-bar h-3.5 w-24 rounded-full opacity-30" />
          <span className="skel-bar h-9 w-20 rounded-lg opacity-35" />
          <span className="skel-bar h-3 w-28 rounded-full opacity-25" />
        </div>
        {[0, 1].map((i) => (
          <div
            key={i}
            className="flex min-h-[126px] flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
          >
            <span className="skel-bar h-3.5 w-24 rounded-full" />
            <span className="skel-bar h-9 w-20 rounded-lg" />
            <span className="skel-bar h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid flex-1 gap-2">
            <span className="skel-bar h-5 w-44 rounded-full" />
            <span className="skel-bar h-3.5 w-full max-w-[540px] rounded-full" />
            <span className="skel-bar h-3.5 w-4/5 max-w-[440px] rounded-full" />
          </div>
          <span className="skel-bar h-7 w-24 rounded-full" />
        </div>
        <div className="border-t border-border pt-4">
          <span className="skel-bar h-11 w-40 rounded-full" />
        </div>
      </div>

      <span className="skel-bar h-12 w-full rounded-2xl" />
    </div>
  );
}

export function PortalTeamSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading team and invites"
    >
      <span className="sr-only">Loading team and invites</span>
      <HeaderSkeleton titleWidth="w-52" subWidth="w-80" actions={1} />

      <div className="grid gap-3">
        <span className="skel-bar h-5 w-28 rounded-full" />
        <div className="grid gap-3.5 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
            >
              <div className="flex items-center gap-3">
                <span className="skel-bar h-[42px] w-[42px] flex-none rounded-full" />
                <div className="grid gap-1.5">
                  <span className="skel-bar h-4 w-28 rounded-full" />
                  <span className="skel-bar h-3 w-40 rounded-full" />
                </div>
              </div>
              <span className="skel-bar h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      <span className="skel-bar h-16 w-full rounded-[20px]" />

      <div className="overflow-hidden rounded-[20px] bg-card shadow-[var(--fy-shadow)]">
        <div className="grid grid-cols-5 gap-4 bg-muted px-5 py-3">
          {[56, 40, 48, 56, 56].map((w, i) => (
            <span
              key={i}
              className="skel-bar h-3 rounded-full"
              style={{ width: w }}
            />
          ))}
        </div>
        {[0, 1].map((r) => (
          <div
            key={r}
            className="grid grid-cols-5 items-center gap-4 border-t border-border px-5 py-3.5"
          >
            <span className="skel-bar h-3.5 w-4/5 rounded-full" />
            <span className="skel-bar h-3.5 w-16 rounded-full" />
            <span className="skel-bar h-6 w-16 rounded-full" />
            <span className="skel-bar h-3.5 w-20 rounded-full" />
            <span className="skel-bar ml-auto h-7 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ActivitySkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading activity"
    >
      <span className="sr-only">Loading activity</span>
      <HeaderSkeleton titleWidth="w-32" subWidth="w-80" actions={1} />

      <div className="rounded-[20px] bg-card p-3 shadow-[var(--fy-shadow)]">
        <div className="divide-y divide-border">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex flex-col gap-3 px-2 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-3"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="skel-bar h-[38px] w-[38px] flex-none rounded-full" />
                <div className="grid flex-1 gap-1.5">
                  <span className="skel-bar h-4 w-3/4 rounded-full" />
                  <span className="skel-bar h-3 w-44 rounded-full" />
                </div>
              </div>
              <span className="skel-bar h-6 w-24 flex-none rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
