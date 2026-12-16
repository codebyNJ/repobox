import type { CSSProperties } from "react";
import { AGENTS, type AgentId, DOWNLOAD_URL } from "@/lib/content";

type Mask = CSSProperties & { "--m"?: string };

/** A single-colour icon from /public/app, tinted by `color`. */
export function Ic({ n, className = "", style }: { n: string; className?: string; style?: Mask }) {
  return (
    <i className={`ic ${className}`} style={{ "--m": `url(/app/${n}.svg)`, ...style } as Mask} />
  );
}

/** An agent's mark (Claude Code, Codex, OpenCode). */
export function Lg({ a, style }: { a: AgentId; style?: CSSProperties }) {
  return <i className={`lg ${a}`} style={style} />;
}

const agentName = (id: AgentId) => AGENTS.find((a) => a.id === id)?.name ?? id;

/** Agent mark + name, inline. */
export function Ag({ a, children }: { a: AgentId; children?: React.ReactNode }) {
  return (
    <b className="ag">
      <Lg a={a} />
      {children ?? agentName(a)}
    </b>
  );
}

/** "Works with" + one pill per agent. */
export function AgentRow({ label = true }: { label?: boolean }) {
  return (
    <span className="agrow">
      {label && <span>Works with</span>}
      {AGENTS.map((a) => (
        <Ag key={a.id} a={a.id} />
      ))}
    </span>
  );
}

/** Replaces each agent name in `text` with its mark + name. */
export function withAgentMarks(text: string) {
  const re = new RegExp(`(${AGENTS.map((a) => a.name).join("|")})`, "g");
  return text.split(re).map((part, i) => {
    const agent = AGENTS.find((a) => a.name === part);
    // biome-ignore lint/suspicious/noArrayIndexKey: static text split, order never changes
    return agent ? <Ag key={i} a={agent.id} /> : part;
  });
}

export function DownloadButton({ className = "cta" }: { className?: string }) {
  return (
    <a className={className} href={DOWNLOAD_URL}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 4.9c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z" />
      </svg>
      Download for Mac
    </a>
  );
}
