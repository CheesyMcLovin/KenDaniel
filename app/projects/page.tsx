import type { Metadata } from "next";
import { listProjects } from "@/lib/firebase/firestore";
import { DecryptText } from "@/components/effects/decrypt-text";
import { ProjectScroll } from "@/components/home/project-scroll";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects built by Ken Daniel Llamanzares spanning full-stack web, computer vision, and automation.",
};

export default async function ProjectsPage() {
  const projects = await listProjects();

  return (
    <main className="shell flex flex-col gap-10 px-5 pt-10 pb-16 sm:px-8 sm:pt-12 sm:pb-20">
      <DecryptText level={1} lines={["Projects"]} className="text-4xl font-semibold tracking-tight sm:text-5xl" />
      <ProjectScroll projects={projects} />
    </main>
  );
}
