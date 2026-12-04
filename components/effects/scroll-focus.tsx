"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { rafTicker } from "@/lib/raf-ticker";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

/** Fraction of viewport height that stays at full size, centered vertically. */
const FOCUS_BAND_RATIO = 0.7;
const MIN_SCALE = 0.97;

interface ScrollFocusProps {
  children: ReactNode;
  className?: string;
}

/**
 * Scales down elements slightly as they drift away from the vertical
 * center of the viewport, returning to full size as they re-enter the
 * focus band. Written via direct style mutation each tick (not React state)
 * to avoid re-render thrash — same approach as `Parallax`. Compose this as
 * an outer wrapper around existing Reveal and TiltCard components rather
 * than replacing them; each controls its own DOM node so the effects layer
 * without fighting each other.
 */
export function ScrollFocus({ children, className }: ScrollFocusProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      if (ref.current) {
        ref.current.style.transform = "";
      }
      return;
    }

    const node = ref.current;
    if (!node) return;

    function update() {
      if (!node) return;

      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const bandTop = (viewportHeight * (1 - FOCUS_BAND_RATIO)) / 2;
      const bandBottom = viewportHeight - bandTop;

      // Full size while any part of it is in the band, so text taller than the screen can be read.
      const beyond = Math.max(0, rect.top - bandBottom, bandTop - rect.bottom);
      const maxDistance = viewportHeight / 2;
      const progress = Math.min(1, beyond / maxDistance);

      const scale = 1 - progress * (1 - MIN_SCALE);

      node.style.transform = scale < 0.999 ? `scale(${scale})` : "";
    }

    // Only measured while on screen.
    let unsubscribe: (() => void) | null = null;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) unsubscribe ??= rafTicker.subscribe(update);
      else {
        unsubscribe?.();
        unsubscribe = null;
      }
    });
    observer.observe(node);

    return () => {
      observer.disconnect();
      unsubscribe?.();
    };
  }, [reducedMotion]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
