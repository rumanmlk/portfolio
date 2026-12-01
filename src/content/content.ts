/**
 * Single source of truth for every word on the site.
 * Components never contain copy; they read from here.
 *
 * Editing guide: see README.md ("Editing content").
 *
 * Employer work (PythinQ, Concord, Omnix AI, the Odoo line) is gated by one constant,
 * SHOW_EMPLOYER_WORK in features.ts. Entries marked `employer: true` are removed from every
 * derived list below when it is false, so nothing about them can leak into the page,
 * the Experience summary, About, meta, JSON-LD or the share image.
 */

import { chrome } from '@/content/chrome';
import { features, SHOW_EMPLOYER_WORK } from '@/content/features';
import { SITE_URL } from '@/lib/site-url';

export type ProjectKind = 'company' | 'university' | 'personal';

/** A featured case study. Every list is plain sentences; every number carries its limit. */
export type Project = {
  id: string;
  title: string;
  kind: ProjectKind;
  /** What I personally did, in one short phrase. */
  ownership: string;
  /** 'Mon YYYY to Mon YYYY' or 'Mon YYYY to Present'. */
  period: string;
  /** One scannable line under the title; includes its limit. */
  headline: string;
  /** One-line summary. */
  summary: string;
  problem: string;
  /** 4 to 6 plain steps, drawn as a numbered flow. */
  built: string[];
  /** Only decisions whose reason is documented. */
  decisions: string[];
  /** Results with their limits in the same or next sentence. */
  results: string[];
  /** What is still open or not measured. */
  open: string[];
  /** Work in progress that is not released; shown with an IN PROGRESS label. */
  inProgress?: string[];
  /** Collapsed by default. */
  technical: string[];
  stack: string[];
  links?: { live?: string; code?: string; evaluation?: string; paper?: string };
  /** Employer work: removed everywhere when SHOW_EMPLOYER_WORK is false. */
  employer?: boolean;
  /** Employer work: shows a PRIVATE chip. Add `links` only with written approval from the owner. */
  confidential?: boolean;
};

/** A smaller project: shown as a compact card behind "More projects". */
export type AlsoBuilt = {
  id: string;
  kind: ProjectKind;
  title: string;
  period: string;
  text: string;
  /** Shown as the context line, e.g. 'Final-year project, team of 3'. */
  context?: string;
  links?: { code?: string };
  employer?: boolean;
};

export type Role = {
  company: string;
  role: string;
  /** 'YYYY-MM', matches the resume. */
  start: string;
  /** 'YYYY-MM' or 'Present'. */
  end: string | 'Present';
  /** One plain sentence. Detail lives in the resume. */
  summary: string;
};

export type Education = {
  school: string;
  /** Short form shown in the page and JSON-LD. */
  shortName: string;
  degree: string;
  /** 'YYYY-MM', matches the resume. */
  start: string;
  end: string;
};

export type Post = { title: string; date: string; url: string };

export type NavItem = { id: SectionId; label: string };

export type SectionId = 'work' | 'experience' | 'stack' | 'writing' | 'contact';

/** Slugs from Simple Icons (generated) plus the hand-supplied marks in stack-icons.extra.json. */
export type StackIconKey =
  | import('@/content/stack-icons.generated').StackIconSlug
  | keyof typeof import('@/content/stack-icons.extra.json');

/** Every tool shows either a logo or a short mono label, never neither. */
export type StackItem = { name: string } & (
  { icon: StackIconKey; mono?: never } | { mono: string; icon?: never }
);

export type StackGroup = { group: string; items: StackItem[] };

/** Keeps public entries, and employer entries only when the switch is on. */
function shown<T extends { employer?: boolean }>(items: T[]): T[] {
  return SHOW_EMPLOYER_WORK ? items : items.filter((item) => !item.employer);
}

const allProjects: Project[] = [
  {
    id: 'lexio',
    title: 'Lexio: Cited Legal Q&A',
    kind: 'personal',
    ownership: 'Rebuilt from a 2025 prototype',
    period: 'Oct 2026 to Nov 2026',
    headline: '93% of answers cite the right page (99 of 106). Small test set.',
    summary:
      'A legal question-and-answer app over nine public documents. It cites the exact source page for each answer and refuses when the evidence is weak.',
    problem:
      'Answers about legal documents are only useful if the reader can check them. So every answer has to point to the exact page it came from, and the app has to refuse when the documents do not support an answer.',
    built: [
      'Loaded nine public documents (five are standard contract templates) and split them into chunks of 1,200 characters with 150 overlap.',
      'Set search to the top 6 passages, keeping only those above a similarity threshold of 0.65 (Gemini embeddings).',
      'Answers come from Groq using only those passages, with the exact source page cited.',
      'The app refuses when the evidence is weak.',
      'Follow-up questions are rewritten using the conversation before searching.',
      'Added Google sign-in with per-user documents, rate limits, daily spend limits, prompt-injection defenses and Langfuse tracing.',
    ],
    decisions: [
      'Mixing the model’s text into the question made keyword search worse (MRR down 0.105 to 0.150). Searching the question and a model-written passage separately and merging the rankings raised hit@6 from 0.87 to 0.95 on the keyword fallback. It was picked from five variants on the same questions, so treat the gain as indicative.',
      'A local embedding model gave a small, unreliable gain, so it was not added.',
      'Visitors in Europe get a keyword-search fallback with no Gemini calls, to comply with Google’s Gemini terms.',
    ],
    results: [
      '93% of answers (99 of 106) cite a source on the correct page (95% confidence interval 87% to 97%), and 94% (100 of 106) were grounded, meaning they cited a source and did not refuse. Limit: the question set is small, so one question moves a rate by about one point and the intervals are wide.',
      'Follow-up questions: the right page was found for 7 of 11 when the raw follow-up was searched, and for 11 of 11 after rewriting it using the conversation. Limit: 11 follow-ups is a tiny set.',
      'All 8 out-of-scope questions were refused and all 18 near-miss questions (on topic, but the document gives no such detail) were answered honestly. Limit: with so few questions, 8 of 8 is consistent with a true rate as low as 68%, so read it as no failures seen, not as a guarantee.',
      'The checks are deterministic (no LLM judge) and can catch large regressions, but they cannot rank close configurations.',
    ],
    open: ['A larger question set.', 'A stronger hosted embedding model was not measured.'],
    technical: [
      'Evaluation set: 106 answerable questions, each with a verified gold page, plus 8 out-of-scope, 18 near-miss and 11 follow-up questions. A test checks every gold page against the PDFs.',
      'A retrieval check runs weekly in CI. The answer evaluation is started by hand because it spends the live demo’s token budget.',
      'Rebuilt from a 2025 university Streamlit and FAISS prototype.',
      'More detail: docs/evaluation.md and the README in the repository.',
    ],
    stack: [
      'Next.js',
      'FastAPI',
      'Neon Postgres',
      'pgvector',
      'RAG',
      'Groq',
      'Gemini embeddings',
      'Vercel',
      'Langfuse',
    ],
    links: {
      live: 'https://ask-lexio.vercel.app',
      code: 'https://github.com/rumanmlk/Lexio',
      evaluation: 'https://github.com/rumanmlk/Lexio/blob/main/docs/evaluation.md',
    },
  },
  {
    id: 'pythinq',
    title: 'PythinQ: Sales Forecasting',
    kind: 'company',
    ownership: 'At ExD, pilot only',
    period: 'Mar 2026 to Present',
    headline: '39.4% next-day error vs 51.8% for a simple baseline. Tuned on the same year.',
    summary:
      'A daily sales-forecasting platform piloted with a large beverage bottler that forecast manually in Excel.',
    problem:
      'Daily forecasts from about 4.9M sales rows (2022 to mid-2026), at four groupings (product; unit and product; location and product; unit, location and product), with up to 7.7k forecast series at the finest grouping.',
    built: [
      'Forecasts are made with LightGBM models, with settings tuned by Optuna.',
      'A quantile model handles high-variance products (the live model flags 25 of them), alongside the main LightGBM models.',
      'Models are checked with an explicit year split and walk-forward validation, using only information from the past.',
      'Missing or invalid input stops the run with an error instead of being filled with zeros.',
      'Only runs on the full data can be promoted to live.',
      'Heavy jobs run in a separate Postgres-backed job worker, and access is role-based.',
      'My fix: the API froze for everyone because 24 request handlers made blocking database calls on one event-loop thread. I moved them off it and added a lock-timeout backstop and tests.',
    ],
    decisions: [
      'Settings were tuned on MAE but results are reported as WAPE, because tuning on WAPE lets the search ignore low-volume items.',
    ],
    results: [
      'At the product grouping, next-day forecast error (WAPE) is 39.4% vs 51.8% for a 28-day-average baseline on the 2025 holdout. Both use only information available up to the previous day.',
      'At the finest grouping, weekly totals built from daily forecasts have 51.6% error vs 70.3% for repeating last week, pooled over about 291k series-weeks. This is not a true week-ahead forecast.',
      'Limits: settings were tuned on the same 2025 year, so these numbers are optimistic; the live model is trained on all data with no holdout of its own; daily error at the finest grouping is high in absolute terms.',
      'Limit: those products were flagged using the 2025 holdout, so any gain on them is not clean evidence.',
      'The API-freeze fix is merged.',
    ],
    open: [
      'Live accuracy and drift monitoring are planned, not built.',
      'There is no comparison against the client’s old process.',
    ],
    technical: [
      'Features use lags from the past only, and scalers are fit on training data.',
      'Rejected experiments are recorded together with their evidence.',
      'Error metric: WAPE (weighted absolute percentage error).',
    ],
    stack: ['FastAPI', 'React', 'TypeScript', 'PostgreSQL', 'LightGBM', 'Optuna', 'Docker'],
    employer: true,
    confidential: true,
  },
  {
    id: 'concord',
    title: 'Concord: AI Document and Data Assistant',
    kind: 'company',
    ownership: 'At ExD: sign-in, failure handling, UI',
    period: 'Nov 2026 to Present',
    headline: 'Reloads no longer sign users out, and a crashing tool no longer ends the answer.',
    summary:
      'A platform where people ask questions of their documents and data through an AI assistant that respects each user’s access rights. The assistant can use tools: document search, SQL, charts and code execution.',
    problem:
      'Every page reload signed everyone out, a crashing tool ended the whole answer, and the web UI needed a redesign. I did not build the assistant’s tool-calling engine.',
    built: [
      'Sign-in: the refresh token now lives in an httpOnly, SameSite=Strict cookie, and only the short-lived access token stays in page memory.',
      'Sessions: a replayed token ends only its own session, two tabs renewing at once are not treated as theft, sessions end after 30 days, and sign-out works with an expired token.',
      'Failure handling: a crashing tool no longer ends the whole answer, and a failed retry can no longer replace a good answer.',
      'SQL assistant: queries that can never return a row are sent back and then refused, instead of answering “no data”, and result size is capped.',
      'AI-generated workflow plans are validated so a bad step is not silently dropped.',
      'Redesigned the web UI (design system, chat, library and admin views); six views pass automated accessibility checks.',
    ],
    decisions: [
      'Tokens first lived only in page memory on purpose, because browser storage can be stolen by injected script. The cost was a sign-out on every reload. Only the refresh token moved into an httpOnly cookie, so the short-lived access token stays out of storage.',
    ],
    results: [
      'Each reliability fix was written with automated tests that fail without it.',
      'There are no before-and-after numbers.',
    ],
    open: [
      'The sign-in change was not tried through the real production proxy, and I do not know whether it is deployed.',
    ],
    inProgress: [
      'A read-only SAP integration (OData) so enterprise data can feed the assistant. The first phase is admin-only setup, encrypted credentials and a network allow-list. Nothing connects to SAP yet.',
    ],
    technical: [
      'A bug only visible in a real browser: the cookie was marked Secure on plain http, so reloads still signed users out. It was fixed.',
      'Workflow plans written by the AI are validated before they run, so a bad step is not silently dropped.',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Django', 'FastAPI'],
    employer: true,
    confidential: true,
  },
];

const allAlsoBuilt: AlsoBuilt[] = [
  {
    id: 'omnix',
    kind: 'company',
    title: 'Omnix AI',
    period: 'Jun 2026 to Jul 2026',
    context: 'At ExD',
    text: 'Front-end overhaul of a multi-model AI decision-support app (new design system, multi-step debate-room creation flow, room list, sidebar navigation), AI-expert (persona) management, and per-model Anthropic token limits.',
    employer: true,
  },
  {
    id: 'exd-odoo',
    kind: 'company',
    title: 'ExD internal Odoo platform',
    period: 'Apr 2026 to Sep 2026',
    context: 'At ExD',
    text: "Set up and ran the Windows server, Odoo 19 install and backups for ExD's internal platform, and reviewed and deployed changes from the intern cohort building its 20+ custom modules (timesheets, approvals, leave, project allocation). The platform is now used company-wide.",
    employer: true,
  },
  {
    id: 'rice-quality-check',
    kind: 'university',
    title: 'Rice Quality Check',
    period: 'Aug 2024 to Apr 2025',
    context: 'Final-year project, team of 3',
    text: 'Classified 8 Pakistani rice varieties and flagged adulteration at 92% average accuracy across 6 models and 10,000+ images. Computer vision, FastAPI, React, MongoDB.',
  },
  {
    id: 'dga-detection',
    kind: 'company',
    title: 'DGA detector',
    period: 'Jun 2024 to Sep 2024',
    context: 'Ebryx internship',
    text: 'Detected malware-generated domain names using domain-to-word splitting, Word2Vec features and a 1D CNN (“DeepD2V-style”): 94% accuracy and F1 on 40,000 held-out domains vs 65% for a rule-based n-gram baseline. Limits: duplicate domains may appear in both training and test data, so the score is probably slightly optimistic, and tree models on the same features scored about the same.',
    links: { code: 'https://github.com/rumanmlk/DGA-Detection' },
  },
];

const projects = shown(allProjects);
const alsoBuilt = shown(allAlsoBuilt);

export const content = {
  site: {
    name: chrome.siteName,
    shortName: chrome.shortName,
    /** Page title suffix: "Ruman Malik | <title>". */
    title: 'AI Engineer, Full-Stack & LLM Applications',
    /** Used for JSON-LD jobTitle. */
    jobTitle: 'AI Engineer',
    description:
      'AI engineer and full-stack developer building LLM and ML apps with Next.js, React, FastAPI and Django. Built Lexio, a live RAG app with a published evaluation.',
    email: 'rumanmlk123@gmail.com',
    url: SITE_URL,
    location: 'Lahore, Pakistan',
    /** Shown in Contact. Add remote or relocation wording here only when it is true. */
    locationNote: 'Based in Lahore, Pakistan (UTC+5)',
    /** Used in JSON-LD. */
    employer: {
      name: 'Excellence Delivered (ExD)',
      url: 'https://www.linkedin.com/company/exdnow',
    },
    keywords: [
      'Ruman Malik',
      'AI engineer',
      'full-stack developer',
      'LLM applications',
      'retrieval-augmented generation',
      'Python',
      'TypeScript',
      'FastAPI',
      'Django',
      'React',
      'Next.js',
      'PostgreSQL',
      'pgvector',
      'Lahore',
      'Pakistan',
    ],
  },

  socials: {
    github: 'https://github.com/rumanmlk',
    linkedin: 'https://www.linkedin.com/in/ruman-malik',
    resume: '/resume.pdf?v=9',
    liveDemo: 'https://ask-lexio.vercel.app',
  },

  hero: {
    /** The h1: who I am and what I do, in plain words. The last word carries the highlight. */
    lines: ['Ruman Malik,', 'AI engineer.'],
    location: 'Lahore, Pakistan (UTC+5)',
    pitch:
      'AI engineer and full-stack developer building LLM and machine-learning apps, from Next.js and React to FastAPI and Django. Also built Lexio, a live retrieval-augmented generation (RAG) app with a published evaluation.',
  },

  intro: {
    lines: chrome.introLines,
  },

  projects,
  alsoBuilt,

  /**
   * Shown in Work only when the employer-work switch is off: one line that points to the resume
   * and LinkedIn instead of the four employer entries.
   */
  employerSummary: SHOW_EMPLOYER_WORK ? null : { company: 'ExD' },

  experience: [
    {
      company: 'Excellence Delivered (ExD)',
      role: 'Associate Software Engineer',
      start: '2026-03',
      end: 'Present',
      summary: SHOW_EMPLOYER_WORK
        ? 'Works on LLM and machine-learning apps, including a sales-forecasting pilot, an AI document assistant and the front end of a multi-model AI app, and ran the server for the internal Odoo platform.'
        : 'Professional experience building LLM and machine-learning apps; the resume has the detail.',
    },
    {
      company: 'Core Edge Solutions',
      role: 'Full Stack Developer (Next.js)',
      start: '2025-12',
      end: '2026-02',
      summary:
        'Worked on tenant-isolated storefronts, an admin area and pluggable file storage (disk or MinIO) for a team-built multi-tenant Next.js eCommerce product, and set up Docker and GitHub Actions CI/CD (auto-deploy to dev, manual promotion to staging).',
    },
    {
      company: 'TAG Solutions (TAGS)',
      role: 'Python Intern',
      start: '2025-09',
      end: '2025-10',
      summary:
        'Deployed a React, Node.js and MongoDB app with Docker and GitHub Actions to Render, and migrated Django pages to Django plus React.',
    },
    {
      company: 'Ebryx',
      role: 'Machine Learning Intern',
      start: '2024-06',
      end: '2024-09',
      summary: 'Built a detector for malware-generated domain names.',
    },
  ] satisfies Role[] as Role[],

  education: [
    {
      school: 'FAST National University of Computer and Emerging Sciences',
      shortName: 'FAST-NUCES',
      degree: 'BS Computer Science',
      start: '2021-08',
      end: '2025-06',
    },
  ] satisfies Education[] as Education[],

  stack: [
    {
      group: 'LANGUAGES',
      items: [
        { name: 'Python', icon: 'python' },
        { name: 'TypeScript', icon: 'typescript' },
        { name: 'JavaScript', icon: 'javascript' },
        { name: 'SQL', icon: 'sqlgrid' },
      ],
    },
    {
      group: 'BACKEND & WEB',
      items: [
        { name: 'FastAPI', icon: 'fastapi' },
        { name: 'Django', icon: 'django' },
        { name: 'Node.js', icon: 'nodedotjs' },
        { name: 'PostgreSQL', icon: 'postgresql' },
        { name: 'SQLAlchemy', icon: 'sqlalchemy' },
        { name: 'MongoDB', icon: 'mongodb' },
        { name: 'MinIO', icon: 'minio' },
        { name: 'React', icon: 'react' },
        { name: 'Next.js', icon: 'nextdotjs' },
        { name: 'Tailwind CSS', icon: 'tailwindcss' },
      ],
    },
    {
      group: 'AI / ML',
      items: [
        { name: 'Tool calling', icon: 'tool' },
        { name: 'RAG', icon: 'rag' },
        { name: 'pgvector', icon: 'vector' },
        { name: 'Hybrid search', icon: 'hybrid' },
        { name: 'LLM evaluation', icon: 'evalcheck' },
        { name: 'Forecasting', icon: 'forecast' },
        { name: 'LightGBM', icon: 'lgbm' },
        { name: 'Optuna', icon: 'optuna' },
        { name: 'Computer vision', icon: 'lens' },
      ],
    },
    {
      group: 'LLM APIS',
      items: [
        { name: 'OpenAI', icon: 'openai' },
        { name: 'Anthropic', icon: 'anthropic' },
        { name: 'Gemini', icon: 'googlegemini' },
        { name: 'xAI', icon: 'xai' },
        { name: 'Groq', icon: 'bolt' },
      ],
    },
    {
      group: 'DEVOPS',
      items: [
        { name: 'Docker', icon: 'docker' },
        { name: 'Nginx', icon: 'nginx' },
        { name: 'GitHub Actions', icon: 'githubactions' },
        { name: 'pytest', icon: 'pytest' },
        { name: 'Vercel', icon: 'vercel' },
        { name: 'Langfuse', icon: 'trace' },
      ],
    },
  ] satisfies StackGroup[],

  writing: [] as Post[],

  features,

  /** Locked UI wording. Change with care: the spec fixes these strings (see chrome.ts). */
  ui: chrome.ui,
} as const satisfies ContentShape;

/* ---------- Shape used only to validate the object above ---------- */

type ContentShape = {
  site: {
    name: string;
    shortName: string;
    title: string;
    jobTitle: string;
    description: string;
    email: string;
    url: string;
    location: string;
    locationNote: string;
    employer: { name: string; url: string };
    keywords: readonly string[];
  };
  socials: { github: string; linkedin: string; resume: string; liveDemo: string };
  hero: { lines: readonly string[]; location: string; pitch: string };
  intro: { lines: readonly string[] };
  projects: Project[];
  alsoBuilt: AlsoBuilt[];
  employerSummary: { company: string } | null;
  experience: Role[];
  education: Education[];
  stack: readonly StackGroup[];
  writing: Post[];
  features: { intro: boolean; planet: boolean; smoothScroll: boolean };
  ui: Record<string, unknown>;
};

export type Content = typeof content;

/** Sections in page order; Writing is dropped when it has no posts. */
export function getSections(): NavItem[] {
  const all: NavItem[] = [
    { id: 'work', label: content.ui.navLabels.work },
    { id: 'experience', label: content.ui.navLabels.experience },
    { id: 'stack', label: content.ui.navLabels.stack },
    { id: 'writing', label: content.ui.navLabels.writing },
    { id: 'contact', label: content.ui.navLabels.contact },
  ];
  return all.filter((s) => s.id !== 'writing' || content.writing.length > 0);
}
