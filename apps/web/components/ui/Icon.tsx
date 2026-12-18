import type { CSSProperties } from "react";
import { AGENTS, type AgentId } from "@/lib/agents";
import { cx } from "@/lib/cx";
import styles from "./Icon.module.css";

type Props = {
  /** size in px (default 15), or a CSS length such as "1em" */
  size?: number | string;
  /** defaults to the surrounding text colour */
  color?: string;
  className?: string;
};

const look = ({ size, color }: Props) =>
  ({
    ...(size !== undefined && { "--size": typeof size === "number" ? `${size}px` : size }),
    ...(color && { color }),
  }) as CSSProperties;

/** A single-colour icon from /public/app, tinted by the surrounding text colour. */
export function Icon({ name, className, ...rest }: Props & { name: string }) {
  return (
    <i
      aria-hidden="true"
      className={cx(styles.icon, className)}
      style={{ "--src": `url(/app/${name}.svg)`, ...look(rest) } as CSSProperties}
    />
  );
}

/** An agent's mark: Claude Code, Codex or OpenCode. Claude Code's keeps its own colour. */
export function AgentMark({ agent, className, ...rest }: Props & { agent: AgentId }) {
  const color = AGENTS[agent].color ?? rest.color;
  return (
    <i
      aria-hidden="true"
      className={cx(styles.icon, styles[agent], className)}
      style={look({ ...rest, color })}
    />
  );
}
