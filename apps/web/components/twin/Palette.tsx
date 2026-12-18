"use client";

import { AgentMark, Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/cx";
import { projectPath } from "@/lib/demo";
import { ago } from "@/lib/time";
import styles from "./Palette.module.css";
import { Avatar } from "./parts";
import type { Hit } from "./search";

type Props = {
  open: boolean;
  query: string;
  /** the highlighted hit */
  index: number;
  hits: Hit[];
  onQuery: (query: string) => void;
  onIndex: (index: number) => void;
  onPick: (index: number) => void;
  onClose: () => void;
  ref: React.Ref<HTMLDivElement>;
  inputRef: React.Ref<HTMLInputElement>;
  scrimRef: React.Ref<HTMLDivElement>;
};

/** ⌘K: jump to a project or resume a session. */
export function Palette({
  open,
  query,
  index,
  hits,
  onQuery,
  onIndex,
  onPick,
  onClose,
  ref,
  inputRef,
  scrimRef,
}: Props) {
  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = hits.length;
    if (e.key === "ArrowDown" && n) {
      e.preventDefault();
      onIndex((index + 1) % n);
    } else if (e.key === "ArrowUp" && n) {
      e.preventDefault();
      onIndex((index - 1 + n) % n);
    } else if (e.key === "Enter") onPick(index);
    else if (e.key === "Escape") onClose();
  };

  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: clicking outside closes the palette */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Esc closes it too */}
      <div className={cx(styles.scrim, open && styles.open)} ref={scrimRef} onClick={onClose} />
      <div className={styles.palette} ref={ref} hidden={!open}>
        <div className={styles.query}>
          <Icon name="search" />
          <input
            ref={inputRef}
            placeholder="Search projects and sessions"
            aria-label="Search projects and sessions"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>
        <div className={styles.hits} role="listbox">
          {hits.length === 0 ? (
            <div className={styles.none}>No projects or sessions match.</div>
          ) : (
            hits.map((hit, i) => (
              <div
                key={"project" in hit ? hit.project.name : hit.session.id}
                className={cx(styles.hit, i === index && styles.on)}
                role="option"
                aria-selected={i === index}
                tabIndex={-1}
                onClick={() => onPick(i)}
                onKeyDown={onKeyDown}
              >
                {"project" in hit ? (
                  <>
                    <Avatar name={hit.project.name} />
                    <span>{hit.project.name}</span>
                    <span className={cx(styles.grow, styles.truncate, styles.path)}>
                      {projectPath(hit.project.name)}
                    </span>
                    <span className={styles.side}>Open</span>
                  </>
                ) : (
                  <>
                    <AgentMark agent={hit.session.agent} />
                    <span className={cx(styles.grow, styles.truncate)}>{hit.session.title}</span>
                    <span className={cx(styles.side, styles.truncate)}>
                      {hit.session.repo ?? "~/Desktop"}
                    </span>
                    <span className={styles.when}>{ago(hit.session.minutesAgo)}</span>
                  </>
                )}
              </div>
            ))
          )}
        </div>
        <div className={styles.footer}>
          <span>↑↓ move</span>
          <span>↵ open</span>
          <span>esc close</span>
        </div>
      </div>
    </>
  );
}
