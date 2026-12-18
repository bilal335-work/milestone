"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Globe } from "lucide-react";
import "./milestone-footer.css";

interface FooterLinkItem {
  text: string;
  href: string;
}

interface FooterGroup {
  title: string;
  links: FooterLinkItem[];
}

const COLUMNS: FooterGroup[][] = [
  [
    {
      title: "Product",
      links: [
        { text: "Workspace dashboard", href: "#features" },
        { text: "Kanban tasks", href: "#features" },
        { text: "Milestone calendar", href: "#features" },
        { text: "Client portal", href: "#client-portal" },
        { text: "Payment-gated zips", href: "#client-portal" },
      ],
    },
    {
      title: "Workflow",
      links: [
        { text: "Create & invite", href: "#how-it-works" },
        { text: "Draft reviews", href: "#how-it-works" },
        { text: "Dated sign-offs", href: "#how-it-works" },
        { text: "Studio settings", href: "#how-it-works" },
      ],
    },
  ],
  [
    {
      title: "Built For",
      links: [
        { text: "Solo freelancers", href: "#pricing" },
        { text: "Design studios", href: "#pricing" },
        { text: "Dev agencies", href: "#pricing" },
        { text: "Client teams", href: "#client-portal" },
      ],
    },
    {
      title: "Portal Views",
      links: [
        { text: "Scoped access", href: "#client-portal" },
        { text: "Revision threads", href: "#client-portal" },
        { text: "Approval log", href: "#client-portal" },
        { text: "Invoice unlock", href: "#client-portal" },
      ],
    },
  ],
  [
    {
      title: "Security",
      links: [
        { text: "Tenant isolation", href: "#security" },
        { text: "Server state machine", href: "#security" },
        { text: "Node scrypt auth", href: "#security" },
        { text: "SHA-256 invite tokens", href: "#security" },
        { text: "Dated audit log", href: "#security" },
      ],
    },
  ],
  [
    {
      title: "Plans",
      links: [
        { text: "Free workspace", href: "#pricing" },
        { text: "Pro studio plan", href: "#pricing" },
        { text: "Agency custom", href: "#pricing" },
        { text: "Simulated demo mode", href: "#faq" },
      ],
    },
    {
      title: "Help",
      links: [
        { text: "Common questions", href: "#faq" },
        { text: "Client visibility FAQ", href: "#faq" },
        { text: "Draft vs final files", href: "#faq" },
      ],
    },
  ],
  [
    {
      title: "Account",
      links: [
        { text: "Log in", href: "/login" },
        { text: "Create workspace", href: "/signup" },
        { text: "Open live dashboard", href: "/dashboard" },
        { text: "Try studio demo", href: "/login" },
      ],
    },
  ],
];

function MilestoneMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="25" height="25" rx="8.5" />
      <path d="M16 23.5v-9" />
      <path d="M16 16c0-4.2 2.9-6.9 7-6.9 0 4.2-2.9 6.9-7 6.9Z" />
      <path d="M16 19c0-3.3-2.3-5.4-5.6-5.4 0 3.3 2.3 5.4 5.6 5.4Z" />
    </svg>
  );
}

function SlidingLink({ item }: { item: FooterLinkItem }) {
  const line = useRef<HTMLElement | null>(null);
  const isRoute = item.href.startsWith("/");

  const onEnter = () => {
    if (!line.current) return;
    line.current.style.transformOrigin = "left";
    line.current.style.transform = "scaleX(1)";
  };

  const onLeave = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (!line.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    line.current.style.transformOrigin =
      e.clientX - r.left < r.width / 2 ? "left" : "right";
    line.current.style.transform = "scaleX(0)";
  };

  return (
    <span className="ms-footer-link" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      {isRoute ? (
        <Link href={item.href}>{item.text}</Link>
      ) : (
        <a href={item.href}>{item.text}</a>
      )}
      <i ref={line} aria-hidden="true" />
    </span>
  );
}

function InteractiveWordmark() {
  const area = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = area.current;
    const c = canvas.current;
    if (!el || !c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const W = 1200;
    const H = 215;
    let points: { x: number; y: number; seed: number }[] = [];
    let frame = 0;
    let last = 0;
    let hoverMix = 0;
    let inside = false;
    let visible = true;
    const start = performance.now();
    let target = { x: W / 2, y: H / 2 };
    let pos = { x: W / 2, y: H / 2 };

    const hash = (x: number, y: number) =>
      Math.abs(Math.sin(127.1 * x + 311.7 * y) * 43758.5453) % 1;

    // Sample pixel points from our bold "milestone" wordmark matching the SVG letter-spacing
    const prepare = () => {
      const temp = document.createElement("canvas");
      temp.width = W;
      temp.height = H;
      const t = temp.getContext("2d");
      if (!t) return;
      t.clearRect(0, 0, W, H);
      t.fillStyle = "#ffffff";
      t.font = '800 228px "Plus Jakarta Sans", system-ui, sans-serif';
      if ("letterSpacing" in t) {
        (t as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "-9px";
      }
      t.textAlign = "center";
      t.textBaseline = "alphabetic";
      t.fillText("milestone", W / 2, 206);
      const pixels = t.getImageData(0, 0, W, H).data;
      points = [];
      for (let y = 3; y < H; y += 5.5) {
        for (let x = 3; x < W; x += 5.5) {
          if (pixels[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] >= 120) {
            points.push({ x, y, seed: hash(x, y) });
          }
        }
      }
    };

    const size = () => {
      c.width = el.clientWidth;
      c.height = el.clientHeight;
    };

    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    prepare();
    if (document.fonts?.ready) {
      document.fonts.ready.then(prepare);
    }

    const draw = (now: number) => {
      frame = 0;
      if (!visible) return;

      const dt = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      const elapsed = (now - start) / 1000;

      // Smoothly blend between ambient idle (0) and active hover (1)
      hoverMix += ((inside ? 1 : 0) - hoverMix) * (1 - Math.exp(-dt * (inside ? 10 : 5)));

      // Gentle ambient wobbling focal point drifting across the wordmark when not hovered
      const ambientX = c.width * (0.5 + 0.34 * Math.sin(elapsed * 0.55) + 0.08 * Math.cos(elapsed * 1.15));
      const ambientY = c.height * (0.55 + 0.22 * Math.sin(elapsed * 0.85 + 1.1));

      const goalX = ambientX + (target.x - ambientX) * hoverMix;
      const goalY = ambientY + (target.y - ambientY) * hoverMix;
      pos.x += (goalX - pos.x) * (1 - Math.exp(-12 * dt));
      pos.y += (goalY - pos.y) * (1 - Math.exp(-12 * dt));

      ctx.clearRect(0, 0, c.width, c.height);

      const scale = c.width / W;
      const radius = Math.min(250, c.width * (0.22 + 0.06 * hoverMix));

      // Idle ~40% intensity & density; hover ramps up smoothly to ~120%
      const intensity = 0.4 + 0.78 * hoverMix;
      const baseDensity = 0.14 + 0.14 * hoverMix;
      const glowDensity = 0.14 + 0.14 * hoverMix;

      for (const p of points) {
        const wobbleX = Math.sin(elapsed * 1.6 + p.seed * 6.28) * 1.6 * scale;
        const wobbleY = Math.cos(elapsed * 1.3 + p.seed * 6.28) * 1.4 * scale;
        const x = p.x * scale + wobbleX;
        const y = p.y * scale + wobbleY;

        const glow = Math.exp(
          -(((x - pos.x) / radius) ** 2 + ((y - pos.y) / 76) ** 2),
        );
        const phase = 1.55 * elapsed - (p.x / 5.5) * 0.036 + 0.55 * p.seed;
        const cycle = Math.floor(phase);
        const f = phase - cycle;
        if (hash(p.seed, cycle) > baseDensity + glowDensity * glow) continue;

        const pulse =
          f < 0.12 ? f / 0.12 : f < 0.28 ? 1 : Math.max(0, 1 - (f - 0.28) / 0.38);
        ctx.fillStyle = glow > 0.32 ? "#d1fae5" : "#4ade80";
        ctx.globalAlpha = Math.min(1, pulse * intensity * (0.34 + 0.72 * glow));
        const sz = Math.max(1.5, (2.1 + 0.4 * hoverMix) * scale);
        ctx.fillRect(x, y, sz, sz);
      }

      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (!frame && visible) {
        last = 0;
        frame = requestAnimationFrame(draw);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) {
          startLoop();
        } else if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    startLoop();

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      target = { x: e.clientX - r.left, y: e.clientY - r.top };
      inside = true;
      startLoop();
    };

    const leave = () => {
      inside = false;
    };

    el.addEventListener("pointerenter", move);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointerenter", move);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="ms-wordmark-wrap">
      <div className="ms-wordmark" ref={area} aria-hidden="true">
        <svg viewBox="0 0 1200 215" preserveAspectRatio="xMidYMax meet">
          <defs>
            <linearGradient id="msWordmarkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#34a86c" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#1d7347" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#0b2e1c" stopOpacity="0.95" />
            </linearGradient>
            <pattern
              id="msWordmarkDots"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.05" fill="rgba(167,243,208,0.22)" />
            </pattern>
          </defs>
          <text
            x="600"
            y="206"
            textAnchor="middle"
            fill="url(#msWordmarkGrad)"
            fontFamily="var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="228"
            fontWeight="800"
            letterSpacing="-9"
          >
            milestone
          </text>
          <text
            x="600"
            y="206"
            textAnchor="middle"
            fill="url(#msWordmarkDots)"
            fontFamily="var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="228"
            fontWeight="800"
            letterSpacing="-9"
          >
            milestone
          </text>
        </svg>
        <canvas ref={canvas} />
      </div>
    </div>
  );
}

export default function MilestoneFooter() {
  return (
    <div className="ms-footer-root mt-20">
      <footer className="ms-footer-inner">
        {/* Top Brand + Socials Row */}
        <div className="ms-footer-top">
          <Link href="/" className="ms-footer-brand">
            <MilestoneMark className="h-7 w-7 text-[#4ade80]" />
            <span>Milestone</span>
          </Link>

          <div className="ms-footer-socials">
            <a href="https://x.com/bilalportfolio" aria-label="X" target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/muhammad-bilal-product-engineer" aria-label="LinkedIn" target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>
            <a href="https://github.com/bilal335-work/milestone" aria-label="GitHub" target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
                <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
              </svg>
            </a>
          </div>
        </div>

        {/* 5 Hairline-Divided Link Columns */}
        <div className="ms-footer-columns">
          {COLUMNS.map((groups, i) => (
            <div className="ms-footer-col" key={i}>
              {groups.map((group) => (
                <section className="ms-footer-group" key={group.title}>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.text}>
                        <SlidingLink item={link} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ))}
        </div>

        {/* Bottom Copyright + Language Row */}
        <div className="ms-footer-bottom">
          <p>© 2026 Milestone · Built by Muhammad Bilal</p>
          <span className="ms-lang-pill">
            <Globe className="h-4 w-4 text-[#4ade80]" />
            <span>English</span>
          </span>
        </div>
      </footer>

      {/* Giant Interactive Pixel-Sparkle Milestone Wordmark */}
      <InteractiveWordmark />
    </div>
  );
}
