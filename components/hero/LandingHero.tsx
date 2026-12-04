"use client";

import { useContactModal } from "@/components/contact/contact-modal-context";
import { useIntroReady } from "@/components/effects/intro-ready-context";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import type { HeroProject } from "@/content/hero";
import { HeroIntro } from "./HeroIntro";
import { HeroBust } from "./HeroBust";
import { ProjectCards } from "./ProjectCards";
import { AskKen } from "./AskKen";
import { geist, instrumentSerif } from "./landing-fonts";
import styles from "./landing-hero.module.css";

interface LandingHeroProps {
  /** Avatar stages, ending with the final render. */
  frames: string[];
  projects: HeroProject[];
  cvHref: string | null;
}

/**
 * Landing hero: intro on the left, the interactive 3D bust in the centre,
 * project cards on the right and an "Ask Ken" bar.
 * A plain section; it never touches page scrolling.
 */
export function LandingHero({ frames, projects, cvHref }: LandingHeroProps) {
  const { openContactModal } = useContactModal();
  const { ready } = useIntroReady();
  const reducedMotion = usePrefersReducedMotion();
  // The entrance waits for the site's intro loader so it isn't played underneath it.
  const start = ready || reducedMotion;

  return (
    <section
      className={`${styles.hero} ${geist.variable} ${instrumentSerif.variable} rounded-b-card`}
    >
      <div className={styles.headerBar} aria-hidden />
      <h1 className="sr-only">Ken Daniel Llamanzares — Software Engineer</h1>

      <div className="shell relative z-10 grid max-w-[112rem] grid-cols-[minmax(0,1fr)] gap-10 px-5 pt-28 pb-32 sm:px-8 lg:h-svh lg:min-h-[720px] lg:grid-cols-[minmax(0,1fr)_minmax(0,38%)_minmax(0,1fr)] lg:gap-8 lg:pt-[104px] lg:pb-[96px]">
        <div className="relative z-20 lg:self-center">
          <HeroIntro start={start} reducedMotion={reducedMotion} cvHref={cvHref} onLetsTalk={openContactModal} />
        </div>

        <div className="flex min-h-0 flex-col items-center gap-4">
          <div className="h-[min(100vw,520px)] w-full min-h-0 lg:h-auto lg:flex-1">
            <HeroBust frames={frames} start={start} reducedMotion={reducedMotion} />
          </div>
          <div className="hidden w-full justify-center lg:flex">
            <AskKen start={start} reducedMotion={reducedMotion} />
          </div>
        </div>

        <div className="flex min-h-0 lg:max-h-full lg:w-full lg:max-w-[clamp(15rem,24vw,24rem)] lg:self-center lg:justify-self-end">
          <ProjectCards projects={projects} start={start} reducedMotion={reducedMotion} />
        </div>

        <div className="flex justify-center lg:hidden">
          <AskKen start={start} reducedMotion={reducedMotion} />
        </div>
      </div>
    </section>
  );
}
