"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  certifications,
  shelfOrder,
  shortName,
  type Cert,
  type CertTier,
} from "@/content/certifications";
import { instrumentSerif } from "@/components/hero/landing-fonts";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { TrophyArt } from "./TrophyArt";
import { TROPHY_IMAGES } from "./trophy-assets";
import styles from "./trophy-shelf.module.css";

/**
 * The shelf's colours, all mixed from the site's tokens (app/globals.css), so it follows the theme.
 * "Wood" is the lavender surface warmed with the accent; the dark edge is the accent mixed into the
 * foreground; the back panel runs from the surface to the hero's lavender (the avatar's backdrop).
 */
const shelfTheme = {
  bg: "linear-gradient(to bottom, var(--color-surface), var(--color-hero-to))",
  wood: "color-mix(in oklab, var(--color-surface-2) 78%, var(--color-accent))",
  woodEdge: "color-mix(in oklab, var(--color-accent) 42%, var(--foreground))",
  shadow: "color-mix(in oklab, var(--color-accent) 16%, transparent)",
  glow: "color-mix(in oklab, var(--color-accent) 38%, transparent)",
  plaque: "var(--background)",
  text: "var(--foreground)",
  muted: "var(--color-muted)",
  accent: "var(--color-accent)",
  badge: "var(--color-surface-2)",
  cardBorder: "var(--color-line)",
  dust: "var(--color-surface-2)",
};

/** Trophy colours by tier: body, shade and plinth, from the same tokens. */
const tierTheme: Record<
  CertTier,
  { body: string; shade: string; base: string }
> = {
  legendary: {
    body: "var(--color-accent)",
    shade: "color-mix(in oklab, var(--color-accent) 72%, var(--foreground))",
    base: "color-mix(in oklab, var(--color-accent) 35%, var(--foreground))",
  },
  epic: {
    body: "color-mix(in oklab, var(--color-accent) 62%, var(--color-surface))",
    shade: "color-mix(in oklab, var(--color-accent) 80%, var(--foreground))",
    base: "color-mix(in oklab, var(--color-accent) 35%, var(--foreground))",
  },
  rare: {
    body: "color-mix(in oklab, var(--color-accent) 36%, var(--color-surface-2))",
    shade: "color-mix(in oklab, var(--color-accent) 55%, var(--color-muted))",
    base: "color-mix(in oklab, var(--color-accent) 30%, var(--foreground))",
  },
  common: {
    body: "color-mix(in oklab, var(--color-subtle) 70%, var(--color-surface))",
    shade: "var(--color-muted)",
    base: "color-mix(in oklab, var(--color-muted) 70%, var(--foreground))",
  },
};

const TIER_LABEL: Record<CertTier, string> = {
  legendary: "Legendary",
  epic: "Epic",
  rare: "Rare",
  common: "Common",
};
const STAGGER_MS = 110;
const DROP_MS = 800;
const LIST_KEY = "certs-view-list";
const DUST: [number, number][] = [
  [-22, -8],
  [-10, -16],
  [12, -15],
  [24, -7],
];

const CONFETTI_COLORS = [
  "var(--color-accent)",
  "var(--color-hero-to)",
  "var(--color-surface-2)",
  "color-mix(in oklab, var(--color-accent) 55%, var(--background))",
  "var(--background)",
];
/** Confetti pieces fanning upward and out from the trophy (fixed, so every burst looks alike). */
const CONFETTI = Array.from({ length: 16 }, (_, k) => {
  const angle = (-170 + (160 / 15) * k + ((k * 37) % 11) - 5) * (Math.PI / 180);
  const dist = 62 + ((k * 53) % 40);
  return {
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist),
    r: ((k * 97) % 360) - 180,
    color: CONFETTI_COLORS[k % CONFETTI_COLORS.length],
    w: k % 3 === 0 ? 7 : 5,
    h: k % 3 === 0 ? 7 : 10,
    d: (k % 4) * 25,
  };
});

type Phase = "waiting" | "restock" | "calm";

/** Stable per-cert variation from its id: tint, tilt and scale. */
function variation(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++)
    h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const r = (shift: number) => (((h >>> shift) & 255) / 255) * 2 - 1; // -1..1
  return {
    hue: Math.round(r(0) * 8),
    sat: (1 + r(8) * 0.08).toFixed(2),
    tilt: (r(16) * 3).toFixed(2),
    scale: (1 + r(24) * 0.04).toFixed(3),
  };
}

/**
 * Certifications as clay trophies on a shelf: they drop in once when scrolled into view, one wobbles
 * now and then, and each opens a plaque card on hover, focus or tap. "View as list" swaps in a plain
 * list. Never touches page scrolling.
 */
export function TrophyShelf() {
  const certs = shelfOrder(certifications);
  const total = certs.length;
  const reduced = usePrefersReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const leaveTimer = useRef(0);
  const [phase, setPhase] = useState<Phase>("waiting");
  const [settled, setSettled] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [wobble, setWobble] = useState<{ id: string; n: number } | null>(null);
  const [cheer, setCheer] = useState<{ id: string; n: number } | null>(null);
  const [listView, setListView] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [cardPos, setCardPos] = useState<CSSProperties | null>(null);

  const active = pinned ?? hovered;
  const activeCert = active ? certs.find((c) => c.id === active) : undefined;

  useEffect(() => {
    try {
      if (sessionStorage.getItem(LIST_KEY) === "1") setListView(true);
    } catch {
      // Storage blocked: start on the shelf.
    }
    const query = window.matchMedia("(max-width: 767px)");
    setNarrow(query.matches);
    const onChange = (e: MediaQueryListEvent) => setNarrow(e.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  function toggleList() {
    setListView((v) => {
      try {
        sessionStorage.setItem(LIST_KEY, v ? "0" : "1");
      } catch {
        // Storage blocked: the choice lasts until reload.
      }
      return !v;
    });
    setPinned(null);
    setHovered(null);
  }

  // Restock once, when 30% of the section is in view.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;
        observer.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setPhase("calm");
          setSettled(true);
          return;
        }
        setPhase("restock");
        timer = window.setTimeout(
          () => setSettled(true),
          (total - 1) * STAGGER_MS + DROP_MS + 200,
        );
      },
      { threshold: 0.3 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [total]);

  // Reduced motion switched on mid-way.
  useEffect(() => {
    if (reduced && started.current) {
      setPhase("calm");
      setSettled(true);
    }
  }, [reduced]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Idle: every 4–6 s one trophy settles with a small wobble, only while visible.
  useEffect(() => {
    if (!settled || !onScreen || reduced || listView || phase === "calm")
      return;
    let timer = 0;
    let n = 0;
    function next() {
      timer = window.setTimeout(
        () => {
          if (!document.hidden)
            setWobble({
              id: certs[Math.floor(Math.random() * certs.length)].id,
              n: ++n,
            });
          next();
        },
        4000 + Math.random() * 2000,
      );
    }
    next();
    return () => window.clearTimeout(timer);
    // certs is derived from static data; its order never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled, onScreen, reduced, listView, phase]);

  useEffect(() => {
    if (!pinned) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setPinned(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pinned]);

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // Desktop: the card floats beside the active trophy, on whichever side has room.
  useLayoutEffect(() => {
    if (!active || narrow || !shelfRef.current) {
      setCardPos(null);
      return;
    }
    const shelf = shelfRef.current;
    const cell = shelf.querySelector<HTMLElement>(`[data-cert="${active}"]`);
    if (!cell) return;
    const s = shelf.getBoundingClientRect();
    const c = cell.getBoundingClientRect();
    const top = c.top - s.top + 12;
    const roomRight = s.right - c.right;
    setCardPos(
      roomRight >= 300
        ? { top, left: c.right - s.left - 8 }
        : { top, right: s.right - c.left - 8 },
    );
    // TODO(look-at): the bust no longer follows the cursor, so nothing listens yet. When it gains a
    // gaze, dispatch here: window.dispatchEvent(new CustomEvent("look-at", { detail: { x, y } })).
  }, [active, narrow]);

  const enter = useCallback((id: string) => {
    window.clearTimeout(leaveTimer.current);
    setHovered(id);
  }, []);
  const leave = useCallback(() => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setHovered(null), 140);
  }, []);

  const phaseClass =
    phase === "restock"
      ? styles.restock
      : phase === "calm"
        ? styles.calm
        : styles.waiting;
  const themeVars = {
    "--shelf-bg": shelfTheme.bg,
    "--shelf-wood": shelfTheme.wood,
    "--shelf-wood-edge": shelfTheme.woodEdge,
    "--shelf-shadow": shelfTheme.shadow,
    "--shelf-glow": shelfTheme.glow,
    "--shelf-plaque": shelfTheme.plaque,
    "--shelf-text": shelfTheme.text,
    "--shelf-muted": shelfTheme.muted,
    "--shelf-accent": shelfTheme.accent,
    "--shelf-badge": shelfTheme.badge,
    "--shelf-card-border": shelfTheme.cardBorder,
    "--shelf-dust": shelfTheme.dust,
  } as CSSProperties;

  const card = activeCert && (
    <PlaqueCard
      cert={activeCert}
      pinned={pinned === activeCert.id}
      className={narrow ? styles.cardBelow : styles.cardFloat}
      style={narrow ? undefined : (cardPos ?? { visibility: "hidden" })}
      onEnter={() => enter(activeCert.id)}
      onLeave={leave}
      onClose={() => setPinned(null)}
    />
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="trophy-title"
      className={`${styles.root} shell px-5 pb-20 sm:px-8 lg:pb-28`}
      style={themeVars}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2
            id="trophy-title"
            className={`${instrumentSerif.className} text-5xl leading-none tracking-tight md:text-6xl`}
          >
            Trophy shelf
          </h2>
          <p className="mt-3 text-sm text-black/60">
            {total} certifications earned
          </p>
        </div>
        <button
          type="button"
          onClick={toggleList}
          aria-pressed={listView}
          className="min-h-10 cursor-pointer rounded-pill border border-line px-4 text-sm text-black/70 transition-colors duration-300 hover:border-accent hover:text-accent"
        >
          {listView ? "View as shelf" : "View as list"}
        </button>
      </div>

      <div className="mt-8">
        {listView ? (
          <CertList certs={certs} />
        ) : (
          <>
            <div className={styles.unit}>
              <div ref={shelfRef} className={`${styles.shelf} ${phaseClass}`}>
                {certs.map((cert, i) => (
                  <Trophy
                    key={cert.id}
                    cert={cert}
                    index={i}
                    active={active === cert.id}
                    pinned={pinned === cert.id}
                    wobble={wobble?.id === cert.id ? wobble.n : 0}
                    onEnter={enter}
                    onLeave={leave}
                    cheer={cheer?.id === cert.id ? cheer.n : 0}
                    onToggle={(id) => {
                      const opening = pinned !== id;
                      setPinned(opening ? id : null);
                      // Opening a trophy's card celebrates it: a pop and spin, confetti and a ring.
                      if (opening && phase !== "calm" && !reduced)
                        setCheer((c) => ({ id, n: (c?.n ?? 0) + 1 }));
                    }}
                  />
                ))}
                {!narrow && card}
              </div>
            </div>
            {narrow && card}
          </>
        )}
      </div>
    </section>
  );
}

interface TrophyProps {
  cert: Cert;
  index: number;
  active: boolean;
  pinned: boolean;
  wobble: number;
  /** Increments each time the trophy is celebrated; 0 when it hasn't been. */
  cheer: number;
  onEnter: (id: string) => void;
  onLeave: () => void;
  onToggle: (id: string) => void;
}

function Trophy({
  cert,
  index,
  active,
  pinned,
  wobble,
  cheer,
  onEnter,
  onLeave,
  onToggle,
}: TrophyProps) {
  const v = variation(cert.id);
  const colors = tierTheme[cert.tier];
  const image = TROPHY_IMAGES[cert.tier];
  const label = shortName(cert);

  return (
    <div
      className={`${styles.cell} ${cert.featured ? styles.featured : ""}`}
      data-cert={cert.id}
      data-active={active}
      style={{ "--i": index } as CSSProperties}
    >
      <button
        type="button"
        className={styles.trophy}
        data-active={active}
        aria-label={`${cert.name}, ${cert.issuer}`}
        aria-expanded={pinned}
        onPointerEnter={() => onEnter(cert.id)}
        onPointerLeave={onLeave}
        onFocus={() => onEnter(cert.id)}
        onBlur={onLeave}
        onClick={() => onToggle(cert.id)}
      >
        <span className={styles.drop}>
          <span className={styles.glow} />
          {cheer > 0 && (
            <span key={cheer} className={styles.burst} aria-hidden>
              <span className={styles.ring} />
              {CONFETTI.map((c, k) => (
                <span
                  key={k}
                  className={styles.bit}
                  style={
                    {
                      "--x": `${c.x}px`,
                      "--y": `${c.y}px`,
                      "--r": `${c.r}deg`,
                      "--c": c.color,
                      "--w": `${c.w}px`,
                      "--h": `${c.h}px`,
                      "--d": `${c.d}ms`,
                    } as CSSProperties
                  }
                />
              ))}
            </span>
          )}
          <span className={`${styles.lift} block`}>
            <span
              className={`${cheer ? (cheer % 2 ? styles.popA : styles.popB) : ""} block`}
            >
              <span
                className={`${wobble ? (wobble % 2 ? styles.wobbleA : styles.wobbleB) : ""} block`}
              >
                <span
                  className={`${styles.rest} block`}
                  style={
                    {
                      transform: `rotate(${v.tilt}deg) scale(${Number(v.scale) * (cert.featured ? 1.1 : 1)})`,
                      filter: `hue-rotate(${v.hue}deg) saturate(${v.sat})`,
                      "--t-body": colors.body,
                      "--t-shade": colors.shade,
                      "--t-base": colors.base,
                    } as CSSProperties
                  }
                >
                  {image ? (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 180px, (min-width: 768px) 150px, 110px"
                      loading="lazy"
                    />
                  ) : (
                    <TrophyArt tier={cert.tier} />
                  )}
                </span>
              </span>
            </span>
          </span>
          <span className={styles.dust} aria-hidden>
            {DUST.map(([dx, dy]) => (
              <span
                key={dx}
                style={
                  { "--dx": `${dx}px`, "--dy": `${dy}px` } as CSSProperties
                }
              />
            ))}
          </span>
        </span>
      </button>
      <span className={styles.plaque} aria-hidden title={cert.name}>
        {label}
      </span>
    </div>
  );
}

interface PlaqueCardProps {
  cert: Cert;
  pinned: boolean;
  className: string;
  style?: CSSProperties;
  onEnter: () => void;
  onLeave: () => void;
  onClose: () => void;
}

function PlaqueCard({
  cert,
  pinned,
  className,
  style,
  onEnter,
  onLeave,
  onClose,
}: PlaqueCardProps) {
  return (
    <div
      className={`${styles.card} ${className}`}
      style={style}
      role="region"
      aria-label={`${cert.name} details`}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`${styles.badge} ${styles.mono}`}>
          {TIER_LABEL[cert.tier]}
        </span>
        {pinned && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="-mt-1.5 -mr-2 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-lg leading-none text-black/50 hover:text-accent"
          >
            ×
          </button>
        )}
      </div>
      <p className="mt-3 text-[15px] leading-snug font-medium">{cert.name}</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
        <dt className="text-black/55">Issuer</dt>
        <dd>{cert.issuer}</dd>
        {cert.year && (
          <>
            <dt className="text-black/55">Year</dt>
            <dd>{cert.year}</dd>
          </>
        )}
        <dt className="text-black/55">Category</dt>
        <dd>{cert.category}</dd>
      </dl>
      {cert.verifyUrl && (
        <a
          href={cert.verifyUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block text-sm text-accent underline underline-offset-4"
        >
          Verify credential ↗
        </a>
      )}
    </div>
  );
}

function CertList({ certs }: { certs: Cert[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {certs.map((cert) => (
        <li
          key={cert.id}
          className="flex flex-col gap-1 rounded-card-sm border border-line bg-surface/60 px-5 py-4"
        >
          <span
            className={`${styles.mono} text-[11px] tracking-[0.08em] text-accent uppercase`}
          >
            {TIER_LABEL[cert.tier]} · {cert.category}
          </span>
          <span className="text-sm font-medium text-black/85">{cert.name}</span>
          <span className="text-sm text-black/60">
            {cert.issuer}
            {cert.year ? ` · ${cert.year}` : ""}
          </span>
          {cert.verifyUrl && (
            <a
              href={cert.verifyUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 text-sm text-accent underline underline-offset-4"
            >
              Verify credential ↗
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
