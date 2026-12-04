import type { Metadata } from "next";
import { PillButton } from "@/components/ui/pill-button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="shell flex min-h-[60svh] max-w-xl flex-col items-start justify-center gap-5 px-5 py-24 sm:px-8">
      <p className="text-sm font-semibold text-accent">404</p>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">This page doesn’t exist</h1>
      <p className="text-black/70">The link may be old or mistyped. These will get you back on track.</p>
      <div className="flex flex-wrap gap-3">
        <PillButton href="/">Back to home</PillButton>
        <PillButton variant="outline" href="/projects">
          See projects
        </PillButton>
      </div>
    </main>
  );
}
