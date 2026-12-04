"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

// SWAP THESE: photos in /public/gallery, with their pixel size so the page never jumps while they load.
const photos = [
  { src: "/gallery/img-1.jpg", width: 1536, height: 2048 },
  { src: "/gallery/img-2.jpg", width: 4096, height: 3072 },
  { src: "/gallery/img-3.jpg", width: 3072, height: 4096 },
  { src: "/gallery/img-4.jpg", width: 4096, height: 3072 },
  { src: "/gallery/img-5.jpg", width: 3072, height: 4096 },
  { src: "/gallery/img-6.jpg", width: 3072, height: 4096 },
  { src: "/gallery/img-7.jpg", width: 3024, height: 4032 },
  { src: "/gallery/img-8.jpg", width: 4096, height: 2304 },
  { src: "/gallery/img-9.jpg", width: 3072, height: 4096 },
  { src: "/gallery/img-10.jpg", width: 844, height: 1500 },
  { src: "/gallery/img-11.jpg", width: 1100, height: 1467 },
  { src: "/gallery/img-12.jpg", width: 1100, height: 619 },
];
const images = photos.map((photo) => photo.src);

/**
 * Multi-column scroll parallax gallery — adapted from the "Skiper 30"
 * community component (itself inspired by siena.film's site). Ported to
 * this codebase's existing `motion` package (framer-motion's current
 * name, already installed for Dock/StaggeredMenu/ScrollStack) instead of
 * adding a second copy via `framer-motion`.
 *
 * Dropped the source's own local Lenis instance entirely — this site
 * already runs a single global Lenis smoother (see ScrollProvider,
 * mounted in app/layout.tsx). A second instance here would fight it for
 * scroll input, the same class of bug already hit once this session with
 * GSAP ScrollTrigger. `useScroll`/`useTransform` read real scroll
 * position directly and work fine against the existing smoother without
 * needing their own.
 */
export function ParallaxGallery() {
  const gallery = useRef<HTMLDivElement>(null);
  const [dimension, setDimension] = useState({ width: 0, height: 0 });
  const reducedMotion = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: gallery,
    offset: ["start end", "end start"],
  });

  const { height } = dimension;
  const y = useTransform(scrollYProgress, [0, 1], [0, height * 2]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, height * 3.3]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, height * 1.25]);
  const y4 = useTransform(scrollYProgress, [0, 1], [0, height * 3]);

  useEffect(() => {
    const resize = () => setDimension({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", resize);
    resize();
    return () => window.removeEventListener("resize", resize);
  }, []);

  return (
    <section aria-label="Photo gallery" className="w-full overflow-hidden bg-background text-black">
      <PhoneGallery still={reducedMotion} />

      <div ref={gallery} className="relative box-border hidden sm:flex h-[175dvh] gap-[2vw] overflow-hidden p-[2vw]">
        <Column images={[images[0], images[1], images[2]]} y={reducedMotion ? undefined : y} top="-45%" />
        <Column images={[images[3], images[4], images[5]]} y={reducedMotion ? undefined : y2} top="-95%" />
        <Column images={[images[6], images[7], images[8]]} y={reducedMotion ? undefined : y3} top="-45%" />
        <Column images={[images[9], images[10], images[11]]} y={reducedMotion ? undefined : y4} top="-75%" />
      </div>
    </section>
  );
}

const PHONE_COLUMNS = [photos.slice(0, 6), photos.slice(6)];
/** Height of the shorter column, in column widths; the window shows most of it and the rest scrolls through. */
const PHONE_WINDOW =
  0.66 * Math.min(...PHONE_COLUMNS.map((column) => column.reduce((sum, p) => sum + p.height / p.width, 0)));

/**
 * Phones: two columns of whole photos behind a window. Both travel up as the page scrolls, the
 * right one well ahead of the left, each by exactly the part of it that doesn't fit.
 */
function PhoneGallery({ still }: { still: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });

  function travel(column: HTMLDivElement | null, progress: number, start: number, end: number) {
    if (!column || !frame.current) return 0;
    const hidden = Math.max(0, column.offsetHeight - frame.current.offsetHeight);
    return -hidden * Math.min(1, Math.max(0, (progress - start) / (end - start)));
  }
  const slow = useTransform(scrollYProgress, (p) => travel(left.current, p, 0.4, 0.85));
  const fast = useTransform(scrollYProgress, (p) => travel(right.current, p, 0.25, 0.6));

  return (
    <div
      ref={frame}
      className="relative mx-4 mb-12 flex items-start gap-3 overflow-hidden rounded-card-sm sm:hidden"
      style={still ? undefined : { height: `calc((50vw - 22px) * ${PHONE_WINDOW.toFixed(3)})` }}
    >
      {PHONE_COLUMNS.map((column, i) => (
        <motion.div
          key={i}
          ref={i === 0 ? left : right}
          className="flex min-w-0 flex-1 flex-col gap-3 will-change-transform"
          style={still ? undefined : { y: i === 0 ? slow : fast }}
        >
          {column.map((photo) => (
            // eslint-disable-next-line @next/next/no-img-element -- natural-height columns
            <img
              key={photo.src}
              {...photo}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-auto w-full rounded-card-sm"
            />
          ))}
        </motion.div>
      ))}
    </div>
  );
}

interface ColumnProps {
  images: string[];
  y?: MotionValue<number>;
  top: string;
}

function Column({ images: columnImages, y, top }: ColumnProps) {
  return (
    <motion.div
      className="relative flex h-full w-1/4 min-w-0 flex-col gap-[2vw] will-change-transform"
      style={{ y, top }}
    >
      {columnImages.map((src, i) => (
        <div key={src + i} className="relative h-full w-full overflow-hidden rounded-card-sm">
          {/* eslint-disable-next-line @next/next/no-img-element -- scroll-parallax reads this element's layout directly, next/image's wrapper interferes with the column's height math */}
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            className="pointer-events-none h-full w-full object-cover"
          />
        </div>
      ))}
    </motion.div>
  );
}
