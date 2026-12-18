import { DownloadButton, GitHubButton } from "@/components/ui/Button";
import { Painting } from "@/components/ui/Painting";
import { SectionHeading } from "@/components/ui/Section";
import { footer } from "@/lib/content";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer>
      <div className={styles.field}>
        <div className={styles.backdrop}>
          <Painting src={footer.painting.src} grass={0.55} sky={0.38} anchor={0.8} />
        </div>
        <div className={styles.closing}>
          <SectionHeading headline={footer.headline} />
          <div className={styles.actions}>
            <DownloadButton />
            <GitHubButton />
          </div>
        </div>
        <div className={styles.wordmark} aria-hidden="true">
          repobox
        </div>
      </div>
      <div className={styles.bar}>
        <span>{footer.copyright}</span>
        {footer.links.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
        <span className={styles.credit}>{footer.painting.credit}</span>
      </div>
    </footer>
  );
}
