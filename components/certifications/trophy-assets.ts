import type { CertTier } from "@/content/certifications";

/**
 * Clay trophy images that exist in /public/trophies. scripts/prepare-trophies.py rewrites this list;
 * a tier missing here is drawn with its SVG fallback instead.
 */
export const TROPHY_IMAGES: Partial<Record<CertTier, string>> = {};
