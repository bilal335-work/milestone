export default function DashboardSkeleton() {
  return (
    <div
      className="flex min-h-[100dvh] w-full gap-[14px] bg-[#e9ebe9] p-2.5 sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden"
      aria-busy="true"
    >
      <span className="sr-only">Loading dashboard</span>

      {/* Left Sidebar Skeleton */}
      <aside
        aria-hidden="true"
        className="hidden h-full w-[228px] flex-none flex-col rounded-[26px] bg-[#f5f6f5] pb-[18px] pt-[20px] lg:flex xl:w-[252px]"
      >
        <div className="flex items-center justify-between gap-2 px-5">
          <div className="flex items-center gap-2.5">
            <span className="skel-bar h-9 w-9 rounded-xl" />
            <span className="skel-bar h-5 w-24 rounded-full" />
          </div>
          <span className="skel-bar h-9 w-9 rounded-xl" />
        </div>

        <div className="mt-7 grid gap-5 px-6">
          <div className="grid gap-3">
            <span className="skel-bar h-3 w-12 rounded-full" />
            {[82, 64, 74, 70, 56].map((w, i) => (
              <div key={i} className="flex items-center gap-3.5 py-1">
                <span className="skel-bar h-5 w-5 rounded-md" />
                <span
                  className="skel-bar h-3.5 rounded-full"
                  style={{ width: `${w}%` }}
                />
              </div>
            ))}
          </div>
          <div className="grid gap-3">
            <span className="skel-bar h-3 w-16 rounded-full" />
            {[68, 48].map((w, i) => (
              <div key={i} className="flex items-center gap-3.5 py-1">
                <span className="skel-bar h-5 w-5 rounded-md" />
                <span
                  className="skel-bar h-3.5 rounded-full"
                  style={{ width: `${w}%` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Sprint Promo Skeleton */}
        <div className="mx-4 mt-auto rounded-[20px] bg-[#122b1e] p-4">
          <span className="skel-bar block h-6 w-6 rounded-full opacity-25" />
          <span className="skel-bar mt-3 block h-4 w-3/4 rounded-full opacity-25" />
          <span className="skel-bar mt-2 block h-3 w-1/2 rounded-full opacity-20" />
          <span className="skel-bar mt-3 block h-1.5 w-full rounded-full opacity-20" />
          <span className="skel-bar mt-4 block h-9 w-full rounded-full opacity-25" />
        </div>
      </aside>

      {/* Main Column */}
      <div
        aria-hidden="true"
        className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0"
      >
        {/* Topbar Skeleton */}
        <header className="flex items-center gap-3 rounded-[26px] bg-[#f5f6f5] px-4 py-3">
          <span className="skel-bar h-11 w-full max-w-[380px] rounded-full sm:h-12" />
          <div className="ml-auto flex items-center gap-3">
            <span className="skel-bar h-11 w-11 rounded-full sm:h-12 sm:w-12" />
            <div className="hidden items-center gap-3 sm:flex">
              <span className="skel-bar h-11 w-11 rounded-full" />
              <div className="hidden gap-1.5 xl:grid">
                <span className="skel-bar h-3.5 w-28 rounded-full" />
                <span className="skel-bar h-3 w-36 rounded-full" />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Surface */}
        <main className="flex min-w-0 flex-1 flex-col rounded-[26px] bg-[#f5f6f5] px-4 pb-5 pt-4 sm:px-[20px] lg:min-h-0 lg:overflow-hidden">
          {/* Header Row */}
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div className="grid gap-2">
              <span className="skel-bar h-9 w-48 rounded-lg" />
              <span className="skel-bar h-4 w-72 max-w-full rounded-full" />
            </div>
            <div className="flex gap-3">
              <span className="skel-bar h-12 w-36 rounded-full" />
              <span className="skel-bar h-12 w-36 rounded-full" />
            </div>
          </div>

          {/* 12-Column Fernly Bento Skeleton */}
          <div className="grid flex-1 grid-cols-12 gap-4">
            {/* Row 1: 4 Stat Cards */}
            <div className="col-span-6 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-[#164a30] p-5 xl:col-span-3">
              <div className="flex items-center justify-between">
                <span className="skel-bar h-4 w-28 rounded-full opacity-30" />
                <span className="skel-bar h-9 w-9 rounded-full opacity-30" />
              </div>
              <span className="skel-bar h-11 w-16 rounded-lg opacity-35" />
              <span className="skel-bar h-3 w-36 rounded-full opacity-25" />
            </div>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="col-span-6 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-[#fdfdfc] p-5 xl:col-span-3"
              >
                <div className="flex items-center justify-between">
                  <span className="skel-bar h-4 w-28 rounded-full" />
                  <span className="skel-bar h-9 w-9 rounded-full" />
                </div>
                <span className="skel-bar h-11 w-14 rounded-lg" />
                <span className="skel-bar h-3 w-32 rounded-full" />
              </div>
            ))}

            {/* Row 2 Left (6 cols): Project Analytics 7 Capsule Bars */}
            <div className="col-span-12 flex flex-col rounded-[20px] bg-[#fdfdfc] p-5 xl:col-span-6">
              <span className="skel-bar h-5 w-36 rounded-full" />
              <div className="mt-4 grid min-h-[184px] flex-1 grid-cols-7 items-end gap-3 sm:gap-4">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="flex h-full flex-col items-center justify-end gap-2"
                  >
                    <span className="skel-bar h-full w-full max-w-[68px] rounded-[22px]" />
                    <span className="skel-bar h-3 w-3 rounded-full" />
                  </div>
                ))}
              </div>
            </div>

            {/* Row 2 Middle (3 cols): Reminders */}
            <div className="col-span-12 flex flex-col justify-between rounded-[20px] bg-[#fdfdfc] p-5 md:col-span-6 xl:col-span-3">
              <span className="skel-bar h-5 w-24 rounded-full" />
              <div className="my-4 grid gap-2.5">
                <span className="skel-bar h-5 w-4/5 rounded-full" />
                <span className="skel-bar h-4 w-3/5 rounded-full" />
              </div>
              <span className="skel-bar h-12 w-full rounded-full" />
            </div>

            {/* Right Sidebar Stack (3 cols, spans 2 rows): Projects + Time Tracker */}
            <div className="col-span-12 flex flex-col gap-4 md:col-span-6 xl:col-span-3 xl:row-span-2">
              <div className="flex flex-1 flex-col rounded-[20px] bg-[#fdfdfc] p-5">
                <div className="flex items-center justify-between">
                  <span className="skel-bar h-5 w-20 rounded-full" />
                  <span className="skel-bar h-8 w-16 rounded-full" />
                </div>
                <div className="mt-4 grid gap-3.5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="skel-bar h-7 w-7 rounded-lg" />
                      <div className="grid flex-1 gap-1.5">
                        <span className="skel-bar h-3.5 w-3/4 rounded-full" />
                        <span className="skel-bar h-2.5 w-1/2 rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex min-h-[180px] flex-col justify-between rounded-[20px] bg-[#122b1e] p-5">
                <span className="skel-bar h-4 w-28 rounded-full opacity-25" />
                <span className="skel-bar mx-auto h-10 w-40 rounded-lg opacity-30" />
                <div className="flex justify-center gap-3.5">
                  <span className="skel-bar h-12 w-12 rounded-full opacity-30" />
                  <span className="skel-bar h-12 w-12 rounded-full opacity-30" />
                </div>
              </div>
            </div>

            {/* Row 3 Left (5 cols): Team Collaboration */}
            <div className="col-span-12 flex flex-col rounded-[20px] bg-[#fdfdfc] p-5 xl:col-span-5">
              <div className="flex items-center justify-between">
                <span className="skel-bar h-5 w-40 rounded-full" />
                <span className="skel-bar h-8 w-28 rounded-full" />
              </div>
              <div className="mt-4 grid gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="skel-bar h-10 w-10 rounded-full" />
                    <div className="grid flex-1 gap-1.5">
                      <span className="skel-bar h-3.5 w-1/3 rounded-full" />
                      <span className="skel-bar h-3 w-2/3 rounded-full" />
                    </div>
                    <span className="skel-bar h-5 w-16 rounded-md" />
                  </div>
                ))}
              </div>
            </div>

            {/* Row 3 Middle (4 cols): Project Progress */}
            <div className="col-span-12 flex flex-col justify-between rounded-[20px] bg-[#fdfdfc] p-5 xl:col-span-4">
              <span className="skel-bar h-5 w-36 rounded-full" />
              <div className="mx-auto my-3 flex flex-col items-center">
                <span className="skel-bar h-28 w-52 rounded-t-full" />
              </div>
              <div className="flex justify-center gap-4">
                <span className="skel-bar h-3.5 w-20 rounded-full" />
                <span className="skel-bar h-3.5 w-20 rounded-full" />
                <span className="skel-bar h-3.5 w-16 rounded-full" />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
