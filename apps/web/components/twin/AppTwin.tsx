"use client";

import gsap from "gsap";
import {
  type Ref,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AGENT_NAME,
  ago,
  cwd,
  PROJECTS,
  type Project,
  prompts,
  resumeCommand,
  SESSIONS,
  type Session,
} from "@/lib/demo";
import { motion, prefersCalm } from "@/lib/motion";
import { Ic, Lg } from "../marks";
import { Box3D, type BoxHandle } from "./Box3D";
import {
  type Actions,
  Home,
  type Prefs,
  ProjectScreen,
  type Scope,
  type Screen,
  Sessions,
  Settings,
  Sidebar,
  type View,
} from "./screens";
import "./twin.css";

export type TwinHandle = { replay: () => void };

type Props = {
  ref: Ref<TwinHandle>;
  /** the tooltip above the window; toasts and the intro's last line use it */
  hintRef: RefObject<HTMLDivElement | null>;
  /** the headline and CTA, which fade in with the intro */
  introTargets: () => (HTMLElement | null)[];
};

type Hit = { p: Project } | { s: Session };
type Term = {
  open: boolean;
  title: string;
  cwd: string;
  cmd: string;
  typed: number;
  done: string | null;
  finished: boolean;
  shell: boolean;
};

const HOME: View = {
  screen: "home",
  scope: "all",
  af: 0,
  proj: null,
  filter: "All",
  sort: "Recent",
  layout: "cards",
  q: "",
};
const HINT = "Your turn. Everything in here works.";
const FULL = "inset(0px 0px 0px 0px round 14px)";
const PALETTE_ONLY = "inset(110px 270px 456px 270px round 14px)";

/** Same rules as palette.rs: up to 4 projects and 8 sessions, case-insensitive substring. */
function search(query: string): Hit[] {
  const q = query.trim().toLowerCase();
  const has = (x: string) => !q || x.toLowerCase().includes(q);
  const ps = PROJECTS.filter((p) => has(p.n) || has(`~/codes/${p.n}`))
    .slice(0, 4)
    .map((p) => ({ p }));
  const ss = [...SESSIONS]
    .sort((a, b) => a.m - b.m)
    .filter((s) => has(s.t) || has(s.r ?? "~/Desktop"))
    .slice(0, 8)
    .map((s) => ({ s }));
  return [...ps, ...ss];
}

const press = (el: Element | null) =>
  el?.animate([{ transform: "scale(1)" }, { transform: "scale(.9)" }, { transform: "scale(1)" }], {
    duration: 300,
  });

/** A working twin of the real Repobox window, with made-up projects. */
export function AppTwin({ ref, hintRef, introTargets }: Props) {
  const [now, setNow] = useState<number | null>(null);
  const [view, setView] = useState<View>(HOME);
  const [prefs, setPrefs] = useState<Prefs>({
    theme: "Light",
    painting: "Auto",
    editor: "VS Code",
    terminal: "Terminal",
  });
  const [pal, setPal] = useState({ open: false, q: "", pi: 0 });
  const [term, setTerm] = useState<Term>({
    open: false,
    title: "zsh",
    cwd: "",
    cmd: "",
    typed: 0,
    done: null,
    finished: false,
    shell: false,
  });

  const win = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const sb = useRef<HTMLElement>(null);
  const main = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const palEl = useRef<HTMLDivElement>(null);
  const palInput = useRef<HTMLInputElement>(null);
  const boxhold = useRef<HTMLDivElement>(null);
  const termEl = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLInputElement>(null);
  const box = useRef<BoxHandle>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);

  // the latest state, for GSAP callbacks and the document key listener
  const live = useRef({ view, prefs, pal });
  live.current = { view, prefs, pal };

  const hits = useMemo(() => search(pal.q), [pal.q]);
  const pi = Math.min(pal.pi, Math.max(0, hits.length - 1));

  // the clock is read once, after mount: the page itself is prerendered
  useEffect(() => setNow(Date.now()), []);

  /* ---------- palette ---------- */
  // open/closed must be known synchronously: ⌘K during the intro closes it, then opens it again
  const palOpen = useRef(false);
  const closePal = () => {
    palOpen.current = false;
    setPal((p) => ({ ...p, open: false }));
    gsap.to(scrim.current, { opacity: 0, duration: 0.2 });
    palInput.current?.blur();
  };
  const openPal = () => {
    if (palOpen.current) return closePal();
    palOpen.current = true;
    setPal({ open: true, q: "", pi: 0 });
    gsap.fromTo(
      palEl.current,
      { opacity: 0, y: -6, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(2)" },
    );
    gsap.to(scrim.current, { opacity: 1, duration: 0.2 });
    requestAnimationFrame(() => palInput.current?.focus({ preventScroll: true }));
  };

  /* ---------- the terminal Resume opens ---------- */
  const showTerm = () => {
    gsap.fromTo(
      termEl.current,
      { y: 30, opacity: 0, scale: 0.96 },
      { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)" },
    );
  };
  const resume = (s: Session, el?: Element | null) => {
    if (el) {
      el.classList.add("press");
      setTimeout(() => el.classList.remove("press"), 260);
    }
    setTerm({
      open: true,
      title: `${s.r ?? "Desktop"} — ${live.current.prefs.terminal}`,
      cwd: cwd(s),
      cmd: resumeCommand(s),
      typed: 0,
      done: `Resuming “${s.t}” in ${AGENT_NAME[s.a]} · ${prompts(s.n)} so far`,
      finished: false,
      shell: false,
    });
    showTerm();
  };
  const shell = (name: string) => {
    setTerm({
      open: true,
      title: `${name} — ${live.current.prefs.terminal}`,
      cwd: `~/codes/${name}`,
      cmd: "",
      typed: 0,
      done: null,
      finished: false,
      shell: true,
    });
    showTerm();
  };
  const closeTerm = () => {
    gsap.to(termEl.current, {
      y: 20,
      opacity: 0,
      duration: 0.25,
      onComplete: () => setTerm((t) => ({ ...t, open: false })),
    });
  };
  // type the command one character at a time, then say what it resumed
  useEffect(() => {
    if (!term.open || term.shell || term.finished) return;
    const typing = term.typed < term.cmd.length;
    const id = setTimeout(
      () => setTerm((t) => (typing ? { ...t, typed: t.typed + 1 } : { ...t, finished: true })),
      typing ? 18 : 350,
    );
    return () => clearTimeout(id);
  }, [term]);

  /* ---------- small feedback ---------- */
  const toast = (msg: string, el: HTMLElement) => {
    press(el);
    const h = hintRef.current;
    if (!h) return;
    h.textContent = msg;
    gsap.fromTo(h, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3 });
    gsap.to(h, { opacity: 0, delay: 1.8, duration: 0.3 });
  };

  const act: Actions = {
    go: (screen: Screen, scope?: Scope) =>
      setView((v) => ({ ...v, screen, ...(scope ? { scope, af: 0 } : {}) })),
    openProject: (proj) => setView((v) => ({ ...v, screen: "project", proj })),
    resume,
    shell,
    toast,
    palette: openPal,
    view: (patch) => setView((v) => ({ ...v, ...patch })),
    prefs: (patch) => setPrefs((p) => ({ ...p, ...patch })),
  };

  const pick = (i: number) => {
    const h = hits[i];
    if (!h) return;
    closePal();
    if ("p" in h) act.openProject(h.p.n);
    else resume(h.s);
  };

  // a new screen starts at the top (and plays its entry animation, via its key)
  const screenKey = `${view.screen}:${view.scope}:${view.proj}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the screen changes
  useEffect(() => {
    if (main.current) main.current.scrollTop = 0;
  }, [screenKey]);

  /* ---------- the intro: the hero's search IS the app's ⌘K, and the app grows around it ---------- */
  const chrome = () => [frame.current, sb.current, main.current];
  const endIntro = () => {
    if (!intro.current) return;
    intro.current.kill();
    intro.current = null;
    motion.gust = 0;
    gsap.set(chrome(), { opacity: 1, x: 0, y: 0 });
    gsap.set([frame.current, body.current], { clipPath: FULL });
    gsap.set(boxhold.current, { opacity: 0 });
    gsap.set(introTargets(), { opacity: 1, y: 0 });
    gsap.set(palEl.current, { scale: 1, opacity: 1, y: 0 });
    if (palOpen.current && live.current.pal.q) closePal();
  };
  const playIntro = () => {
    intro.current?.kill();
    setTerm((t) => ({ ...t, open: false }));
    setView(HOME);
    palOpen.current = true;
    setPal({ open: true, q: "", pi: 0 });
    if (hintRef.current) hintRef.current.textContent = HINT;
    gsap.set(chrome(), { opacity: 0 });
    gsap.set([frame.current, body.current], { clipPath: PALETTE_ONLY });
    gsap.set(sb.current, { x: -24 });
    gsap.set(main.current, { y: 24 });
    gsap.set(scrim.current, { opacity: 0 });
    gsap.set(palEl.current, { opacity: 0, y: 20, scale: 1.12 });
    gsap.set(boxhold.current, { opacity: 1, left: 806, top: 24, scale: 1 });
    gsap.set(hintRef.current, { opacity: 0 });

    const tl = gsap.timeline({ onComplete: () => (intro.current = null) });
    intro.current = tl;
    tl.from(
      introTargets(),
      { opacity: 0, y: 18, duration: 0.8, ease: "power3.out", stagger: 0.1 },
      0,
    );
    tl.to(palEl.current, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.4);
    tl.from(boxhold.current, { y: 30, opacity: 0, duration: 0.7, ease: "back.out(1.8)" }, 0.7);
    const typed = "redirect";
    for (let i = 0; i < typed.length; i++)
      tl.call(
        () => setPal((p) => ({ ...p, q: typed.slice(0, i + 1), pi: 0 })),
        undefined,
        1.6 + i * 0.13,
      );
    box.current?.open(tl, 2.9);
    // merge: the window paints in behind the search, the search settles into place
    tl.set(frame.current, { opacity: 1 }, 3.5);
    tl.to(
      [frame.current, body.current],
      { clipPath: FULL, duration: 1.2, ease: "power3.inOut" },
      3.5,
    );
    tl.to(sb.current, { opacity: 1, x: 0, duration: 1, ease: "power3.out" }, 3.6);
    tl.to(main.current, { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, 3.7);
    tl.to(palEl.current, { scale: 1, duration: 1, ease: "power3.inOut" }, 3.5);
    tl.to(scrim.current, { opacity: 1, duration: 0.6 }, 3.9);
    box.current?.close(tl, 3.6);
    tl.to(motion, { gust: 1, duration: 0.7, ease: "power2.out" }, 3.5).to(
      motion,
      { gust: 0, duration: 2.6, ease: "sine.inOut" },
      4.2,
    );
    tl.to(
      boxhold.current,
      { left: 12, top: 40, scale: 0.32, duration: 0.9, ease: "power3.inOut" },
      4,
    );
    tl.to(boxhold.current, { opacity: 0, duration: 0.25 }, 4.75);
    // ↵ on the first hit: the real app resumes it straight away
    tl.call(() => press(palEl.current?.querySelector(".hit.on") ?? null), undefined, 5.4);
    tl.call(
      () => {
        closePal();
        resume(SESSIONS[0]);
      },
      undefined,
      5.7,
    );
    tl.call(closeTerm, undefined, 11.5);
    tl.to(hintRef.current, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)" }, 8.4);
    tl.to(hintRef.current, { opacity: 0, duration: 0.4 }, 12);
  };

  useImperativeHandle(ref, () => ({ replay: playIntro }));

  // start once the clock is known and the fonts are in; people who prefer less motion get the still app
  const started = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: start once, when the clock is first known
  useEffect(() => {
    if (now === null || started.current || prefersCalm()) return;
    started.current = true;
    document.fonts.ready.then(playIntro);
  }, [now]);

  /* ---------- keyboard: the real app's shortcuts ---------- */
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  onKey.current = (e) => {
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();
    const busy = intro.current !== null;
    if (mod && k === "k") {
      e.preventDefault();
      endIntro();
      openPal();
    } else if (mod && k === "f" && view.screen === "home" && !busy) {
      e.preventDefault();
      pin.current?.focus();
    } else if (mod && e.key === "1" && !busy) {
      e.preventDefault();
      act.go("home");
    } else if (mod && e.key === "," && !busy) {
      e.preventDefault();
      act.go("settings");
    } else if (mod && e.shiftKey && k === "l" && !busy) {
      e.preventDefault();
      act.prefs({ theme: prefs.theme === "Light" ? "Dark" : "Light" });
    }
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => onKey.current(e);
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, []);

  const common = { view, prefs, act, now: now ?? 0 };
  const screen =
    now === null ? null : view.screen === "home" ? (
      <Home {...common} pinRef={pin} />
    ) : view.screen === "sessions" ? (
      <Sessions {...common} />
    ) : view.screen === "project" ? (
      <ProjectScreen {...common} />
    ) : (
      <Settings {...common} />
    );

  return (
    <div
      ref={win}
      className={`win${prefs.theme === "Dark" ? " dark" : ""}${pal.open ? " palon" : ""}`}
      onPointerDownCapture={endIntro}
    >
      <div className="frame" ref={frame} />
      <div className="body" ref={body}>
        <aside className="sb" ref={sb}>
          <Sidebar view={view} act={act} />
        </aside>
        <div className="main" ref={main}>
          {screen && (
            <div className="screen" key={screenKey}>
              {screen}
            </div>
          )}
        </div>
      </div>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: click outside closes the palette */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Esc closes it too */}
      <div className="scrim" ref={scrim} onClick={closePal} />
      <div className="pal" ref={palEl}>
        <div className="q">
          <Ic n="search" className="c3" />
          <input
            ref={palInput}
            placeholder="Search projects and sessions"
            autoComplete="off"
            spellCheck={false}
            value={pal.q}
            onChange={(e) => setPal((p) => ({ ...p, q: e.target.value, pi: 0 }))}
            onKeyDown={(e) => {
              const n = hits.length;
              if (e.key === "ArrowDown" && n) {
                e.preventDefault();
                setPal((p) => ({ ...p, pi: (pi + 1) % n }));
              }
              if (e.key === "ArrowUp" && n) {
                e.preventDefault();
                setPal((p) => ({ ...p, pi: (pi - 1 + n) % n }));
              }
              if (e.key === "Enter") pick(pi);
              if (e.key === "Escape") closePal();
            }}
          />
        </div>
        <div className="hits">
          {hits.length === 0 ? (
            <div style={{ padding: 14, color: "var(--ink3)" }}>No projects or sessions match.</div>
          ) : (
            hits.map((h, i) => (
              // biome-ignore lint/a11y/useSemanticElements: a listbox row
              <div
                key={"p" in h ? h.p.n : h.s.id}
                className={`hit${i === pi ? " on" : ""}`}
                role="button"
                tabIndex={-1}
                onClick={() => pick(i)}
                onKeyDown={() => {}}
              >
                {"p" in h ? (
                  <>
                    <img src={`/av/${h.p.n}.svg`} alt="" />
                    <span>{h.p.n}</span>
                    <span className="x trunc m">~/codes/{h.p.n}</span>
                    <span className="s">Open</span>
                  </>
                ) : (
                  <>
                    <Lg a={h.s.a} />
                    <span className="x trunc">{h.s.t}</span>
                    <span className="s trunc">{h.s.r ?? "~/Desktop"}</span>
                    <span className="w">{ago(h.s.m)}</span>
                  </>
                )}
              </div>
            ))
          )}
        </div>
        <div className="ft">
          <span>↑↓ move</span>
          <span>↵ open</span>
          <span>esc close</span>
        </div>
      </div>
      <div className="boxhold" ref={boxhold}>
        <div className="boxw">
          <Box3D ref={box} />
        </div>
      </div>
      <div className="term" ref={termEl} style={{ display: term.open ? "block" : "none" }}>
        <div className="tb">
          <span className="lights">
            {/* biome-ignore lint/a11y/noStaticElementInteractions: the red light closes the window, as on a Mac */}
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: same */}
            <i onClick={closeTerm} />
            <i />
            <i />
          </span>
          <span>{term.title}</span>
        </div>
        <pre>
          {!term.shell && (
            <>
              <span className="p">
                Last login: {now ? new Date(now).toDateString().slice(0, 10) : ""} on ttys004
              </span>
              {"\n"}
            </>
          )}
          <span className="p">{term.cwd}</span> <span className="g">❯</span>{" "}
          {term.cmd.slice(0, term.typed)}
          {term.finished && term.done && (
            <>
              {"\n\n"}
              <span className="p">{term.done}</span>
              {"\n"}
            </>
          )}
          <i className="car" />
        </pre>
      </div>
    </div>
  );
}
