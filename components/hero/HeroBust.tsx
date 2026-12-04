"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { InteractiveBust } from "./InteractiveBust";
import styles from "./landing-hero.module.css";

const EASE = "cubic-bezier(.2,.8,.2,1)";
const FORM_MS = 2400;
const SINGLE_MS = 900;
/** Where a lone final frame starts from when it is resculpted. */
const UNFORMED: Keyframe = { opacity: 0.45, filter: "blur(14px) grayscale(0.8)", transform: "translateY(28px) scale(1.02)" };

interface HeroBustProps {
  frames: string[];
  reducedMotion: boolean;
}

export function HeroBust({ frames, reducedMotion }: HeroBustProps) {
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [playKey, setPlayKey] = useState(0);
  const [waveSignal, setWaveSignal] = useState(0);

  // The avatar is there from the first paint; this plays only for "resculpt". Cross-fade through the clay stages with a slight scale settle, or rise + sharpen a lone final frame.
  useEffect(() => {
    if (playKey === 0 || reducedMotion) return;
    const els = frameRefs.current.slice(0, frames.length).filter(Boolean) as HTMLDivElement[];
    const animations: Animation[] = [];
    const n = els.length;
    if (n === 1) {
      animations.push(
        els[0].animate(
          [UNFORMED, { opacity: 1, filter: "none", transform: "none" }],
          { duration: SINGLE_MS, easing: EASE },
        ),
      );
    } else {
      // Frame i owns the slice [i/n, (i+1)/n]: it fades in at the start of its slice while settling
      // from 1.02 to 1, then fades out as the next frame fades in on top of it.
      const fade = 0.3 / n;
      els.forEach((el, i) => {
        const begin = i / n;
        const end = (i + 1) / n;
        // The first stage starts visible.
        const keyframes: Keyframe[] = [{ offset: 0, opacity: i === 0 ? 1 : 0, transform: "scale(1.02)" }];
        if (begin > 0) keyframes.push({ offset: begin, opacity: 0, transform: "scale(1.02)" });
        keyframes.push({ offset: begin + fade, opacity: 1 });
        if (i === n - 1) {
          keyframes.push({ offset: 1, opacity: 1, transform: "scale(1)" });
        } else {
          keyframes.push({ offset: end + fade, opacity: 1, transform: "scale(1)" });
          keyframes.push({ offset: Math.min(1, end + 2 * fade), opacity: 0, transform: "scale(1)" });
          if (end + 2 * fade < 1) keyframes.push({ offset: 1, opacity: 0, transform: "scale(1)" });
        }
        animations.push(el.animate(keyframes, { duration: FORM_MS, easing: "linear", fill: "both" }));
      });
    }
    return () => animations.forEach((anim) => anim.cancel());
  }, [reducedMotion, playKey, frames.length]);

  /** Only the final stage shows, except while resculpting. */
  function frameStyle(i: number) {
    return i === frames.length - 1 ? undefined : { opacity: 0 };
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center">
      {/* Size container: the avatar takes the area's height (plus a reach down behind the Ask bar on
          desktop) and may spill a little past the column's sides, where its image is empty. */}
      <div className="relative min-h-0 w-full flex-1 [container-type:size] [--bust-reach:0px] [--bust-width:100cqw] lg:[--bust-reach:116px] lg:[--bust-width:104cqw]">
        <div
          className="absolute left-1/2 aspect-[12/13] -translate-x-1/2"
          style={{ bottom: "calc(-1 * var(--bust-reach))", height: "min(calc(100cqh + var(--bust-reach)), calc(var(--bust-width) * 13 / 12))" }}
        >
          {frames.map((src, i) =>
            i === frames.length - 1 ? (
              // The final stage is the interactive bust (its own edge mask, wave, pull and gaze).
              <div
                key={src}
                ref={(el) => {
                  frameRefs.current[i] = el;
                }}
                className={`${styles.focusIn} absolute inset-0`}
                style={frameStyle(i)}
              >
                <InteractiveBust waveSignal={waveSignal} reducedMotion={reducedMotion} />
              </div>
            ) : (
              <div
                key={src}
                ref={(el) => {
                  frameRefs.current[i] = el;
                }}
                className={styles.bustFrame}
                style={frameStyle(i)}
              >
                <Image src={src} alt="" fill sizes="(min-width: 1024px) 24vw, 60vw" className="object-contain object-bottom" />
              </div>
            ),
          )}
        </div>
      </div>

      <div className={`${styles.riseIn} absolute top-[8%] right-0 z-30 flex flex-col items-end gap-2`} style={{ "--i": 5 } as CSSProperties}>
        <button
          type="button"
          onClick={() => setWaveSignal((n) => n + 1)}
          className={`${styles.iconPill} min-h-10 cursor-pointer rounded-full px-3.5 text-[13px] text-[var(--text)]`}
        >
          say hi 👋
        </button>
        <button
          type="button"
          onClick={() => setPlayKey((k) => k + 1)}
          className="min-h-8 cursor-pointer px-1 text-[13px] text-[var(--muted)] transition-colors duration-300 hover:text-[var(--rim)]"
        >
          ↻ resculpt
        </button>
      </div>
    </div>
  );
}
