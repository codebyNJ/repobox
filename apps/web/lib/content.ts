// Everything the page says that more than one place needs: the visible copy and the
// JSON-LD read from here, so they can't drift apart.

export const SITE_NAME = "Repobox";
// ponytail: the temporary Vercel address; switch to the real domain when there is one.
export const SITE_URL = "https://repobox-nine.vercel.app";
export const TITLE = "Repobox: find and resume your Claude Code, Codex and OpenCode chats on Mac";
export const SHARE_TITLE = "Repobox: all your AI coding chats, in one box";
export const DESCRIPTION =
  "Repobox is a Mac app that finds every Claude Code, Codex and OpenCode chat on your computer, sorts them by project, and reopens any of them in one keystroke. No account, no uploads.";

export const GITHUB_URL = "https://github.com/codebyNJ/repobox";
export const DOWNLOAD_URL = `${GITHUB_URL}/releases/latest`;

// ponytail: placeholder price until pricing is decided; used by the ticket, the FAQ and JSON-LD.
export const PRICE_USD = 15;
export const TRIAL_DAYS = 15;

export type AgentId = "claude" | "codex" | "opencode";
export const AGENTS: { id: AgentId; name: string }[] = [
  { id: "claude", name: "Claude Code" },
  { id: "codex", name: "Codex" },
  { id: "opencode", name: "OpenCode" },
];

/** `logos` renders the agent names in the answer with their marks. */
export const FAQ: { q: string; a: string; logos?: boolean }[] = [
  {
    q: "What is Repobox?",
    a: "Repobox is a Mac app that collects your Claude Code, Codex and OpenCode chats in one place, sorted by project, so you can find and resume any of them.",
  },
  {
    q: "How do I find an old Claude Code chat?",
    a: "Open Repobox and press Command-K. Type a few words you remember from the chat and press Return. It reopens in your terminal, in the right folder.",
  },
  {
    q: "Does it work with Codex and OpenCode?",
    a: "Yes. Repobox reads the history that Claude Code, Codex and OpenCode save on your Mac. Chats that started outside a project appear under Loose sessions.",
    logos: true,
  },
  {
    q: "Does Repobox upload my code or chats?",
    a: "No. Repobox only reads files on your Mac. The one thing it sends is project names, to api.dicebear.com, to draw the project avatars.",
  },
  {
    q: "Do I need an account?",
    a: "No. Download it, choose your code folders, and it works. There is nothing to sign in to.",
  },
  {
    q: "How much does Repobox cost?",
    a: `Repobox is free for ${TRIAL_DAYS} days, with no card needed. After that it is a one-time payment of $${PRICE_USD}, with no subscription.`,
  },
];

/** Everything Repobox touches on the Mac, for the privacy ledger. */
export const LEDGER: {
  path: string;
  what: string;
  agent?: AgentId;
  verb: "reads" | "writes" | "sends";
}[] = [
  { path: "~/.claude/projects", what: "Claude Code chats", agent: "claude", verb: "reads" },
  { path: "~/.codex/sessions", what: "Codex chats", agent: "codex", verb: "reads" },
  { path: "opencode.db", what: "OpenCode chats", agent: "opencode", verb: "reads" },
  { path: "your code folders", what: "git status and stack files", verb: "reads" },
  { path: "Repobox/settings.json", what: "your own preferences", verb: "writes" },
  { path: "api.dicebear.com", what: "project names only, to draw avatars", verb: "sends" },
];

export const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    operatingSystem: "macOS",
    applicationCategory: "DeveloperApplication",
    description: DESCRIPTION,
    offers: { "@type": "Offer", price: String(PRICE_USD), priceCurrency: "USD" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  },
];
