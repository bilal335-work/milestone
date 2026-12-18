import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Check,
  FileArchive,
  FileCheck2,
  KeyRound,
  Lock,
  Receipt,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

const CARD_TOP_LINK_CLASS =
  "grid h-8 w-8 flex-none place-items-center rounded-[10px] border border-[#dce4de] bg-white text-[#1d7347] transition-colors hover:border-[#1d7347]/40 hover:bg-[#edf7f1]";

export default function SecurityBento() {
  return (
    <section id="security" className="py-20">
      {/* Header Row: Left eyebrow + 2-line display title, Right summary paragraph (matches reference) */}
      <div className="grid items-end gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-[13px] font-semibold tracking-[0.02em] text-[#1d7347]">
            Security &amp; architecture
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-[#131a15] sm:text-[42px]">
            Enforced on the server,
            <br />
            never just hidden in the UI
          </h2>
        </div>

        <p className="text-[15.5px] leading-[1.6] text-[#526158] lg:col-span-5 lg:pb-1">
          Every tenant query, review transition, invite token, and final file
          download is verified on the server before a single byte leaves the
          database.
        </p>
      </div>

      {/* Top Row: 3 Equal Cards */}
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Card 1: Dark Forest-Green Hero Card (Tenant & Client Isolation Flow) */}
        <article
          className="relative flex flex-col justify-between overflow-hidden rounded-[22px] p-6 text-white shadow-[0_18px_40px_-20px_rgba(11,36,24,0.65)]"
          style={{
            background:
              "radial-gradient(75% 65% at 85% 20%, rgba(74, 180, 122, 0.55), transparent 65%), radial-gradient(65% 60% at 15% 85%, rgba(20, 92, 56, 0.7), transparent 65%), linear-gradient(150deg, #091d13 0%, #103623 55%, #165033 100%)",
          }}
        >
          {/* Subtle dot grid texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(255,255,255,0.55) 1px, transparent 1.2px)",
              backgroundSize: "10px 10px",
            }}
          />

          {/* Top-right arrow icon */}
          <Link
            href="/login"
            aria-label="Inspect scoped portal"
            className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-[10px] bg-white/95 text-[#14422b] no-underline shadow-sm transition-transform hover:scale-105"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          {/* Visual Flow Diagram */}
          <div className="relative z-10 flex flex-col items-center pb-5 pt-4">
            {/* 4 small source tiles */}
            <div className="flex items-center gap-2.5">
              {[
                { icon: Building2, label: "Org" },
                { icon: Users, label: "Client" },
                { icon: KeyRound, label: "Session" },
                { icon: Shield, label: "Role" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <span
                    key={item.label}
                    className="grid h-10 w-10 place-items-center rounded-[11px] bg-white text-[#144d31] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45)]"
                    title={item.label}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
                  </span>
                );
              })}
            </div>

            {/* Converging connector lines */}
            <svg
              viewBox="0 0 200 28"
              className="h-7 w-44 text-white/35"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M25 0 C25 14, 100 12, 100 28 M75 0 C75 14, 100 12, 100 28 M125 0 C125 14, 100 12, 100 28 M175 0 C175 14, 100 12, 100 28"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>

            <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11.5px] font-medium text-[#dcf2e4] backdrop-blur-sm">
              organisationId + clientId check
            </span>

            <div className="h-3 w-px bg-white/30" aria-hidden="true" />

            <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11.5px] font-medium text-[#dcf2e4] backdrop-blur-sm">
              Server route guard
            </span>

            <div className="h-3 w-px bg-white/30" aria-hidden="true" />

            {/* White result card */}
            <div className="w-full max-w-[236px] rounded-[14px] bg-white p-3 text-[#131a15] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.45)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#e3f4ea] text-[11px] font-bold text-[#145c38]">
                    NS
                  </span>
                  <div className="leading-tight">
                    <p className="text-[12px] font-semibold text-[#131a15]">
                      Nordic Studio
                    </p>
                    <p className="text-[10.5px] text-[#647268]">
                      Client portal
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f5ea] px-2 py-0.5 text-[10px] font-semibold text-[#15623b]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1d7347]" />
                  Scoped
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-[#ebf0ec] pt-2 text-[10.5px] text-[#526158]">
                <span>Other orgs: 404</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#131a15]">
                  Verified
                  <Check className="h-3 w-3 text-[#1d7347]" strokeWidth={2.5} />
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-3">
            <h3 className="text-[17.5px] font-semibold tracking-[-0.02em] text-white">
              Scoped client logins
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-[#cde6d6]">
              Every tenant table carries an organisationId, and client users are
              scoped again by clientId on the server. Guessing another
              client&apos;s URL returns 404.
            </p>
          </div>
        </article>

        {/* Card 2: Crisp White Card (Live Audit Event Stream) */}
        <article className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#e3e7e4] bg-white p-6 shadow-[0_8px_28px_-18px_rgba(19,26,21,0.14)]">
          <Link
            href="/login"
            aria-label="Inspect audit log"
            className={`absolute right-4 top-4 z-10 no-underline ${CARD_TOP_LINK_CLASS}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          {/* Mini Live Events Table */}
          <div className="relative mb-5 overflow-hidden rounded-[14px] border border-[#e7ece8] bg-[#fafbfa] p-3.5">
            <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#131a15]">
              <span>Audit log</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1d7347]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1d7347]" />
                Live
              </span>
            </div>

            <div className="mt-3 grid grid-cols-[1.5fr_0.75fr_0.75fr] gap-2 border-b border-[#e7ece8] pb-1.5 text-[10.5px] font-medium text-[#7b877f]">
              <span>Event</span>
              <span>Actor</span>
              <span className="text-right">Status</span>
            </div>

            <div className="divide-y divide-[#eef2ef] text-[11.5px]">
              {[
                {
                  dot: "bg-[#1d7347]",
                  event: "Deliverable approved",
                  actor: "Client",
                  status: "Logged",
                },
                {
                  dot: "bg-[#d98a1b]",
                  event: "Invite link issued",
                  actor: "Owner",
                  status: "7d TTL",
                },
                {
                  dot: "bg-[#2ea062]",
                  event: "Invoice #1042 paid",
                  actor: "Client",
                  status: "$1,200",
                },
                {
                  dot: "bg-[#145c38]",
                  event: "Final zip unlocked",
                  actor: "Server",
                  status: "200 OK",
                },
              ].map((row) => (
                <div
                  key={row.event}
                  className="grid grid-cols-[1.5fr_0.75fr_0.75fr] items-center gap-2 py-2"
                >
                  <span className="flex items-center gap-1.5 truncate font-medium text-[#131a15]">
                    <span className={`h-1.5 w-1.5 flex-none rounded-full ${row.dot}`} />
                    <span className="truncate">{row.event}</span>
                  </span>
                  <span className="text-[#526158]">{row.actor}</span>
                  <span className="text-right font-mono text-[10.5px] text-[#526158]">
                    {row.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Soft fade at bottom of table */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#fafbfa] to-transparent"
            />
          </div>

          <div>
            <h3 className="text-[17.5px] font-semibold tracking-[-0.02em] text-[#131a15]">
              Dated audit log
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-[#526158]">
              Workspace signups, invites, approvals, comments, and payments
              write an entry with actor and timestamp for a clear project
              record.
            </p>
          </div>
        </article>

        {/* Card 3: Crisp White Card (Enforced State-Transition Chart) */}
        <article className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#e3e7e4] bg-white p-6 shadow-[0_8px_28px_-18px_rgba(19,26,21,0.14)]">
          <Link
            href="/login"
            aria-label="Inspect review states"
            className={`absolute right-4 top-4 z-10 no-underline ${CARD_TOP_LINK_CLASS}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          {/* Clean Line & Threshold Chart Visual */}
          <div className="relative mb-5 flex h-[202px] flex-col items-center justify-center rounded-[14px] bg-[#fafbfa] px-3 pt-4">
            <span className="z-10 mb-2 rounded-full bg-[#1d7347] px-3.5 py-1 text-[11.5px] font-semibold text-white shadow-[0_8px_18px_-6px_rgba(29,115,71,0.55)]">
              State guard enabled
            </span>

            <svg
              viewBox="0 0 260 120"
              className="h-28 w-full overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="secChartFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1d7347" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#1d7347" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Dashed vertical threshold */}
              <line
                x1="130"
                y1="0"
                x2="130"
                y2="112"
                stroke="#1d7347"
                strokeOpacity="0.35"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {/* Area fill */}
              <path
                d="M12 42 L48 34 L88 46 L130 32 L152 78 L188 70 L218 86 L248 76 L248 112 L12 112 Z"
                fill="url(#secChartFill)"
              />
              {/* Crisp emerald line */}
              <path
                d="M12 42 L48 34 L88 46 L130 32 L152 78 L188 70 L218 86 L248 76"
                stroke="#1d7347"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Active node */}
              <circle
                cx="130"
                cy="32"
                r="4.5"
                fill="#ffffff"
                stroke="#1d7347"
                strokeWidth="2.2"
              />
            </svg>
          </div>

          <div>
            <h3 className="text-[17.5px] font-semibold tracking-[-0.02em] text-[#131a15]">
              Enforced review states
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-[#526158]">
              Deliverables move from draft to review to approved through one
              server-side transition table, so approved work never quietly slips
              backwards.
            </p>
          </div>
        </article>
      </div>

      {/* Bottom Row: 2 Wide Cards */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Card 4: Wide White Card (Hashed Credentials & Single-Use Invites Hub) */}
        <article className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#e3e7e4] bg-white p-6 shadow-[0_8px_28px_-18px_rgba(19,26,21,0.14)]">
          <Link
            href="/signup"
            aria-label="Inspect auth architecture"
            className={`absolute right-4 top-4 z-10 no-underline ${CARD_TOP_LINK_CLASS}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          {/* Auth Hub Diagram */}
          <div className="mb-6 flex items-center justify-between gap-3 rounded-[16px] bg-[#fafbfa] p-4 sm:p-5">
            {/* Left Hub Card */}
            <div className="w-full max-w-[290px] rounded-[14px] border border-[#e3e7e4] bg-white p-4 shadow-[0_8px_20px_-12px_rgba(19,26,21,0.15)]">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#131a15]">
                <span className="grid h-6 w-6 place-items-center rounded-[7px] bg-[#1d7347] text-white">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <span>Milestone Auth</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {[
                  "Node scrypt",
                  "Random salt",
                  "SHA-256",
                  "32-byte token",
                  "Timing-safe",
                  "HttpOnly",
                ].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-md border border-[#e3e7e4] bg-[#f7f9f7] px-2 py-0.5 text-[11px] font-medium text-[#2c3b32]"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="mt-3 rounded-lg bg-[#f2f6f3] px-2.5 py-1.5 font-mono text-[11px] text-[#145c38]">
                verifyToken(hash, session)
              </div>
            </div>

            {/* Connecting Curves */}
            <svg
              viewBox="0 0 64 136"
              className="hidden h-32 w-16 flex-none text-[#cbd6cf] sm:block"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M0 68 C26 68, 34 18, 64 18 M0 68 C26 68, 34 52, 64 52 M0 68 C26 68, 34 86, 64 86 M0 68 C26 68, 34 118, 64 118"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>

            {/* Right Protected Targets */}
            <div className="hidden flex-col gap-2 sm:flex">
              {[
                { icon: UserCheck, label: "Logins" },
                { icon: FileCheck2, label: "Sign-offs" },
                { icon: Receipt, label: "Invoices" },
                { icon: FileArchive, label: "Archives" },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <span
                    key={t.label}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-[#e3e7e4] bg-white px-2.5 text-[11.5px] font-medium text-[#131a15] shadow-xs"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#1d7347]" />
                    {t.label}
                  </span>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-[17.5px] font-semibold tracking-[-0.02em] text-[#131a15]">
              Hashed credentials and single-use invites
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-[#526158]">
              Passwords use Node scrypt with per-user random salts and
              timing-safe checks. Invite tokens are 32 random bytes stored only
              as SHA-256 hashes.
            </p>
          </div>
        </article>

        {/* Card 5: Wide White Card (Server-Gated Final File Release) */}
        <article className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#e3e7e4] bg-white p-6 shadow-[0_8px_28px_-18px_rgba(19,26,21,0.14)]">
          <Link
            href="/login"
            aria-label="Try payment gate"
            className={`absolute right-4 top-4 z-10 no-underline ${CARD_TOP_LINK_CLASS}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          {/* Split Rule Card + Phone Frame Preview */}
          <div className="mb-6 grid items-center gap-4 rounded-[16px] bg-[#fafbfa] p-4 sm:grid-cols-2 sm:p-5">
            {/* Left Rule Panel */}
            <div className="rounded-[14px] border border-[#e3e7e4] bg-white p-3.5 text-[12px] shadow-xs">
              <div className="flex items-center justify-between border-b border-[#eef2ef] pb-2">
                <span className="font-semibold text-[#131a15]">
                  Final release rule
                </span>
                <span className="font-mono text-[10.5px] text-[#1d7347]">
                  Active
                </span>
              </div>
              <div className="mt-2.5 space-y-2">
                <div className="rounded-lg bg-[#f5f7f5] px-2.5 py-1.5">
                  <span className="block text-[10px] text-[#727d76]">
                    Deliverable
                  </span>
                  <span className="font-mono text-[11px] font-medium text-[#131a15]">
                    brand-kit-final.zip
                  </span>
                </div>
                <div className="rounded-lg bg-[#f5f7f5] px-2.5 py-1.5">
                  <span className="block text-[10px] text-[#727d76]">
                    Condition
                  </span>
                  <span className="text-[11px] font-medium text-[#131a15]">
                    Invoice #1042 status = PAID
                  </span>
                </div>
              </div>
            </div>

            {/* Right Sleek Phone Frame */}
            <div className="mx-auto w-full max-w-[195px] rounded-[24px] border-[3px] border-[#131a15] bg-white px-3.5 pb-4 pt-2.5 text-center shadow-[0_14px_28px_-14px_rgba(19,26,21,0.3)]">
              <div
                className="mx-auto mb-3 h-2.5 w-12 rounded-full bg-[#131a15]"
                aria-hidden="true"
              />
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-[12px] bg-[#1d7347] text-white shadow-[0_8px_18px_-6px_rgba(29,115,71,0.55)]">
                <Lock className="h-5 w-5" />
              </div>
              <p className="mt-3 text-[13px] font-semibold text-[#131a15]">
                Final archive gated
              </p>
              <p className="mt-1 text-[11px] leading-[1.45] text-[#647268]">
                Unlocks automatically the second Invoice #1042 clears.
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-[17.5px] font-semibold tracking-[-0.02em] text-[#131a15]">
              Server-gated final file downloads
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-[#526158]">
              Draft files stay open so clients can review early. Final archives
              verify invoice settlement on the server before streaming a single
              byte.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
