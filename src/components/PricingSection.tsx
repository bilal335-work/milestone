import Link from "next/link";
import {
  Building2,
  CalendarDays,
  ChevronRight,
  Clock,
  FileCheck2,
  FolderKanban,
  Globe,
  KeyRound,
  Lock,
  Mail,
  Palette,
  ScrollText,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { PLANS } from "@/lib/domain";

interface TierFeature {
  icon: LucideIcon;
  label: string;
}

interface PricingTier {
  id: string;
  name: string;
  badge?: string;
  subtitle: string;
  price: string;
  unit: string;
  lead?: string;
  features: TierFeature[];
  ctaLabel: string;
  ctaHref: string;
  highlighted?: boolean;
}

const TIERS: PricingTier[] = [
  {
    id: "free",
    name: PLANS.free.name,
    subtitle: "Ideal for solo freelancers getting started.",
    price: "$0",
    unit: "/ month",
    features: [
      {
        icon: FolderKanban,
        label: `Up to ${PLANS.free.maxProjects} active projects & ${PLANS.free.maxClients} clients`,
      },
      { icon: ShieldCheck, label: "Scoped client portal logins" },
      { icon: FileCheck2, label: "Dated deliverable approvals" },
      { icon: Lock, label: "Payment-gated final zips" },
      { icon: CalendarDays, label: "Shared milestone calendar" },
      { icon: KeyRound, label: "Single-use 7-day invite links" },
    ],
    ctaLabel: "Start Free",
    ctaHref: "/signup",
  },
  {
    id: "pro",
    name: PLANS.pro.name,
    badge: "Most Popular",
    subtitle: "Ideal for growing studios and client teams.",
    price: "$19",
    unit: "/ month",
    lead: "Everything in Free, plus:",
    features: [
      {
        icon: Users,
        label: `Up to ${PLANS.pro.maxProjects} active projects & ${PLANS.pro.maxClients} clients`,
      },
      { icon: Mail, label: "Priority email support" },
      { icon: Clock, label: "24hr response guarantee" },
      { icon: Palette, label: "Custom studio accent & branding" },
      { icon: ScrollText, label: "Full searchable audit logs" },
      { icon: Sparkles, label: "Unlimited team member seats" },
    ],
    ctaLabel: "Choose Pro",
    ctaHref: "/login",
    highlighted: true,
  },
  {
    id: "agency",
    name: "Agency",
    subtitle: "For larger agencies with custom delivery needs.",
    price: "$49+",
    unit: "/ month",
    lead: "Everything in Pro, plus:",
    features: [
      { icon: UserCheck, label: "Dedicated onboarding specialist" },
      { icon: Globe, label: "Custom portal subdomain" },
      { icon: Building2, label: "Multi-brand client workspaces" },
      { icon: Zap, label: "No active project limits" },
      { icon: ShieldCheck, label: "Custom data retention rules" },
      { icon: KeyRound, label: "Negotiated volume seat pricing" },
    ],
    ctaLabel: "Choose Agency",
    ctaHref: "/signup",
  },
];

export default function PricingSection() {
  return (
    <section
      id="pricing"
      className="relative overflow-hidden rounded-[28px] border border-[#173b28] bg-[#07170f] text-[#f2f8f4] shadow-[0_24px_60px_-28px_rgba(7,23,15,0.7)]"
    >
      {/* Subtle forest glow at top */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56"
        style={{
          background:
            "radial-gradient(60% 90% at 50% 0%, rgba(29, 115, 71, 0.24), transparent 72%)",
        }}
      />

      {/* Centered Header */}
      <div className="relative z-10 px-6 pb-12 pt-14 text-center sm:px-10 sm:pt-16">
        <h2 className="font-[family-name:var(--font-display)] text-[32px] font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-[40px]">
          Plans that fit every studio
        </h2>
        <p className="mx-auto mt-3 max-w-[54ch] text-[15px] leading-[1.6] text-[#9eb7a8]">
          Clear pricing enforced on the server, starting free so you can test
          the whole workflow before paying a cent.
        </p>
      </div>

      {/* 3-Column Architectural Grid with Crisp Hairline Dividers */}
      <div className="relative z-10 grid grid-cols-1 divide-y divide-white/10 border-t border-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        {TIERS.map((tier) => (
          <div
            key={tier.id}
            className={`flex flex-col justify-between p-8 sm:p-9 ${
              tier.highlighted ? "bg-white/[0.035]" : "bg-transparent"
            }`}
          >
            <div>
              {/* Tier Name + Optional Badge */}
              <div className="flex items-center gap-3">
                <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-white">
                  {tier.name}
                </h3>
                {tier.badge ? (
                  <span className="inline-flex items-center rounded-full border border-[#34a86c]/55 bg-[#1d7347]/20 px-2.5 py-0.5 text-[11.5px] font-medium text-[#9ce5bc]">
                    {tier.badge}
                  </span>
                ) : null}
              </div>

              <p className="mt-2 min-h-[42px] text-[13.5px] leading-[1.55] text-[#8fa999]">
                {tier.subtitle}
              </p>

              {/* Price */}
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-[family-name:var(--font-display)] text-[40px] font-bold leading-none tracking-[-0.03em] text-white">
                  {tier.price}
                </span>
                <span className="text-[13.5px] text-[#8fa999]">
                  {tier.unit}
                </span>
              </div>

              {/* Optional Lead Line */}
              <div className="mt-7">
                {tier.lead ? (
                  <p className="mb-4 text-[13px] font-medium text-[#8fa999]">
                    {tier.lead}
                  </p>
                ) : null}

                {/* Icon Feature List */}
                <ul className="grid gap-3.5 text-[13.5px] text-[#d7e6dd]">
                  {tier.features.map((feat) => {
                    const Icon = feat.icon;
                    return (
                      <li key={feat.label} className="flex items-start gap-3">
                        <Icon
                          className="mt-0.5 h-4 w-4 flex-none text-[#78b895]"
                          strokeWidth={1.8}
                        />
                        <span className="leading-[1.45]">{feat.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Bottom Full-Width Pill Button with Right Chevron */}
            <Link
              href={tier.ctaHref}
              className={`mt-10 inline-flex h-11 w-full items-center justify-between rounded-full px-5 text-[14px] font-semibold no-underline transition-colors ${
                tier.highlighted
                  ? "bg-[#1d7347] text-white shadow-[0_10px_24px_-10px_rgba(29,115,71,0.8)] hover:bg-[#238854] hover:text-white"
                  : "border border-white/15 bg-white/[0.03] text-[#e5efe9] hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              <span>{tier.ctaLabel}</span>
              <ChevronRight className="h-4 w-4 opacity-80" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
