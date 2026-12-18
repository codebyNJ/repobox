"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { TwinStage } from "@/components/twin/TwinStage";
import { AgentList } from "@/components/ui/AgentList";
import { DownloadButton } from "@/components/ui/Button";
import { Credit, Painting } from "@/components/ui/Painting";
import { HeadlineText } from "@/components/ui/Section";
import { hero } from "@/lib/content";
import { motion, prefersCalm } from "@/lib/motion";
import styles from "./Hero.module.css";
import { Nav } from "./Nav";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // The painting stops a little way down the window, so the app straddles painting and paper.
  useEffect(() => {
    const fit = () => {
      if (stage.current && backdrop.current)
        backdrop.current.style.height = `${stage.current.offsetTop + stage.current.offsetHeight * 0.62}px`;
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
            trigger: root.current,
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
      const settle = () => {
        motion.scroll *= 0.95;
      };
      gsap.ticker.add(settle);
      const leanX = gsap.quickTo(canvas.current, "x", { duration: 1.6, ease: "power3" });
      const leanY = gsap.quickTo(canvas.current, "y", { duration: 1.6, ease: "power3" });
      const lean = (e: PointerEvent) => {
        leanX((e.clientX / innerWidth - 0.5) * -16);
        leanY((e.clientY / innerHeight - 0.5) * -8);
      };
      addEventListener("pointermove", lean);
      document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => {
        gsap.ticker.remove(settle);
        removeEventListener("pointermove", lean);
      };
    },
    { scope: root },
  );

  return (
    <header className={styles.hero} id="top" ref={root}>
      <div className={styles.backdrop} ref={backdrop}>
        <Painting
          ref={canvas}
          className={styles.painting}
          src={hero.painting.src}
          grass={0.44}
          sky={0.33}
        />
        <Credit className={styles.credit}>{hero.painting.credit}</Credit>
      </div>
      <Nav />
      <div className={styles.copy} ref={copy}>
        <h1 className={styles.title}>
          <HeadlineText headline={hero.headline} />
        </h1>
        <p className={styles.lede}>{hero.lede}</p>
        <p className={styles.agents}>
          <AgentList />
        </p>
        <div className={styles.actions}>
          <DownloadButton />
          <span className={styles.note}>{hero.note}</span>
        </div>
      </div>
      <TwinStage
        ref={stage}
        hint={hero.demo.hint}
        note={hero.demo.note}
        replayLabel={hero.demo.replay}
      />
    </header>
  );
}
