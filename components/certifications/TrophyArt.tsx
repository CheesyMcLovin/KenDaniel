import type { CertTier } from "@/content/certifications";

/**
 * SVG stand-ins for the clay trophies: matte shapes in the tier's colour (--t-body), a darker shade
 * (--t-shade), a plinth (--t-base) and a soft highlight blob so they read as clay.
 * All sit on the bottom of a 100×120 box.
 */
export function TrophyArt({ tier }: { tier: CertTier }) {
  return (
    <svg viewBox="0 0 100 120" width="100%" height="100%" aria-hidden focusable="false">
      {tier === "legendary" && <Star />}
      {tier === "epic" && <Cup />}
      {tier === "rare" && <Shield />}
      {tier === "common" && <Medal />}
    </svg>
  );
}

const body = { fill: "var(--t-body)" };
const shade = { fill: "var(--t-shade)" };
const base = { fill: "var(--t-base)" };
const shine = { fill: "#fff", opacity: 0.42 };

function Plinth({ stem = true }: { stem?: boolean }) {
  return (
    <>
      {stem && <rect x="44" y="80" width="12" height="20" rx="3" style={shade} />}
      <rect x="34" y="96" width="32" height="8" rx="3" style={body} />
      <rect x="24" y="103" width="52" height="15" rx="4.5" style={base} />
      <rect x="28" y="106" width="20" height="3" rx="1.5" style={{ fill: "#fff", opacity: 0.18 }} />
    </>
  );
}

function Star() {
  // Five-point star around (50, 46).
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? 36 : 15.5;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(46 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <>
      <Plinth />
      <polygon points={pts} style={shade} transform="translate(1.5 2.5)" strokeLinejoin="round" stroke="var(--t-shade)" strokeWidth="5" />
      <polygon points={pts} style={body} strokeLinejoin="round" stroke="var(--t-body)" strokeWidth="5" />
      <ellipse cx="40" cy="34" rx="7" ry="4.5" transform="rotate(-30 40 34)" style={shine} />
    </>
  );
}

function Cup() {
  return (
    <>
      <Plinth />
      <path d="M25 33c-14 0-14 25 5 26" fill="none" stroke="var(--t-shade)" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M75 33c14 0 14 25-5 26" fill="none" stroke="var(--t-shade)" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M22 18h56v20c0 24-12 42-28 42S22 62 22 38z" style={shade} transform="translate(1.5 2)" />
      <path d="M22 18h56v20c0 24-12 42-28 42S22 62 22 38z" style={body} />
      <ellipse cx="50" cy="19" rx="28" ry="4" style={shade} />
      <ellipse cx="35" cy="36" rx="5" ry="10" transform="rotate(12 35 36)" style={shine} />
    </>
  );
}

function Shield() {
  return (
    <>
      <Plinth stem={false} />
      <path d="M50 10l33 10v29c0 25-15 41-33 49-18-8-33-24-33-49V20z" style={shade} transform="translate(1.5 2)" />
      <path d="M50 10l33 10v29c0 25-15 41-33 49-18-8-33-24-33-49V20z" style={body} />
      <path
        d="M50 34l5.3 10.8 11.9 1.7-8.6 8.4 2 11.8L50 61.1l-10.6 5.6 2-11.8-8.6-8.4 11.9-1.7z"
        style={{ fill: "#fff", opacity: 0.72 }}
        strokeLinejoin="round"
        stroke="#fff"
        strokeOpacity="0.72"
        strokeWidth="2"
      />
      <ellipse cx="33" cy="28" rx="6" ry="3.6" transform="rotate(-24 33 28)" style={shine} />
    </>
  );
}

function Medal() {
  return (
    <>
      <path d="M30 6h14l14 42h-14z" style={shade} />
      <path d="M70 6H56L42 48h14z" style={body} opacity="0.85" />
      <Plinth stem={false} />
      <circle cx="51.5" cy="70" r="27" style={shade} />
      <circle cx="50" cy="68" r="27" style={body} />
      <circle cx="50" cy="68" r="17.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="3" />
      <ellipse cx="39" cy="56" rx="6" ry="3.6" transform="rotate(-35 39 56)" style={shine} />
    </>
  );
}
