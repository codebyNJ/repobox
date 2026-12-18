import type { CSSProperties } from "react";
import { Button, GitHubButton } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container, SectionHeading } from "@/components/ui/Section";
import { openSource } from "@/lib/content";
import { site } from "@/lib/site";
import styles from "./OpenSource.module.css";

const TYPE_MS = 32;
const PAUSE_MS = 450;

/** When each line starts typing: after the lines before it, plus a short pause. */
function schedule(commands: string[]) {
  let at = 300;
  return commands.map((command) => {
    const start = at;
    at += command.length * TYPE_MS + PAUSE_MS;
    return {
      command,
      style: { "--chars": command.length, "--delay": `${start}ms` } as CSSProperties,
    };
  });
}

export function OpenSource() {
  return (
    <section className={styles.section} id="open-source">
      <Container>
        <Reveal className={styles.grid}>
          <div>
            <SectionHeading kicker={openSource.kicker} headline={openSource.headline} />
            <p className={styles.body}>{openSource.body}</p>
            <ul className={styles.facts}>
              {openSource.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            <div className={styles.actions}>
              <GitHubButton variant="primary" />
              <Button href={site.links.contributing} variant="secondary">
                {openSource.contributing}
              </Button>
            </div>
          </div>
          <div className={styles.terminal}>
            <div className={styles.titleBar}>
              <i />
              <i />
              <i />
              <span>zsh</span>
            </div>
            <pre className={styles.screen}>
              {schedule(openSource.commands).map(({ command, style }) => (
                <div key={command} className={styles.line} style={style}>
                  <span className={styles.prompt}>❯</span>
                  <span className={styles.command}>{command}</span>
                </div>
              ))}
              <i className={styles.caret} />
            </pre>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
