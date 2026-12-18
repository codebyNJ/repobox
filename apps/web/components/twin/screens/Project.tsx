"use client";

import { AgentMark, Icon } from "@/components/ui/Icon";
import { AGENTS } from "@/lib/agents";
import { findProject, type Project, projectPath, STACKS, sessionsOf } from "@/lib/demo";
import { ago, DAY } from "@/lib/time";
import { APP_AGENT_ORDER, type ScreenProps } from "../model";
import { Avatar, EditorButton, Empty, GitPills, Pill, SessionList, ToolButton } from "../parts";
import styles from "./Project.module.css";

/** Commits per day for the last 14 days, oldest first: the same rule packaging/demo-home.py
 *  uses to write the demo history. */
function commitsPerDay(p: Project) {
  const days = Array.from({ length: 14 }, (_, k): number => {
    const daysAgo = 14 - k;
    return daysAgo === 1 || (daysAgo * 7 + p.name.length) % 3 ? 1 : 0;
  });
  days[13 - Math.min(13, Math.floor(p.lastCommit.minutesAgo / DAY))] += 1;
  return days;
}

export function ProjectScreen({ view, prefs, act, now }: ScreenProps) {
  const project = findProject(view.project ?? "");
  const sessions = sessionsOf(project);
  const agents = APP_AGENT_ORDER.filter((a) => sessions.some((s) => s.agent === a));
  const commits = commitsPerDay(project);
  const total = commits.reduce((sum, n) => sum + n, 0);
  const most = Math.max(...commits);
  const path = projectPath(project.name);

  return (
    <>
      <button type="button" className={styles.back} onClick={() => act.go("home")}>
        <Icon name="chevron-right" size={13} className={styles.backIcon} />
        Back to Home
      </button>
      <div className={styles.header}>
        <Avatar name={project.name} className={styles.avatar} />
        <div>
          <h2 className={styles.name}>{project.name}</h2>
          <span className={styles.path}>{path}</span>
        </div>
        <div className={styles.actions}>
          <ToolButton icon="terminal" onClick={() => act.openShell(project.name)}>
            Terminal
          </ToolButton>
          <ToolButton
            icon="folder"
            onClick={(e) => act.toast(`Opening ${path} in Finder`, e.currentTarget)}
          >
            Finder
          </ToolButton>
          <EditorButton project={project.name} prefs={prefs} act={act} />
        </div>
      </div>
      <div className={styles.pills}>
        <GitPills project={project} />
        <Pill>{total} commits · 2 weeks</Pill>
      </div>

      <div className={styles.columns}>
        <div>
          <div className={styles.columnTitle}>
            <h3>Sessions</h3>
          </div>
          {sessions.length ? (
            <SessionList sessions={sessions} showProject={false} act={act} now={now} />
          ) : (
            <Empty>No agent sessions in this project yet.</Empty>
          )}
        </div>
        <div>
          <div className={styles.box}>
            <h4>Git</h4>
            Last commit “{project.lastCommit.message}”, {ago(project.lastCommit.minutesAgo)} ago on{" "}
            {project.branch}.
            <div className={styles.bars}>
              {commits.map((n, day) => (
                <i
                  // biome-ignore lint/suspicious/noArrayIndexKey: one bar per day, in a fixed order
                  key={day}
                  className={n ? undefined : styles.idle}
                  style={{ height: `${n ? Math.round((n / most) * 100) : 8}%` }}
                />
              ))}
            </div>
            <small className={styles.caption}>Commits per day, last 14 days</small>
          </div>
          <div className={styles.box}>
            <h4>Used here</h4>
            {agents.length ? (
              agents.map((a) => (
                <div key={a} className={styles.line}>
                  <AgentMark agent={a} />
                  {AGENTS[a].name}
                  <span className={styles.count}>
                    {sessions.filter((s) => s.agent === a).length}
                  </span>
                </div>
              ))
            ) : (
              <span className={styles.muted}>No agents yet</span>
            )}
            <h4>Stack</h4>
            {project.stacks.map((s) => (
              <div key={s} className={styles.line}>
                <Icon name={`st-${s}`} color={STACKS[s].color} />
                {STACKS[s].name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
