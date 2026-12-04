"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { useIsPhone } from "@/lib/hooks/use-is-phone";
import { DecryptText } from "@/components/effects/decrypt-text";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { LogoMark, ArrowUpRight } from "@/components/ui/icons";
import { TagChip } from "@/components/ui/tag-chip";
import { getProjectCategory } from "@/lib/content/project-category";
import type { Project } from "@/types/project";
import "./project-scroll.css";

const CARD_CLASS = "w-[85vw] shrink-0 sm:w-[30rem]";

/** Phones (and reduced motion) swipe the shelf sideways; everything else gets the pinned, scroll-driven one. */
export function ProjectScroll({ projects }: { projects: Project[] }) {
  const reducedMotion = usePrefersReducedMotion();
  const isPhone = useIsPhone();

  if (!reducedMotion && !isPhone) return <PinnedShelf projects={projects} />;

  return (
    <div className="project-scroll-track -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0">
      {projects.map((project) => (
        <ProjectScrollCard key={project.id} project={project} className={`${CARD_CLASS} snap-start`} />
      ))}
    </div>
  );
}

/**
 * A pinned section whose track slides sideways 1:1 with page scroll — the
 * "browsing a shelf" feel. The track holds two back-to-back copies of the
 * project list and travels a full copy-width over the pin's scroll range,
 * so by the end the (identical) second copy has seamlessly taken the
 * first's place: cards genuinely travel off one edge and the loop re-enters
 * from the other, instead of the old version which just shifted far enough
 * to reveal the last card and stopped.
 */
function PinnedShelf({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [loopWidth, setLoopWidth] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -loopWidth]);

  useLayoutEffect(() => {
    function measure() {
      const track = trackRef.current;
      if (!track) return;
      // One copy plus the gap after it, so the second copy lands exactly where the first began.
      setLoopWidth((track.scrollWidth + 24) / 2);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div ref={sectionRef} className="relative" style={{ height: `${(projects.length + 1) * 45}dvh` }}>
      <div className="project-scroll-viewport sticky top-[82px] flex h-[calc(100dvh-82px)] items-center overflow-hidden">
        <motion.div ref={trackRef} className="flex w-max gap-6 will-change-transform" style={{ x }}>
          {[0, 1].map((copy) =>
            projects.map((project) => (
              <ProjectScrollCard key={`${project.id}-${copy}`} project={project} className={CARD_CLASS} duplicate={copy === 1} />
            )),
          )}
        </motion.div>
      </div>
    </div>
  );
}

/** `duplicate`: the looped second copy, skipped by keyboards and screen readers. */
function ProjectScrollCard({ project, className, duplicate }: { project: Project; className: string; duplicate?: boolean }) {
  const category = getProjectCategory(project);

  return (
    <Link
      href={`/projects/${project.slug}`}
      aria-hidden={duplicate}
      tabIndex={duplicate ? -1 : undefined}
      className={`project-scroll-card group relative flex h-110 max-h-full flex-col overflow-hidden rounded-card bg-ink p-6 text-white sm:h-140 sm:p-8 ${className}`}
    >
      <div className="flex items-center justify-between text-xs tracking-wide text-white/95 uppercase">
        <span>{category}</span>
        <span className="grid size-11 place-items-center rounded-pill bg-white/10 text-white ring-1 ring-white/15 transition-transform duration-300 ease-(--ease-spring-snappy) group-hover:rotate-45 group-hover:scale-108">
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      {/* In the flow, so it takes the free space and never sits on the title. */}
      <div aria-hidden className="pointer-events-none grid min-h-0 flex-1 place-items-center overflow-hidden py-3">
        <LogoMark className="size-16 text-white/90 sm:size-18" />
      </div>

      <div className="relative flex flex-col gap-2">
        <DecryptText
          lines={[project.title.split("–")[0].trim()]}
          level={2}
          className="text-2xl font-medium tracking-tight sm:text-3xl"
        />
        <p className="max-w-md text-sm text-white/95">{project.summary}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.techStack.slice(0, 3).map((tech) => (
            <TagChip key={tech} tone="light">
              {tech}
            </TagChip>
          ))}
        </div>
      </div>
    </Link>
  );
}
