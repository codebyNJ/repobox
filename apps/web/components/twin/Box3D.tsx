"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { type Ref, useImperativeHandle, useRef } from "react";

export type BoxHandle = {
  open: (tl: gsap.core.Timeline, at: number) => void;
  close: (tl: gsap.core.Timeline, at: number) => void;
};

/** The red box with the mascot on it. It sways gently; the intro opens and closes its lid. */
export function Box3D({ ref }: { ref: Ref<BoxHandle> }) {
  const box = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const o = useRef({ a: -90, ry: -34 });

  const set = () => {
    if (!box.current || !lid.current) return;
    lid.current.style.transform = `translate3d(0,-42px,-42px) rotateX(${o.current.a}deg) translateY(-42px)`;
    box.current.style.transform = `rotateX(-20deg) rotateY(${o.current.ry}deg)`;
  };

  useGSAP(() => {
    set();
    gsap.to(o.current, {
      ry: -26,
      duration: 3.2,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      onUpdate: set,
    });
  });

  useImperativeHandle(ref, () => ({
    open: (tl, at) => {
      tl.to(o.current, { a: -24, duration: 0.6, ease: "back.out(2.2)", onUpdate: set }, at);
    },
    close: (tl, at) => {
      tl.to(o.current, { a: -90, duration: 0.4, ease: "power3.in", onUpdate: set }, at);
    },
  }));

  return (
    <div className="box3d" ref={box}>
      <div className="bf k" />
      <div className="bf l" />
      <div className="bf d" />
      <div className="bf in" />
      <div className="bf r" />
      <div className="bf f">
        <img src="/img/repobox-mascot.svg" alt="" />
      </div>
      <div className="bf lid" ref={lid} />
    </div>
  );
}
