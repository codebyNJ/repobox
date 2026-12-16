"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { DOWNLOAD_URL, TRIAL_DAYS } from "@/lib/content";
import { motion, prefersCalm } from "@/lib/motion";
import { LivingPainting } from "./LivingPainting";
import { AgentRow, DownloadButton } from "./marks";
import { AppTwin, type TwinHandle } from "./twin/AppTwin";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const WIN_W = 1180;

export function Hero() {
  const hero = useRef<HTMLElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scaler = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const twin = useRef<TwinHandle>(null);

  // The 1180px window scales to fit (the stage's size is pure CSS), and the painting stops
  // a little way down the window, so the app straddles painting and paper.
  useEffect(() => {
    const fit = () => {
      if (!stage.current || !scaler.current || !bg.current) return;
      scaler.current.style.transform = `scale(${stage.current.offsetWidth / WIN_W})`;
      bg.current.style.height = `${stage.current.offsetTop + stage.current.offsetHeight * 0.62}px`;
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  // Native scroll, scrubbed with no lag: the painting drifts slower than the page, the headline
  // lifts away, the grass feels how fast you scroll, and the painting leans toward the cursor.
  useGSAP(
    () => {
      if (prefersCalm()) return;
      gsap
        .timeline({
          scrollTrigger: {
            trigger: hero.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })
        .fromTo(
          canvas.current,
          { yPercent: 0, scale: 1.04 },
          { yPercent: 16, scale: 1.1, ease: "none" },
          0,
        )
        .to(copy.current, { y: -70, opacity: 0, ease: "none", duration: 0.5 }, 0);
      ScrollTrigger.create({
        onUpdate: (t) => {
          motion.scroll = Math.max(motion.scroll, Math.min(0.9, Math.abs(t.getVelocity()) / 2600));
        },
      });
      const decay = () => {
        motion.scroll *= 0.95;
      };
      gsap.ticker.add(decay);
      const qx = gsap.quickTo(canvas.current, "x", { duration: 1.6, ease: "power3" });
      const qy = gsap.quickTo(canvas.current, "y", { duration: 1.6, ease: "power3" });
      const lean = (e: PointerEvent) => {
        qx((e.clientX / innerWidth - 0.5) * -16);
        qy((e.clientY / innerHeight - 0.5) * -8);
      };
      addEventListener("pointermove", lean);
      document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => {
        gsap.ticker.remove(decay);
        removeEventListener("pointermove", lean);
      };
    },
    { scope: hero },
  );

  return (
    <header className="hero" id="top" ref={hero}>
      <div className="bg" ref={bg}>
        <LivingPainting ref={canvas} src="/img/vg-greenwheat.jpg" grass={0.44} sky={0.33} />
        <span className="credit">Vincent van Gogh, Green Wheat Field with Cypress, 1889</span>
      </div>
      <nav className="nav">
        <span className="wm">
          <img src="/img/repobox-mascot.svg" width={26} alt="Repobox" />
          repobox
        </span>
        <span className="sp" />
        <a href="#how">How it works</a>
        <a href="#privacy">Privacy</a>
        <a href="#pricing">Pricing</a>
        <a className="b" href={DOWNLOAD_URL}>
          Download
        </a>
      </nav>
      <div id="copy" ref={copy}>
        <h1 ref={h1}>
          All your AI coding chats.
          <br />
          <i>In one box.</i>
        </h1>
        <p className="lede">
          A Mac app that sorts your AI coding chats by project and reopens any of them in one
          keystroke.
        </p>
        <p className="lede2">
          <AgentRow />
        </p>
        <div className="under" ref={under}>
          <DownloadButton />
          <span className="free">Free for {TRIAL_DAYS} days · macOS</span>
        </div>
      </div>
      <div className="stage" ref={stage}>
        <div className="hint" ref={hint}>
          Your turn. Everything in here works.
        </div>
        <div className="scaler" ref={scaler}>
          <AppTwin ref={twin} hintRef={hint} introTargets={() => [h1.current, under.current]} />
        </div>
      </div>
      <p className="foot">
        Go on, click around. This is the real app with made-up projects.{" "}
        <button
          type="button"
          onClick={() => {
            scrollTo({ top: 0, behavior: "smooth" });
            twin.current?.replay();
          }}
        >
          Watch again
        </button>
      </p>
    </header>
  );
}
