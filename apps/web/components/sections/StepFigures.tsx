import type { CSSProperties } from "react";
import { AgentMark, Icon } from "@/components/ui/Icon";
import { AGENTS } from "@/lib/agents";
import type { StepFigure } from "@/lib/content";
import { cx } from "@/lib/cx";
import {
  findProject,
  findSession,
  newestFirst,
  PROJECTS,
  projectPath,
  resumeCommand,
  SESSIONS,
  type Session,
} from "@/lib/demo";
import { ago, plural } from "@/lib/time";
import styles from "./StepFigures.module.css";

/** `--i` staggers each row's entrance. */
const nth = (i: number) => ({ "--i": i }) as CSSProperties;

/** i. Repobox finds every project in your code folder. */
function Projects() {
  const shown = ["tidepool", "lumen-api", "sparrow-mail", "harbor-sync", "moss-ui"].map(
    findProject,
  );
  return (
    <div className={styles.window}>
      <div className={styles.header}>
        <Icon name="folder" />
        ~/codes
        <small>{PROJECTS.length} projects</small>
      </div>
      <div className={styles.scan}>
        <i />
      </div>
      {shown.map((p, i) => (
        <div key={p.name} className={styles.row} style={nth(i)}>
          <img className={styles.avatar} src={`/av/${p.name}.svg`} alt="" />
          <span className={styles.text}>
            <b>{p.name}</b>
            <small>{projectPath(p.name)}</small>
          </span>
          <span className={styles.tag}>
            <Icon name={`st-${p.stacks.at(-1)}`} size={14} />
          </span>
          <span className={styles.tag}>
            <Icon name="git-branch" size={12} />
            {p.branch}
          </span>
          {p.uncommitted > 0 && (
            <span className={styles.uncommitted}>{p.uncommitted} uncommitted</span>
          )}
        </div>
      ))}
    </div>
  );
}

/** ii. Each chat starts loose, then lands in its project. */
function Sessions() {
  // the newest chat in each of five projects
  const shown = ["tidepool", "lumen-api", "harbor-sync", "sparrow-mail", "moss-ui"].map(
    (repo) => newestFirst(SESSIONS).find((s) => s.repo === repo) as Session,
  );
  return (
    <div className={styles.window}>
      <div className={styles.header}>
        <Icon name="layers" />
        Sessions
        <small>newest first</small>
      </div>
      {shown.map((s, i) => (
        <div key={s.id} className={styles.row} style={nth(i)}>
          <AgentMark agent={s.agent} size={20} />
          <span className={styles.text}>
            <b>{s.title}</b>
            <small>› {s.lastPrompt}</small>
          </span>
          <span className={styles.landing}>
            <span className={styles.loose}>loose</span>
            <span className={styles.project}>
              <img src={`/av/${s.repo}.svg`} alt="" />
              {s.repo}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

/** iii. ⌘K finds the chat, and the terminal resumes it. */
function Resume() {
  const session = findSession("019a6c4e-7b21-4f0a-a3d9-2e8c41b07f55");
  const repo = session.repo ?? "";
  return (
    <div className={styles.stack}>
      <div className={styles.window}>
        <div className={styles.query}>
          <Icon name="search" />
          rate lim
          <i className={styles.caret} />
        </div>
        <div className={styles.hits}>
          <div className={cx(styles.row, styles.hit, styles.selected)} style={nth(0)}>
            <AgentMark agent={session.agent} />
            <span className={styles.text}>
              <b>{session.title}</b>
            </span>
            <span className={styles.meta}>
              {repo} · {ago(session.minutesAgo)}
            </span>
          </div>
          <div className={cx(styles.row, styles.hit)} style={nth(1)}>
            <img className={styles.avatar} src={`/av/${repo}.svg`} alt="" />
            <span className={styles.text}>
              <b>{repo}</b>
            </span>
            <span className={styles.meta}>{findProject(repo).branch}</span>
          </div>
        </div>
      </div>
      <div className={styles.terminal}>
        <span className={styles.dim}>{projectPath(repo)}</span>{" "}
        <span className={styles.prompt}>❯</span> {resumeCommand(session)}
        <br />
        <span className={styles.dim}>
          Resuming “{session.title}” in {AGENTS[session.agent].name} ·{" "}
          {plural(session.prompts, "prompt")} so far
        </span>
      </div>
    </div>
  );
}

export const STEP_FIGURES: Record<StepFigure, () => React.ReactNode> = {
  projects: Projects,
  sessions: Sessions,
  resume: Resume,
};
