import styles from "./Kbd.module.css";

export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className={styles.kbd}>{children}</kbd>;
}

const shortcut = /((?:⇧)?⌘[A-Z0-9,])/;

/** `text` with each shortcut, such as ⌘K, set as a key. */
export function withKeys(text: string) {
  return text.split(shortcut).map((part, i) =>
    // biome-ignore lint/suspicious/noArrayIndexKey: a fixed split of static text
    shortcut.test(part) ? <Kbd key={i}>{part}</Kbd> : part,
  );
}
