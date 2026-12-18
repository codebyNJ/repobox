"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { type Ref, useImperativeHandle, useRef } from "react";
import styles from "./Box3D.module.css";

export type BoxHandle = {
  open: (tl: gsap.core.Timeline, at: number) => void;
  close: (tl: gsap.core.Timeline, at: number) => void;
};

/** The red box with the mascot on it. It sways gently; the intro opens and closes its lid.
 *  `holderRef` is the box's positioned wrapper, which the intro moves and fades. */
export function Box3D({ ref, holderRef }: { ref: Ref<BoxHandle>; holderRef: Ref<HTMLDivElement> }) {
  const box = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  // lid: the lid's angle (-90 is shut); turn: how far the box is turned toward you
  const pose = useRef({ lid: -90, turn: -34 });

  const set = () => {
    if (!box.current || !lid.current) return;
    lid.current.style.transform = `translate3d(0,-42px,-42px) rotateX(${pose.current.lid}deg) translateY(-42px)`;
    box.current.style.transform = `rotateX(-20deg) rotateY(${pose.current.turn}deg)`;
  };

  useGSAP(() => {
    set();
    gsap.to(pose.current, {
      turn: -26,
      duration: 3.2,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      onUpdate: set,
    });
  });

  useImperativeHandle(ref, () => ({
    open: (tl, at) => {
      tl.to(pose.current, { lid: -24, duration: 0.6, ease: "back.out(2.2)", onUpdate: set }, at);
    },
    close: (tl, at) => {
      tl.to(pose.current, { lid: -90, duration: 0.4, ease: "power3.in", onUpdate: set }, at);
    },
  }));

  const face = (side: string) => `${styles.face} ${styles[side]}`;
  return (
    <div className={styles.holder} ref={holderRef}>
      <div className={styles.camera}>
        <div className={styles.box} ref={box}>
          <div className={face("back")} />
          <div className={face("left")} />
          <div className={face("bottom")} />
          <div className={face("inside")} />
          <div className={face("right")} />
          <div className={face("front")}>
            <img src="/img/repobox-mascot.svg" alt="" />
          </div>
          <div className={face("lid")} ref={lid} />
        </div>
      </div>
    </div>
  );
}
