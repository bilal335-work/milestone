import Link from "next/link";
import {
  CheckCircle2,
  Lock,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";

const STIPPLE_OVERLAY =
  "radial-gradient(circle, currentColor 1px, transparent 1.2px)";

const CARDS = [
  {
    id: "scoped",
    title: "Scoped Portal",
    icon: ShieldCheck,
    body: "Clients only see their own projects, milestones, and invoices. Every other account stays hidden.",
    bg: "bg-[#d7f3e2]",
    text: "text-[#0e2a1b]",
    bodyText: "text-[#173d28]",
    iconColor: "text-[#145c38]",
    stipple: "text-[#0e2a1b]/15",
    cardBorder: "border-[#dce4de]",
    cardShadow: "shadow-[0_6px_24px_-14px_rgba(19,26,21,0.12)]",
    screenshot: "/screenshots/mobile-dashboard.png?v=3",
    alt: "Scoped client portal mobile dashboard view",
  },
  {
    id: "reviews",
    title: "Draft Reviews",
    icon: MessageSquare,
    body: "Clients comment directly on drafts and request changes without digging through email threads.",
    bg: "bg-[#e6efe8]",
    text: "text-[#131a15]",
    bodyText: "text-[#2c3b32]",
    iconColor: "text-[#1d7347]",
    stipple: "text-[#131a15]/12",
    cardBorder: "border-[#dce4de]",
    cardShadow: "shadow-[0_6px_24px_-14px_rgba(19,26,21,0.12)]",
    screenshot: "/screenshots/mobile-tasks.png?v=3",
    alt: "Mobile Kanban review stages and client feedback",
  },
  {
    id: "signoffs",
    title: "Dated Sign-offs",
    icon: CheckCircle2,
    body: "Approvals lock in with a timestamp and actor name, so nobody argues over what was signed off.",
    bg: "bg-[#bfe8d1]",
    text: "text-[#0d2619]",
    bodyText: "text-[#153b27]",
    iconColor: "text-[#125634]",
    stipple: "text-[#0d2619]/15",
    cardBorder: "border-[#dce4de]",
    cardShadow: "shadow-[0_6px_24px_-14px_rgba(19,26,21,0.12)]",
    screenshot: "/screenshots/mobile-calendar.png?v=3",
    alt: "Mobile calendar milestones and dated sign-off log",
  },
  {
    id: "gate",
    title: "Payment Gate",
    icon: Lock,
    body: "Final zips stay locked until the linked invoice clears. Once paid, the download opens right away.",
    bg: "bg-[#14422b]",
    text: "text-[#f2f8f4]",
    bodyText: "text-[#d4ebdd]",
    iconColor: "text-[#8be0b0]",
    stipple: "text-white/15",
    cardBorder: "border-[#1a4730]",
    cardShadow: "shadow-[0_12px_30px_-14px_rgba(11,36,24,0.45)]",
    screenshot: "/screenshots/mobile-settings.png?v=3",
    alt: "Mobile workspace controls and payment gate settings",
  },
] as const;

export default function ClientPortalShowcase() {
  return (
    <section id="client-portal" className="py-20">
      {/* Header Row — two-tone headline + solid green button (no arrow) */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-[family-name:var(--font-display)] text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] sm:text-[40px]">
          <span className="text-[#727d76]">See what clients get</span>{" "}
          <span className="text-[#131a15]">in Milestone</span>
        </h2>

        <Link
          href="/login"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-[#1d7347] px-5 text-[14px] font-semibold text-white no-underline shadow-[0_6px_18px_-6px_rgba(29,115,71,0.45)] transition-colors hover:bg-[#165c38] hover:text-white"
        >
          Open live portal
        </Link>
      </div>

      {/* 4 Tall Split Cards in One Row — exact 372:720 aspect ratio so full mobile UI shows without cropping */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.id}
              className={`group flex flex-col overflow-hidden rounded-[14px] border bg-white transition-transform duration-300 ease-out hover:-translate-y-1 ${card.cardBorder} ${card.cardShadow}`}
            >
              <div
                className={`relative flex min-h-[192px] flex-col p-5 ${card.bg} ${card.text}`}
              >
                <div className="flex items-center gap-2 text-[15px] font-bold tracking-[-0.02em]">
                  <Icon
                    className={`h-[18px] w-[18px] ${card.iconColor}`}
                    strokeWidth={2.2}
                  />
                  <span>{card.title}</span>
                </div>
                <p
                  className={`mt-5 text-[14px] font-medium leading-[1.55] ${card.bodyText}`}
                >
                  {card.body}
                </p>
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-3.5 ${card.stipple}`}
                  style={{
                    backgroundImage: STIPPLE_OVERLAY,
                    backgroundSize: "4px 4px",
                    maskImage: "linear-gradient(to bottom, transparent, black)",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, transparent, black)",
                  }}
                />
              </div>

              <div className="relative aspect-[390/720] w-full overflow-hidden bg-[#f5f6f5]">
                <img
                  src={card.screenshot}
                  alt={card.alt}
                  className="block h-full w-full object-contain object-top transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
