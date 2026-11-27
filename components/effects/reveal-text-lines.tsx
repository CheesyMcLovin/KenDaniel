"use client";

import { Fragment, useEffect, useState } from "react";
import { useRevealVisible } from "@/components/effects/use-reveal-visible";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

interface RevealTextLinesProps {
  segments: { text: string; className?: string }[];
  delay?: number;
  lineStagger?: number;
}

/** Slides wrapped text up line by line, using wherever the browser actually broke the lines. */
export function RevealTextLines({ segments, delay = 0, lineStagger = 110 }: RevealTextLinesProps) {
  const { ref, visible } = useRevealVisible<HTMLSpanElement>();
  const reducedMotion = usePrefersReducedMotion();
  // Line number of each word, measured once the text scrolls into view.
  const [lineOf, setLineOf] = useState<number[] | null>(null);

  useEffect(() => {
    if (!visible || !ref.current) return;
    const tops: number[] = [];
    const words = ref.current.querySelectorAll<HTMLElement>("[data-word]");
    setLineOf(
      Array.from(words, (word) => {
        if (!tops.includes(word.offsetTop)) tops.push(word.offsetTop);
        return tops.indexOf(word.offsetTop);
      }),
    );
  }, [visible, ref]);

  const words = segments.flatMap(({ text, className }) => text.split(" ").map((word) => ({ word, className })));
  const shown = reducedMotion || lineOf !== null;

  return (
    <span ref={ref} className="block">
      {words.map(({ word, className }, index) => {
        const wait = delay + (lineOf?.[index] ?? 0) * lineStagger;
        return (
          <Fragment key={index}>
            <span data-word className="-mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-top">
              <span
                className={`inline-block ${className ?? ""}`}
                style={{
                  transform: shown ? "translateY(0)" : "translateY(110%)",
                  opacity: shown ? 1 : 0,
                  transition: reducedMotion
                    ? undefined
                    : `transform 800ms var(--ease-out-cubic) ${wait}ms, opacity 800ms var(--ease-out-cubic) ${wait}ms`,
                }}
              >
                {word}
              </span>
            </span>{" "}
          </Fragment>
        );
      })}
    </span>
  );
}
