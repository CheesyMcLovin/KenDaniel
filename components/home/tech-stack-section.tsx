import { DecryptText } from "@/components/effects/decrypt-text";
import { RevealFade } from "@/components/effects/reveal-fade";
import { SkillOrbits } from "@/components/about/skill-orbits";
import { Eyebrow } from "@/components/ui/eyebrow";
import { skillGroups } from "@/lib/content/profile";

/** The home page's tech stack: one orbiting solar system per skill group. */
export function TechStackSection() {
  return (
    <section aria-label="Tech stack" className="shell overflow-x-clip px-5 pb-20 sm:px-8 lg:pb-28">
      <Eyebrow>Tech stack</Eyebrow>
      <DecryptText
        lines={["What I build with."]}
        level={2}
        className="mt-4 text-3xl font-medium tracking-tight md:text-4xl"
      />
      <div className="mt-12 flex flex-wrap justify-center gap-x-10 gap-y-14">
        {skillGroups.map((group, index) => (
          <RevealFade key={group.label} delay={(index % 2) * 80} translateY={16} className="w-full md:w-[calc(50%-1.25rem)]">
            <div className="flex flex-col gap-2">
              <h3 className="text-sm text-black/60">{group.label}</h3>
              <SkillOrbits label={group.label} skills={group.values} />
            </div>
          </RevealFade>
        ))}
      </div>
    </section>
  );
}
