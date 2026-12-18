import { AGENT_IDS, AGENTS, type AgentId } from "@/lib/agents";
import { cx } from "@/lib/cx";
import styles from "./AgentList.module.css";
import { AgentMark } from "./Icon";

/** An agent's mark and name, inline. */
export function AgentName({ agent }: { agent: AgentId }) {
  return (
    <b className={styles.name}>
      <AgentMark agent={agent} size="1em" />
      {AGENTS[agent].name}
    </b>
  );
}

/** "Works with" and one chip per agent. */
export function AgentList({
  label = "Works with",
  align = "center",
  className,
}: {
  label?: string | null;
  align?: "center" | "start";
  className?: string;
}) {
  return (
    <span className={cx(styles.list, align === "start" && styles.start, className)}>
      {label && <span>{label}</span>}
      {AGENT_IDS.map((id) => (
        <AgentName key={id} agent={id} />
      ))}
    </span>
  );
}

const namePattern = new RegExp(`(${AGENT_IDS.map((id) => AGENTS[id].name).join("|")})`);

/** `text` with each agent's name shown with its mark. */
export function withAgentMarks(text: string) {
  return text.split(namePattern).map((part, i) => {
    const id = AGENT_IDS.find((a) => AGENTS[a].name === part);
    // biome-ignore lint/suspicious/noArrayIndexKey: a fixed split of static text
    return id ? <AgentName key={i} agent={id} /> : part;
  });
}
