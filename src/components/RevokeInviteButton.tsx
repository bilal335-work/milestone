"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const HOLD_MS = 700;
const DRAIN_MS = 250;
const EARLY_HINT_MS = 1200;
const ARM_TIMEOUT_MS = 4000;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function RevokeInviteButton({
  inviteId,
}: {
  inviteId: string;
}) {
  const router = useRouter();
  const descId = useId();

  const [busy, setBusy] = useState(false);
  const [armed, setArmed] = useState(false);
  const [holding, setHolding] = useState(false);
  const [earlyHint, setEarlyHint] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const fillRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const sawPointerRef = useRef(false);
  const mountedRef = useRef(true);
  const earlyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const armTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerFlagTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keyHandledAtRef = useRef(0);

  function setFill(progress: number) {
    progressRef.current = progress;
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleX(${progress})`;
    }
  }

  function stopRaf() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }

  function clearEarlyHint() {
    if (earlyTimerRef.current !== null) {
      clearTimeout(earlyTimerRef.current);
      earlyTimerRef.current = null;
    }
    setEarlyHint(false);
  }

  function disarm() {
    if (armTimerRef.current !== null) {
      clearTimeout(armTimerRef.current);
      armTimerRef.current = null;
    }
    setArmed(false);
  }

  function arm() {
    clearEarlyHint();
    if (armTimerRef.current !== null) {
      clearTimeout(armTimerRef.current);
    }
    setArmed(true);
    armTimerRef.current = setTimeout(() => {
      armTimerRef.current = null;
      setArmed(false);
    }, ARM_TIMEOUT_MS);
  }

  useEffect(() => {
    mountedRef.current = true;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mq.addEventListener("change", onChange);

    return () => {
      mountedRef.current = false;
      mq.removeEventListener("change", onChange);
      stopRaf();
      if (earlyTimerRef.current !== null) clearTimeout(earlyTimerRef.current);
      if (armTimerRef.current !== null) clearTimeout(armTimerRef.current);
      if (pointerFlagTimerRef.current !== null) {
        clearTimeout(pointerFlagTimerRef.current);
      }
    };
  }, []);

  async function revoke() {
    disarm();
    clearEarlyHint();
    stopRaf();
    holdingRef.current = false;
    setHolding(false);
    setBusy(true);
    try {
      await fetch(`/api/invites/${inviteId}`, { method: "DELETE" });
    } finally {
      if (mountedRef.current) {
        setFill(0);
        setBusy(false);
      }
      router.refresh();
    }
  }

  function startDrain() {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    stopRaf();

    const startProgress = progressRef.current;

    // Even a click too fast for one frame should teach the hold.
    setEarlyHint(true);
    if (earlyTimerRef.current !== null) {
      clearTimeout(earlyTimerRef.current);
    }
    earlyTimerRef.current = setTimeout(() => {
      earlyTimerRef.current = null;
      setEarlyHint(false);
    }, EARLY_HINT_MS);

    if (startProgress <= 0) {
      setFill(0);
      return;
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / DRAIN_MS);
      const eased = 1 - Math.pow(1 - t, 2);
      setFill(startProgress * (1 - eased));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setFill(0);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }

  function clearPointerFlagLater() {
    if (pointerFlagTimerRef.current !== null) {
      clearTimeout(pointerFlagTimerRef.current);
    }
    // Fallback reset in case pointer cancels without firing click.
    pointerFlagTimerRef.current = setTimeout(() => {
      pointerFlagTimerRef.current = null;
      sawPointerRef.current = false;
    }, 150);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (busy || event.button !== 0) return;
    sawPointerRef.current = true;
    if (pointerFlagTimerRef.current !== null) {
      clearTimeout(pointerFlagTimerRef.current);
      pointerFlagTimerRef.current = null;
    }

    if (prefersReducedMotion()) return;

    // Pointer hold takes over if previously keyboard-armed.
    disarm();
    clearEarlyHint();
    stopRaf();

    if (event.pointerType !== "mouse") {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore when capture is unavailable.
      }
    }

    holdingRef.current = true;
    setHolding(true);
    const startTime = performance.now() - progressRef.current * HOLD_MS;

    const step = (now: number) => {
      if (!holdingRef.current) return;
      const progress = Math.min(1, (now - startTime) / HOLD_MS);
      setFill(progress);
      if (progress >= 1) {
        rafRef.current = null;
        void revoke();
      } else {
        rafRef.current = requestAnimationFrame(step);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }

  function handlePointerEnd() {
    startDrain();
    clearPointerFlagLater();
  }

  function handlePointerLeave(event: React.PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse") {
      startDrain();
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (busy) return;
    if (event.key === "Escape") {
      if (armed) {
        event.preventDefault();
        disarm();
      }
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      // Handle Enter/Space here so browser click does not fire alongside it.
      event.preventDefault();
      keyHandledAtRef.current = performance.now();
      if (event.repeat) return;
      if (armed) {
        void revoke();
      } else {
        arm();
      }
    }
  }

  function handleClick() {
    if (busy) return;
    // A click trailing the key press we already handled must not count twice.
    if (performance.now() - keyHandledAtRef.current < 300) return;
    const isPointer = sawPointerRef.current;
    sawPointerRef.current = false;
    if (isPointer && !prefersReducedMotion()) return;
    if (armed) {
      void revoke();
    } else {
      arm();
    }
  }

  const label = busy
    ? "Revoking"
    : armed
      ? "Press again to revoke"
      : earlyHint
        ? "Hold to revoke"
        : "Revoke";

  const liveMessage = busy
    ? "Revoking invite."
    : armed
      ? "Armed. Activate again to revoke, or press Escape to cancel."
      : earlyHint
        ? "Hold to revoke."
        : "";

  return (
    <>
      <button
        type="button"
        className="secondary btn-hold"
        disabled={busy}
        aria-busy={busy || undefined}
        aria-describedby={descId}
        data-holding={holding ? "true" : undefined}
        data-armed={armed ? "true" : undefined}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleKeyDown}
        onClick={handleClick}
      >
        <span ref={fillRef} className="btn-hold-fill" aria-hidden="true" />
        <span className="btn-hold-label">{label}</span>
      </button>
      <span id={descId} className="sr-only">
        {reducedMotion
          ? "Activate twice to confirm revoking this invite."
          : "Press and hold to revoke this invite, or press Enter or Space twice with a keyboard."}
      </span>
      <span className="sr-only" aria-live="polite">
        {liveMessage}
      </span>
    </>
  );
}
