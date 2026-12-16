"use client";

import { Fragment, useEffect, useRef } from "react";

const RADIUS = 90;
const MAX_DISPLACEMENT = 6;
const LERP_SPEED = 12;

interface CharState {
  cx: number;
  cy: number;
  x: number;
  y: number;
}

export default function MagneticHeadline({ text }: { text: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const words = text.split(" ");

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;

    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    const chars = charRefs.current.filter(
      (el): el is HTMLSpanElement => el !== null,
    );
    if (chars.length === 0) return;

    const states: CharState[] = chars.map(() => ({ cx: 0, cy: 0, x: 0, y: 0 }));
    const pointer = { x: 0, y: 0, active: false };
    let centersDirty = true;
    let rafId: number | null = null;
    let lastTime = 0;
    let disposed = false;

    function measureCenters() {
      const scrollX = window.scrollX;
      const scrollY = window.scrollY;
      for (let i = 0; i < chars.length; i++) {
        const rect = chars[i].getBoundingClientRect();
        // Subtract current transform offset so cached center stays at rest position.
        states[i].cx = rect.left + rect.width / 2 + scrollX - states[i].x;
        states[i].cy = rect.top + rect.height / 2 + scrollY - states[i].y;
      }
      centersDirty = false;
    }

    function resetStyles() {
      for (let i = 0; i < chars.length; i++) {
        states[i].x = 0;
        states[i].y = 0;
        chars[i].style.transform = "";
        chars[i].style.willChange = "";
      }
    }

    function tick(now: number) {
      const dtSeconds =
        lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const alpha = 1 - Math.exp(-LERP_SPEED * dtSeconds);

      if (centersDirty) {
        measureCenters();
      }

      let stillMoving = false;

      for (let i = 0; i < chars.length; i++) {
        const state = states[i];
        let tx = 0;
        let ty = 0;

        if (pointer.active) {
          const dx = state.cx - pointer.x;
          const dy = state.cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < RADIUS) {
            const force = (1 - dist / RADIUS) * MAX_DISPLACEMENT;
            tx = (dx / dist) * force;
            ty = (dy / dist) * force;
          }
        }

        state.x += (tx - state.x) * alpha;
        state.y += (ty - state.y) * alpha;

        const settled =
          !pointer.active &&
          Math.abs(state.x) < 0.02 &&
          Math.abs(state.y) < 0.02;

        if (settled) {
          if (chars[i].style.transform !== "") {
            chars[i].style.transform = "";
            chars[i].style.willChange = "";
          }
          state.x = 0;
          state.y = 0;
        } else {
          chars[i].style.willChange = "transform";
          chars[i].style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0)`;
          stillMoving = true;
        }
      }

      if (pointer.active || stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastTime = 0;
      }
    }

    function ensureLoop() {
      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function onPointerMove(event: PointerEvent) {
      pointer.x = event.clientX + window.scrollX;
      pointer.y = event.clientY + window.scrollY;
      pointer.active = true;
      ensureLoop();
    }

    function onPointerLeave() {
      pointer.active = false;
      ensureLoop();
    }

    function markDirty() {
      centersDirty = true;
    }

    function teardown() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      heading?.removeEventListener("pointermove", onPointerMove);
      heading?.removeEventListener("pointerleave", onPointerLeave);
      heading?.removeEventListener("pointercancel", onPointerLeave);
      window.removeEventListener("resize", markDirty);
      resetStyles();
    }

    function onMediaChange() {
      if (!finePointer.matches || reducedMotion.matches) {
        teardown();
      }
    }

    heading.addEventListener("pointermove", onPointerMove);
    heading.addEventListener("pointerleave", onPointerLeave);
    heading.addEventListener("pointercancel", onPointerLeave);
    window.addEventListener("resize", markDirty, { passive: true });
    finePointer.addEventListener("change", onMediaChange);
    reducedMotion.addEventListener("change", onMediaChange);

    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!disposed) markDirty();
        })
        .catch(() => {});
    }

    return () => {
      disposed = true;
      teardown();
      finePointer.removeEventListener("change", onMediaChange);
      reducedMotion.removeEventListener("change", onMediaChange);
    };
  }, [text]);

  let charIdx = 0;

  return (
    <h1 ref={headingRef} aria-label={text}>
      {words.map((word, wordIdx) => (
        <Fragment key={wordIdx}>
          <span className="magnetic-word">
            {Array.from(word).map((char) => {
              const idx = charIdx++;
              return (
                <span
                  key={idx}
                  ref={(el) => {
                    charRefs.current[idx] = el;
                  }}
                  className="magnetic-char"
                  aria-hidden="true"
                >
                  {char}
                </span>
              );
            })}
          </span>
          {wordIdx < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </h1>
  );
}
