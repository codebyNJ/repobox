import { withAgentMarks } from "@/components/ui/AgentList";
import { Container, SectionHeading } from "@/components/ui/Section";
import { faq } from "@/lib/content";
import styles from "./Faq.module.css";

export function Faq() {
  return (
    <section className={styles.section} id="faq">
      <Container>
        <div className={styles.list}>
          <SectionHeading className={styles.heading} headline={{ title: faq.title }} size="md" />
          {faq.items.map((item, i) => (
            <details key={item.question} className={styles.item} open={i === 0}>
              <summary className={styles.question}>{item.question}</summary>
              <p className={styles.answer}>
                {item.agentMarks ? withAgentMarks(item.answer) : item.answer}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
