"use client";

import { useEffect, useRef } from "react";
import { AppTwin, type TwinHandle } from "./AppTwin";
import styles from "./TwinStage.module.css";

const WINDOW_WIDTH = 1180;

type Props = {
  /** the bubble's line once the intro is over */
  hint: string;
  /** the line under the window */
  note: string;
  replayLabel: string;
  ref?: React.Ref<HTMLDivElement>;
};

/** The app twin at its real size (1180×740), scaled to fit, with its hint bubble above it
 *  and a "watch again" line below. */
export function TwinStage({ hint, note, replayLabel, ref }: Props) {
  const stage = useRef<HTMLDivElement | null>(null);
  const scaler = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const twin = useRef<TwinHandle>(null);

  useEffect(() => {
    const fit = () => {
      if (stage.current && scaler.current)
        scaler.current.style.transform = `scale(${stage.current.offsetWidth / WINDOW_WIDTH})`;
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  return (
    <>
      <div
        className={styles.stage}
        ref={(el) => {
          stage.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
      >
        <div className={styles.hint} ref={bubble}>
          {hint}
        </div>
        <div className={styles.scaler} ref={scaler}>
          <AppTwin ref={twin} hintRef={bubble} hint={hint} />
        </div>
      </div>
      <p className={styles.note}>
        {note}{" "}
        <button
          type="button"
          onClick={() => {
            scrollTo({ top: 0, behavior: "smooth" });
            twin.current?.replay();
          }}
        >
          {replayLabel}
        </button>
      </p>
    </>
  );
}
