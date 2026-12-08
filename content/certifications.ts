export type CertTier = "legendary" | "epic" | "rare" | "common";

export type CertCategory = "AI" | "Cloud" | "Database" | "Dev" | "Hardware" | "Safety" | "Other";

export type Cert = {
  /** Slug, unique. */
  id: string;
  /** Full certification name. */
  name: string;
  issuer: string;
  /** Year earned; leave out if unknown. */
  year?: number;
  category: CertCategory;
  verifyUrl?: string;
  /** Decides the trophy shape: star, cup, shield or medal. */
  tier: CertTier;
  /** Slightly bigger trophy with a glow. To feature one, add `featured: true`. */
  featured?: boolean;
  /** Plaque label; defaults to the name without its "Certified Partner Specialist:" style prefix. */
  short?: string;
};

/** Highest first. */
export const CERT_TIERS: CertTier[] = ["legendary", "epic", "rare", "common"];

/** The one list of certifications (the About page, the home stats and the trophy shelf all read it). */
export const certifications: Cert[] = [
  {
    id: "gemini-agent-development",
    name: "Certified Partner Specialist: Gemini Enterprise Agent Development",
    issuer: "Google",
    year: 2026,
    category: "AI",
    tier: "legendary",
  },
  {
    id: "gemini-enterprise-deployment",
    name: "Certified Partner Specialist: Gemini Enterprise Deployment",
    issuer: "Google",
    year: 2026,
    category: "Cloud",
    tier: "legendary",
  },
  {
    id: "google-ai-professional",
    name: "Google AI Professional Certificate",
    issuer: "Google",
    year: 2026,
    category: "AI",
    tier: "epic",
  },
  {
    id: "google-ai-essentials",
    name: "Google AI Essentials Specialization",
    issuer: "Google",
    year: 2026,
    category: "AI",
    tier: "rare",
  },
  {
    id: "aws-genai-bedrock",
    name: "AWS Generative AI and AI Agents with Amazon Bedrock",
    issuer: "AWS",
    year: 2026,
    category: "Cloud",
    tier: "epic",
  },
  {
    id: "aws-agentic-ai",
    name: "AWS Agentic AI Demonstrated Microcredential",
    issuer: "AWS",
    year: 2026,
    category: "AI",
    tier: "epic",
  },
  {
    id: "openai-consultative-solutions",
    name: "OpenAI Consultative Solutions Practitioner",
    issuer: "OpenAI",
    year: 2026,
    category: "AI",
    tier: "epic",
  },
  {
    id: "openai-ai-foundations",
    name: "OpenAI AI Foundations Certification",
    issuer: "OpenAI",
    year: 2026,
    category: "AI",
    tier: "epic",
  },
  {
    id: "accenture-agentic-ai",
    name: "Reinvention with Agentic AI",
    issuer: "Accenture",
    year: 2026,
    category: "AI",
    tier: "rare",
  },
  {
    id: "cisco-modern-ai",
    name: "Introduction to Modern AI",
    issuer: "Cisco Networking Academy",
    category: "AI",
    tier: "rare",
  },
  {
    id: "lean-six-sigma-yellow",
    name: "Lean Six Sigma Yellow Belt",
    issuer: "Council for Six Sigma",
    category: "Other",
    tier: "common",
  },
  {
    id: "tesda-css-nc2",
    name: "Computer System Servicing NC II",
    issuer: "TESDA",
    category: "Hardware",
    tier: "rare",
  },
  {
    id: "dole-safety-officer-2",
    name: "Safety Officer 2 (SO2)",
    issuer: "DOLE-accredited Safety Officer Training",
    category: "Safety",
    tier: "common",
  },
];

/** Plaque label. */
export function shortName(cert: Cert): string {
  return cert.short ?? cert.name.replace(/^Certified Partner Specialist:\s*/, "");
}

/** Featured first, then tier, then newest year (unknown years last); stable otherwise. */
export function shelfOrder(list: Cert[]): Cert[] {
  return list
    .map((cert, i) => ({ cert, i }))
    .sort(
      (a, b) =>
        Number(Boolean(b.cert.featured)) - Number(Boolean(a.cert.featured)) ||
        CERT_TIERS.indexOf(a.cert.tier) - CERT_TIERS.indexOf(b.cert.tier) ||
        (b.cert.year ?? 0) - (a.cert.year ?? 0) ||
        a.i - b.i,
    )
    .map(({ cert }) => cert);
}

/** "Name – Issuer, Year", the plain one-line form. */
export function certLine(cert: Cert): string {
  return `${cert.name} – ${cert.issuer}${cert.year ? `, ${cert.year}` : ""}`;
}
