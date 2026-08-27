"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/content/profile";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { useScrollLock } from "@/components/effects/scroll-provider";
import "./scroll-scrub-intro.css";

export interface ScrollScrubIntroProps {
  videoSrc?: string;
  title?: string;
  scrollHint?: string;
  tagline?: string;
  /** Total input distance (px) needed to scrub the full video. Tune to taste. */
  scrubDistance?: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

const RELEASE_EPSILON = 0.001;

/**
 * Locked scroll-scrub video intro, adapted from a pasted "MetroHero"
 * component onto this project's conventions (Tailwind classes for static
 * styling, the shared usePrefersReducedMotion hook, profile-driven copy
 * instead of hardcoded subway text, no third-party attribution signature).
 *
 * The source component managed its own scroll lock via manual
 * document.body position:fixed — but this app already runs Lenis
 * site-wide (see ScrollProvider), which owns wheel input for smooth
 * scrolling. Fighting it with a second, independent lock mechanism is what
 * caused the re-lock-at-top logic to stall a few pixels short of 0 in
 * testing. Uses the app's own useScrollLock (the same stop/start Lenis
 * wrapper the page loader, nav overlay, and contact modal already use)
 * instead, which coordinates correctly with everything else that can lock
 * scroll.
 *
 * The other substantive fix: the source component's own comment promised
 * the page "unlocks once the video reaches the end... and re-locks if they
 * scroll back up into it," but the actual implementation never released
 * the lock at all outside of unmount — it would have trapped every visitor
 * on this section permanently. Implemented for real here: scrolling further
 * once the scrub reaches 1 releases the lock and lets that same wheel/touch
 * gesture continue into the next section; scrolling back up to the very top
 * re-engages the lock, resuming from the scrubbed end so it can be scrubbed
 * backward again.
 */
export function ScrollScrubIntro({
  // Placeholder: reuses the Hero's own clip so this renders something real
  // today, but scrubbing through the exact same footage right before Hero
  // autoplays it again will look redundant — swap in a dedicated clip.
  videoSrc = "/hero/code-glitch.mp4",
  title = profile.name,
  scrollHint = "Scroll",
  tagline = profile.title,
  scrubDistance = 3200,
}: ScrollScrubIntroProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const { stopScroll, startScroll } = useScrollLock();

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;

    let duration = 0;
    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let hasStartedScrolling = false;
    let isSeeking = false;
    let pendingTime: number | null = null;
    let locked = false;
    let touchStartY = 0;

    const onLoadedData = () => {
      duration = video.duration || 0;
      setReady(true);
    };
    video.addEventListener("loadeddata", onLoadedData);

    const onSeeked = () => {
      isSeeking = false;
      if (pendingTime !== null) {
        const t = pendingTime;
        pendingTime = null;
        isSeeking = true;
        video.currentTime = t;
      }
    };
    video.addEventListener("seeked", onSeeked);

    const seekTo = (t: number) => {
      if (isSeeking) {
        pendingTime = t;
        return;
      }
      isSeeking = true;
      video.currentTime = t;
    };

    function engageLock() {
      if (locked) return;
      locked = true;
      stopScroll();
    }

    function releaseLock() {
      if (!locked) return;
      locked = false;
      startScroll();
    }

    engageLock();

    function addDelta(deltaY: number) {
      targetProgress = clamp(targetProgress + deltaY / scrubDistance, 0, 1);
      if (targetProgress > RELEASE_EPSILON) hasStartedScrolling = true;
    }

    // Returns true when this gesture should fall through to native scrolling
    // instead of driving the scrub — either it's pushing past a fully
    // scrubbed video, or pulling back before the scrub has even started.
    function isOverflow(deltaY: number) {
      if (deltaY > 0 && targetProgress >= 1 - RELEASE_EPSILON) return true;
      if (deltaY < 0 && targetProgress <= RELEASE_EPSILON) return true;
      return false;
    }

    const onWheel = (e: WheelEvent) => {
      if (!locked) return;
      if (isOverflow(e.deltaY)) {
        releaseLock();
        return;
      }
      addDelta(e.deltaY);
      e.preventDefault();
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? touchStartY;
      const deltaY = touchStartY - y;
      touchStartY = y;
      if (!locked) return;
      if (isOverflow(deltaY)) {
        releaseLock();
        return;
      }
      addDelta(deltaY);
      e.preventDefault();
    };

    // Only relevant while unlocked: scrolling back up to the very top of the
    // document (this section is the first thing on the page) re-engages
    // the lock so it can be scrubbed backward again.
    const onScroll = () => {
      if (!locked && window.scrollY <= 0) {
        engageLock();
        targetProgress = 1;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });

    function frame() {
      currentProgress += (targetProgress - currentProgress) * 0.18;

      if (duration > 0) seekTo(currentProgress * duration);

      if (videoRef.current) {
        videoRef.current.style.transform = `scale(${1 + currentProgress * 0.06})`;
      }
      if (titleRef.current) {
        const t = 1 - clamp(currentProgress / 0.35, 0, 1);
        titleRef.current.style.opacity = String(t);
        titleRef.current.style.transform = `translateY(${(1 - t) * -24}px) scale(${0.96 + t * 0.04})`;
        titleRef.current.style.filter = `blur(${(1 - t) * 10}px)`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = hasStartedScrolling ? "0" : "1";
      }
      if (taglineRef.current) {
        const t = clamp((currentProgress - 0.82) / 0.18, 0, 1);
        taglineRef.current.style.opacity = String(t);
        taglineRef.current.style.transform = `translateY(${(1 - t) * 20}px) scale(${0.97 + t * 0.03})`;
        taglineRef.current.style.filter = `blur(${(1 - t) * 8}px)`;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${currentProgress})`;
      }

      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);

    return () => {
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("seeked", onSeeked);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
      releaseLock();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stopScroll/startScroll are stable context callbacks
  }, [scrubDistance, reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return (
    <div ref={sectionRef} className="relative h-dvh w-full overflow-hidden bg-black">
      <video
        ref={videoRef}
        src={videoSrc}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full origin-center object-cover transition-opacity duration-600"
        style={{ opacity: ready ? 1 : 0, willChange: "transform" }}
      />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/0 to-black/55"
      />

      <div
        ref={titleRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center px-[6%] text-center"
      >
        <span
          className="inline-block font-semibold text-white [text-shadow:0_4px_30px_rgba(0,0,0,0.5)] text-[clamp(30px,7vw,96px)]"
          style={{ willChange: "transform, filter, opacity" }}
        >
          {title}
        </span>
      </div>

      {tagline && (
        <div
          ref={taglineRef}
          className="pointer-events-none absolute inset-0 flex items-center justify-center px-[8%] text-center opacity-0"
        >
          <span className="font-medium text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.5)] text-[clamp(20px,3.4vw,40px)]">
            {tagline}
          </span>
        </div>
      )}

      <div
        ref={hintRef}
        className="scroll-scrub-hint pointer-events-none absolute bottom-[clamp(20px,6vh,48px)] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-white/75 transition-opacity duration-400"
      >
        <span className="text-[clamp(10px,1.4vw,12px)] font-semibold tracking-[0.3em] uppercase">{scrollHint}</span>
        <svg width="14" height="18" viewBox="0 0 14 18">
          <path d="M7 1 L7 17 M2 12 L7 17 L12 12" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-white/12">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-white/50 to-white/95"
        />
      </div>
    </div>
  );
}
