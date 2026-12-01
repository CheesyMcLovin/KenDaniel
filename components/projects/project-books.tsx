"use client";

import dynamic from "next/dynamic";
import type { BookCfg } from "@/components/projects/books-showcase";
import type { Project } from "@/types/project";
import { profile } from "@/lib/content/profile";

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

export function ProjectBooks({ projects }: { projects: Project[] }) {
  const books: BookCfg[] = projects.map((project, index) => {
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
  });

  return (
    <div className="h-[clamp(560px,calc(100svh-15rem),820px)] w-full overflow-hidden rounded-card">
      <BooksShowcase
        books={books}
        heroTitle="Work"
        showNav={false}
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
    </div>
  );
}
