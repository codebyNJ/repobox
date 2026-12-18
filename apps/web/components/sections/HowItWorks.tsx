import type { CSSProperties } from "react";
import { AgentList } from "@/components/ui/AgentList";
import { withKeys } from "@/components/ui/Kbd";
import { Credit } from "@/components/ui/Painting";
import { Reveal } from "@/components/ui/Reveal";
import { Container, SectionHeading } from "@/components/ui/Section";
import { howItWorks } from "@/lib/content";
import { cx } from "@/lib/cx";
import styles from "./HowItWorks.module.css";
import { STEP_FIGURES } from "./StepFigures";

export function HowItWorks() {
  return (
    <section className={styles.section} id="how">
      <Container>
        <SectionHeading
          className={styles.heading}
          kicker={howItWorks.kicker}
          headline={howItWorks.headline}
          align="center"
        />
        {howItWorks.steps.map((step, i) => {
          const Figure = STEP_FIGURES[step.figure];
          return (
            <Reveal key={step.number} className={cx(styles.step, i % 2 === 1 && styles.flipped)}>
              <div className={styles.text}>
                <span className={styles.number}>{step.number}</span>
                <h3 className={styles.title}>{step.title}</h3>
                <p className={styles.body}>{withKeys(step.body)}</p>
                {step.showAgents && (
                  <AgentList label={null} align="start" className={styles.agents} />
                )}
              </div>
              <figure
                className={styles.figure}
                style={{ "--img": `url(${step.painting.src})` } as CSSProperties}
              >
                <Figure />
                <Credit className={styles.credit}>{step.painting.credit}</Credit>
              </figure>
            </Reveal>
          );
        })}
      </Container>
    </section>
  );
}
