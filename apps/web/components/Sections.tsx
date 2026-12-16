import { FAQ, GITHUB_URL, LEDGER, PRICE_USD, TRIAL_DAYS } from "@/lib/content";
import { LivingPainting } from "./LivingPainting";
import { DownloadButton, Lg, withAgentMarks } from "./marks";

const VERB_CLASS = { reads: "r", writes: "w", sends: "o" } as const;

export function Privacy() {
  return (
    <section className="priv" id="privacy">
      <div className="bg">
        <LivingPainting src="/img/monet-poppy.jpg" grass={0.5} sky={0.3} />
        <span className="credit">Claude Monet, Poppy Field, 1873</span>
      </div>
      <div className="placard">
        <span className="kick">Privacy</span>
        <h2>
          Your code stays
          <br />
          <i>on your Mac.</i>
        </h2>
        <p className="l">
          No account. No analytics. No uploads. Here is everything Repobox touches:
        </p>
        <table className="ledger">
          <tbody>
            {LEDGER.map((row) => (
              <tr key={row.path}>
                <td>{row.path}</td>
                <td>
                  {row.agent ? (
                    <span className="ag">
                      <Lg a={row.agent} />
                      {row.what}
                    </span>
                  ) : (
                    row.what
                  )}
                </td>
                <td className={VERB_CLASS[row.verb]}>{row.verb}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Pricing() {
  return (
    <section className="price" id="pricing">
      <div className="wrap">
        <span className="kick">Pricing</span>
        <h2>
          Pay once.
          <br />
          <i>Keep it.</i>
        </h2>
        <div className="ticket">
          <div className="main-t">
            <span className="kick">Repobox for Mac</span>
            <div className="amt">
              ${PRICE_USD}
              <small>once</small>
            </div>
            <ul>
              <li>{TRIAL_DAYS} days free, no card</li>
              <li>Every update to version 1</li>
              <li>
                Works with <Lg a="claude" />
                <Lg a="codex" />
                <Lg a="opencode" /> all three agents
              </li>
            </ul>
            <DownloadButton />
          </div>
          <div className="stub">
            <img src="/img/repobox-mascot.svg" alt="" />
            <small>Admit one Mac</small>
          </div>
        </div>
        <div className="faq">
          <h2 className="fqh">Questions</h2>
          {FAQ.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.logos ? withAgentMarks(f.a) : f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <>
      <footer className="end">
        <div className="bg">
          <LivingPainting src="/img/vg-cypress.jpg" grass={0.55} sky={0.38} anchor={0.8} />
        </div>
        <div className="top">
          <h2>
            Find the chat.
            <br />
            <i>Pick up the thread.</i>
          </h2>
          <DownloadButton />
        </div>
        <div className="big">repobox</div>
      </footer>
      <div className="endbar">
        <span>© 2026 Repobox</span>
        <a href="#privacy">Privacy</a>
        <a href={GITHUB_URL}>GitHub</a>
        <span className="sp" />
        <span className="credit">Vincent van Gogh, Wheat Field with Cypresses, 1889</span>
      </div>
    </>
  );
}
