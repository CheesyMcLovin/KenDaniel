"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { FileText, Mail } from "lucide-react";
import { FaLinkedin } from "react-icons/fa";
import { SiGithub } from "react-icons/si";
import { heroContent } from "@/content/hero";
import styles from "./landing-hero.module.css";

/** Rolls to the next role every 3s; the first role is repeated at the end so the roll can wrap without jumping. */
function RoleSlot({ reducedMotion }: { reducedMotion: boolean }) {
  const roles = heroContent.roles;
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setAnimate(true);
      setIndex((i) => i + 1);
    }, 3000);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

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

/** Place in the opening sequence (see landing-hero.module.css). */
const order = (i: number) => ({ "--i": i }) as CSSProperties;

interface HeroIntroProps {
  reducedMotion: boolean;
  cvHref: string | null;
  onLetsTalk: () => void;
}

export function HeroIntro({ reducedMotion, cvHref, onLetsTalk }: HeroIntroProps) {
  const iconPill = "inline-flex h-11 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium";

  return (
    <div className="flex flex-col">
      <p style={order(0)} className={`${styles.riseIn} ${styles.serif} text-[clamp(2.6rem,4.1vw,4rem)] leading-[1.05] italic text-[var(--muted)]`}>
        {heroContent.greeting}
      </p>
      <p style={order(1)} className={`${styles.riseIn} ${styles.serif} text-[clamp(3.2rem,5.2vw,5rem)] text-[var(--text)]`}>
        <RoleSlot reducedMotion={reducedMotion} />
      </p>

      <p style={order(2)} className={`${styles.riseIn} mt-5 max-w-[34ch] text-[15px] leading-relaxed text-[var(--muted)] sm:text-base`}>
        {heroContent.sub}
      </p>

      <div style={order(3)} className={`${styles.riseIn} mt-7 flex flex-wrap gap-3`}>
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
      </div>

      <div style={order(4)} className={`${styles.riseIn} mt-4 flex flex-wrap gap-2`}>
        {cvHref && (
          <a href={cvHref} download className={`${styles.iconPill} ${iconPill}`}>
            <FileText className="size-4" aria-hidden /> CV
          </a>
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
      </div>
    </div>
  );
}
