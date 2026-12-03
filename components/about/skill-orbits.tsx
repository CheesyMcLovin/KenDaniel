"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArchiveRestore,
  Brain,
  BrainCircuit,
  CodeXml,
  Database,
  Eye,
  Infinity as InfinityIcon,
  Layers,
  LifeBuoy,
  MessageSquareText,
  Network,
  ScanText,
  TableProperties,
  Workflow,
  Wrench,
} from "lucide-react";
import {
  SiCloudinary,
  SiCss,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiFirebase,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiKubernetes,
  SiLinux,
  SiModelcontextprotocol,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNumpy,
  SiOpencv,
  SiPandas,
  SiPhp,
  SiPostman,
  SiPython,
  SiReact,
  SiRender,
  SiScikitlearn,
  SiTailwindcss,
  SiTensorflow,
  SiTypescript,
  SiUltralytics,
  SiVercel,
} from "react-icons/si";
import { VscAzure, VscVscode } from "react-icons/vsc";
import { SolarSystem, type OrbitConfig } from "@/components/ui/solar-system";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

const ACCENT = "#a100ff";
const ICON = "size-[15px] md:size-[17px]";

/** Logo and hover colour per skill; brand colours where a logo exists, the site purple otherwise. */
const SKILL_ICONS: Record<string, { icon: ReactNode; color: string }> = {
  "Database Administration": { icon: <Database className={ICON} />, color: ACCENT },
  "Machine Learning": { icon: <Brain className={ICON} />, color: ACCENT },
  "Full-Stack Development": { icon: <Layers className={ICON} />, color: ACCENT },
  "REST API Design": { icon: <Network className={ICON} />, color: ACCENT },
  "Computer Vision": { icon: <Eye className={ICON} />, color: ACCENT },
  OCR: { icon: <ScanText className={ICON} />, color: ACCENT },
  "Prompt Engineering": { icon: <MessageSquareText className={ICON} />, color: ACCENT },
  "Workflow Automation": { icon: <Workflow className={ICON} />, color: ACCENT },
  "CI/CD": { icon: <InfinityIcon className={ICON} />, color: ACCENT },
  Troubleshooting: { icon: <Wrench className={ICON} />, color: ACCENT },

  SQL: { icon: <TableProperties className={ICON} />, color: ACCENT },
  "Oracle/SQL*Plus": { icon: <Database className={ICON} />, color: "#C74634" },
  "Azure SQL": { icon: <VscAzure className={ICON} />, color: "#0078D4" },
  MySQL: { icon: <SiMysql className={ICON} />, color: "#4479A1" },
  NoSQL: { icon: <SiMongodb className={ICON} />, color: "#47A248" },
  Firebase: { icon: <SiFirebase className={ICON} />, color: "#DD2C00" },
  "Backup and Recovery": { icon: <ArchiveRestore className={ICON} />, color: ACCENT },
  "Disaster Recovery": { icon: <LifeBuoy className={ICON} />, color: ACCENT },

  Python: { icon: <SiPython className={ICON} />, color: "#3776AB" },
  PHP: { icon: <SiPhp className={ICON} />, color: "#777BB4" },
  JavaScript: { icon: <SiJavascript className={ICON} />, color: "#D9B800" },
  TypeScript: { icon: <SiTypescript className={ICON} />, color: "#3178C6" },
  HTML5: { icon: <SiHtml5 className={ICON} />, color: "#E34F26" },
  CSS3: { icon: <SiCss className={ICON} />, color: "#1572B6" },

  "React.js": { icon: <SiReact className={ICON} />, color: "#149ECA" },
  "Next.js": { icon: <SiNextdotjs className={ICON} />, color: "#000000" },
  "Node.js": { icon: <SiNodedotjs className={ICON} />, color: "#5FA04E" },
  "Express.js": { icon: <SiExpress className={ICON} />, color: "#000000" },
  FastAPI: { icon: <SiFastapi className={ICON} />, color: "#009688" },
  "Tailwind CSS": { icon: <SiTailwindcss className={ICON} />, color: "#06B6D4" },
  OpenCV: { icon: <SiOpencv className={ICON} />, color: "#5C3EE8" },
  TensorFlow: { icon: <SiTensorflow className={ICON} />, color: "#FF6F00" },
  "Scikit-learn": { icon: <SiScikitlearn className={ICON} />, color: "#F7931E" },
  NumPy: { icon: <SiNumpy className={ICON} />, color: "#4D77CF" },
  Pandas: { icon: <SiPandas className={ICON} />, color: "#150458" },
  YOLOv7: { icon: <SiUltralytics className={ICON} />, color: "#111F68" },
  YOLOv8: { icon: <SiUltralytics className={ICON} />, color: "#111F68" },

  Docker: { icon: <SiDocker className={ICON} />, color: "#2496ED" },
  Kubernetes: { icon: <SiKubernetes className={ICON} />, color: "#326CE5" },
  Git: { icon: <SiGit className={ICON} />, color: "#F05032" },
  GitHub: { icon: <SiGithub className={ICON} />, color: "#181717" },
  Cloudinary: { icon: <SiCloudinary className={ICON} />, color: "#3448C5" },
  Postman: { icon: <SiPostman className={ICON} />, color: "#FF6C37" },
  n8n: { icon: <Workflow className={ICON} />, color: "#EA4B71" },
  MCP: { icon: <SiModelcontextprotocol className={ICON} />, color: "#000000" },
  Vercel: { icon: <SiVercel className={ICON} />, color: "#000000" },
  Render: { icon: <SiRender className={ICON} />, color: "#000000" },
  "VS Code": { icon: <VscVscode className={ICON} />, color: "#007ACC" },
  Linux: { icon: <SiLinux className={ICON} />, color: "#000000" },
};

const GROUP_ICONS: Record<string, ReactNode> = {
  "Core competencies": <BrainCircuit className="size-6 md:size-7" />,
  "Database & cloud": <Database className="size-6 md:size-7" />,
  Languages: <CodeXml className="size-6 md:size-7" />,
  "Frameworks & libraries": <Layers className="size-6 md:size-7" />,
  "Tools & platforms": <Wrench className="size-6 md:size-7" />,
};

const RINGS = [
  { id: "inner", radiusClass: "var(--radius-inner)", speed: 28, share: 0.25 },
  { id: "mid", radiusClass: "var(--radius-mid)", speed: 42, share: 0.35 },
  { id: "outer", radiusClass: "var(--radius-outer)", speed: 60, share: 1 },
];

/** Splits a skill list across three rings: about a quarter inside, a third in the middle, the rest outside. */
function toOrbits(skills: readonly string[]): OrbitConfig[] {
  const items = skills.map((label) => ({
    id: label,
    label,
    svg: SKILL_ICONS[label]?.icon ?? <BrainCircuit className={ICON} />,
    color: SKILL_ICONS[label]?.color ?? ACCENT,
  }));
  const inner = Math.max(2, Math.round(items.length * RINGS[0].share));
  const mid = Math.round(items.length * RINGS[1].share);
  const slices = [items.slice(0, inner), items.slice(inner, inner + mid), items.slice(inner + mid)];
  return RINGS.map((ring, i) => ({ id: ring.id, radiusClass: ring.radiusClass, speed: ring.speed, items: slices[i] })).filter(
    (ring) => ring.items.length > 0,
  );
}

/** One skill group as a solar system; it only animates while on screen. */
export function SkillOrbits({ label, skills }: { label: string; skills: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: "100px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <SolarSystem
      ref={ref}
      orbits={toOrbits(skills)}
      centerLogo={GROUP_ICONS[label]}
      isPaused={!onScreen || reducedMotion}
      aria-label={`${label}: ${skills.join(", ")}`}
      role="img"
      caption={<span aria-hidden>{skills.join(", ")}</span>}
    />
  );
}
