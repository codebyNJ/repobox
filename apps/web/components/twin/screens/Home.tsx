"use client";

import { Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/cx";
import {
  newestFirst,
  PROJECTS,
  type Project,
  projectMinutes,
  projectPath,
  SESSIONS,
  type Session,
  STACKS,
  sessionsOf,
} from "@/lib/demo";
import { ago, plural } from "@/lib/time";
import { type Layout, PAINTINGS, type Prefs, type ScreenProps, type Sort } from "../model";
import {
  AgentTile,
  Avatar,
  EditorButton,
  Empty,
  GitPills,
  IconSegmented,
  Segmented,
  StackIcons,
} from "../parts";
import styles from "./Home.module.css";

const LAYOUTS: { value: Layout; icon: string }[] = [
  { value: "cards", icon: "columns-2" },
  { value: "compact", icon: "layout-grid" },
  { value: "list", icon: "list" },
];
const SORTS: Sort[] = ["Recent", "A–Z", "Most chats"];

const SORTERS: Record<Sort, (a: Project, b: Project) => number> = {
  Recent: (a, b) => projectMinutes(a) - projectMinutes(b),
  "A–Z": (a, b) => a.name.localeCompare(b.name),
  "Most chats": (a, b) =>
    sessionsOf(b).length - sessionsOf(a).length || projectMinutes(a) - projectMinutes(b),
};

/** "Good morning" and a matching painting, by the hour. */
function timeOfDay(hour: number, painting: Prefs["painting"]) {
  const part =
    hour >= 5 && hour <= 11 ? 0 : hour >= 12 && hour <= 16 ? 1 : hour <= 20 && hour >= 17 ? 2 : 3;
  const greeting = ["Good morning", "Good afternoon", "Good evening", "Good evening"][part];
  const auto = [PAINTINGS.Morning, PAINTINGS.Seurat, PAINTINGS.Monet, PAINTINGS.Inness][part];
  return { greeting, art: painting === "Auto" ? auto : PAINTINGS[painting] };
}

const sessionNote = (p: Project) => {
  const n = sessionsOf(p).length;
  return n ? `${plural(n, "session")} · open to continue` : "No sessions yet";
};

export function Home({
  view,
  prefs,
  act,
  now,
  searchRef,
}: ScreenProps & { searchRef: React.Ref<HTMLInputElement> }) {
  const { greeting, art } = timeOfDay(new Date(now).getHours(), prefs.painting);
  const uncommitted = PROJECTS.reduce((sum, p) => sum + p.uncommitted, 0);
  const stackNames = [
    "All",
    ...new Set(PROJECTS.flatMap((p) => p.stacks).map((s) => STACKS[s].name)),
  ];
  const query = view.query.toLowerCase();
  const projects = PROJECTS.filter(
    (p) =>
      (view.stackFilter === "All" || p.stacks.some((s) => STACKS[s].name === view.stackFilter)) &&
      (!query || `${p.name} ${projectPath(p.name)} ${p.branch}`.toLowerCase().includes(query)),
  ).sort(SORTERS[view.sort]);

  return (
    <>
      <div className={styles.banner} style={{ backgroundImage: `url(/img/${art.file}.jpg)` }}>
        <h2 className={styles.greeting}>{greeting}.</h2>
        <p className={styles.summary}>
          {uncommitted
            ? `${uncommitted} files are waiting to be committed across your projects.`
            : "Everything is committed and quiet."}
        </p>
        <div className={styles.stats}>
          {PROJECTS.length} projects
          <b />
          {SESSIONS.length} conversations
        </div>
        <small className={styles.credit}>{art.credit}</small>
      </div>

      <div className={styles.recent}>
        {newestFirst(SESSIONS)
          .slice(0, 3)
          .map((s) => (
            <RecentTile key={s.id} session={s} prefs={prefs} act={act} />
          ))}
      </div>

      <div className={styles.header}>
        <h3>Projects</h3>
        <label className={styles.search}>
          <Icon name="search" />
          <input
            ref={searchRef}
            placeholder="Search projects"
            aria-label="Search projects"
            value={view.query}
            onChange={(e) => act.setView({ query: e.target.value })}
            onKeyDown={(e) => e.key === "Escape" && act.setView({ query: "" })}
          />
          <kbd>⌘F</kbd>
        </label>
        <IconSegmented
          value={view.layout}
          options={LAYOUTS}
          onChange={(layout) => act.setView({ layout })}
        />
      </div>
      <div className={styles.filters}>
        <Segmented
          value={view.stackFilter}
          options={stackNames}
          onChange={(stackFilter) => act.setView({ stackFilter })}
        />
        <Segmented value={view.sort} options={SORTS} onChange={(sort) => act.setView({ sort })} />
      </div>

      {projects.length === 0 ? (
        <Empty>
          Nothing matches “{view.query}”.
          <br />
          <small>Search looks at project names, paths and branches. Esc clears it.</small>
        </Empty>
      ) : view.layout === "list" ? (
        projects.map((p) => <ProjectRow key={p.name} project={p} act={act} />)
      ) : (
        <div className={cx(styles.grid, view.layout === "compact" && styles.compact)}>
          {projects.map((p) => (
            <ProjectCard key={p.name} project={p} prefs={prefs} act={act} />
          ))}
        </div>
      )}
    </>
  );
}

function RecentTile({
  session,
  prefs,
  act,
}: { session: Session } & Pick<ScreenProps, "prefs" | "act">) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a card with its own button inside
    <div
      className={styles.tile}
      role="button"
      tabIndex={-1}
      onClick={(e) => act.resume(session, e.currentTarget.querySelector("button"))}
      onKeyDown={() => {}}
    >
      <AgentTile session={session} />
      <span className={styles.tileText}>
        <p>{session.title}</p>
        <small>
          {session.repo ?? "~/Desktop"} · {ago(session.minutesAgo)}
        </small>
      </span>
      <button
        type="button"
        className={styles.resume}
        title={`Resume in ${prefs.terminal}`}
        onClick={(e) => {
          e.stopPropagation();
          act.resume(session, e.currentTarget);
        }}
      >
        <Icon name="terminal" />
      </button>
    </div>
  );
}

function ProjectCard({
  project,
  prefs,
  act,
}: { project: Project } & Pick<ScreenProps, "prefs" | "act">) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a card with its own button inside
    <div
      className={styles.card}
      role="button"
      tabIndex={-1}
      onClick={() => act.openProject(project.name)}
      onKeyDown={() => {}}
    >
      <div className={styles.cardTop}>
        <Avatar name={project.name} className={styles.cardAvatar} />
        <span className={styles.name}>{project.name}</span>
        <span className={styles.when}>{ago(projectMinutes(project))}</span>
        <span className={styles.path}>{projectPath(project.name)}</span>
        <span className={styles.pills}>
          <GitPills project={project} />
          <StackIcons project={project} />
        </span>
      </div>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: keeps the editor button from opening the card */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: same */}
      <div className={styles.cardFooter} onClick={(e) => e.stopPropagation()}>
        Open with <EditorButton project={project.name} prefs={prefs} act={act} />
        <em>{sessionNote(project)}</em>
      </div>
    </div>
  );
}

function ProjectRow({ project, act }: { project: Project } & Pick<ScreenProps, "act">) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a row in a list
    <div
      className={styles.row}
      role="button"
      tabIndex={-1}
      onClick={() => act.openProject(project.name)}
      onKeyDown={() => {}}
    >
      <Avatar name={project.name} className={styles.rowAvatar} />
      <b className={styles.rowName}>{project.name}</b>
      <span className={styles.rowPath}>{projectPath(project.name)}</span>
      <span className={styles.rowPills}>
        <GitPills project={project} />
      </span>
      <span className={styles.rowMeta}>{plural(sessionsOf(project).length, "session")}</span>
      <span className={styles.rowMeta}>{ago(projectMinutes(project))}</span>
    </div>
  );
}
