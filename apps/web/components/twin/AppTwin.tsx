"use client";

import gsap from "gsap";
import { type RefObject, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { AGENTS } from "@/lib/agents";
import { cx } from "@/lib/cx";
import { projectPath, resumeCommand, SESSIONS, type Session, sessionPath } from "@/lib/demo";
import { motion, prefersCalm } from "@/lib/motion";
import { plural } from "@/lib/time";
import styles from "./AppTwin.module.css";
import { Box3D, type BoxHandle } from "./Box3D";
import { type Actions, DEFAULT_PREFS, HOME_VIEW, type Prefs, type View } from "./model";
import { Palette } from "./Palette";
import { Sidebar } from "./Sidebar";
import { Home } from "./screens/Home";
import { ProjectScreen } from "./screens/Project";
import { Sessions } from "./screens/Sessions";
import { Settings } from "./screens/Settings";
import { search } from "./search";
import { Terminal, type TerminalRun } from "./Terminal";

export type TwinHandle = { replay: () => void };

type Props = {
  ref?: React.Ref<TwinHandle>;
  /** the bubble above the window: toasts and the intro's last line show in it */
  hintRef: RefObject<HTMLDivElement | null>;
  /** what the bubble says once the intro is over */
  hint: string;
};

const FULL = "inset(0px 0px 0px 0px round 14px)";
const PALETTE_ONLY = "inset(110px 270px 456px 270px round 14px)";

/** A quick squeeze, for buttons the intro or a toast "presses". */
const squeeze = (el: Element | null | undefined) =>
  el?.animate([{ transform: "scale(1)" }, { transform: "scale(.9)" }, { transform: "scale(1)" }], {
    duration: 300,
  });

/** Marks a button as pressed for a moment, so it stays visibly down while the terminal opens. */
function press(el: HTMLElement | null | undefined) {
  if (!el) return;
  el.dataset.pressed = "";
  setTimeout(() => delete el.dataset.pressed, 260);
}

/** A working twin of the real Repobox window, with made-up projects. */
export function AppTwin({ ref, hintRef, hint }: Props) {
  // the clock is read once, after mount: the page itself is prerendered
  const [now, setNow] = useState<number | null>(null);
  const [view, setView] = useState<View>(HOME_VIEW);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [palette, setPalette] = useState({ open: false, query: "", index: 0 });
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [run, setRun] = useState<TerminalRun>({
    id: 0,
    title: "zsh",
    cwd: "",
    command: "",
    result: null,
  });

  const frameRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const paletteInput = useRef<HTMLInputElement>(null);
  const boxHolder = useRef<HTMLDivElement>(null);
  const box = useRef<BoxHandle>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const projectSearch = useRef<HTMLInputElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);

  const hits = useMemo(() => search(palette.query), [palette.query]);
  const index = Math.min(palette.index, Math.max(0, hits.length - 1));

  useEffect(() => setNow(Date.now()), []);

  /* ---------- the ⌘K palette ---------- */
  // known synchronously: ⌘K during the intro closes the palette, then opens it again
  const paletteOpen = useRef(false);
  const closePalette = () => {
    paletteOpen.current = false;
    setPalette((p) => ({ ...p, open: false }));
    gsap.to(scrimRef.current, { opacity: 0, duration: 0.2 });
    paletteInput.current?.blur();
  };
  const openPalette = () => {
    if (paletteOpen.current) return closePalette();
    paletteOpen.current = true;
    setPalette({ open: true, query: "", index: 0 });
    gsap.fromTo(
      paletteRef.current,
      { opacity: 0, y: -6, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(2)" },
    );
    gsap.to(scrimRef.current, { opacity: 1, duration: 0.2 });
    requestAnimationFrame(() => paletteInput.current?.focus({ preventScroll: true }));
  };

  /* ---------- the terminal Resume opens ---------- */
  const showTerminal = (next: Omit<TerminalRun, "id">) => {
    setRun((r) => ({ ...next, id: r.id + 1 }));
    setTerminalOpen(true);
    gsap.fromTo(
      terminalRef.current,
      { y: 30, opacity: 0, scale: 0.96 },
      { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)" },
    );
  };
  const closeTerminal = () => {
    gsap.to(terminalRef.current, {
      y: 20,
      opacity: 0,
      duration: 0.25,
      onComplete: () => setTerminalOpen(false),
    });
  };
  const resume = (s: Session, button?: HTMLElement | null) => {
    press(button);
    showTerminal({
      title: `${s.repo ?? "Desktop"} — ${prefs.terminal}`,
      cwd: sessionPath(s),
      command: resumeCommand(s),
      result: `Resuming “${s.title}” in ${AGENTS[s.agent].name} · ${plural(s.prompts, "prompt")} so far`,
    });
  };

  /* ---------- toasts, in the bubble above the window ---------- */
  const toast = (message: string, from: HTMLElement) => {
    squeeze(from);
    const bubble = hintRef.current;
    if (!bubble) return;
    bubble.textContent = message;
    gsap.fromTo(bubble, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3 });
    gsap.to(bubble, { opacity: 0, delay: 1.8, duration: 0.3 });
  };

  const act: Actions = {
    go: (screen, scope) => setView((v) => ({ ...v, screen, ...(scope && { scope, agentTab: 0 }) })),
    openProject: (project) => setView((v) => ({ ...v, screen: "project", project })),
    resume,
    openShell: (project) =>
      showTerminal({
        title: `${project} — ${prefs.terminal}`,
        cwd: projectPath(project),
        command: "",
        result: null,
      }),
    toast,
    openPalette,
    setView: (patch) => setView((v) => ({ ...v, ...patch })),
    setPrefs: (patch) => setPrefs((p) => ({ ...p, ...patch })),
  };

  const pick = (i: number) => {
    const hit = hits[i];
    if (!hit) return;
    closePalette();
    if ("project" in hit) act.openProject(hit.project.name);
    else resume(hit.session);
  };

  // a new screen starts at the top and plays its entry animation (via its key)
  const screenKey = `${view.screen}:${view.scope}:${view.project}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the screen changes
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [screenKey]);

  /* ---------- the intro: the app's ⌘K types a search, and the window grows around it ---------- */
  const chrome = () => [frameRef.current, sidebarRef.current, mainRef.current];
  const endIntro = () => {
    if (!intro.current) return;
    intro.current.kill();
    intro.current = null;
    motion.gust = 0;
    gsap.set(chrome(), { opacity: 1, x: 0, y: 0 });
    gsap.set([frameRef.current, bodyRef.current], { clipPath: FULL });
    gsap.set(boxHolder.current, { opacity: 0 });
    gsap.set(paletteRef.current, { scale: 1, opacity: 1, y: 0 });
    if (paletteOpen.current && palette.query) closePalette();
  };
  const playIntro = () => {
    intro.current?.kill();
    setTerminalOpen(false);
    setView(HOME_VIEW);
    paletteOpen.current = true;
    setPalette({ open: true, query: "", index: 0 });
    if (hintRef.current) hintRef.current.textContent = hint;
    gsap.set(chrome(), { opacity: 0 });
    gsap.set([frameRef.current, bodyRef.current], { clipPath: PALETTE_ONLY });
    gsap.set(sidebarRef.current, { x: -24 });
    gsap.set(mainRef.current, { y: 24 });
    gsap.set(scrimRef.current, { opacity: 0 });
    gsap.set(paletteRef.current, { opacity: 0, y: 20, scale: 1.12 });
    gsap.set(boxHolder.current, { opacity: 1, left: 806, top: 24, scale: 1 });
    gsap.set(hintRef.current, { opacity: 0 });

    const tl = gsap.timeline({ onComplete: () => (intro.current = null) });
    intro.current = tl;
    tl.to(paletteRef.current, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.4);
    tl.from(boxHolder.current, { y: 30, opacity: 0, duration: 0.7, ease: "back.out(1.8)" }, 0.7);
    const typed = "redirect";
    for (let i = 0; i < typed.length; i++) {
      const query = typed.slice(0, i + 1);
      tl.call(() => setPalette((p) => ({ ...p, query, index: 0 })), undefined, 1.6 + i * 0.13);
    }
    box.current?.open(tl, 2.9);
    // the window paints in behind the search, and the search settles into place
    tl.set(frameRef.current, { opacity: 1 }, 3.5);
    tl.to(
      [frameRef.current, bodyRef.current],
      { clipPath: FULL, duration: 1.2, ease: "power3.inOut" },
      3.5,
    );
    tl.to(sidebarRef.current, { opacity: 1, x: 0, duration: 1, ease: "power3.out" }, 3.6);
    tl.to(mainRef.current, { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, 3.7);
    tl.to(paletteRef.current, { scale: 1, duration: 1, ease: "power3.inOut" }, 3.5);
    tl.to(scrimRef.current, { opacity: 1, duration: 0.6 }, 3.9);
    box.current?.close(tl, 3.6);
    // a gust through the painting's grass
    tl.to(motion, { gust: 1, duration: 0.7, ease: "power2.out" }, 3.5);
    tl.to(motion, { gust: 0, duration: 2.6, ease: "sine.inOut" }, 4.2);
    tl.to(
      boxHolder.current,
      { left: 12, top: 40, scale: 0.32, duration: 0.9, ease: "power3.inOut" },
      4,
    );
    tl.to(boxHolder.current, { opacity: 0, duration: 0.25 }, 4.75);
    // ↵ on the first hit: the real app resumes it straight away
    tl.call(
      () => squeeze(paletteRef.current?.querySelector('[aria-selected="true"]')),
      undefined,
      5.4,
    );
    tl.call(
      () => {
        closePalette();
        resume(SESSIONS[0]);
      },
      undefined,
      5.7,
    );
    tl.call(closeTerminal, undefined, 11.5);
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

  /* ---------- the real app's keyboard shortcuts ---------- */
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  onKey.current = (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (!mod) return;
    const key = e.key.toLowerCase();
    const busy = intro.current !== null;
    const handle = (fn: () => void) => {
      e.preventDefault();
      fn();
    };
    if (key === "k") {
      handle(() => {
        endIntro();
        openPalette();
      });
    } else if (busy) {
      return;
    } else if (key === "f" && view.screen === "home") handle(() => projectSearch.current?.focus());
    else if (e.key === "1") handle(() => act.go("home"));
    else if (e.key === ",") handle(() => act.go("settings"));
    else if (e.shiftKey && key === "l")
      handle(() => act.setPrefs({ theme: prefs.theme === "Light" ? "Dark" : "Light" }));
  };
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey.current(e);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);

  const screenProps = { view, prefs, act, now: now ?? 0 };
  const screen =
    now === null ? null : view.screen === "home" ? (
      <Home {...screenProps} searchRef={projectSearch} />
    ) : view.screen === "sessions" ? (
      <Sessions {...screenProps} />
    ) : view.screen === "project" ? (
      <ProjectScreen {...screenProps} />
    ) : (
      <Settings {...screenProps} />
    );

  return (
    <div
      className={cx(styles.window, prefs.theme === "Dark" && styles.dark)}
      onPointerDownCapture={endIntro}
    >
      <div className={styles.frame} ref={frameRef} />
      <div className={styles.body} ref={bodyRef}>
        <Sidebar view={view} act={act} ref={sidebarRef} />
        <div className={styles.main} ref={mainRef}>
          {screen && (
            <div className={styles.screen} key={screenKey}>
              {screen}
            </div>
          )}
        </div>
      </div>
      <Palette
        open={palette.open}
        query={palette.query}
        index={index}
        hits={hits}
        onQuery={(query) => setPalette((p) => ({ ...p, query, index: 0 }))}
        onIndex={(i) => setPalette((p) => ({ ...p, index: i }))}
        onPick={pick}
        onClose={closePalette}
        ref={paletteRef}
        inputRef={paletteInput}
        scrimRef={scrimRef}
      />
      <Box3D ref={box} holderRef={boxHolder} />
      <Terminal
        open={terminalOpen}
        run={run}
        now={now ?? 0}
        onClose={closeTerminal}
        ref={terminalRef}
      />
    </div>
  );
}
