export function BrandMark({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 22V16.5h5.5v-5H13v-5h5.5V22H2Z" fill="currentColor" />
      <rect x="18" y="1.5" width="4.5" height="4.5" fill="var(--accent, #c23a17)" />
    </svg>
  );
}

export function LockIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="7"
        width="10"
        height="7"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function UnlockIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="7"
        width="10"
        height="7"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M5.5 7V5a2.5 2.5 0 0 1 4.7-1.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function CheckIcon({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export type NavIconName =
  | "dashboard"
  | "projects"
  | "approvals"
  | "activity"
  | "invoices"
  | "billing"
  | "clients"
  | "team";

export function NavIcon({
  name,
  size = 16,
}: {
  name: NavIconName;
  size?: number;
}) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 18 18",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...props}>
          <rect x="2.5" y="2.5" width="5.2" height="5.2" rx="1.2" />
          <rect x="10.3" y="2.5" width="5.2" height="5.2" rx="1.2" />
          <rect x="2.5" y="10.3" width="5.2" height="5.2" rx="1.2" />
          <rect x="10.3" y="10.3" width="5.2" height="5.2" rx="1.2" />
        </svg>
      );
    case "projects":
      return (
        <svg {...props}>
          <path d="M2.5 5.2A1.7 1.7 0 0 1 4.2 3.5h3l1.5 1.8h5.1a1.7 1.7 0 0 1 1.7 1.7v6.3a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7V5.2Z" />
        </svg>
      );
    case "approvals":
      return (
        <svg {...props}>
          <circle cx="9" cy="9" r="6.5" />
          <path d="m6.3 9.2 1.8 1.8 3.7-3.9" />
        </svg>
      );
    case "activity":
      return (
        <svg {...props}>
          <path d="M2.5 9.5h3l2-4.5 3 8 2-3.5h3" />
        </svg>
      );
    case "invoices":
      return (
        <svg {...props}>
          <path d="M4 2.5h10v13l-2-1.3-1.5 1.3L9 14.2l-1.5 1.3L6 14.2 4 15.5v-13Z" />
          <path d="M6.5 6.5h5M6.5 9.5h3.5" />
        </svg>
      );
    case "billing":
      return (
        <svg {...props}>
          <rect x="2.5" y="4" width="13" height="10" rx="1.8" />
          <path d="M2.5 7.5h13" />
        </svg>
      );
    case "clients":
      return (
        <svg {...props}>
          <path d="M3.5 15.5V4.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v11" />
          <path d="M10.5 7.5h3a1 1 0 0 1 1 1v7" />
          <path d="M2.2 15.5h13.6" />
        </svg>
      );
    case "team":
      return (
        <svg {...props}>
          <circle cx="7" cy="6.2" r="2.3" />
          <path d="M2.8 14.5a4.2 4.2 0 0 1 8.4 0" />
          <circle cx="12.6" cy="7" r="1.7" />
          <path d="M12.2 10.6a3.2 3.2 0 0 1 3 3.9" />
        </svg>
      );
  }
}

export function CalendarIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="3.5" width="13" height="12" rx="1.8" />
      <path d="M6 2v2.5M12 2v2.5M2.5 7.5h13" />
    </svg>
  );
}

export function BellIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13.5 7.5a4.5 4.5 0 1 0-9 0c0 3.5-1.5 4.8-1.5 4.8h12s-1.5-1.3-1.5-4.8Z" />
      <path d="M7.6 14.8a1.6 1.6 0 0 0 2.8 0" />
    </svg>
  );
}
