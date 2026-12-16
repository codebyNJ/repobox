// The made-up Mac the website's app twin shows (same projects as packaging/demo-home.py).
// Times are "minutes ago", so this module never reads the clock and is safe to prerender.

import type { AgentId } from "./content";

export const HOUR = 60;
export const DAY = 1440;

export type Project = {
  n: string;
  st: string[];
  br: string;
  dirty: number;
  /** last commit, minutes ago */
  last: number;
  msg: string;
};

export type Session = {
  t: string;
  a: AgentId;
  r: string | null;
  /** last activity, minutes ago */
  m: number;
  n: number;
  lp: string;
  id: string;
};

export const PROJECTS: Project[] = [
  {
    n: "tidepool",
    st: ["typescript"],
    br: "main",
    dirty: 4,
    last: 12,
    msg: "Move session check after setSession()",
  },
  {
    n: "lumen-api",
    st: ["go"],
    br: "rate-limit",
    dirty: 3,
    last: HOUR,
    msg: "Token bucket per API key",
  },
  {
    n: "harbor-sync",
    st: ["rust"],
    br: "main",
    dirty: 0,
    last: DAY,
    msg: "Write sync queue to IndexedDB first",
  },
  {
    n: "moss-ui",
    st: ["javascript", "vite"],
    br: "main",
    dirty: 0,
    last: 3 * DAY,
    msg: "301 old /blog URLs to /notes",
  },
  {
    n: "sparrow-mail",
    st: ["javascript"],
    br: "inbox-v2",
    dirty: 2,
    last: DAY,
    msg: "j and k move between threads",
  },
  {
    n: "quill-cli",
    st: ["rust"],
    br: "main",
    dirty: 0,
    last: 5 * DAY,
    msg: "Release notes for 0.4",
  },
];

export const SESSIONS: Session[] = [
  {
    t: "Fix login redirect loop",
    a: "claude",
    r: "tidepool",
    m: 3,
    n: 2,
    lp: "the cookie is set but /dashboard still bounces back",
    id: "8f3c2e1a-62b4-5d0e-9a71-3c5e1f0b9d24",
  },
  {
    t: "Plan the rate limiter",
    a: "codex",
    r: "lumen-api",
    m: HOUR,
    n: 2,
    lp: "use a token bucket per API key, not per IP",
    id: "019a6c4e-7b21-4f0a-a3d9-2e8c41b07f55",
  },
  {
    t: "Release notes for 0.4",
    a: "claude",
    r: "quill-cli",
    m: 4 * HOUR,
    n: 2,
    lp: "group the changelog by breaking changes vs fixes",
    id: "c2e4a771-0d3f-5b8e-8c12-94f6a2d1e037",
  },
  {
    t: "offline-cache-v1",
    a: "opencode",
    r: "harbor-sync",
    m: DAY,
    n: 2,
    lp: "write the sync queue to IndexedDB first",
    id: "ses_9k2xq4b7m1aw",
  },
  {
    t: "Inbox keyboard shortcuts",
    a: "claude",
    r: "sparrow-mail",
    m: DAY + 2 * HOUR,
    n: 2,
    lp: "j and k should move between threads",
    id: "b71d09fe-3a5c-5e6b-b04d-7f1e28c9a613",
  },
  {
    t: "Redirect old /blog URLs",
    a: "codex",
    r: "moss-ui",
    m: DAY + 5 * HOUR,
    n: 2,
    lp: "301 every /blog/:slug to /notes/:slug",
    id: "019a41b2-c8e7-4d63-91f0-5ab3e7d2c108",
  },
  {
    t: "Onboarding checklist",
    a: "claude",
    r: "tidepool",
    m: 2 * DAY,
    n: 2,
    lp: "persist progress per workspace",
    id: "4d8e1f20-9b6a-5c37-a2e5-81f0c3d7b946",
  },
  {
    t: "Scratch: regex for semver",
    a: "claude",
    r: null,
    m: 3 * DAY,
    n: 1,
    lp: "",
    id: "e91c3b5d-27f8-5a04-bd63-0c9e4a1f8257",
  },
  {
    t: "Audit the auth middleware",
    a: "codex",
    r: "tidepool",
    m: 4 * DAY,
    n: 1,
    lp: "",
    id: "019a2f7d-1e5b-4c98-8a06-d3b7f4e2a691",
  },
  {
    t: "Dark mode tokens",
    a: "opencode",
    r: "moss-ui",
    m: 6 * DAY,
    n: 2,
    lp: "map every gray to a semantic token",
    id: "ses_3mf8pq0zt6ec",
  },
  {
    t: "Flaky upload test",
    a: "claude",
    r: "harbor-sync",
    m: 12 * DAY,
    n: 2,
    lp: "it only fails when two chunks finish together",
    id: "5a90de13-b4c2-5f71-9e8d-26a0f3c7b415",
  },
  {
    t: "Retry webhooks with backoff",
    a: "claude",
    r: "lumen-api",
    m: 20 * DAY,
    n: 2,
    lp: "cap it at five tries, then park it in a dead-letter table",
    id: "e6b1f204-5d9a-5b3c-8f47-1a2e6c0d9b38",
  },
];

export const AGENT_ORDER: AgentId[] = ["claude", "opencode", "codex"];
export const AGENT_NAME: Record<AgentId, string> = {
  claude: "Claude Code",
  opencode: "OpenCode",
  codex: "Codex",
};
export const AGENT_DIR: Record<AgentId, string> = {
  claude: ".claude/projects",
  opencode: ".local/share/opencode",
  codex: ".codex/sessions",
};
export const STACK: Record<string, [name: string, color: string]> = {
  rust: ["Rust", "#ce422b"],
  go: ["Go", "#00add8"],
  javascript: ["JavaScript", "#d9b400"],
  typescript: ["TypeScript", "#3178c6"],
  vite: ["Vite", "#646cff"],
};
export const EDITOR_ICON = { "VS Code": "vscode", Cursor: "cursor", Zed: "zed" } as const;
export type Editor = keyof typeof EDITOR_ICON;
export type Painting = "Auto" | "Monet" | "Seurat" | "Inness";
export const ART: Record<Exclude<Painting, "Auto"> | "Day", [file: string, credit: string]> = {
  Monet: ["wheat-summer", "Claude Monet, Stacks of Wheat (End of Summer), 1890–91"],
  Seurat: ["jatte", "Georges Seurat, A Sunday on La Grande Jatte, 1884–86"],
  Inness: ["farm", "George Inness, The Lonely Farm, Nantucket, 1892"],
  Day: ["wheat-day", "Claude Monet, Stacks of Wheat (End of Day, Autumn), 1890–91"],
};

export const sessionsOf = (p: Project) => SESSIONS.filter((s) => s.r === p.n);
/** Minutes since the project last moved: a commit or a chat, whichever is newer. */
export const projectMinutes = (p: Project) => Math.min(p.last, ...sessionsOf(p).map((s) => s.m));

export const ago = (m: number) =>
  m < 1
    ? "now"
    : m < HOUR
      ? `${m}m`
      : m < DAY
        ? `${Math.floor(m / HOUR)}h`
        : m < 7 * DAY
          ? `${Math.floor(m / DAY)}d`
          : `${Math.floor(m / (7 * DAY))}w`;

export const cwd = (s: Session) => (s.r ? `~/codes/${s.r}` : "~/Desktop");
export const subtitle = (s: Session) =>
  s.lp && s.lp !== s.t ? `› ${s.lp}` : `${AGENT_NAME[s.a]} · ${cwd(s)}`;
export const resumeCommand = (s: Pick<Session, "a" | "id">) =>
  s.a === "claude"
    ? `claude --resume ${s.id}`
    : s.a === "codex"
      ? `codex resume ${s.id}`
      : `opencode --session ${s.id}`;
export const prompts = (n: number) => (n === 1 ? "1 prompt" : `${n} prompts`);

export const project = (name: string) => PROJECTS.find((p) => p.n === name) as Project;
export const session = (id: string) => SESSIONS.find((s) => s.id === id) as Session;
