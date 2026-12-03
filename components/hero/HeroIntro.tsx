"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { FileText, Mail } from "lucide-react";
import { FaLinkedin } from "react-icons/fa";
import { SiGithub } from "react-icons/si";
import { heroContent } from "@/content/hero";
import styles from "./landing-hero.module.css";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Rolls to the next role every 3s; the first role is repeated at the end so the roll can wrap without jumping. */
function RoleSlot({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  const roles = heroContent.roles;
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const id = window.setInterval(() => {
      setAnimate(true);
      setIndex((i) => i + 1);
    }, 3000);
    return () => window.clearInterval(id);
  }, [active, reducedMotion]);

  function onRollEnd() {
    if (index === roles.length) {
      setAnimate(false);
      setIndex(0);
    }
  }

  return (
    <span className={styles.slot} aria-live="off">
      <span
        className={styles.slotTrack}
        style={{
          transform: `translateY(${-index * 2.35}em)`,
          transition: animate ? "transform 560ms cubic-bezier(.2,.8,.2,1)" : "none",
        }}
        onTransitionEnd={onRollEnd}
      >
        {[...roles, roles[0]].map((role, i) => (
          <span key={i} aria-hidden={i !== index % roles.length}>
            {/* Two lines, breaking before the last word. */}
            {role.slice(0, role.lastIndexOf(" "))} <br />
            {role.slice(role.lastIndexOf(" ") + 1)}
          </span>
        ))}
      </span>
    </span>
  );
}

interface HeroIntroProps {
  start: boolean;
  reducedMotion: boolean;
  cvHref: string | null;
  onLetsTalk: () => void;
}

export function HeroIntro({ start, reducedMotion, cvHref, onLetsTalk }: HeroIntroProps) {
  const rise = (i: number) =>
    ({
      initial: { opacity: 0, y: 18 },
      animate: start ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
      transition: reducedMotion ? { duration: 0 } : { duration: 0.7, ease: EASE, delay: i * 0.08 },
    });

  const iconPill = "inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium";

  return (
    <div className="flex flex-col">
      <motion.p {...rise(0)} className={`${styles.serif} text-[clamp(2.6rem,4.1vw,4rem)] leading-[1.05] italic text-[var(--muted)]`}>
        {heroContent.greeting}
      </motion.p>
      <motion.p {...rise(1)} className={`${styles.serif} text-[clamp(3.2rem,5.2vw,5rem)] text-[var(--text)]`}>
        <RoleSlot active={start} reducedMotion={reducedMotion} />
      </motion.p>

      <motion.p {...rise(2)} className="mt-5 max-w-[34ch] text-[15px] leading-relaxed text-[var(--muted)] sm:text-base">
        {heroContent.sub}
      </motion.p>

      <motion.div {...rise(3)} className="mt-7 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onLetsTalk}
          className={`${styles.pillSolid} inline-flex h-11 cursor-pointer items-center rounded-full px-5 text-[15px] font-medium`}
        >
          Let’s talk
        </button>
        <Link href="/about" className={`${styles.pillOutline} inline-flex h-11 items-center rounded-full px-5 text-[15px] font-medium`}>
          About me
        </Link>
      </motion.div>

      <motion.div {...rise(4)} className="mt-4 flex flex-wrap gap-2">
        {cvHref ? (
          <a href={cvHref} download className={`${styles.iconPill} ${iconPill}`}>
            <FileText className="size-4" aria-hidden /> CV
          </a>
        ) : (
          <span className={`${styles.iconPill} ${iconPill} cursor-not-allowed opacity-50`} title="CV coming soon" aria-disabled>
            <FileText className="size-4" aria-hidden /> CV
          </span>
        )}
        <a href={heroContent.socials.linkedin} target="_blank" rel="noreferrer" className={`${styles.iconPill} ${iconPill}`}>
          <FaLinkedin className="size-4" aria-hidden /> LinkedIn
        </a>
        <a href={heroContent.socials.github} target="_blank" rel="noreferrer" className={`${styles.iconPill} ${iconPill}`}>
          <SiGithub className="size-4" aria-hidden /> GitHub
        </a>
        <a href={`mailto:${heroContent.socials.email}`} className={`${styles.iconPill} ${iconPill}`}>
          <Mail className="size-4" aria-hidden /> Email
        </a>
      </motion.div>
    </div>
  );
}
