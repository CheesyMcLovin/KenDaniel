import { listProjects } from "@/lib/firebase/firestore";
import { LandingHero } from "@/components/hero/LandingHero";
import { bustFrames, heroProjects } from "@/content/hero";
import { ScrollStroke } from "@/components/home/scroll-stroke";
import { PortfolioSection } from "@/components/home/portfolio-section";
import { StatsSection } from "@/components/home/stats-section";
import { ScrollExpand } from "@/components/effects/scroll-expand";
import { ParallaxGallery } from "@/components/effects/parallax-gallery";
import { profile } from "@/lib/content/profile";

export default async function HomePage() {
  const allProjects = await listProjects();

  return (
    <main>
      <LandingHero frames={bustFrames} projects={heroProjects} cvHref={null} />
      <ScrollExpand
        src="/about/portrait.jpg"
        alt={profile.name}
        title={profile.name}
        scrollHint="Scroll"
        useWindowScroll
      >
        <h2>{profile.title}</h2>
        <p>{profile.location}</p>
      </ScrollExpand>
      <ScrollStroke />
      <ParallaxGallery />
      <PortfolioSection projects={allProjects} />
      <StatsSection projectsCount={allProjects.length} />
    </main>
  );
}
