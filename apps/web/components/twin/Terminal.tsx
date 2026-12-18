"use client";

import { useEffect, useState } from "react";
import { TrafficLights } from "./parts";
import styles from "./Terminal.module.css";

/** One thing the terminal is asked to do: resume a session, or just open a shell. */
export type TerminalRun = {
  /** changes on every run, so the typing starts over */
  id: number;
  title: string;
  cwd: string;
  /** typed one character at a time; empty for a plain shell */
  command: string;
  /** printed once the command is typed */
  result: string | null;
};

type Props = {
  open: boolean;
  run: TerminalRun;
  now: number;
  onClose: () => void;
  ref: React.Ref<HTMLDivElement>;
};

export function Terminal({ open, run, now, onClose, ref }: Props) {
  return (
    <div className={styles.terminal} ref={ref} hidden={!open}>
      <div className={styles.titleBar}>
        <TrafficLights small onClose={onClose} />
        <span className={styles.title}>{run.title}</span>
      </div>
      <Screen key={run.id} run={run} now={now} />
    </div>
  );
}

function Screen({ run, now }: { run: TerminalRun; now: number }) {
  const [typed, setTyped] = useState(0);
  const [finished, setFinished] = useState(false);
  const shell = !run.command;

  useEffect(() => {
    if (shell || finished) return;
    const typing = typed < run.command.length;
    const id = setTimeout(
      () => (typing ? setTyped(typed + 1) : setFinished(true)),
      typing ? 18 : 350,
    );
    return () => clearTimeout(id);
  }, [shell, finished, typed, run.command]);

  return (
    <pre className={styles.screen}>
      {!shell && (
        <>
          <span className={styles.dim}>
            Last login: {now ? new Date(now).toDateString().slice(0, 10) : ""} on ttys004
          </span>
          {"\n"}
        </>
      )}
      <span className={styles.dim}>{run.cwd}</span> <span className={styles.prompt}>❯</span>{" "}
      {run.command.slice(0, typed)}
      {finished && run.result && (
        <>
          {"\n\n"}
          <span className={styles.dim}>{run.result}</span>
          {"\n"}
        </>
      )}
      <i className={styles.caret} />
    </pre>
  );
}
