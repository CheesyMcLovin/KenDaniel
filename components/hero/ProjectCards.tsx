"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties, type UIEvent } from "react";
import { AudioLines, Landmark, ShieldCheck, SquareTerminal, Thermometer, Users, Waves, Workflow } from "lucide-react";
import type { HeroProject, ProjectIcon } from "@/content/hero";
import { CardArt } from "./CardArt";
import styles from "./landing-hero.module.css";

const ICONS: Record<ProjectIcon, typeof ShieldCheck> = {
  shield: ShieldCheck,
  terminal: SquareTerminal,
  waves: Waves,
  landmark: Landmark,
  thermal: Thermometer,
  people: Users,
  audio: AudioLines,
  workflow: Workflow,
};

interface ProjectCardsProps {
  projects: HeroProject[];
}

export function ProjectCards({ projects }: ProjectCardsProps) {
  const [current, setCurrent] = useState(0);

  // The counter runs from the first card to the last as the list scrolls (sideways on phones).
  function onScroll(e: UIEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    const x = el.scrollWidth - el.clientWidth;
    const y = el.scrollHeight - el.clientHeight;
    const progress = x > y ? el.scrollLeft / x : el.scrollTop / Math.max(1, y);
    setCurrent(Math.round(Math.min(1, Math.max(0, progress)) * (projects.length - 1)));
  }

  return (
    <div className="relative flex min-h-0 w-full flex-col">
      <div
        className="absolute top-1/2 right-full mr-4 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
        aria-hidden
      >
        {projects.map((project, i) => (
          <span key={project.id} className={styles.tick} data-on={i === current} />
        ))}
      </div>
      <div className="mb-3 flex items-baseline justify-between text-[12px] tracking-[0.08em] text-[var(--muted)]">
        <span>PROJECTS · click to open</span>
        <span className="tabular-nums">
          {current + 1} / {projects.length}
        </span>
      </div>

      {/* data-lenis-prevent: wheel/touch inside this list scrolls the list itself, then hands off to the page. */}
      <div
        onScroll={onScroll}
        data-lenis-prevent
        className={`${styles.cardList} -mx-1 flex min-h-0 snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 lg:snap-none lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:pr-2 lg:pb-10`}
      >
        {projects.map((project, i) => {
          const Icon = ICONS[project.icon];
          return (
            <div
              key={project.id}
              className={`${styles.slideIn} w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-full`}
              style={{ "--i": i } as CSSProperties}
            >
              <Link href={project.href} className={`${styles.card} flex flex-col overflow-hidden`}>
                <div className="flex flex-col gap-1.5 p-4 pb-3">
                  <div className="flex items-center gap-2.5 text-[12px] text-[var(--muted)]">
                    <span className="grid size-7 place-items-center rounded-lg bg-[rgb(161_0_255/0.12)] text-[var(--rim)]">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span>{project.year ? `${project.name} · ${project.year}` : project.name}</span>
                  </div>
                  <span className="text-[12px] font-medium text-[var(--accent)]">{project.role}</span>
                  <span className="line-clamp-2 text-[16px] leading-snug font-medium text-[var(--text)]">
                    {project.title}
                  </span>
                </div>
                <div className="relative mx-4 h-24 overflow-hidden rounded-t-lg">
                  {project.shot ? (
                    <Image
                      src={project.shot}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 24vw, 70vw"
                      className="object-cover object-top"
                    />
                  ) : (
                    <CardArt icon={project.icon} />
                  )}
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
