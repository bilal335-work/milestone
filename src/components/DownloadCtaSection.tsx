"use client";

import { useMemo, type CSSProperties } from "react";
import Link from "next/link";
import "./download-cta.css";

interface StarStyle extends CSSProperties {
  "--travel": string;
}

function BlackHole() {
  const stars = useMemo<StarStyle[]>(
    () =>
      Array.from({ length: 100 }, (_, i) => {
        const random = (n: number) => {
          const x = Math.sin((i + 1) * n) * 43758.5453;
          return x - Math.floor(x);
        };
        const x = random(12.9898) * 100;
        const y = random(78.233) * 100;
        const dur = (7 + random(39.425) * 7).toFixed(2);
        const del = (random(93.331) * 5).toFixed(2);
        const tx = ((50 - x) * 6.3).toFixed(1);
        const ty = ((50 - y) * 6.3).toFixed(1);
        return {
          left: `${x.toFixed(2)}%`,
          top: `${y.toFixed(2)}%`,
          animationDuration: `${dur}s`,
          animationDelay: `${del}s`,
          "--travel": `translate(${tx}px, ${ty}px)`,
        };
      }),
    [],
  );

  return (
    <div className="ms-black-hole" aria-hidden="true">
      <div className="ms-video-wrap">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          src="https://assets.21st.dev/42nd/studio/40761a706b53074cece92cdf4c95239cdf65d8d195b109801cdfac57f5fe1e70/assets/black-hole.webm"
        />
      </div>
      <div className="ms-stars">
        {stars.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </div>
    </div>
  );
}

export default function DownloadCtaSection() {
  return (
    <div className="ms-cta-root">
      <section className="ms-cta" aria-labelledby="ms-cta-title">
        <div className="ms-cta-header">
          <div className="ms-cta-badge">
            <span>Get started</span>
          </div>
          <h2 id="ms-cta-title" className="ms-cta-title">
            <span>Ship better with Milestone</span>
          </h2>
          <p className="ms-cta-sub">
            Every draft, sign-off, and final zip in one calm portal.
          </p>
        </div>

        <Link className="ms-cta-button" href="/signup">
          Create free workspace
          <span className="ms-cta-button-border" />
        </Link>

        <BlackHole />
      </section>
    </div>
  );
}
