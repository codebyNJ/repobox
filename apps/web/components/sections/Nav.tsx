import { Button } from "@/components/ui/Button";
import { nav } from "@/lib/content";
import { site } from "@/lib/site";
import styles from "./Nav.module.css";

export function Nav() {
  return (
    <nav className={styles.nav} aria-label="Main">
      <a className={styles.wordmark} href="#top">
        <img src="/img/repobox-mascot.svg" width={26} alt="" />
        repobox
      </a>
      {nav.map((link) => (
        <a key={link.href} className={styles.link} href={link.href}>
          {link.label}
        </a>
      ))}
      <Button href={site.links.download} size="sm">
        Download
      </Button>
    </nav>
  );
}
