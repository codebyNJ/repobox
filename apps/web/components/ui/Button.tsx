import { cx } from "@/lib/cx";
import { site } from "@/lib/site";
import styles from "./Button.module.css";

type Props = {
  href: string;
  children: React.ReactNode;
  size?: "sm" | "lg";
  variant?: "primary";
  className?: string;
};

/** A pill-shaped link that springs when pressed. */
export function Button({ href, children, size = "lg", variant = "primary", className }: Props) {
  return (
    <a className={cx(styles.button, styles[size], styles[variant], className)} href={href}>
      {children}
    </a>
  );
}

function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 4.9c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z" />
    </svg>
  );
}

/** "Download for Mac", pointing at the latest GitHub release. */
export function DownloadButton({ className }: { className?: string }) {
  return (
    <Button href={site.links.download} className={className}>
      <AppleLogo />
      Download for Mac
    </Button>
  );
}
