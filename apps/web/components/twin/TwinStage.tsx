"use client";

import { useEffect, useRef } from "react";
import { AppTwin, type TwinHandle } from "./AppTwin";
import styles from "./TwinStage.module.css";

export type { TwinHandle };

const WINDOW_WIDTH = 1180;

type Props = {
  /** what the bubble above the window says once the intro is over */
  hint: string;
  ref?: React.Ref<TwinHandle>;
};

/** The app twin at its real size (1180×740), scaled to the width of its parent, with its
 *  hint bubble above it. */
export function TwinStage({ hint, ref }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const scaler = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = new ResizeObserver(([entry]) => {
      if (scaler.current)
        scaler.current.style.transform = `scale(${entry.contentRect.width / WINDOW_WIDTH})`;
    });
    fit.observe(el);
    return () => fit.disconnect();
  }, []);

  return (
    <div className={styles.stage} ref={stage}>
      <div className={styles.hint} ref={bubble}>
        {hint}
      </div>
      <div className={styles.scaler} ref={scaler}>
        <AppTwin ref={ref} hintRef={bubble} hint={hint} />
      </div>
    </div>
  );
}
