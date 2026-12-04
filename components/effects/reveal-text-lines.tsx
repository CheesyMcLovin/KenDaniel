"use client";

import { Fragment, useEffect, useState } from "react";
import { useRevealVisible } from "@/components/effects/use-reveal-visible";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

interface RevealTextLinesProps {
  segments: { text: string; className?: string }[];
  delay?: number;
  lineStagger?: number;
}

const DURATION_MS = 800;

/**
 * Slides wrapped text up line by line, using wherever the browser actually broke the lines. Each line
 * is one animation (not one per word), and the text goes back to being plain text once it has played.
 */
export function RevealTextLines({ segments, delay = 0, lineStagger = 110 }: RevealTextLinesProps) {
  const { ref, visible } = useRevealVisible<HTMLSpanElement>();
  const reducedMotion = usePrefersReducedMotion();
  // Index of the first word of each line, measured once the text scrolls into view.
  const [lineStarts, setLineStarts] = useState<number[] | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!visible || !ref.current) return;
    const starts: number[] = [];
    let top = -Infinity;
    ref.current.querySelectorAll<HTMLElement>("[data-word]").forEach((word, i) => {
      if (word.offsetTop > top + 2) starts.push(i);
      top = Math.max(top, word.offsetTop);
    });
    setLineStarts(starts);
    const timer = window.setTimeout(() => setDone(true), delay + starts.length * lineStagger + DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [visible, ref, delay, lineStagger]);

  const words = segments.flatMap(({ text, className }) => text.split(" ").map((word) => ({ word, className })));

  if (done || reducedMotion) {
    return (
      <span ref={ref} className="block">
        {segments.map(({ text, className }, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className={className}>{text}</span>
          </Fragment>
        ))}
      </span>
    );
  }

  if (lineStarts) {
    return (
      <span ref={ref} className="block">
        {lineStarts.map((start, line) => (
          <span key={start} className="-mb-[0.15em] block overflow-hidden pb-[0.15em] whitespace-nowrap">
            <span
              className="reveal-line block"
              style={{ animationDuration: `${DURATION_MS}ms`, animationDelay: `${delay + line * lineStagger}ms` }}
            >
              {words.slice(start, lineStarts[line + 1]).map(({ word, className }, i) => (
                <Fragment key={i}>
                  <span className={className}>{word}</span>{" "}
                </Fragment>
              ))}
            </span>
          </span>
        ))}
      </span>
    );
  }

  return (
    <span ref={ref} className="block opacity-0">
      {words.map(({ word, className }, i) => (
        <Fragment key={i}>
          <span data-word className={className}>
            {word}
          </span>{" "}
        </Fragment>
      ))}
    </span>
  );
}
