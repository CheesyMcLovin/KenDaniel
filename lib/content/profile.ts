/**
 * Single source of truth for static personal content, sourced from the
 * resume. Phone number and the listed reference are intentionally excluded
 * from `profile` — kept off the public site per an explicit privacy
 * decision, not an oversight.
 */

export interface TimelineEntry {
  kind: "education" | "experience";
  title: string;
  organization: string;
  location: string;
  start: string;
  end: string;
  bullets: string[];
}

export const profile = {
  name: "Ken Daniel Llamanzares",
  credentials: "CpE, SO2",
  title: "Associate Software Engineer",
  location: "Biñan, Laguna, Philippines",
  email: "kd.llamanzares@gmail.com",
  links: {
    github: "https://github.com/print-kendaniel",
    linkedin: "https://www.linkedin.com/in/kd-llamanzares",
  },
  summary:
    "Computer Engineering graduate and Associate Software Engineer with hands-on experience in database administration, AI-powered application development, full-stack engineering, cybersecurity, computer vision, and workflow automation. Proficient in Python, SQL, FastAPI, Next.js, Docker, Firebase, and cloud-based development, with practical exposure to relational databases, Azure SQL concepts, Oracle tools, and enterprise AI deployment.",
  skills: {
    coreCompetencies: [
      "Database Administration",
      "Machine Learning",
      "Full-Stack Development",
      "REST API Design",
      "Computer Vision",
      "OCR",
      "Prompt Engineering",
      "Workflow Automation",
      "CI/CD",
      "Troubleshooting",
    ],
    databaseAndCloud: [
      "SQL",
      "Oracle/SQL*Plus",
      "Azure SQL",
      "MySQL",
      "NoSQL",
      "Firebase",
      "Backup and Recovery",
      "Disaster Recovery",
    ],
    languages: [
      "Python",
      "PHP",
      "JavaScript",
      "TypeScript",
      "SQL",
      "HTML5",
      "CSS3",
    ],
    frameworks: [
      "React.js",
      "Next.js",
      "Node.js",
      "Express.js",
      "FastAPI",
      "Tailwind CSS",
      "OpenCV",
      "TensorFlow",
      "Scikit-learn",
      "NumPy",
      "Pandas",
      "YOLOv7",
      "YOLOv8",
    ],
    tools: [
      "Docker",
      "Kubernetes",
      "Git",
      "GitHub",
      "Cloudinary",
      "Postman",
      "n8n",
      "MCP",
      "Vercel",
      "Render",
      "VS Code",
      "Linux",
    ],
  },
  certifications: [
    "Certified Partner Specialist: Gemini Enterprise Agent Development – Google, 2026",
    "Certified Partner Specialist: Gemini Enterprise Deployment – Google, 2026",
    "Google AI Professional Certificate – Google, 2026",
    "Google AI Essentials Specialization – Google, 2026",
    "AWS Generative AI and AI Agents with Amazon Bedrock – AWS, 2026",
    "AWS Agentic AI Demonstrated Microcredential – AWS, 2026",
    "OpenAI Consultative Solutions Practitioner – OpenAI, 2026",
    "OpenAI AI Foundations Certification – OpenAI, 2026",
    "Reinvention with Agentic AI – Accenture, 2026",
    "Introduction to Modern AI – Cisco Networking Academy",
    "Lean Six Sigma Yellow Belt – Council for Six Sigma",
    "Computer System Servicing NC II – TESDA National Certification",
    "Safety Officer 2 (SO2) – DOLE-accredited Safety Officer Training",
  ],
  timeline: [
    {
      kind: "experience",
      title: "Cloud Infrastructure Engineer",
      organization: "Accenture",
      location: "Taguig, Philippines",
      start: "2026-12",
      end: "Present",
      bullets: [
        "Support enterprise Microsoft Azure infrastructure operations across compute, networking, storage, monitoring, backup, security, and access.",
        "Participate in KT, Playback, and operational readiness activities for cloud infrastructure transition.",
        "Work with Azure VMs, VNets, NSGs, RBAC, PIM, Key Vault, Azure Policy, Log Analytics, and Recovery Services Vaults.",
        "Maintain SUDs, SOPs, runbooks, inventories, and operational documentation covering provisioning, incidents, patching, backup/DR, and cloud support processes.",
      ],
    },
    {
      kind: "experience",
      title: "Associate Software Engineer – Backend Developer",
      organization: "Accenture",
      location: "Taguig, Philippines",
      start: "2026-10",
      end: "Present",
      bullets: [
        "Contributing to the backend of the team's bench capability platform for Accenture Philippines, building REST APIs and services in Python and FastAPI.",
        "Collaborating on API design, database integration, testing, and code reviews to deliver reliable bench resource and capability management features.",
      ],
    },
    {
      kind: "experience",
      title: "Associate Software Engineer – Database Administrator",
      organization: "Accenture",
      location: "Taguig, Philippines",
      start: "2026-07",
      end: "Present",
      bullets: [
        "Participating in a structured hybrid cloud database learning track covering administration fundamentals, SQL operations, cloud database services, and production support.",
        "Practicing SQL and Oracle tasks including data retrieval and manipulation, user and profile administration, configuration validation, and troubleshooting.",
        "Studying Azure SQL deployment and scaling options, including elastic pools, serverless, hyperscale, disaster recovery, backup, Transparent Data Encryption, and Always Encrypted.",
        "Completing enterprise learning in generative AI, agentic AI frameworks, cloud technologies, security, and application deployment.",
      ],
    },
    {
      kind: "experience",
      title: "Technical Support Engineer Intern",
      organization: "Straive",
      location: "Calamba, Philippines",
      start: "2026-02",
      end: "2026-04",
      bullets: [
        "Delivered IT support across hardware and software environments through systematic diagnostics and troubleshooting, reducing end-user downtime.",
        "Performed system reformatting, OS installation, and workstation configuration, standardizing setups across users.",
        "Designed and deployed an internal web platform for the EUC team to centralize inventory tracking, production mapping, and task management.",
      ],
    },
    {
      kind: "education",
      title: "Bachelor of Science in Computer Engineering",
      organization: "National University, Manila, Philippines",
      location: "Manila, Philippines",
      start: "2022-08",
      end: "2026-07",
      bullets: [],
    },
  ] satisfies TimelineEntry[],
} as const;

/** Years spent in the Computer Engineering program, derived from the timeline entry itself. */
export function programYears(): number {
  const education = profile.timeline.find((entry) => entry.kind === "education");
  if (!education) return 0;
  const startYear = Number(education.start.slice(0, 4));
  const endYear = Number(education.end.slice(0, 4));
  return endYear - startYear;
}
