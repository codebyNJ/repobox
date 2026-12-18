import { AgentMark } from "@/components/ui/Icon";
import { Credit, Painting } from "@/components/ui/Painting";
import { SectionHeading } from "@/components/ui/Section";
import { privacy } from "@/lib/content";
import { cx } from "@/lib/cx";
import styles from "./Privacy.module.css";

/** A placard over the poppies listing everything Repobox reads, writes and sends. */
export function Privacy() {
  return (
    <section className={styles.section} id="privacy">
      <div className={styles.backdrop}>
        <Painting src={privacy.painting.src} grass={0.5} sky={0.3} />
        <Credit className={styles.credit}>{privacy.painting.credit}</Credit>
      </div>
      <div className={styles.placard}>
        <SectionHeading kicker={privacy.kicker} headline={privacy.headline} />
        <p className={styles.lede}>{privacy.lede}</p>
        <table className={styles.ledger}>
          <tbody>
            {privacy.ledger.map((row) => (
              <tr key={row.path}>
                <td className={styles.path}>{row.path}</td>
                <td>
                  {row.agent ? (
                    <span className={styles.agent}>
                      <AgentMark agent={row.agent} size="1em" />
                      {row.what}
                    </span>
                  ) : (
                    row.what
                  )}
                </td>
                <td className={cx(styles.verb, styles[row.verb])}>{row.verb}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
