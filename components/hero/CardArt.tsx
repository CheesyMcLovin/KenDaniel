import { Fragment } from "react";
import { ArrowRight, Check, FileText, Mail, MapPin, ShieldAlert, UserCheck } from "lucide-react";
import type { ProjectIcon } from "@/content/hero";
import styles from "./landing-hero.module.css";

/** Small drawings that stand in for a project's screenshot. */
export function CardArt({ icon }: { icon: ProjectIcon }) {
  if (icon === "shield") {
    return (
      <div className={styles.art}>
        <span className={styles.artRow}>
          <span className={styles.artBar} style={{ width: "58%" }} />
        </span>
        <span className={`${styles.artTag} self-end`}>
          <ShieldAlert className="size-3.5" aria-hidden /> Looks like phishing
        </span>
      </div>
    );
  }
  if (icon === "terminal") {
    return (
      <div className={`${styles.art} ${styles.artTerminal}`}>
        <span>$ dbcheck</span>
        {["SQL Server", "MongoDB"].map((db) => (
          <span key={db} className="flex items-center gap-1.5">
            <Check className="size-3.5 text-[#dcafff]" aria-hidden /> {db}
          </span>
        ))}
      </div>
    );
  }
  if (icon === "waves") {
    return (
      <div className={`${styles.art} !p-0`}>
        <svg viewBox="0 0 320 96" preserveAspectRatio="none" className="size-full" aria-hidden>
          <path d="M0 48q40-18 80 0t80 0 80 0 80 0v48H0z" fill="#c2a3ff" />
          <path d="M0 64q40-16 80 0t80 0 80 0 80 0v32H0z" fill="#a100ff" />
          <path d="M0 80q40-12 80 0t80 0 80 0 80 0v16H0z" fill="#7500c0" />
        </svg>
      </div>
    );
  }
  if (icon === "thermal") {
    return (
      <div className={`${styles.art} ${styles.artThermal}`}>
        <span className="absolute top-[18%] left-[52%] h-[58%] w-[26%] rounded-md border-2 border-white" />
      </div>
    );
  }
  if (icon === "people") {
    return (
      <div className={styles.art}>
        {[72, 46, 88].map((width) => (
          <span key={width} className="flex items-center gap-2">
            <span className="size-4 rounded-full bg-[#a100ff]" />
            <span className="h-1.5 flex-1 rounded-full bg-white">
              <span className={`${styles.artBar} block`} style={{ width: `${width}%` }} />
            </span>
          </span>
        ))}
      </div>
    );
  }
  if (icon === "audio") {
    return (
      <div className={`${styles.art} !flex-row items-center !gap-[5px]`}>
        {[20, 38, 62, 30, 78, 100, 54, 84, 40, 66, 92, 48, 26, 58, 36, 18].map((height, i) => (
          <span key={i} className="flex-1 rounded-full bg-[#a100ff]" style={{ height: `${height * 0.8}%` }} />
        ))}
      </div>
    );
  }
  if (icon === "workflow") {
    return (
      <div className={`${styles.art} !flex-row items-center !justify-between !px-6`}>
        {[FileText, UserCheck, Mail].map((Step, i) => (
          <Fragment key={i}>
            {i > 0 && <ArrowRight className="size-4" aria-hidden />}
            <span className="grid size-11 place-items-center rounded-xl bg-white text-[#7500c0]">
              <Step className="size-5" aria-hidden />
            </span>
          </Fragment>
        ))}
      </div>
    );
  }
  return (
    <div className={`${styles.art} ${styles.artMap}`}>
      {[
        [22, 30],
        [52, 52],
        [76, 22],
      ].map(([left, top], i) => (
        <MapPin
          key={left}
          className="absolute size-6"
          style={{ left: `${left}%`, top: `${top}%` }}
          fill={i === 1 ? "#a100ff" : "#fff"}
          color="#7500c0"
          aria-hidden
        />
      ))}
    </div>
  );
}
