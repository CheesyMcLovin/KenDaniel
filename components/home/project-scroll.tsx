"use client";

import Link from "next/link";
import { DecryptText } from "@/components/effects/decrypt-text";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { LogoMark, ArrowUpRight } from "@/components/ui/icons";
import { TagChip } from "@/components/ui/tag-chip";
import { getProjectCategory } from "@/lib/content/project-category";
import type { Project } from "@/types/project";
import "./project-scroll.css";

const CARD_CLASS = "w-[85vw] shrink-0 sm:w-[30rem]";
const SECONDS_PER_CARD = 6;

/**
 * A continuously auto-scrolling marquee of project cards: the track holds
 * two back-to-back copies of the project list and animates from 0 to -50%,
 * so a card that exits one edge is really the next copy entering the
 * other — a seamless loop, not a bounded scroll-jacked slide. Pauses on
 * hover so a card can actually be read.
 */
export function ProjectScroll({ projects }: { projects: Project[] }) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) {
    return (
      <div className="project-scroll-track flex gap-6 overflow-x-auto pb-4">
        {projects.map((project) => (
          <ProjectScrollCard key={project.id} project={project} className={CARD_CLASS} />
        ))}
      </div>
    );
  }

  return (
    <div className="project-scroll-viewport overflow-hidden">
      <div
        className="project-scroll-marquee flex w-max gap-6"
        style={{ animationDuration: `${projects.length * SECONDS_PER_CARD}s` }}
      >
        {[0, 1].map((copy) =>
          projects.map((project) => (
            <ProjectScrollCard key={`${project.id}-${copy}`} project={project} className={CARD_CLASS} />
          )),
        )}
      </div>
    </div>
  );
}

function ProjectScrollCard({ project, className }: { project: Project; className: string }) {
  const category = getProjectCategory(project);

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`project-scroll-card group relative flex h-110 max-h-full flex-col overflow-hidden rounded-card bg-ink p-6 text-white sm:h-140 sm:p-8 ${className}`}
    >
      <div className="flex items-center justify-between text-xs tracking-wide text-white/45 uppercase">
        <span>{category}</span>
        <span className="grid size-11 place-items-center rounded-pill bg-white/10 text-white ring-1 ring-white/15 transition-transform duration-300 ease-(--ease-spring-snappy) group-hover:rotate-45 group-hover:scale-108">
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
        <LogoMark className="size-18 text-white/90" />
      </div>

      <div className="relative mt-auto flex flex-col gap-2">
        <DecryptText
          lines={[project.title.split("–")[0].trim()]}
          level={3}
          className="text-2xl font-medium tracking-tight sm:text-3xl"
        />
        <p className="max-w-md text-sm text-white/55">{project.summary}</p>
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
