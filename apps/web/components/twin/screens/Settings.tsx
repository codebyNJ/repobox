"use client";

import { AgentMark, Icon } from "@/components/ui/Icon";
import { AGENTS } from "@/lib/agents";
import { PROJECTS, SESSIONS } from "@/lib/demo";
import {
  APP_AGENT_ORDER,
  EDITORS,
  type Editor,
  type Painting,
  type ScreenProps,
  TERMINALS,
  type Terminal,
  type Theme,
} from "../model";
import { ScreenTitle, Segmented } from "../parts";
import styles from "./Settings.module.css";

const SHORTCUTS = [
  ["Jump to a project or session", "⌘K"],
  ["Search projects", "⌘F"],
  ["Home", "⌘1"],
  ["Settings", "⌘,"],
  ["Light / dark", "⇧⌘L"],
] as const;

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={styles.group}>
      <h4>{title}</h4>
      {children}
    </div>
  );
}

function Row({
  label,
  hint,
  icon,
  control,
}: {
  label: string;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  control?: React.ReactNode;
}) {
  return (
    <div className={styles.row}>
      {icon}
      <div>
        <p>{label}</p>
        {hint && <small>{hint}</small>}
      </div>
      {control}
    </div>
  );
}

export function Settings({ prefs, act }: ScreenProps) {
  return (
    <div className={styles.settings}>
      <ScreenTitle title="Settings" />
      <Group title="Appearance">
        <Row
          label="Theme"
          hint="Light is the default; dark is built in."
          control={
            <Segmented<Theme>
              small
              value={prefs.theme}
              options={["Light", "Dark"]}
              onChange={(theme) => act.setPrefs({ theme })}
            />
          }
        />
        <Row
          label="Home painting"
          hint="Public-domain art from the Art Institute of Chicago. Auto follows the time of day."
          control={
            <Segmented<Painting>
              small
              value={prefs.painting}
              options={["Auto", "Monet", "Seurat", "Inness"]}
              onChange={(painting) => act.setPrefs({ painting })}
            />
          }
        />
      </Group>
      <Group title="Apps">
        <Row
          label="Open projects in"
          hint="Used by every Open button. Marked with the green dot."
          control={
            <Segmented<Editor>
              small
              value={prefs.editor}
              options={Object.keys(EDITORS) as Editor[]}
              onChange={(editor) => act.setPrefs({ editor })}
            />
          }
        />
        <Row
          label="Resume conversations in"
          hint="Opens a new window in the session's folder."
          control={
            <Segmented<Terminal>
              small
              value={prefs.terminal}
              options={TERMINALS}
              onChange={(terminal) => act.setPrefs({ terminal })}
            />
          }
        />
      </Group>
      <Group title="Agents">
        {APP_AGENT_ORDER.map((a) => (
          <Row
            key={a}
            icon={<AgentMark agent={a} />}
            label={AGENTS[a].name}
            hint={
              <span className={styles.mono}>
                ~/{AGENTS[a].historyDir} · {SESSIONS.filter((s) => s.agent === a).length}{" "}
                conversations
              </span>
            }
          />
        ))}
      </Group>
      <Group title="Folders">
        <Row icon={<Icon name="folder" />} label="~/codes" hint={`${PROJECTS.length} projects`} />
      </Group>
      <Group title="Shortcuts">
        {SHORTCUTS.map(([label, key]) => (
          <div key={label} className={styles.row}>
            <div>
              <p className={styles.plain}>{label}</p>
            </div>
            <span className={styles.key}>{key}</span>
          </div>
        ))}
      </Group>
      <Group title="Privacy">
        <p className={styles.note}>
          <b>Repobox only reads.</b> It never moves, edits or uploads your code or your
          conversations. There is no account and no analytics. Only project names leave this Mac, as
          avatar seeds for DiceBear.
        </p>
      </Group>
    </div>
  );
}
