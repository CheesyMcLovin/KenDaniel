"use client";

import { PillButton } from "@/components/ui/pill-button";

/** Shown by every public error.tsx. The raw error message is never displayed. */
export function ErrorState({ reset }: { reset: () => void }) {
  return (
    <main className="shell flex min-h-[60svh] max-w-xl flex-col items-start justify-center gap-5 px-5 py-24 sm:px-8">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Something went wrong</h1>
      <p className="text-black/70">This page didn’t load properly. Trying again usually fixes it.</p>
      <div className="flex flex-wrap gap-3">
        <PillButton onClick={reset}>Try again</PillButton>
        <PillButton variant="outline" href="/">
          Back to home
        </PillButton>
      </div>
    </main>
  );
}
