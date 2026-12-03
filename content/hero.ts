import { profile } from "@/lib/content/profile";

export const heroContent = {
  greeting: "Hi, I'm Ken,",
  roles: ["a software engineer", "a backend developer", "a database whisperer", "an AI agent builder"],
  sub: "I build APIs, keep databases healthy, and ship AI agents that actually do the work.",
  socials: {
    github: profile.links.github,
    linkedin: profile.links.linkedin,
    email: profile.email,
  },
};

export type ProjectIcon = "shield" | "terminal" | "waves" | "landmark" | "thermal" | "people" | "audio" | "workflow";

export interface HeroProject {
  id: string;
  name: string;
  year?: string;
  role: string;
  title: string;
  icon: ProjectIcon;
  /** Case page. Flood Agent and BarangAI have no page yet, so they open the projects list. */
  href: string;
  /** Screenshot in /public; projects without one show a drawn placeholder. */
  shot?: string;
}

export const heroProjects: HeroProject[] = [
  {
    id: "trustmebro",
    name: "TrustMeBro AI",
    year: "2026",
    role: "Full-stack + AI",
    title: "A scam and phishing detector built for Filipino users",
    icon: "shield",
    href: "/projects/trustmebro-ai",
  },
  {
    id: "dbcheck",
    name: "dbcheck",
    year: "2026",
    role: "Rust CLI",
    title: "One command to health-check SQL Server and MongoDB",
    icon: "terminal",
    href: "/projects/dbcheck",
  },
  {
    id: "flood-agent",
    name: "Flood Agent",
    year: "2026",
    role: "Agentic AI",
    title: "An agent that reads PH gov data and checks its own answers",
    icon: "waves",
    href: "/projects",
  },
  {
    id: "barangai",
    name: "BarangAI",
    year: "2026",
    role: "Capstone",
    title: "AI-assisted issue reporting for barangays",
    icon: "landmark",
    href: "/projects",
  },
  {
    id: "swinewatch",
    name: "SwineWatch",
    role: "Computer vision",
    title: "Thermal cameras that spot early signs of swine fever",
    icon: "thermal",
    href: "/projects/swinewatch",
  },
  {
    id: "benchflow",
    name: "CapDev BenchFlow",
    role: "Backend APIs",
    title: "One portal for bench attendance, training and tasks",
    icon: "people",
    href: "/projects/capdev-benchflow-portal",
  },
  {
    id: "digital-ears",
    name: "Digital Ears",
    role: "Signal processing",
    title: "Hears whether a voice is angry, happy or sad",
    icon: "audio",
    href: "/projects/digital-ears",
  },
  {
    id: "recruitment",
    name: "Recruitment Automation",
    role: "n8n workflow",
    title: "Screens candidates and sends the follow-up emails",
    icon: "workflow",
    href: "/projects/recruitment-workflow-automation",
  },
];

/** Avatar stages in play order, ending with the final render. Only list files that exist in /public. */
export const bustFrames = ["/hero/bust/idle.webp"];

export interface AskPair {
  question: string;
  keywords: string[];
  answer: string;
}

export const askChips = [
  "What's your best project?",
  "What stack do you use?",
  "What do you do at work?",
  "Can we work together?",
];

export const askPairs: AskPair[] = [
  {
    question: "What's your best project?",
    keywords: ["best", "project", "proud", "favorite", "favourite", "built", "trustmebro"],
    answer:
      "TrustMeBro AI. It's a web app and Chrome extension that uses Gemini plus SSL and domain-age checks to flag phishing links, scam screenshots, malicious QR codes and fake profiles aimed at Filipino banking and e-wallet users.",
  },
  {
    question: "What stack do you use?",
    keywords: ["stack", "tech", "language", "languages", "framework", "tools", "use", "python", "fastapi"],
    answer:
      "Mostly Python and FastAPI on the backend with SQL databases (PostgreSQL, SQL Server, MySQL), Next.js and TypeScript on the front, Docker for shipping, and Gemini for the AI parts. dbcheck is in Rust.",
  },
  {
    question: "What do you do at work?",
    keywords: ["work", "job", "accenture", "role", "day", "company", "doing"],
    answer:
      "I'm an Associate Software Engineer at Accenture Philippines. I build REST APIs in Python and FastAPI for our bench capability platform, and I'm on a hybrid cloud database track covering SQL, Oracle and Azure SQL.",
  },
  {
    question: "Can we work together?",
    keywords: ["together", "hire", "hiring", "collaborate", "available", "freelance", "contact", "email", "talk"],
    answer: `I'd like that. Email me at ${profile.email} or use the "Let's talk" button, and tell me what you're building.`,
  },
];

export const askFallback = `I don't have an answer for that one yet. Try one of the questions above, or email me at ${profile.email}.`;
