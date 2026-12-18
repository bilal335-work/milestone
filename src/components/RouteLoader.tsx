"use client";

export default function RouteLoader({ label }: { label?: string }) {
  return (
    <div
      role="status"
      aria-label={label ?? "Loading"}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white"
    >
      <svg
        viewBox="0 0 32 32"
        className="h-11 w-11 text-[#1d7347]"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3.5" y="3.5" width="25" height="25" rx="8.5" />
        <path d="M16 23.5v-9" />
        <path d="M16 16c0-4.2 2.9-6.9 7-6.9 0 4.2-2.9 6.9-7 6.9Z" />
        <path d="M16 19c0-3.3-2.3-5.4-5.6-5.4 0 3.3 2.3 5.4 5.6 5.4Z" />
      </svg>

      <div className="mt-5 h-[2.5px] w-28 overflow-hidden rounded-full bg-[#e4ece7]">
        <div
          className="h-full w-1/2 rounded-full bg-[#1d7347]"
          style={{
            animation: "ms-loader-slide 1s ease-in-out infinite",
          }}
        />
      </div>

      <style jsx>{`
        @keyframes ms-loader-slide {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(220%);
          }
        }
      `}</style>
    </div>
  );
}
