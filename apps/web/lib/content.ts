// Every word the page shows, as data. Components only decide how it looks.
// The FAQ also feeds the JSON-LD, so the visible answers and the search answers can't drift.

import type { AgentId } from "./agents";
import { type NavLink, site } from "./site";

/** A headline whose second line is set in italic. */
export type Headline = { title: string; accent?: string };

/** A public-domain painting and its museum credit. */
export type Artwork = { src: string; credit: string };

export const nav: NavLink[] = [
  { label: "How it works", href: "#how" },
  { label: "Privacy", href: "#privacy" },
  { label: "Open source", href: "#open-source" },
  { label: "FAQ", href: "#faq" },
  { label: "GitHub", href: site.links.github },
];

export const hero = {
  headline: { title: "All your AI coding chats.", accent: "In one box." } satisfies Headline,
  lede: "A Mac app that sorts your AI coding chats by project and reopens any of them in one keystroke.",
  note: "Open source · macOS 13+ · Apple silicon",
  painting: {
    src: "/img/vg-greenwheat.jpg",
    credit: "Vincent van Gogh, Green Wheat Field with Cypress, 1889",
  } satisfies Artwork,
  demo: {
    hint: "Your turn. Everything in here works.",
    note: "Go on, click around. This is the real app with made-up projects.",
    replay: "Watch again",
  },
};

export type StepFigure = "projects" | "sessions" | "resume";

export type Step = {
  number: string;
  title: string;
  /** shortcuts such as ⌘K are shown as keys */
  body: string;
  figure: StepFigure;
  /** list the agents under the text */
  showAgents?: boolean;
  painting: Artwork;
};

const steps: Step[] = [
  {
    number: "i.",
    title: "It finds every project.",
    body: "Choose your code folders once. Repobox shows each repo with its language, branch and uncommitted changes.",
    figure: "projects",
    painting: {
      src: "/img/monet-pourville.jpg",
      credit: "Claude Monet, Path in the Wheat Fields at Pourville, 1882",
    },
  },
  {
    number: "ii.",
    title: "It sorts every chat.",
    body: "Repobox reads the history each agent saves on your Mac and files every chat under the project it belongs to.",
    figure: "sessions",
    showAgents: true,
    painting: { src: "/img/monet-poppy.jpg", credit: "Claude Monet, Poppy Field, 1873" },
  },
  {
    number: "iii.",
    title: "Resume in one keystroke.",
    body: "Press ⌘K, type a few words, hit return. Your terminal opens in the right folder and the agent picks up where you stopped.",
    figure: "resume",
    painting: {
      src: "/img/vg-cypress.jpg",
      credit: "Vincent van Gogh, Wheat Field with Cypresses, 1889",
    },
  },
];

export const howItWorks = {
  kicker: "How it works",
  headline: { title: "Three steps.", accent: "No setup." } satisfies Headline,
  steps,
};

export type LedgerRow = {
  path: string;
  what: string;
  agent?: AgentId;
  verb: "reads" | "writes" | "sends";
};

export const privacy = {
  kicker: "Privacy",
  headline: { title: "Your code stays", accent: "on your Mac." } satisfies Headline,
  lede: "No account. No analytics. No uploads. Here is everything Repobox touches:",
  painting: { src: "/img/monet-poppy.jpg", credit: "Claude Monet, Poppy Field, 1873" },
  /** Everything Repobox touches on the Mac. */
  ledger: [
    { path: "~/.claude/projects", what: "Claude Code chats", agent: "claude", verb: "reads" },
    { path: "~/.codex/sessions", what: "Codex chats", agent: "codex", verb: "reads" },
    { path: "opencode.db", what: "OpenCode chats", agent: "opencode", verb: "reads" },
    { path: "your code folders", what: "git status and stack files", verb: "reads" },
    { path: "Repobox/settings.json", what: "your own preferences", verb: "writes" },
    { path: "Repobox/cache.json", what: "the projects and chats it found", verb: "writes" },
    { path: "Repobox/avatars/", what: "the project avatars, once fetched", verb: "writes" },
    { path: "your temp folder", what: "a one-line script that resumes a chat", verb: "writes" },
    { path: "api.dicebear.com", what: "project names only, to draw avatars", verb: "sends" },
  ] satisfies LedgerRow[],
};

export const openSource = {
  kicker: "Open source",
  headline: { title: "Read every line.", accent: "It's open source." } satisfies Headline,
  body: "Repobox is MIT licensed. The app is written in Rust on GPUI, and this website sits in the same repository. Build it yourself in three commands.",
  facts: ["MIT license", "Rust + GPUI", "macOS 13 or later"],
  contributing: "Contributing guide",
  /** typed into the terminal card, one line at a time */
  commands: [`git clone ${site.links.github}`, "cd repobox/apps/desktop", "cargo run -p repobox"],
};

export type FaqItem = {
  question: string;
  answer: string;
  /** show the agents' marks next to their names in the answer */
  agentMarks?: boolean;
};

export const faq = {
  title: "Questions",
  more: { text: "Something else?", link: "Open an issue on GitHub." },
  items: [
    {
      question: "What is Repobox?",
      answer:
        "Repobox is a Mac app that collects your Claude Code, Codex and OpenCode chats in one place, sorted by project, so you can find and resume any of them.",
    },
    {
      question: "How do I find an old Claude Code chat?",
      answer:
        "Open Repobox and press Command-K. Type a few words you remember from the chat and press Return. It reopens in your terminal, in the right folder.",
    },
    {
      question: "Does it work with Codex and OpenCode?",
      answer:
        "Yes. Repobox reads the history that Claude Code, Codex and OpenCode save on your Mac. Chats that started outside a project appear under Loose sessions.",
      agentMarks: true,
    },
    {
      question: "Does Repobox upload my code or chats?",
      answer:
        "No. Repobox only reads files on your Mac. The one thing it sends is project names, to api.dicebear.com, to draw the project avatars.",
    },
    {
      question: "Does it run on Intel Macs?",
      answer:
        "The download is built for Macs with Apple silicon. On an Intel Mac you can build it from source with the three commands in the Open source section.",
    },
    {
      question: "Why does macOS say it can't verify Repobox?",
      answer:
        "Repobox isn't signed with an Apple Developer ID yet. The first time, open it and click Done, then go to System Settings, Privacy & Security, and click Open Anyway. The code is open source if you'd rather read it or build it yourself.",
    },
    {
      question: "Do I need an account?",
      answer:
        "No. Download it, choose your code folders, and it works. There is nothing to sign in to.",
    },
  ] satisfies FaqItem[],
};

export const footer = {
  headline: { title: "Find the chat.", accent: "Pick up the thread." } satisfies Headline,
  painting: {
    src: "/img/vg-cypress.jpg",
    credit: "Vincent van Gogh, Wheat Field with Cypresses, 1889",
  } satisfies Artwork,
  copyright: "© 2026 Repobox",
  links: [
    { label: "GitHub", href: site.links.github },
    { label: "MIT License", href: site.links.license },
    { label: "Contributing", href: site.links.contributing },
    { label: "Privacy", href: "#privacy" },
  ] satisfies NavLink[],
};

export const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.name,
    operatingSystem: "macOS 13 or later",
    processorRequirements: "Apple silicon",
    applicationCategory: "DeveloperApplication",
    description: site.description,
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  },
];
