/* Single source of truth for portfolio content.
   Every figure here is taken directly from the resume — see resume.test.ts. */

export const profile = {
  name: "Nikolas Dujakovich",
  role: "Senior Software Engineer",
  tagline: "Senior Software Engineer — full-stack, 6+ years",
  email: "nikolasdujakovich@gmail.com",
  phone: "949-933-1043",
  phoneHref: "tel:+19499331043",
  location: "Piedmont, OK",
  linkedin: "https://linkedin.com/in/nickdujakovich",
  linkedinLabel: "linkedin.com/in/nickdujakovich",
  resumePdf: "Nikolas-Dujakovich-Resume.pdf",
} as const;

export const heroHighlights = {
  dailyUsers: "33,000+",
  fundedLoans: "~60%",
  recentStack: "Vue, Nuxt, TypeScript, Node.js, and Azure",
} as const;

/** Structured headline facts (all pinned against the resume by tests) for data-driven answers. */
export const facts = {
  years: "6+ years",
  users: "33,000+",
  loans: "~60%",
  team: "7-engineer team",
  dealerships: "several hundred dealerships",
} as const;

/** Rich-text segment for resume bullets that need inline emphasis. */
export interface RichPart {
  text: string;
  bold?: boolean;
  href?: string;
}
export const r = (text: string): RichPart => ({ text });
export const b = (text: string): RichPart => ({ text, bold: true });
export const l = (text: string, href: string): RichPart => ({ text, href });

export const projects = {
  instaWizard: {
    name: "InstaWizard",
    url: "https://apply.amerisave.com",
    shortUrl: "apply.amerisave.com",
    blurb: "AmeriSave's flagship digital lending platform",
  },
  autoSearch: {
    name: "Auto Navigator Search",
    url: "https://capitalone.com/cars/search",
    shortUrl: "capitalone.com/cars/search",
    blurb: "Capital One's car search experience",
  },
} as const;

export interface TimelineItem {
  id: string;
  when: string;
  role: string;
  org: string;
  place: string;
  bullets: RichPart[][];
  featured?: boolean;
}

export const timeline: TimelineItem[] = [
  {
    id: "amerisave",
    when: "Feb 2025 – Present",
    role: "Senior Software Engineer",
    org: "AmeriSave Mortgage",
    place: "Remote",
    featured: true,
    bullets: [
      [r("Technical owner of "), l("InstaWizard", projects.instaWizard.url), r(", the flagship digital lending platform serving "), b("33,000+ unique users daily"), r(" and supporting "), b("~60% of funded loans"), r(".")],
      [r("Lead architecture and modernization of the mortgage application experience — rebuilding frontend and backend into a "), b("scalable, maintainable, resilient microservices platform"), r(".")],
      [r("Design, develop, and operate cloud-native apps on Azure: "), b("Vue 3, Nuxt 3, Fastify, TypeScript, MS SQL, Redis, Cloudflare"), r(" — including an "), b("AI-powered Outreach Content service"), r(" (Google Gemini API + Salesforce Marketing Cloud) generating personalized emails and automating campaigns.")],
      [r("Built a self-service "), b("Optimizely A/B testing framework"), r(" for Product and Marketing teams.")],
      [r("Implemented end-to-end observability with "), b("Datadog RUM, APM"), r(", dashboards, monitors, and alerting — reducing latency and speeding bug resolution.")],
      [r("Serve as the team's "), b("on-call technical lead"), r(", coordinating production incidents and driving platform reliability.")],
      [r("Provide technical leadership for a "), b("7-engineer team"), r(": mentoring, PR reviews, work assignment, interviews, architectural guidance.")],
      [r("Ship customer-facing features with Product, Design, and QA at "), b("2–3 production deployments per week"), r(".")],
    ],
  },
  {
    id: "capitalone",
    when: "Aug 2020 – Feb 2025",
    role: "Senior Software Engineer",
    org: "Capital One",
    place: "Plano, TX · Hybrid",
    bullets: [
      [r("Built enterprise "), b("TypeScript, SolidJS, LitElement, and React"), r(" applications for "), b("Auto Navigator"), r(" and "), b("Dealer Navigator"), r(", nationwide automotive financing and dealer platforms.")],
      [r("Led integration of the "), l("Auto Navigator Search Micro Frontend", projects.autoSearch.url), r(" into the white-label platform used by new and used dealerships nationwide — now the vehicle inventory system for "), b("several hundred dealerships"), r(".")],
      [r("Designed, developed, and owned the "), b("Trade-In Micro Frontend"), r(" from architecture through production — a reusable solution consumed by Dealer Navigator, a large-scale Angular platform.")],
      [r("Used "), b("New Relic and Splunk"), r(" to monitor application health, troubleshoot production issues, and improve system reliability.")],
      [r("Mentored junior engineers, led a summer intern project from planning through delivery, and owned production releases.")],
      [r("Reviewed PRs, maintained engineering standards, and presented updates to stakeholders and leadership — within a "), b("6-engineer Agile team"), r(".")],
    ],
  },
  {
    id: "education",
    when: "Aug 2015 – May 2020",
    role: "B.S., Computer Science",
    org: "Cal State San Marcos",
    place: "San Marcos, CA",
    bullets: [[r("Bachelor of Science in Computer Science, California State University San Marcos.")]],
  },
];

export interface ImpactStat {
  value: string;
  label: string;
}

export const impactStats: ImpactStat[] = [
  { value: "33,000+", label: "unique daily users on InstaWizard" },
  { value: "~60%", label: "of funded loans supported" },
  { value: "2–3", label: "production deployments per week" },
  { value: "7-engineer", label: "team under my technical leadership" },
];

export const impactArticles = [
  {
    title: "Production AI integration",
    body: "AI-powered Outreach Content service pairing the Google Gemini API with Salesforce Marketing Cloud — personalized customer emails, automated campaign delivery.",
  },
  {
    title: "Weekly shipping cadence",
    body: "Customer-facing features shipped with Product, Design, and QA at 2–3 production deployments per week.",
  },
  {
    title: "Self-service experimentation",
    body: "Self-service Optimizely A/B testing framework enabling Product and Marketing to launch experiments and validate decisions with data.",
  },
  {
    title: "End-to-end observability",
    body: "Datadog RUM, APM, dashboards, monitors, and alerting — better visibility, faster detection, lower latency, quicker resolution.",
  },
  {
    title: "On-call reliability",
    body: "On-call technical lead coordinating production incidents — minimizing business impact and improving uptime.",
  },
  {
    title: "Technical leadership",
    body: "Technical leadership for a 7-engineer team: mentoring, PR reviews, work assignment, interviews, architectural guidance.",
  },
] as const;

export interface StackLayer {
  layer: string;
  tech: string;
}

export const stackLayers: StackLayer[] = [
  { layer: "Client", tech: "Vue 3 · Nuxt 3" },
  { layer: "Edge", tech: "Cloudflare" },
  { layer: "APIs", tech: "Fastify · REST · TypeScript" },
  { layer: "Services", tech: "Node.js microservices · Microsoft Azure" },
  { layer: "Data", tech: "Microsoft SQL Server · Redis" },
  { layer: "AI", tech: "Outreach Content service · Google Gemini API · Salesforce Marketing Cloud" },
  { layer: "Observe", tech: "Datadog RUM + APM · Optimizely A/B tests" },
];

export const archAlsoRan =
  "React, SolidJS, Angular, LitElement, Tailwind CSS, Spring Boot, AWS, Splunk, New Relic, Vitest, Cypress, Jest, Playwright, Git, GitLab, Jira, Cursor, OpenAI API.";

export interface SkillGroup {
  cat: string;
  label: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  { cat: "languages", label: "Languages", items: ["JavaScript", "TypeScript", "Kotlin", "HTML5", "CSS3"] },
  { cat: "frontend", label: "Frontend", items: ["Vue", "React", "SolidJS", "LitElement", "Angular", "Tailwind CSS"] },
  { cat: "backend", label: "Backend", items: ["Node.js", "Spring Boot", "REST APIs", "Microsoft SQL Server"] },
  { cat: "observability", label: "Observability", items: ["DataDog", "New Relic", "Splunk"] },
  { cat: "cloud", label: "Cloud", items: ["Microsoft Azure", "Amazon Web Services (AWS)"] },
  { cat: "devops", label: "DevOps", items: ["Git", "GitLab", "Jira"] },
  { cat: "testing", label: "Testing", items: ["Vitest", "Cypress", "Jest", "Playwright"] },
  { cat: "ai", label: "AI", items: ["Cursor", "Google Gemini API", "OpenAI API"] },
];

/** Most-recent daily stack, per the resume summary (members of the skills inventory above). */
export const recentSkills: readonly string[] = [
  "Vue",
  "TypeScript",
  "Node.js",
  "Microsoft Azure",
];

export const totalSkills = skillGroups.reduce((n, g) => n + g.items.length, 0);

export const productionStackLine =
  "Vue 3 · Nuxt 3 · Fastify · TypeScript · Node.js · Azure · SQL Server · Redis · Cloudflare · Datadog RUM/APM · Optimizely";
