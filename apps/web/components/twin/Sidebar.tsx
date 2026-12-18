"use client";

import { AgentMark, Icon } from "@/components/ui/Icon";
import { AGENTS } from "@/lib/agents";
import { cx } from "@/lib/cx";
import { PROJECTS, SESSIONS } from "@/lib/demo";
import { type Actions, APP_AGENT_ORDER, type Scope, type Screen, type View } from "./model";
import { TrafficLights } from "./parts";
import styles from "./Sidebar.module.css";

function Item({
  on,
  onClick,
  icon,
  label,
  count,
}: {
  on: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count?: number;
}) {
  return (
    <button type="button" className={cx(styles.item, on && styles.on)} onClick={onClick}>
      {icon}
      <span>{label}</span>
      {count !== undefined && <em>{count}</em>}
    </button>
  );
}

const icon = (name: string) => <Icon name={name} className={styles.icon} />;

export function Sidebar({
  view,
  act,
  ref,
}: {
  view: View;
  act: Actions;
  ref?: React.Ref<HTMLElement>;
}) {
  /** props for an item that opens `screen` (and, for Sessions, `scope`) */
  const to = (screen: Screen, scope?: Scope) => ({
    on: view.screen === screen && (!scope || view.scope === scope),
    onClick: () => act.go(screen, scope),
  });

  return (
    <aside className={styles.sidebar} ref={ref}>
      <TrafficLights />
      <div className={styles.logo}>
        <img src="/img/repobox-mascot.svg" alt="" />
        repobox
      </div>
      <button type="button" className={styles.search} onClick={act.openPalette}>
        <Icon name="search" />
        <span>Search</span>
        <kbd>⌘K</kbd>
      </button>
      <Item {...to("home")} icon={icon("house")} label="Home" count={PROJECTS.length} />
      <Item
        {...to("sessions", "all")}
        icon={icon("layers")}
        label="Sessions"
        count={SESSIONS.length}
      />
      <Item
        {...to("sessions", "loose")}
        icon={icon("circle-dot")}
        label="Loose sessions"
        count={SESSIONS.filter((s) => !s.repo).length}
      />
      <div className={styles.heading}>AGENTS</div>
      {APP_AGENT_ORDER.map((agent) => (
        <Item
          key={agent}
          {...to("sessions", agent)}
          icon={<AgentMark agent={agent} color="var(--ink2)" />}
          label={AGENTS[agent].name}
          count={SESSIONS.filter((s) => s.agent === agent).length}
        />
      ))}
      <div className={styles.spacer} />
      <Item {...to("settings")} icon={icon("settings")} label="Settings" />
      <div className={styles.status}>
        <i />
        {PROJECTS.length} projects · {SESSIONS.length} sessions
      </div>
    </aside>
  );
}
