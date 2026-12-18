// The coding agents Repobox reads, in one place: their names, where they keep their history
// on the Mac, and the command that resumes one of their chats.

type Agent = {
  name: string;
  historyDir: string;
  resume: (sessionId: string) => string;
  /** the mark's colour; the others take the text colour */
  color?: string;
};

const agents = {
  claude: {
    name: "Claude Code",
    color: "#d97757",
    historyDir: ".claude/projects",
    resume: (id) => `claude --resume ${id}`,
  },
  codex: {
    name: "Codex",
    historyDir: ".codex/sessions",
    resume: (id) => `codex resume ${id}`,
  },
  opencode: {
    name: "OpenCode",
    historyDir: ".local/share/opencode",
    resume: (id) => `opencode --session ${id}`,
  },
} satisfies Record<string, Agent>;

export type AgentId = keyof typeof agents;
export const AGENTS: Record<AgentId, Agent> = agents;

/** The order the website lists them in. */
export const AGENT_IDS: AgentId[] = ["claude", "codex", "opencode"];
