"use client";

import { useEffect, useRef, useState } from "react";
import { useScrollLock } from "@/components/effects/scroll-provider";
import { useIntroReady } from "@/components/effects/intro-ready-context";
import { StrokeText } from "@/components/effects/stroke-text";

const FILL_MS = 1300;

export function PageLoader() {
  const { stopScroll, startScroll } = useScrollLock();
  const { markReady } = useIntroReady();
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    stopScroll();
    const timer = window.setTimeout(() => setExiting(true), FILL_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run exactly once on mount
  }, []);

  useEffect(() => {
    if (!exiting) return;
    const panel = panelRef.current;
    if (!panel) return;

    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      markReady();
      startScroll();
      setDone(true);
    }

    function onTransitionEnd(event: TransitionEvent) {
      if (event.propertyName === "transform") finish();
    }

    panel.addEventListener("transitionend", onTransitionEnd);
    // Browsers can skip the transition (background tab, power saving); never leave the page locked.
    const fallback = window.setTimeout(finish, 1200);
    return () => {
      panel.removeEventListener("transitionend", onTransitionEnd);
      window.clearTimeout(fallback);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- markReady/startScroll are stable context callbacks
  }, [exiting]);

  if (done) return null;

  return (
    <div
      ref={panelRef}
      className="fixed inset-0 z-120 flex flex-col items-center justify-center gap-8 rounded-b-card bg-ink text-white"
      style={{
        transform: exiting ? "translateY(-100%)" : "translateY(0%)",
        transition: "transform 700ms var(--ease-spring)",
      }}
    >
      <div
        className="flex max-w-[92vw] items-center justify-center px-4"
        style={{
          opacity: exiting ? 0 : 1,
          transform: exiting ? "translateY(-12px)" : "translateY(0)",
          transition: "opacity 600ms var(--ease-spring), transform 600ms var(--ease-spring)",
        }}
      >
        <StrokeText
          text="Ken Daniel"
          strokeColor="#FFFFFF"
          fillColor="#FFFFFF"
          strokeStyle="solid"
          strokeWidth={1.4}
          dashLength={10}
          drawDuration={1.6}
          fillDelay={0.2}
          stagger={0.05}
          ease="power2.out"
          trigger="mount"
          fillMode="wipe"
          wipeFrom="left"
          fontSize={160}
          fontWeight={800}
          letterSpacing={-5}
          marching={false}
          hoverRedraw
          shadow={false}
        />
      </div>
    </div>
  );
}
