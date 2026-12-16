/* =========================================================
   Single source of truth for profile-level facts and copy.
   TODO(simon) notes live in code comments only — never in rendered
   strings (the smoke test fails if one reaches the page).
   ========================================================= */

export const site = {
  name: "Simon Laborde",
  role: "Systems & full-stack engineering",
  url: "https://www.simonlaborde.com",
  // simonlaborde.com is the canonical public domain.
  canonical: "https://www.simonlaborde.com",

  title: "Simon Laborde — Backend & AI/LLM Engineer",
  description:
    "Simon Laborde — backend & full-stack engineer building AI features that are checked before they ship. Portfolio, experience, and contact.",

  // Hero copy
  roleLine:
    "Backend & full-stack engineer building AI features (LLM agents, RAG and fine-tuning) that are <strong>checked before they&nbsp;ship</strong>: evals, guardrails and grounded&nbsp;answers.",
  thesis:
    "I bridge the gap between complex systems and the people who depend on them — currently building LLM-backed tools.",

  // The live "now" line in the hero.
  status: {
    label: "Open to AI & software engineering roles",
    available: "Remote: available now · On-site in Europe: from January 2027",
    detail: "Remote or on-site in the EU — full-time, contract or freelance",
  },

  // Right to work — hero and Contact. Matches the CV header line.
  workRights:
    "French citizen with full right to work in the EU — no visa sponsorship needed. Also a Brazilian citizen. Based in Brazil; open to remote work and relocation.",

  contactIntro:
    "Open to AI and software engineering roles — remote or on-site in the EU — plus freelance and contract work.",

  // Chat launcher label — the short form shows on phones, where the full
  // label won't fit beside the content.
  chatLauncher: { full: "ASK ABOUT MY WORK", short: "ASK" },

  chatSuggestions: [
    "What's his experience with LLMs and agents?",
    "Tell me about the Lattes pipeline.",
    "What has he built with LLMs?",
    "Can he work in the EU?",
  ],

  // Shown under the chat input. Keep the privacy line true to the code:
  // app/api/chat never logs messages; the per-IP rate-limit key expires
  // with its 10-minute window (lib/rate-limit.ts).
  chatNotice: {
    securityLink: "How this assistant is secured",
    accuracy:
      "Answers are AI-generated from this site’s content — verify anything important with Simon directly.",
    privacy:
      "Privacy: your questions are sent to Anthropic’s Claude API to generate answers. This site doesn’t save conversations; your IP address is held for up to 10 minutes for rate limiting.",
  },

  // Browser/status-bar colour per theme — the header bar's background (.inv in app/styles/base.css).
  themeColor: { dark: "#08090A", light: "#15171C" },

  // The live background behind the home page's hero: a field of points that
  // settles into a check mark (components/HeroField; wide screens with a mouse
  // only, never with reduced motion). false switches it off everywhere.
  heroBackground: true,

  // Blueprint title block
  titleBlock: [
    { dt: "Drawn by", dd: "S. Laborde", mono: false },
    { dt: "Origin", dd: "07°13′S 35°53′W", mono: true },
    { dt: "Bearing", dd: "Brazil → Europe", mono: false },
    { dt: "Revision", dd: "2026.5", mono: true },
    { dt: "Sheet", dd: "1 / 1", mono: true },
    { dt: "Scale", dd: "1:1", mono: true },
  ],

  languages: [
    { code: "PT", name: "Portuguese", level: "native", bars: 5 },
    { code: "EN", name: "English", level: "C2", bars: 5 },
    { code: "FR", name: "French", level: "C1", bars: 4 },
    { code: "ES", name: "Spanish", level: "B1", bars: 2 },
  ],

  links: {
    email: "simonrl865@gmail.com",
    github: "https://github.com/simonrl13",
    githubHandle: "github.com/simonrl13",
    linkedin: "https://www.linkedin.com/in/simonrodrigueslaborde",
    linkedinHandle: "in/simonrodrigueslaborde",
    // hand-made PDFs in public/assets/ (no phone number: npm run cv:check, in
    // CI), one per language; `label` is in the CV's own language. The hero button offers the page's
    // language (htmlLang) and links the other two next to it.
    cvs: [
      { lang: "en", href: "/assets/CV_Simon_Laborde_AI_Engineer_EN.pdf", file: "CV_Simon_Laborde_AI_Engineer_EN.pdf", label: "English version" },
      { lang: "fr", href: "/assets/CV_Simon_Laborde_Ingenieur_IA_FR.pdf", file: "CV_Simon_Laborde_Ingenieur_IA_FR.pdf", label: "Version française" },
      { lang: "pt-BR", href: "/assets/CV_Simon_Laborde_Engenheiro_IA_PT.pdf", file: "CV_Simon_Laborde_Engenheiro_IA_PT.pdf", label: "Versão em português" },
    ],
  },

  // Exam-based certifications vs. course completions — kept apart on
  // purpose, same split and wording as the CV.
  certifications: [
    "AI-900: Microsoft Azure AI Fundamentals — Microsoft",
    "Scrum Fundamentals Certified (SFC)",
    "EF SET English Certificate (C2, 77/100)",
  ],
  training: [
    "Anthropic Academy — AI Fluency: Framework & Foundations (Mar 2026)",
    "Anthropic Academy — Claude Code in Action (Mar 2026)",
    "Anthropic Academy — Building with the Claude API (Jul 2026)",
    "Anthropic Academy — Introduction to Model Context Protocol (Aug 2026)",
    "Anthropic Academy — Model Context Protocol: Advanced Topics (Aug 2026)",
    "Accenture Academy — Oracle BRM",
  ],
} as const;

export type JourneyItem = {
  when: string;
  title: string;
  org: string;
  body: string; // may contain <em>…</em>
};

export const journey: JourneyItem[] = [
  {
    when: "2024 — present",
    title: "Freelance Software Development",
    org: "Independent — remote",
    body: "Built LABNOV's bilingual site for a UFCG materials-research lab — a Sanity CMS content model for its non-technical staff and an automated publication pipeline off Brazil's Plataforma Lattes. Additional client work under NDA.",
  },
  {
    when: "2020 — 2025",
    title: "B.Sc. Information Systems",
    org: "UNIFACISA — Campina Grande",
    body: "Thesis — <em>&ldquo;MedHelp: Sistema de Apoio à Decisão Clínica para Recomendações de Exames Preventivos com Processamento de Linguagem Natural&rdquo;</em> [translation: &ldquo;MedHelp: A Clinical Decision Support System for Preventive Exam Recommendations Using Natural Language Processing&rdquo;] — natural language processing (NLP) for clinical decision support, graded 10/10, the maximum grade. This thesis is the MedHelp project.",
  },
  {
    when: "2022 — 2023",
    title: "Custom Software Engineer",
    org: "Accenture",
    body: "Optimized billing and backend processes on Oracle BRM with C and shell scripting; automated financial reporting through Oracle BI Publisher inside an Agile delivery team.",
  },
  {
    when: "2018 — 2020",
    title: "Game development foundation",
    org: "UNIFACISA",
    body: "Interactive systems design, C# gameplay logic, and physics-engine work — where the instinct for how systems move and break first took hold.",
  },
  {
    when: "2016 — 2018",
    title: "Computer Science (not completed)",
    org: "UFCG — Campina Grande",
    body: "Two years of the degree, before the B.Sc. in Information Systems.",
  },
];

export type ArsenalRow = {
  icon: "code" | "ai" | "data" | "frontend" | "infra" | "test";
  title: string;
  items: string;
};

export const arsenal: ArsenalRow[] = [
  {
    icon: "code",
    title: "Languages & runtimes",
    items: "Python · Java · C · C# · TypeScript · JavaScript · PL/SQL",
  },
  {
    icon: "ai",
    title: "AI / LLM",
    items:
      "LLM integration & prompt systems · Model Context Protocol (MCP) server design · agent & subagent design · Claude / Anthropic APIs · LLM observability (per-call cost & latency tracing) · embeddings, hybrid search & reranking · QLoRA / LoRA fine-tuning · PyTorch · Hugging Face Transformers · PEFT · 4-bit quantization · NLP · scikit-learn · LightGBM · MLflow · pandas · NumPy",
  },
  {
    icon: "data",
    title: "Backend & data",
    items: "RESTful APIs · FastAPI · Spring Boot · Pydantic · PostgreSQL · Flyway · MySQL · Oracle BRM · Oracle BI Publisher",
  },
  {
    icon: "frontend",
    title: "Frontend & mobile",
    items: "Next.js · React · React Native · Expo · Tailwind · semantic HTML/CSS",
  },
  {
    icon: "infra",
    title: "Infrastructure & tooling",
    items: "Docker · AWS EC2 · AWS CloudFormation · ECS Fargate · RDS · Cloud Run · Neon Postgres · Vercel · GitHub Actions · Git · JIRA · Sanity CMS · Figma",
  },
  {
    icon: "test",
    title: "Testing",
    items: "pytest · Testcontainers",
  },
];
