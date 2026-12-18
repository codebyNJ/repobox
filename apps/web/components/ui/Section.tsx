import type { Headline } from "@/lib/content";
import { cx } from "@/lib/cx";
import styles from "./Section.module.css";

/** Centres content at the page width, with the side gutters. */
export function Container({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cx(styles.container, className)}>{children}</div>;
}

/** A headline with its second line in italic: "Three steps. / No setup." */
export function HeadlineText({ headline }: { headline: Headline }) {
  return (
    <>
      {headline.title}
      {headline.accent && (
        <>
          <br />
          <i>{headline.accent}</i>
        </>
      )}
    </>
  );
}

/** A section's kicker and headline. */
export function SectionHeading({
  kicker,
  headline,
  size = "lg",
  align = "start",
  className,
}: {
  kicker?: string;
  headline: Headline;
  size?: "lg" | "md";
  align?: "start" | "center";
  className?: string;
}) {
  return (
    <div className={cx(align === "center" && styles.center, className)}>
      {kicker && <span className={styles.kicker}>{kicker}</span>}
      <h2 className={cx(styles.title, size === "md" && styles.md)}>
        <HeadlineText headline={headline} />
      </h2>
    </div>
  );
}
