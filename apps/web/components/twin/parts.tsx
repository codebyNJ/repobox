"use client";

import { AgentMark, Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/cx";
import { type Project, type Session, STACKS, sessionSubtitle } from "@/lib/demo";
import { ago, dayGroup, plural } from "@/lib/time";
import { type Actions, EDITORS, type Prefs } from "./model";
import styles from "./parts.module.css";

/** The red, yellow and green window buttons. */
export function TrafficLights({ small, onClose }: { small?: boolean; onClose?: () => void }) {
  return (
    <span className={cx(styles.lights, small && styles.small)}>
      {onClose ? (
        <button type="button" aria-label="Close" className={styles.close} onClick={onClose}>
          <i />
        </button>
      ) : (
        <i />
      )}
      <i />
      <i />
    </span>
  );
}

/** A project's DiceBear robot (pre-drawn into /public/av). */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return <img className={cx(styles.avatar, className)} src={`/av/${name}.svg`} alt="" />;
}

/** A segmented control. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  small,
}: {
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  small?: boolean;
}) {
  return (
    <div className={cx(styles.seg, small && styles.small)}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={value === option ? styles.on : undefined}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

/** A segmented control of icons. */
export function IconSegmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: readonly { value: T; icon: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className={cx(styles.seg, styles.iconOnly)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          title={option.value}
          className={value === option.value ? styles.on : undefined}
          onClick={() => onChange(option.value)}
        >
          <Icon name={option.icon} />
        </button>
      ))}
    </div>
  );
}

export function Pill({ warn, children }: { warn?: boolean; children: React.ReactNode }) {
  return <span className={cx(styles.pill, warn && styles.warn)}>{children}</span>;
}

/** The branch, and either "N uncommitted" or "clean". */
export function GitPills({ project }: { project: Project }) {
  return (
    <>
      <Pill>
        <Icon name="git-branch" size={12} />
        {project.branch}
      </Pill>
      {project.uncommitted ? (
        <Pill warn>{project.uncommitted} uncommitted</Pill>
      ) : (
        <Pill>clean</Pill>
      )}
    </>
  );
}

/** The project's languages and tools, in their brand colours. */
export function StackIcons({ project }: { project: Project }) {
  return (
    <span className={styles.stack}>
      {project.stacks.map((stack) => (
        <Icon key={stack} name={`st-${stack}`} color={STACKS[stack].color} />
      ))}
    </span>
  );
}

/** Opens the project in the editor chosen in Settings. */
export function EditorButton({
  project,
  prefs,
  act,
}: {
  project: string;
  prefs: Prefs;
  act: Actions;
}) {
  return (
    <button
      type="button"
      className={styles.editor}
      title={`Open in ${prefs.editor}`}
      onClick={(e) => act.toast(`Opening ${project} in ${prefs.editor}`, e.currentTarget)}
    >
      <Icon name={EDITORS[prefs.editor]} size={14} />
    </button>
  );
}

/** A small bordered button with an icon. */
export function ToolButton({
  icon,
  onClick,
  children,
}: {
  icon: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" className={styles.button} onClick={onClick}>
      <Icon name={icon} />
      {children}
    </button>
  );
}

export function AgentTile({ session }: { session: Session }) {
  return (
    <span className={styles.agentTile}>
      <AgentMark agent={session.agent} size={16} />
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className={styles.empty}>{children}</div>;
}

/** A screen's title, with optional meta text and controls beside it. */
export function ScreenTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className={styles.titleRow}>
      <h2 className={styles.title}>{title}</h2>
      {children}
    </div>
  );
}
export const Meta = ({ children }: { children: React.ReactNode }) => (
  <span className={styles.meta}>{children}</span>
);

function SessionRow({
  session,
  showProject,
  act,
}: {
  session: Session;
  showProject: boolean;
  act: Actions;
}) {
  return (
    <div className={styles.session}>
      <AgentTile session={session} />
      <span className={styles.sessionText}>
        <p className={styles.truncate}>{session.title}</p>
        <small className={styles.truncate}>{sessionSubtitle(session)}</small>
      </span>
      {showProject &&
        (session.repo ? (
          <button
            type="button"
            className={cx(styles.pill, styles.projectChip, styles.truncate)}
            onClick={() => act.openProject(session.repo as string)}
          >
            <Avatar name={session.repo} />
            {session.repo}
          </button>
        ) : (
          <span className={cx(styles.pill, styles.projectChip, styles.truncate)}>~/Desktop</span>
        ))}
      <span className={styles.prompts}>{plural(session.prompts, "prompt")}</span>
      <span className={styles.age}>{ago(session.minutesAgo)}</span>
      <button
        type="button"
        className={styles.resume}
        onClick={(e) => act.resume(session, e.currentTarget)}
      >
        Resume
      </button>
    </div>
  );
}

/** Sessions, newest first, under Today / Yesterday / This week / Earlier labels. */
export function SessionList({
  sessions,
  showProject,
  act,
  now,
}: {
  sessions: Session[];
  showProject: boolean;
  act: Actions;
  now: number;
}) {
  const groups = new Map<string, Session[]>();
  for (const s of [...sessions].sort((a, b) => a.minutesAgo - b.minutesAgo)) {
    const label = dayGroup(s.minutesAgo, now);
    groups.set(label, [...(groups.get(label) ?? []), s]);
  }
  return [...groups].map(([label, list]) => (
    <div key={label}>
      <div className={styles.dayLabel}>{label.toUpperCase()}</div>
      {list.map((s) => (
        <SessionRow key={s.id} session={s} showProject={showProject} act={act} />
      ))}
    </div>
  ));
}
