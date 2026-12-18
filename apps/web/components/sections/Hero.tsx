"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { type TwinHandle, TwinStage } from "@/components/twin/TwinStage";
import { AgentList } from "@/components/ui/AgentList";
import { DownloadButton, GitHubButton } from "@/components/ui/Button";
import { Credit, Painting } from "@/components/ui/Painting";
import { HeadlineText } from "@/components/ui/Section";
import { hero } from "@/lib/content";
import { motion, prefersCalm } from "@/lib/motion";
import styles from "./Hero.module.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Hero() {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const twin = useRef<TwinHandle>(null);

  // Native scroll: the painting drifts inside its frame, the grass feels how fast you scroll,
  // and the painting leans toward the cursor.
  useGSAP(
    () => {
      if (prefersCalm()) return;
      gsap.fromTo(
        canvas.current,
        { yPercent: -5, scale: 1.14 },
        {
          yPercent: 5,
          scale: 1.14,
          ease: "none",
          scrollTrigger: {
            trigger: frame.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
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
    { scope: frame },
  );

  return (
    <header className={styles.hero} id="top">
      <div className={styles.copy}>
        <h1 className={styles.title}>
          <HeadlineText headline={hero.headline} />
        </h1>
        <p className={styles.lede}>{hero.lede}</p>
        <p className={styles.agents}>
          <AgentList />
        </p>
        <div className={styles.actions}>
          <DownloadButton />
          <GitHubButton />
        </div>
        <p className={styles.note}>{hero.note}</p>
      </div>

      <div className={styles.frame} ref={frame}>
        <Painting
          ref={canvas}
          className={styles.painting}
          src={hero.painting.src}
          grass={0.44}
          sky={0.33}
        />
        <Credit className={styles.credit}>{hero.painting.credit}</Credit>
        <div className={styles.stage}>
          <TwinStage ref={twin} hint={hero.demo.hint} />
        </div>
      </div>
      <p className={styles.demoNote}>
        {hero.demo.note}{" "}
        <button type="button" onClick={() => twin.current?.replay()}>
          {hero.demo.replay}
        </button>
      </p>
    </header>
  );
}
