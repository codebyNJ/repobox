// The made-up Mac the website's demo shows (the same projects as packaging/demo-home.py).
// Times are "minutes ago", so this module never reads the clock and is safe to prerender.

import { AGENTS, type AgentId } from "./agents";
import { DAY, HOUR } from "./time";

export type Project = {
  name: string;
  /** keys of STACKS, in the order the app shows them */
  stacks: string[];
  branch: string;
  uncommitted: number;
  lastCommit: { message: string; minutesAgo: number };
};

export type Session = {
  id: string;
  title: string;
  agent: AgentId;
  /** the project it belongs to; null for a loose session */
  repo: string | null;
  minutesAgo: number;
  prompts: number;
  lastPrompt: string;
};

export const STACKS: Record<string, { name: string; color: string }> = {
  rust: { name: "Rust", color: "#ce422b" },
  go: { name: "Go", color: "#00add8" },
  javascript: { name: "JavaScript", color: "#d9b400" },
  typescript: { name: "TypeScript", color: "#3178c6" },
  vite: { name: "Vite", color: "#646cff" },
};

export const PROJECTS: Project[] = [
  {
    name: "tidepool",
    stacks: ["typescript"],
    branch: "main",
    uncommitted: 4,
    lastCommit: { message: "Move session check after setSession()", minutesAgo: 12 },
  },
  {
    name: "lumen-api",
    stacks: ["go"],
    branch: "rate-limit",
    uncommitted: 3,
    lastCommit: { message: "Token bucket per API key", minutesAgo: HOUR },
  },
  {
    name: "harbor-sync",
    stacks: ["rust"],
    branch: "main",
    uncommitted: 0,
    lastCommit: { message: "Write sync queue to IndexedDB first", minutesAgo: DAY },
  },
  {
    name: "moss-ui",
    stacks: ["javascript", "vite"],
    branch: "main",
    uncommitted: 0,
    lastCommit: { message: "301 old /blog URLs to /notes", minutesAgo: 3 * DAY },
  },
  {
    name: "sparrow-mail",
    stacks: ["javascript"],
    branch: "inbox-v2",
    uncommitted: 2,
    lastCommit: { message: "j and k move between threads", minutesAgo: DAY },
  },
  {
    name: "quill-cli",
    stacks: ["rust"],
    branch: "main",
    uncommitted: 0,
    lastCommit: { message: "Release notes for 0.4", minutesAgo: 5 * DAY },
  },
];

export const SESSIONS: Session[] = [
  {
    id: "8f3c2e1a-62b4-5d0e-9a71-3c5e1f0b9d24",
    title: "Fix login redirect loop",
    agent: "claude",
    repo: "tidepool",
    minutesAgo: 3,
    prompts: 2,
    lastPrompt: "the cookie is set but /dashboard still bounces back",
  },
  {
    id: "019a6c4e-7b21-4f0a-a3d9-2e8c41b07f55",
    title: "Plan the rate limiter",
    agent: "codex",
    repo: "lumen-api",
    minutesAgo: HOUR,
    prompts: 2,
    lastPrompt: "use a token bucket per API key, not per IP",
  },
  {
    id: "c2e4a771-0d3f-5b8e-8c12-94f6a2d1e037",
    title: "Release notes for 0.4",
    agent: "claude",
    repo: "quill-cli",
    minutesAgo: 4 * HOUR,
    prompts: 2,
    lastPrompt: "group the changelog by breaking changes vs fixes",
  },
  {
    id: "ses_9k2xq4b7m1aw",
    title: "offline-cache-v1",
    agent: "opencode",
    repo: "harbor-sync",
    minutesAgo: DAY,
    prompts: 2,
    lastPrompt: "write the sync queue to IndexedDB first",
  },
  {
    id: "b71d09fe-3a5c-5e6b-b04d-7f1e28c9a613",
    title: "Inbox keyboard shortcuts",
    agent: "claude",
    repo: "sparrow-mail",
    minutesAgo: DAY + 2 * HOUR,
    prompts: 2,
    lastPrompt: "j and k should move between threads",
  },
  {
    id: "019a41b2-c8e7-4d63-91f0-5ab3e7d2c108",
    title: "Redirect old /blog URLs",
    agent: "codex",
    repo: "moss-ui",
    minutesAgo: DAY + 5 * HOUR,
    prompts: 2,
    lastPrompt: "301 every /blog/:slug to /notes/:slug",
  },
  {
    id: "4d8e1f20-9b6a-5c37-a2e5-81f0c3d7b946",
    title: "Onboarding checklist",
    agent: "claude",
    repo: "tidepool",
    minutesAgo: 2 * DAY,
    prompts: 2,
    lastPrompt: "persist progress per workspace",
  },
  {
    id: "e91c3b5d-27f8-5a04-bd63-0c9e4a1f8257",
    title: "Scratch: regex for semver",
    agent: "claude",
    repo: null,
    minutesAgo: 3 * DAY,
    prompts: 1,
    lastPrompt: "",
  },
  {
    id: "019a2f7d-1e5b-4c98-8a06-d3b7f4e2a691",
    title: "Audit the auth middleware",
    agent: "codex",
    repo: "tidepool",
    minutesAgo: 4 * DAY,
    prompts: 1,
    lastPrompt: "",
  },
  {
    id: "ses_3mf8pq0zt6ec",
    title: "Dark mode tokens",
    agent: "opencode",
    repo: "moss-ui",
    minutesAgo: 6 * DAY,
    prompts: 2,
    lastPrompt: "map every gray to a semantic token",
  },
  {
    id: "5a90de13-b4c2-5f71-9e8d-26a0f3c7b415",
    title: "Flaky upload test",
    agent: "claude",
    repo: "harbor-sync",
    minutesAgo: 12 * DAY,
    prompts: 2,
    lastPrompt: "it only fails when two chunks finish together",
  },
  {
    id: "e6b1f204-5d9a-5b3c-8f47-1a2e6c0d9b38",
    title: "Retry webhooks with backoff",
    agent: "claude",
    repo: "lumen-api",
    minutesAgo: 20 * DAY,
    prompts: 2,
    lastPrompt: "cap it at five tries, then park it in a dead-letter table",
  },
];

export const findProject = (name: string) => PROJECTS.find((p) => p.name === name) as Project;
export const findSession = (id: string) => SESSIONS.find((s) => s.id === id) as Session;

export const sessionsOf = (p: Project) => SESSIONS.filter((s) => s.repo === p.name);
export const newestFirst = (list: Session[]) =>
  [...list].sort((a, b) => a.minutesAgo - b.minutesAgo);

/** Minutes since the project last moved: a commit or a chat, whichever is newer. */
export const projectMinutes = (p: Project) =>
  Math.min(p.lastCommit.minutesAgo, ...sessionsOf(p).map((s) => s.minutesAgo));

export const projectPath = (name: string) => `~/codes/${name}`;
export const sessionPath = (s: Session) => (s.repo ? projectPath(s.repo) : "~/Desktop");
export const resumeCommand = (s: Session) => AGENTS[s.agent].resume(s.id);

/** The last prompt, or which agent and folder when there is none worth showing. */
export const sessionSubtitle = (s: Session) =>
  s.lastPrompt && s.lastPrompt !== s.title
    ? `› ${s.lastPrompt}`
    : `${AGENTS[s.agent].name} · ${sessionPath(s)}`;
