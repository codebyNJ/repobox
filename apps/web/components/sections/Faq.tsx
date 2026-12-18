import { withAgentMarks } from "@/components/ui/AgentList";
import { Container, SectionHeading } from "@/components/ui/Section";
import { faq } from "@/lib/content";
import { site } from "@/lib/site";
import styles from "./Faq.module.css";

export function Faq() {
  return (
    <section className={styles.section} id="faq">
      <Container className={styles.grid}>
        <div className={styles.aside}>
          <SectionHeading headline={{ title: faq.title }} />
          <p className={styles.more}>
            {faq.more.text} <a href={site.links.issues}>{faq.more.link}</a>
          </p>
        </div>
        <div>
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
