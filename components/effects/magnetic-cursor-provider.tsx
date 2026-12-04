"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { rafTicker } from "@/lib/raf-ticker";

const MAGNETIC_RADIUS = 70;
const MAX_PULL_PX = 14;
const PULL_LERP = 0.15;

interface Target {
  element: HTMLElement;
  pull: { x: number; y: number };
}

interface MagneticContextValue {
  registerTarget: (id: string, element: HTMLElement) => void;
  unregisterTarget: (id: string) => void;
}

const MagneticContext = createContext<MagneticContextValue | null>(null);

/**
 * Global registry for the "magnetic" buttons and links: they register via
 * `useMagnetic()` and are pulled slightly toward the mouse from one shared
 * ticker subscription instead of per-element listeners. Off on touch.
 */
export function MagneticCursorProvider({ children }: { children: ReactNode }) {
  const [isTouch, setIsTouch] = useState(true);
  const targetsRef = useRef(new Map<string, Target>());
  const mouseRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    if (isTouch) return;

    let unsubscribe: (() => void) | null = null;
    function onPointerMove(event: PointerEvent) {
      mouseRef.current = { x: event.clientX, y: event.clientY };
      unsubscribe ??= rafTicker.subscribe(tick);
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    /** Runs from a mouse move until every pulled element has settled. */
    function tick() {
      const mouse = mouseRef.current;

      let nearestId: string | null = null;
      let nearestDist = Infinity;

      for (const [id, target] of targetsRef.current) {
        const rect = target.element.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(mouse.x - cx, mouse.y - cy);

        if (dist < MAGNETIC_RADIUS && dist < nearestDist) {
          nearestDist = dist;
          nearestId = id;
        }
      }

      let moving = false;

      for (const [id, target] of targetsRef.current) {
        let targetPullX = 0;
        let targetPullY = 0;

        if (id === nearestId) {
          const rect = target.element.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const strength = 1 - nearestDist / MAGNETIC_RADIUS;
          targetPullX = (mouse.x - cx) * strength * 0.4;
          targetPullY = (mouse.y - cy) * strength * 0.4;
          const mag = Math.hypot(targetPullX, targetPullY);
          if (mag > MAX_PULL_PX) {
            targetPullX = (targetPullX / mag) * MAX_PULL_PX;
            targetPullY = (targetPullY / mag) * MAX_PULL_PX;
          }
        }

        target.pull.x += (targetPullX - target.pull.x) * PULL_LERP;
        target.pull.y += (targetPullY - target.pull.y) * PULL_LERP;
        if (Math.hypot(targetPullX - target.pull.x, targetPullY - target.pull.y) > 0.05) moving = true;

        target.element.style.transform =
          Math.abs(target.pull.x) < 0.05 && Math.abs(target.pull.y) < 0.05
            ? ""
            : `translate(${target.pull.x}px, ${target.pull.y}px)`;
      }

      if (!moving) {
        unsubscribe?.();
        unsubscribe = null;
      }
    }

    const targets = targetsRef.current;
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      unsubscribe?.();
      for (const target of targets.values()) target.element.style.transform = "";
    };
  }, [isTouch]);

  function registerTarget(id: string, element: HTMLElement) {
    targetsRef.current.set(id, { element, pull: { x: 0, y: 0 } });
  }

  function unregisterTarget(id: string) {
    const target = targetsRef.current.get(id);
    if (target) target.element.style.transform = "";
    targetsRef.current.delete(id);
  }

  return (
    <MagneticContext.Provider value={{ registerTarget, unregisterTarget }}>
      {children}
    </MagneticContext.Provider>
  );
}

export function useMagneticContext(): MagneticContextValue {
  const context = useContext(MagneticContext);
  if (!context) {
    throw new Error("useMagneticContext must be used within a MagneticCursorProvider");
  }
  return context;
}
