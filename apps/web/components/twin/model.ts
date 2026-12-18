// The twin's state, its settings and the actions screens can take.

import type { AgentId } from "@/lib/agents";
import type { Session } from "@/lib/demo";

export type Scope = "all" | "loose" | AgentId;
export type Screen = "home" | "sessions" | "project" | "settings";
export type Layout = "cards" | "compact" | "list";
export type Sort = "Recent" | "A–Z" | "Most chats";

/** What the window is showing. */
export type View = {
  screen: Screen;
  /** which sessions the Sessions screen lists */
  scope: Scope;
  /** the agent tab on the Sessions screen: 0 is "All", then one per agent */
  agentTab: number;
  project: string | null;
  stackFilter: string;
  sort: Sort;
  layout: Layout;
  query: string;
};

export const HOME_VIEW: View = {
  screen: "home",
  scope: "all",
  agentTab: 0,
  project: null,
  stackFilter: "All",
  sort: "Recent",
  layout: "cards",
  query: "",
};

export const EDITORS = { Cursor: "cursor", "VS Code": "vscode", Zed: "zed" } as const;
export type Editor = keyof typeof EDITORS;
export const TERMINALS = ["Terminal", "iTerm", "Ghostty", "Warp"] as const;
export type Terminal = (typeof TERMINALS)[number];
export type Theme = "Light" | "Dark";

/** Home's banner paintings (Art Institute of Chicago, public domain). Auto picks by time of day. */
export const PAINTINGS = {
  Monet: { file: "wheat-summer", credit: "Claude Monet, Stacks of Wheat (End of Summer), 1890–91" },
  Seurat: { file: "jatte", credit: "Georges Seurat, A Sunday on La Grande Jatte, 1884–86" },
  Inness: { file: "farm", credit: "George Inness, The Lonely Farm, Nantucket, 1892" },
  Morning: {
    file: "wheat-day",
    credit: "Claude Monet, Stacks of Wheat (End of Day, Autumn), 1890–91",
  },
};
export type Painting = "Auto" | "Monet" | "Seurat" | "Inness";

export type Prefs = { theme: Theme; painting: Painting; editor: Editor; terminal: Terminal };
export const DEFAULT_PREFS: Prefs = {
  theme: "Light",
  painting: "Auto",
  editor: "VS Code",
  terminal: "Terminal",
};

/** The real app's sidebar order. */
export const APP_AGENT_ORDER: AgentId[] = ["claude", "opencode", "codex"];

export type Actions = {
  go: (screen: Screen, scope?: Scope) => void;
  openProject: (name: string) => void;
  resume: (s: Session, button?: HTMLElement | null) => void;
  openShell: (project: string) => void;
  toast: (message: string, from: HTMLElement) => void;
  openPalette: () => void;
  setView: (patch: Partial<View>) => void;
  setPrefs: (patch: Partial<Prefs>) => void;
};

/** What every screen receives. */
export type ScreenProps = { view: View; prefs: Prefs; act: Actions; now: number };
