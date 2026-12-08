import { listProjects } from "@/lib/firebase/firestore";
import { LandingHero } from "@/components/hero/LandingHero";
import { bustFrames, heroProjects } from "@/content/hero";
import { ScrollStroke } from "@/components/home/scroll-stroke";
import { ProjectBooks } from "@/components/projects/project-books";
import { TrophyShelf } from "@/components/certifications/TrophyShelf";
import { TechStackSection } from "@/components/home/tech-stack-section";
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
        <h2>Cloud Infrastructure Engineer</h2>
        <p>{profile.location}</p>
      </ScrollExpand>
      <ScrollStroke />
      <ParallaxGallery />
      <section id="works" aria-labelledby="works-title" className="shell px-5 pt-10 pb-20 sm:px-8 lg:pb-28">
        <h2 id="works-title" className="sr-only">
          Projects
        </h2>
        <ProjectBooks projects={allProjects} />
      </section>
      <TrophyShelf />
      <TechStackSection />
      <StatsSection projectsCount={allProjects.length} />
    </main>
  );
}
