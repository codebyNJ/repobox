// Site-wide facts: names, addresses and links. Page copy lives in content.ts.

const GITHUB = "https://github.com/codebyNJ/repobox";

export const site = {
  name: "Repobox",
  // ponytail: the temporary Vercel address; switch to the real domain when there is one.
  url: "https://repobox-nine.vercel.app",
  title: "Repobox: find and resume your Claude Code, Codex and OpenCode chats on Mac",
  shareTitle: "Repobox: all your AI coding chats, in one box",
  description:
    "Repobox is a Mac app that finds every Claude Code, Codex and OpenCode chat on your computer, sorts them by project, and reopens any of them in one keystroke. No account, no uploads.",
  links: {
    github: GITHUB,
    download: `${GITHUB}/releases/latest`,
    license: `${GITHUB}/blob/main/LICENSE`,
    contributing: `${GITHUB}/blob/main/CONTRIBUTING.md`,
    issues: `${GITHUB}/issues`,
  },
};

export type NavLink = { label: string; href: string };
