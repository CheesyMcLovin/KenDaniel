"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { BookCfg } from "@/components/projects/books-showcase";
import type { Project } from "@/types/project";
import { profile } from "@/lib/content/profile";
import { useScrollLock } from "@/components/effects/scroll-provider";

// Three.js is large, so it only loads in the browser once this section renders.
const BooksShowcase = dynamic(() => import("@/components/projects/books-showcase").then((m) => m.BooksShowcase), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-surface" />,
});

const COVERS = [
  { bg: "#2a0b52", accent: "#c77dff" },
  { bg: "#a100ff", accent: "#ffffff" },
  { bg: "#14101f", accent: "#a100ff" },
  { bg: "#5b21b6", accent: "#e4d4fb" },
];

function wrap(x: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (line && x.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** "TrustMeBro AI – AI-Powered Phishing…" → name "TrustMeBro AI", tagline "AI-Powered Phishing…". */
function splitTitle(title: string) {
  const [name, ...rest] = title.split(/\s[–—-]\s/);
  return { name, tagline: rest.join(" – ") };
}

function paintFront(project: Project, index: number) {
  const { bg, accent } = COVERS[index % COVERS.length];
  return (x: CanvasRenderingContext2D, w: number, h: number) => {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);

    x.strokeStyle = "rgba(255,255,255,0.06)";
    x.lineWidth = 2;
    for (let gx = 0; gx <= w; gx += 64) x.strokeRect(gx, 0, 0, h);
    for (let gy = 0; gy <= h; gy += 64) x.strokeRect(0, gy, w, 0);

    const pad = 96;
    x.fillStyle = accent;
    x.font = "700 44px sans-serif";
    x.fillText(String(index + 1).padStart(2, "0"), pad, pad + 40);
    x.fillStyle = "rgba(255,255,255,0.7)";
    x.font = "600 30px sans-serif";
    x.textAlign = "right";
    x.fillText("PROJECT", w - pad, pad + 36);
    x.textAlign = "left";

    const { name, tagline } = splitTitle(project.title);
    x.fillStyle = "#ffffff";
    x.font = "800 124px sans-serif";
    const title = wrap(x, name, w - pad * 2);
    const top = h * 0.38 - (title.length - 1) * 66;
    title.forEach((line, i) => x.fillText(line, pad, top + i * 132));

    let y = top + title.length * 132 - 30;
    x.fillStyle = accent;
    x.fillRect(pad, y, 120, 10);

    x.fillStyle = "rgba(255,255,255,0.8)";
    x.font = "500 46px sans-serif";
    wrap(x, tagline, w - pad * 2).forEach((line) => x.fillText(line, pad, (y += 66) + 20));

    x.fillStyle = "rgba(255,255,255,0.75)";
    x.font = "500 34px sans-serif";
    project.techStack.slice(0, 4).forEach((tech, i) => x.fillText(tech.toUpperCase(), pad, h - pad - (3 - i) * 52));
  };
}

const PAPER = "#faf7ff";
const INK = "#1b1033";
const MUTED = "#5b5470";
const PURPLE = "#a100ff";

function paintPaper(x: CanvasRenderingContext2D, w: number, h: number) {
  x.fillStyle = PAPER;
  x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(90,60,140,0.05)";
  for (let i = 0; i < 1400; i++) x.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2);
}

function eyebrow(x: CanvasRenderingContext2D, text: string, left: number, y: number) {
  x.fillStyle = PURPLE;
  x.font = "700 34px sans-serif";
  x.fillText(text.toUpperCase(), left, y);
}

/** Paragraphs from the project write-up, minus internal "TODO" notes. */
function paragraphs(description: string) {
  return description
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith("TODO"));
}

function paintInside(project: Project, index: number) {
  return (x: CanvasRenderingContext2D, w: number, h: number) => {
    paintPaper(x, w, h);
    const pad = 96;
    const { name, tagline } = splitTitle(project.title);
    eyebrow(x, `Project ${String(index + 1).padStart(2, "0")}`, pad, pad + 30);

    x.fillStyle = INK;
    x.font = "800 92px sans-serif";
    let y = pad + 150;
    for (const line of wrap(x, name, w - pad * 2)) {
      x.fillText(line, pad, y);
      y += 100;
    }
    if (tagline) {
      x.fillStyle = MUTED;
      x.font = "500 42px sans-serif";
      for (const line of wrap(x, tagline, w - pad * 2)) {
        x.fillText(line, pad, y);
        y += 56;
      }
    }
    y += 24;
    x.fillStyle = PURPLE;
    x.fillRect(pad, y, 120, 8);
    y += 90;

    eyebrow(x, "Overview", pad, y);
    y += 74;
    x.fillStyle = INK;
    x.font = "400 52px sans-serif";
    for (const paragraph of paragraphs(project.description)) {
      for (const line of wrap(x, paragraph, w - pad * 2)) {
        if (y > h - pad) return;
        x.fillText(line, pad, y);
        y += 72;
      }
      y += 30;
    }
  };
}

function paintFirstPage(project: Project) {
  return (x: CanvasRenderingContext2D, w: number, h: number) => {
    paintPaper(x, w, h);
    const pad = 96;
    eyebrow(x, "Built with", pad, pad + 30);
    let y = pad + 140;
    project.techStack.forEach((tech, i) => {
      x.fillStyle = PURPLE;
      x.font = "700 44px sans-serif";
      x.fillText(String(i + 1).padStart(2, "0"), pad, y);
      x.fillStyle = INK;
      x.font = "600 52px sans-serif";
      x.fillText(wrap(x, tech, w - pad * 2 - 110)[0], pad + 110, y);
      x.fillStyle = "rgba(27,16,51,0.12)";
      x.fillRect(pad, y + 32, w - pad * 2, 2);
      y += 112;
    });

    y = Math.max(y + 60, h * 0.72);
    eyebrow(x, "Year", pad, y);
    x.fillStyle = INK;
    x.font = "800 96px sans-serif";
    x.fillText(project.createdAt.slice(0, 4), pad, y + 110);

    x.fillStyle = MUTED;
    x.font = "500 36px sans-serif";
    x.fillText("Full write-up on the project page →", pad, h - pad);
  };
}

export function ProjectBooks({ projects }: { projects: Project[] }) {
  // Kept stable: a new list makes the showcase rebuild its whole 3D scene.
  const books = useMemo<BookCfg[]>(
    () =>
      projects.map((project, index) => {
        const cover = COVERS[index % COVERS.length];
        return {
          id: project.id,
          title: splitTitle(project.title).name,
          author: profile.name,
          year: project.createdAt.slice(0, 4),
          desc: project.summary,
          tags: project.techStack,
          chapters: project.techStack,
          front: paintFront(project, index),
          inside: paintInside(project, index),
          firstPage: paintFirstPage(project),
          spineBg: cover.bg,
          spineInk: "#ffffff",
          spineFont: "700 42px sans-serif",
          backBg: cover.bg,
          backInk: "255,255,255",
          edge: "#efe9f7",
          links: [
            { label: "View project", href: `/projects/${project.slug}` },
            ...(project.liveUrl ? [{ label: "Live site", href: project.liveUrl, external: true }] : []),
            ...(project.repoUrl ? [{ label: "Source", href: project.repoUrl, external: true }] : []),
          ],
        };
      }),
    [projects],
  );

  const frameRef = useRef<HTMLDivElement>(null);
  // Three.js and the scene are only set up when the visitor is getting close.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // In a quiet moment rather than mid-scroll (Safari has no requestIdleCallback).
        if (window.requestIdleCallback) window.requestIdleCallback(() => setNear(true), { timeout: 600 });
        else setTimeout(() => setNear(true), 100);
      },
      { rootMargin: "1400px" },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const { scrollToElement } = useScrollLock();

  // Bring the whole showcase into view when a book opens, so its close button isn't under the sticky header.
  function revealOpenBook(book: BookCfg | null) {
    if (book && frameRef.current) scrollToElement(frameRef.current, 24);
  }

  return (
    <div
      ref={frameRef}
      className="h-[clamp(640px,calc(100svh-8rem),980px)] w-full overflow-hidden rounded-card bg-surface"
    >
      {near && (
        <BooksShowcase
          books={books}
          heroTitle="Work"
          showNav={false}
          onBookSelect={revealOpenBook}
          className="h-full"
          themeColors={{
            navy: "#14101f",
            pink: "#c77dff",
            cream: "#fdfbff",
            lav: "#e4d4fb",
            peri: "#b794f6",
            bg: "#f7f5fb",
            foregroundLight: "#1b1033",
            foregroundDark: "#1b1033",
          }}
        />
      )}
    </div>
  );
}
