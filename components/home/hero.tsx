"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { profile } from "@/lib/content/profile";
import { WordsPullUp } from "@/components/effects/words-pull-up";
import { PillButton } from "@/components/ui/pill-button";
import { useContactModal } from "@/components/contact/contact-modal-context";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import "./hero.css";

const nameParts = profile.name.split(" ");
const heroName = nameParts.slice(0, -1).join(" ");

/**
 * Full-viewport video hero: a looping reel behind a giant pulled-up name
 * and a short intro, adapted from the "Prisma" community hero component.
 * The global `Header` (already absolute + white text on this page) already
 * supplies site navigation, so — matching this hero's own prior design —
 * there's no second nav bar duplicating it here.
 */
export function Hero() {
  const { openContactModal } = useContactModal();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section className="h-dvh w-full">
      <div className="relative h-full w-full overflow-hidden rounded-b-card bg-black">
        {reducedMotion ? (
          <Image
            src="/hero/server-loop-poster.jpg"
            alt=""
            aria-hidden
            fill
            priority
            className="object-cover"
          />
        ) : (
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/hero/server-loop-poster.jpg"
            className="absolute inset-0 h-full w-full object-cover"
            src="/hero/server-loop.mp4"
          />
        )}

        <div aria-hidden className="hero-grain pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/40 via-black/10 to-black/70" />

        <div className="absolute inset-x-0 bottom-0 px-6 pb-28 text-white sm:px-10 sm:pb-10">
          <div className="grid grid-cols-12 items-end gap-6">
            <div className="col-span-12 lg:col-span-8">
              <h1 className="leading-[0.85] font-semibold tracking-tight text-[18vw] sm:text-[15vw] lg:text-[11vw]">
                <WordsPullUp text={heroName} showAsterisk />
              </h1>
            </div>

            <div className="col-span-12 flex flex-col gap-5 pb-2 lg:col-span-4">
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="text-xs text-white/70 sm:text-sm md:text-base"
              >
                {profile.summary}
              </motion.p>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <PillButton variant="light" arrow="right" onClick={openContactModal} className="self-start">
                  Get in touch
                </PillButton>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
