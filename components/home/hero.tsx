import { profile } from "@/lib/content/profile";
import { ChromaticWaves } from "@/components/effects/chromatic-waves";
import "./hero.css";

const nameParts = profile.name.split(" ");
const marqueeFirst = nameParts.slice(0, -1).join(" ");
const marqueeLast = nameParts[nameParts.length - 1];
const marqueeText = `${marqueeFirst} — ${marqueeLast}`;

/**
 * Full-viewport editorial hero adapted from the "Skiper 19"-style
 * marquee layout: a giant looping name over an animated Accenture-purple
 * chromatic wave background, a rule line, and a two-block footer. No CTA
 * here by design — the global `Header` (already absolute + white text on
 * this page) supplies navigation, so this section isn't duplicating a
 * second brand/menu.
 */
export function Hero() {
  return (
    <section className="relative h-dvh w-full overflow-hidden rounded-b-card text-white">
      <ChromaticWaves />

      <div
        className="hero-anim-fade-up absolute inset-x-0 top-[18dvh] z-10 overflow-hidden sm:top-[14dvh]"
        style={{ animationDelay: "500ms" }}
      >
        <div className="hero-marquee-track flex w-max leading-none font-semibold whitespace-nowrap text-white/10 text-[14dvh] sm:text-[22dvh]">
          <span className="pr-[6vw]">{marqueeText}&nbsp;</span>
          <span className="pr-[6vw]">{marqueeText}&nbsp;</span>
        </div>
      </div>

      <div className="hero-anim-line absolute inset-x-6 bottom-24 z-10 h-0.5 bg-white sm:inset-x-10 sm:bottom-28" />

      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between px-6 pb-5 text-xs leading-relaxed sm:px-10 sm:pb-8 sm:text-sm">
        <div className="hero-anim-fade-up" style={{ animationDelay: "1400ms" }}>
          <p>Associate Software Engineer</p>
          <p>Full-Stack &amp; AI Builder</p>
          <p>Computer Engineering, National University Manila</p>
        </div>
        <div className="hero-anim-fade-up text-right" style={{ animationDelay: "1550ms" }}>
          <p>Based in</p>
          <p>{profile.location}</p>
        </div>
      </div>
    </section>
  );
}
