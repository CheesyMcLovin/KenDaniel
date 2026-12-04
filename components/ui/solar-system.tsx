"use client";

import React, { useState, type CSSProperties } from "react";
import { Orbit as OrbitIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import "./solar-system.css";

/** A planet orbiting the core. */
export interface SolarSystemItem {
  id: string;
  label: string;
  /** Hover highlight colour for the card border and the beam to the core. */
  color: string;
  svg: React.ReactNode;
}

/** One ring of planets. */
export interface OrbitConfig {
  id: string;
  /** CSS length for the ring radius, e.g. "var(--radius-inner)". */
  radiusClass: string;
  /** Seconds for one full revolution. */
  speed: number;
  items: SolarSystemItem[];
}

export interface SolarSystemProps extends React.HTMLAttributes<HTMLDivElement> {
  orbits: OrbitConfig[];
  /** Image URL or element for the core. Defaults to an orbit icon. */
  centerLogo?: string | React.ReactNode;
  centerLogoAlt?: string;
  isPaused?: boolean;
  speedMultiplier?: number;
  /** Shown under the system only in narrow columns, where planets drop their labels. */
  caption?: React.ReactNode;
}

const DUST = [
  { delay: "-4s", radius: "0.42", color: "#a100ff" },
  { delay: "-11s", radius: "0.66", color: "#7500c0" },
  { delay: "-19s", radius: "0.86", color: "#be82ff" },
  { delay: "-28s", radius: "1", color: "#a100ff" },
  { delay: "-7s", radius: "0.5", color: "#dcafff" },
  { delay: "-15s", radius: "0.92", color: "#7500c0" },
];

/** Typed helper for CSS custom properties in inline styles. */
function vars(values: Record<string, string | number | undefined>): CSSProperties {
  return values as CSSProperties;
}

/**
 * A tilted 3D "solar system": rings of labelled cards orbit a core. Adapted
 * from a community component to a light theme in the site's purple; ring
 * sizes come from the container width (see solar-system.css).
 */
export const SolarSystem = React.forwardRef<HTMLDivElement, SolarSystemProps>(
  ({ centerLogo, centerLogoAlt = "", orbits, isPaused = false, speedMultiplier = 1, caption, className, ...props }, ref) => {
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const playState = isPaused ? "paused" : "running";

    const core = (
      <div className="relative z-20 flex size-14 items-center justify-center rounded-full border-2 border-accent/40 bg-white p-2 text-accent shadow-[0_0_30px_rgba(161,0,255,0.25)] md:size-[4.5rem]">
        {typeof centerLogo === "string" ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary logo URLs from props
          <img src={centerLogo} alt={centerLogoAlt} width={80} height={80} className="size-full rounded-full object-contain" />
        ) : (
          (centerLogo ?? <OrbitIcon className="size-7" />)
        )}
      </div>
    );

    return (
      <div className="solar-frame">
        <div
          ref={ref}
          className={cn(
            "solar-system relative flex w-full items-center justify-center overflow-visible select-none perspective-[1200px]",
            className,
          )}
          style={vars({ "--orbit-play-state": playState })}
          {...props}
        >
          <div
            className="absolute flex items-center justify-center"
            style={{
              width: "calc(2 * var(--radius-outer))",
              height: "calc(2 * var(--radius-outer))",
              transform: "rotateX(65deg) rotateY(-10deg)",
              transformStyle: "preserve-3d",
            }}
          >
            <div
              className="pointer-events-none absolute z-20 flex size-[100px] items-center justify-center md:size-[130px]"
              style={{ transform: "rotateY(10deg) rotateX(-65deg)", transformStyle: "preserve-3d" }}
            >
              <div className="solar-pulse solar-glow absolute z-10 size-[150px] rounded-full" />
              {core}
              <div className="solar-spin-cw pointer-events-none absolute size-[110px] rounded-full border border-dashed border-accent/25 md:size-[140px]" />
              <div className="solar-spin-ccw pointer-events-none absolute size-[150px] rounded-full border border-dashed border-accent/15 md:size-[185px]" />
            </div>

            {DUST.map((dust, idx) => (
              <div
                key={idx}
                className="solar-dust solar-orbit pointer-events-none absolute top-1/2 left-1/2 size-1 rounded-full opacity-50"
                style={{
                  background: dust.color,
                  boxShadow: `0 0 6px ${dust.color}`,
                  animationDelay: dust.delay,
                  ...vars({
                    "--orbit-radius": `calc(${dust.radius} * var(--radius-outer))`,
                    "--orbit-duration": `${24 / speedMultiplier}s`,
                  }),
                }}
              />
            ))}

            {orbits.map((orbit) => (
              <React.Fragment key={orbit.id}>
                <div
                  className="pointer-events-none absolute rounded-full border border-dashed border-black/15"
                  style={{ width: `calc(2 * ${orbit.radiusClass})`, height: `calc(2 * ${orbit.radiusClass})` }}
                />

                {orbit.items.map((item, idx, arr) => {
                  // Spread the cards evenly around the ring.
                  const delay = `${-(orbit.speed / arr.length) * idx}s`;
                  const duration = `${orbit.speed / speedMultiplier}s`;
                  const isHovered = hoveredId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="solar-orbit pointer-events-none absolute top-1/2 left-1/2 size-0"
                      style={{
                        animationDelay: delay,
                        zIndex: isHovered ? 30 : 10,
                        transformStyle: "preserve-3d",
                        ...vars({ "--orbit-radius": orbit.radiusClass, "--orbit-duration": duration }),
                      }}
                    >
                      <div
                        className="solar-beam pointer-events-none absolute top-1/2 right-0 z-0 h-[1.5px] origin-right -translate-y-1/2 transition-opacity duration-300"
                        style={{
                          width: orbit.radiusClass,
                          opacity: isHovered ? 1 : 0,
                          background: `linear-gradient(90deg, transparent 0%, rgba(161,0,255,0.15) 20%, ${item.color} 80%, ${item.color} 100%)`,
                          boxShadow: `0 0 8px ${item.color}`,
                        }}
                      />

                      <div
                        onMouseEnter={() => setHoveredId(item.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        className="solar-card solar-billboard"
                        title={item.label}
                        style={{
                          animationDelay: delay,
                          borderColor: isHovered ? item.color : undefined,
                          boxShadow: isHovered ? `0 10px 24px -10px ${item.color}` : undefined,
                          scale: isHovered ? 1.06 : 1,
                          ...vars({ "--orbit-duration": duration }),
                        }}
                      >
                        <span aria-hidden className="flex shrink-0" style={{ color: item.color }}>
                          {item.svg}
                        </span>
                        <span className="solar-label">{item.label}</span>
                      </div>
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
        {caption && <p className="solar-caption">{caption}</p>}
      </div>
    );
  },
);

SolarSystem.displayName = "SolarSystem";
