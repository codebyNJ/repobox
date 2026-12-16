"use client";

import type { AgentId } from "@/lib/content";
import {
  AGENT_DIR,
  AGENT_NAME,
  AGENT_ORDER,
  ART,
  ago,
  DAY,
  EDITOR_ICON,
  type Editor,
  type Painting,
  PROJECTS,
  type Project,
  project,
  projectMinutes,
  prompts,
  SESSIONS,
  type Session,
  STACK,
  sessionsOf,
  subtitle,
} from "@/lib/demo";
import { Ic, Lg } from "../marks";

export type Scope = "all" | "loose" | AgentId;
export type Screen = "home" | "sessions" | "project" | "settings";
export type Layout = "cards" | "compact" | "list";
export type Sort = "Recent" | "A–Z" | "Most chats";
export type Terminal = "Terminal" | "iTerm" | "Ghostty" | "Warp";
export type Theme = "Light" | "Dark";

export type View = {
  screen: Screen;
  scope: Scope;
  af: number;
  proj: string | null;
  filter: string;
  sort: Sort;
  layout: Layout;
  q: string;
};
export type Prefs = { theme: Theme; painting: Painting; editor: Editor; terminal: Terminal };

export type Actions = {
  go: (screen: Screen, scope?: Scope) => void;
  openProject: (name: string) => void;
  resume: (s: Session, el: HTMLElement) => void;
  shell: (name: string) => void;
  toast: (msg: string, el: HTMLElement) => void;
  palette: () => void;
  view: (patch: Partial<View>) => void;
  prefs: (patch: Partial<Prefs>) => void;
};

type Common = { view: View; prefs: Prefs; act: Actions; now: number };

const cls = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const label = (s: Session) => s.r ?? "~/Desktop";

/** "Today", "Yesterday", "This week" or "Earlier" for something `m` minutes ago. */
function dayGroup(m: number, now: number) {
  const a = new Date(now);
  a.setHours(0, 0, 0, 0);
  const b = new Date(now - m * 60000);
  b.setHours(0, 0, 0, 0);
  const d = Math.round((a.getTime() - b.getTime()) / 864e5);
  return d <= 0 ? "Today" : d === 1 ? "Yesterday" : d <= 6 ? "This week" : "Earlier";
}

function Seg<T extends string>({
  value,
  options,
  onPick,
  small,
}: {
  value: T;
  options: readonly T[];
  onPick: (v: T) => void;
  small?: boolean;
}) {
  return (
    <div className={cls("seg", small && "sm")}>
      {options.map((o) => (
        <button key={o} type="button" className={value === o ? "on" : ""} onClick={() => onPick(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

function EditorButton({ name, prefs, act }: { name: string; prefs: Prefs; act: Actions }) {
  return (
    <button
      type="button"
      className="ed"
      title={`Open in ${prefs.editor}`}
      onClick={(e) => act.toast(`Opening ${name} in ${prefs.editor}`, e.currentTarget)}
    >
      <Ic n={EDITOR_ICON[prefs.editor]} style={{ color: "var(--ink)" }} />
    </button>
  );
}

function GitPills({ p }: { p: Project }) {
  return (
    <>
      <span className="pill">
        <Ic n="git-branch" />
        {p.br}
      </span>
      {p.dirty ? (
        <span className="pill warn">{p.dirty} uncommitted</span>
      ) : (
        <span className="pill">clean</span>
      )}
    </>
  );
}

/* ---------- sidebar ---------- */
export function Sidebar({ view, act }: Pick<Common, "view" | "act">) {
  const on = (s: Screen, sc?: Scope) => view.screen === s && (!sc || view.scope === sc);
  const Item = ({
    s,
    sc,
    icon,
    children,
    count,
  }: {
    s: Screen;
    sc?: Scope;
    icon: React.ReactNode;
    children: string;
    count?: number;
  }) => (
    <button type="button" className={cls("ni", on(s, sc) && "on")} onClick={() => act.go(s, sc)}>
      {icon}
      <span>{children}</span>
      {count !== undefined && <em>{count}</em>}
    </button>
  );
  return (
    <>
      <div className="lights">
        <i />
        <i />
        <i />
      </div>
      <div className="logo">
        <img src="/img/repobox-mascot.svg" alt="" />
        repobox
      </div>
      <button type="button" className="sfield" onClick={act.palette}>
        <Ic n="search" />
        <span>Search</span>
        <kbd>⌘K</kbd>
      </button>
      <Item s="home" icon={<Ic n="house" />} count={PROJECTS.length}>
        Home
      </Item>
      <Item s="sessions" sc="all" icon={<Ic n="layers" />} count={SESSIONS.length}>
        Sessions
      </Item>
      <Item
        s="sessions"
        sc="loose"
        icon={<Ic n="circle-dot" />}
        count={SESSIONS.filter((s) => !s.r).length}
      >
        Loose sessions
      </Item>
      <div className="sbh">AGENTS</div>
      {AGENT_ORDER.map((a) => (
        <Item
          key={a}
          s="sessions"
          sc={a}
          icon={<Lg a={a} />}
          count={SESSIONS.filter((s) => s.a === a).length}
        >
          {AGENT_NAME[a]}
        </Item>
      ))}
      <div style={{ flex: 1 }} />
      <Item s="settings" icon={<Ic n="settings" />}>
        Settings
      </Item>
      <div className="sbstat">
        <i />
        {PROJECTS.length} projects · {SESSIONS.length} sessions
      </div>
    </>
  );
}

/* ---------- home ---------- */
export function Home({
  view,
  prefs,
  act,
  now,
  pinRef,
}: Common & { pinRef: React.RefObject<HTMLInputElement | null> }) {
  const h = new Date(now).getHours();
  const greet =
    h >= 5 && h <= 11 ? "Good morning" : h >= 12 && h <= 16 ? "Good afternoon" : "Good evening";
  const [art, credit] =
    prefs.painting !== "Auto"
      ? ART[prefs.painting]
      : h >= 5 && h <= 11
        ? ART.Day
        : h >= 12 && h <= 16
          ? ART.Seurat
          : h >= 17 && h <= 20
            ? ART.Monet
            : ART.Inness;
  const dirty = PROJECTS.reduce((a, p) => a + p.dirty, 0);
  const recent = [...SESSIONS].sort((a, b) => a.m - b.m).slice(0, 3);
  const stacks = ["All", ...new Set(PROJECTS.flatMap((p) => p.st))];
  const q = view.q.toLowerCase();
  const list = PROJECTS.filter(
    (p) =>
      (view.filter === "All" || p.st.some((x) => STACK[x][0] === view.filter)) &&
      (!q || `${p.n} ~/codes/${p.n} ${p.br}`.toLowerCase().includes(q)),
  ).sort(
    view.sort === "Recent"
      ? (a, b) => projectMinutes(a) - projectMinutes(b)
      : view.sort === "A–Z"
        ? (a, b) => a.n.localeCompare(b.n)
        : (a, b) =>
            sessionsOf(b).length - sessionsOf(a).length || projectMinutes(a) - projectMinutes(b),
  );
  const note = (p: Project) => {
    const n = sessionsOf(p).length;
    return n === 0
      ? "No sessions yet"
      : n === 1
        ? "1 session · open to continue"
        : `${n} sessions · open to continue`;
  };
  const Stack = ({ p }: { p: Project }) => (
    <span className="stk">
      {p.st.map((x) => (
        <Ic key={x} n={`st-${x}`} style={{ color: STACK[x][1] }} />
      ))}
    </span>
  );

  return (
    <>
      <div className="banner" style={{ backgroundImage: `url(/img/${art}.jpg)` }}>
        <h2>{greet}.</h2>
        <p>
          {dirty
            ? `${dirty} files are waiting to be committed across your projects.`
            : "Everything is committed and quiet."}
        </p>
        <div className="stat">
          {PROJECTS.length} projects
          <b />
          {SESSIONS.length} conversations
        </div>
        <small>{credit}</small>
      </div>
      <div className="tiles">
        {recent.map((s) => (
          // biome-ignore lint/a11y/useSemanticElements: a card with its own button inside
          <div
            key={s.id}
            className="tile"
            role="button"
            tabIndex={-1}
            onClick={(e) => act.resume(s, e.currentTarget.querySelector(".tbtn") as HTMLElement)}
            onKeyDown={() => {}}
          >
            <span className="mark">
              <Lg a={s.a} />
            </span>
            <span className="t">
              <p className="trunc">{s.t}</p>
              <small>
                {label(s)} · {ago(s.m)}
              </small>
            </span>
            <button
              type="button"
              className="tbtn"
              title={`Resume in ${prefs.terminal}`}
              onClick={(e) => {
                e.stopPropagation();
                act.resume(s, e.currentTarget);
              }}
            >
              <Ic n="terminal" />
            </button>
          </div>
        ))}
      </div>
      <div className="ph">
        <h3>Projects</h3>
        <label className="pinput">
          <Ic n="search" />
          <input
            ref={pinRef}
            placeholder="Search projects"
            value={view.q}
            onChange={(e) => act.view({ q: e.target.value })}
            onKeyDown={(e) => e.key === "Escape" && act.view({ q: "" })}
          />
          <kbd>⌘F</kbd>
        </label>
        <div className="seg ic3">
          {(
            [
              ["cards", "columns-2"],
              ["compact", "layout-grid"],
              ["list", "list"],
            ] as const
          ).map(([k, i]) => (
            <button
              key={k}
              type="button"
              className={view.layout === k ? "on" : ""}
              title={k}
              onClick={() => act.view({ layout: k })}
            >
              <Ic n={i} />
            </button>
          ))}
        </div>
      </div>
      <div className="frow">
        <Seg
          value={view.filter}
          options={stacks.map((x) => (x === "All" ? x : STACK[x][0]))}
          onPick={(filter) => act.view({ filter })}
        />
        <Seg<Sort>
          value={view.sort}
          options={["Recent", "A–Z", "Most chats"]}
          onPick={(sort) => act.view({ sort })}
        />
      </div>
      {list.length === 0 ? (
        <div className="empty">
          Nothing matches “{view.q}”.
          <br />
          <small>Search looks at project names, paths and branches. Esc clears it.</small>
        </div>
      ) : view.layout === "list" ? (
        list.map((p) => {
          const n = sessionsOf(p).length;
          return (
            // biome-ignore lint/a11y/useSemanticElements: a row in a list
            <div
              key={p.n}
              className="lrow"
              role="button"
              tabIndex={-1}
              onClick={() => act.openProject(p.n)}
              onKeyDown={() => {}}
            >
              <img src={`/av/${p.n}.svg`} alt="" />
              <b style={{ fontWeight: 500 }}>{p.n}</b>
              <span className="mono c3 trunc" style={{ fontSize: 11.5 }}>
                ~/codes/{p.n}
              </span>
              <span style={{ display: "flex", gap: 6 }}>
                <GitPills p={p} />
              </span>
              <span className="c3" style={{ fontSize: 12 }}>
                {n === 1 ? "1 session" : `${n} sessions`}
              </span>
              <span className="c3" style={{ fontSize: 12, textAlign: "right" }}>
                {ago(projectMinutes(p))}
              </span>
            </div>
          );
        })
      ) : (
        <div className={cls("grid", view.layout === "compact" && "compact")}>
          {list.map((p) => (
            // biome-ignore lint/a11y/useSemanticElements: a card with its own button inside
            <div
              key={p.n}
              className="card"
              role="button"
              tabIndex={-1}
              onClick={() => act.openProject(p.n)}
              onKeyDown={() => {}}
            >
              <div className="top">
                <img className="av" src={`/av/${p.n}.svg`} alt="" />
                <span className="nm">{p.n}</span>
                <span className="when">{ago(projectMinutes(p))}</span>
                <span className="path">~/codes/{p.n}</span>
                <span className="pills">
                  <GitPills p={p} />
                  <Stack p={p} />
                </span>
              </div>
              {/* biome-ignore lint/a11y/noStaticElementInteractions: stops the card click under the editor button */}
              {/* biome-ignore lint/a11y/useKeyWithClickEvents: same */}
              <div className="bot" onClick={(e) => e.stopPropagation()}>
                Open with <EditorButton name={p.n} prefs={prefs} act={act} />
                <em>{note(p)}</em>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/* ---------- sessions ---------- */
function SessionRow({ s, pill, act }: { s: Session; pill: boolean; act: Actions }) {
  return (
    <div className="srow">
      <span className="mark">
        <Lg a={s.a} />
      </span>
      <span className="t">
        <p className="trunc">{s.t}</p>
        <small className="trunc">{subtitle(s)}</small>
      </span>
      {pill &&
        (s.r ? (
          <button
            type="button"
            className="pill sp trunc"
            onClick={() => act.openProject(s.r as string)}
          >
            <img src={`/av/${s.r}.svg`} alt="" />
            {s.r}
          </button>
        ) : (
          <span className="pill sp trunc">~/Desktop</span>
        ))}
      <span className="n">{prompts(s.n)}</span>
      <span className="a">{ago(s.m)}</span>
      <button type="button" className="gel" onClick={(e) => act.resume(s, e.currentTarget)}>
        Resume
      </button>
    </div>
  );
}

function Grouped({
  list,
  pill,
  act,
  now,
}: {
  list: Session[];
  pill: boolean;
  act: Actions;
  now: number;
}) {
  let last = "";
  return (
    <>
      {[...list]
        .sort((a, b) => a.m - b.m)
        .flatMap((s) => {
          const g = dayGroup(s.m, now);
          const out =
            g !== last
              ? [
                  <div key={`g-${g}`} className="glabel">
                    {g.toUpperCase()}
                  </div>,
                ]
              : [];
          last = g;
          return [...out, <SessionRow key={s.id} s={s} pill={pill} act={act} />];
        })}
    </>
  );
}

export function Sessions({ view, act, now }: Common) {
  const sc = view.scope;
  const inScope = SESSIONS.filter((s) => sc === "all" || (sc === "loose" ? !s.r : s.a === sc));
  const agents = AGENT_ORDER.filter((a) => inScope.some((s) => s.a === a));
  const pick = Math.min(view.af, agents.length);
  const shown = inScope.filter((s) => !pick || s.a === agents[pick - 1]);
  const projects = new Set(inScope.filter((s) => s.r).map((s) => s.r)).size;
  const title = sc === "all" ? "Sessions" : sc === "loose" ? "Loose sessions" : AGENT_NAME[sc];
  const meta =
    sc === "loose"
      ? `${inScope.length} outside any project`
      : `${inScope.length} across ${projects} ${projects === 1 ? "project" : "projects"}`;
  const tabs = ["All", ...agents.map((a) => AGENT_NAME[a])];
  return (
    <>
      <div className="sh">
        <h2>{title}</h2>
        <span className="meta">{meta}</span>
        {agents.length > 1 && (
          <Seg
            small
            value={tabs[pick]}
            options={tabs}
            onPick={(t) => act.view({ af: tabs.indexOf(t) })}
          />
        )}
      </div>
      <Grouped list={shown} pill act={act} now={now} />
    </>
  );
}

/* ---------- project ---------- */
export function ProjectScreen({ view, prefs, act, now }: Common) {
  const p = project(view.proj ?? "");
  const ss = sessionsOf(p);
  const agents = AGENT_ORDER.filter((a) => ss.some((s) => s.a === a));
  // commits per day, last 14 days: the same rule demo-home.py uses to write the history
  const bars = Array.from({ length: 14 }, (_, k): number => {
    const i = 14 - k;
    return i === 1 ? 1 : (i * 7 + p.n.length) % 3 ? 1 : 0;
  });
  bars[13 - Math.min(13, Math.floor(p.last / DAY))] += 1;
  const total = bars.reduce((a, b) => a + b, 0);
  const max = Math.max(...bars);
  return (
    <>
      <button type="button" className="back" onClick={() => act.go("home")}>
        <Ic n="chevron-right" />
        Back to Home
      </button>
      <div className="phd">
        <img src={`/av/${p.n}.svg`} alt="" />
        <div>
          <h2>{p.n}</h2>
          <span className="mono c3" style={{ fontSize: 12 }}>
            ~/codes/{p.n}
          </span>
        </div>
        <div className="acts">
          <button type="button" className="btn" onClick={() => act.shell(p.n)}>
            <Ic n="terminal" />
            Terminal
          </button>
          <button
            type="button"
            className="btn"
            onClick={(e) => act.toast(`Opening ~/codes/${p.n} in Finder`, e.currentTarget)}
          >
            <Ic n="folder" />
            Finder
          </button>
          <EditorButton name={p.n} prefs={prefs} act={act} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 16 }}>
        <GitPills p={p} />
        <span className="pill">{total} commits · 2 weeks</span>
      </div>
      <div className="pcols">
        <div>
          <div className="ph" style={{ margin: "0 0 4px" }}>
            <h3>Sessions</h3>
          </div>
          {ss.length ? (
            <Grouped list={ss} pill={false} act={act} now={now} />
          ) : (
            <div className="empty">No agent sessions in this project yet.</div>
          )}
        </div>
        <div className="side">
          <div className="box">
            <h4>Git</h4>
            Last commit “{p.msg}”, {ago(p.last)} ago on {p.br}.
            <div className="bars">
              {bars
                .map((b, day) => ({ b, day }))
                .map(({ b, day }) => (
                  <i
                    key={`day-${day}`}
                    className={b ? "" : "z"}
                    style={{ height: `${b ? Math.round((b / max) * 100) : 8}%` }}
                  />
                ))}
            </div>
            <small className="c3" style={{ fontSize: 11 }}>
              Commits per day, last 14 days
            </small>
          </div>
          <div className="box">
            <h4>Used here</h4>
            {agents.length ? (
              agents.map((a) => (
                <div
                  key={a}
                  style={{ display: "flex", gap: 8, alignItems: "center", padding: "3px 0" }}
                >
                  <Lg a={a} />
                  {AGENT_NAME[a]}
                  <span className="c3" style={{ marginLeft: "auto" }}>
                    {ss.filter((s) => s.a === a).length}
                  </span>
                </div>
              ))
            ) : (
              <span className="c3">No agents yet</span>
            )}
            <h4 style={{ marginTop: 12 }}>Stack</h4>
            {p.st.map((x) => (
              <div
                key={x}
                style={{ display: "flex", gap: 8, alignItems: "center", padding: "3px 0" }}
              >
                <Ic n={`st-${x}`} style={{ color: STACK[x][1] }} />
                {STACK[x][0]}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- settings ---------- */
export function Settings({ prefs, act }: Common) {
  return (
    <div className="set">
      <div className="sh">
        <h2>Settings</h2>
      </div>
      <div className="sg">
        <h4>Appearance</h4>
        <div className="sr">
          <div>
            <p>Theme</p>
            <small>Light is the default; dark is built in.</small>
          </div>
          <Seg<Theme>
            small
            value={prefs.theme}
            options={["Light", "Dark"]}
            onPick={(theme) => act.prefs({ theme })}
          />
        </div>
        <div className="sr">
          <div>
            <p>Home painting</p>
            <small>
              Public-domain art from the Art Institute of Chicago. Auto follows the time of day.
            </small>
          </div>
          <Seg<Painting>
            small
            value={prefs.painting}
            options={["Auto", "Monet", "Seurat", "Inness"]}
            onPick={(painting) => act.prefs({ painting })}
          />
        </div>
      </div>
      <div className="sg">
        <h4>Apps</h4>
        <div className="sr">
          <div>
            <p>Open projects in</p>
            <small>Used by every Open button. Marked with the green dot.</small>
          </div>
          <Seg<Editor>
            small
            value={prefs.editor}
            options={["Cursor", "VS Code", "Zed"]}
            onPick={(editor) => act.prefs({ editor })}
          />
        </div>
        <div className="sr">
          <div>
            <p>Resume conversations in</p>
            <small>Opens a new window in the session's folder.</small>
          </div>
          <Seg<Terminal>
            small
            value={prefs.terminal}
            options={["Terminal", "iTerm", "Ghostty", "Warp"]}
            onPick={(terminal) => act.prefs({ terminal })}
          />
        </div>
      </div>
      <div className="sg">
        <h4>Agents</h4>
        {AGENT_ORDER.map((a) => (
          <div key={a} className="sr">
            <Lg a={a} />
            <div>
              <p>{AGENT_NAME[a]}</p>
              <small className="mono">
                ~/{AGENT_DIR[a]} · {SESSIONS.filter((s) => s.a === a).length} conversations
              </small>
            </div>
          </div>
        ))}
      </div>
      <div className="sg">
        <h4>Folders</h4>
        <div className="sr">
          <Ic n="folder" />
          <div>
            <p>~/codes</p>
            <small>{PROJECTS.length} projects</small>
          </div>
        </div>
      </div>
      <div className="sg">
        <h4>Shortcuts</h4>
        {(
          [
            ["Jump to a project or session", "⌘K"],
            ["Search projects", "⌘F"],
            ["Home", "⌘1"],
            ["Settings", "⌘,"],
            ["Light / dark", "⇧⌘L"],
          ] as const
        ).map(([l, k]) => (
          <div key={l} className="sr">
            <div>
              <p style={{ fontWeight: 400 }}>{l}</p>
            </div>
            <span className="mono c3">{k}</span>
          </div>
        ))}
      </div>
      <div className="sg">
        <h4>Privacy</h4>
        <p className="note">
          <b>Repobox only reads.</b> It never moves, edits or uploads your code or your
          conversations. There is no account and no analytics. Only project names leave this Mac, as
          avatar seeds for DiceBear.
        </p>
      </div>
    </div>
  );
}
