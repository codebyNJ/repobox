import type { CSSProperties } from "react";
import { AGENT_NAME, ago, project, resumeCommand, SESSIONS, session } from "@/lib/demo";
import { AgentRow, Ic, Lg } from "./marks";
import { Reveal } from "./Reveal";

type Indexed = CSSProperties & { "--i": number };
type Img = CSSProperties & { "--img": string };

/* rows of the demo Mac shown over each painting */
const FOUND = ["tidepool", "lumen-api", "sparrow-mail", "harbor-sync", "moss-ui"].map(project);
const SORTED = [0, 1, 3, 4, 5].map((i) => SESSIONS[i]);
const RATE = session("019a6c4e-7b21-4f0a-a3d9-2e8c41b07f55");

function Credit({ children }: { children: string }) {
  return <span className="credit">{children}</span>;
}

export function HowItWorks() {
  return (
    <section className="how" id="how">
      <div className="wrap">
        <div className="shd">
          <span className="kick">How it works</span>
          <h2>
            Three steps.
            <br />
            <i>No setup.</i>
          </h2>
        </div>

        <Reveal className="row">
          <div className="txt">
            <span className="n">i.</span>
            <h3>It finds every project.</h3>
            <p>
              Choose your code folders once. Repobox shows each repo with its language, branch and
              uncommitted changes.
            </p>
          </div>
          <figure className="pic" style={{ "--img": "url(/img/monet-pourville.jpg)" } as Img}>
            <div className="ui">
              <div className="hd">
                <Ic n="folder" />
                ~/codes<span className="c3">6 projects</span>
              </div>
              <div className="bar">
                <i />
              </div>
              {FOUND.map((p, i) => (
                <div key={p.n} className="rw" style={{ "--i": i } as Indexed}>
                  <img className="av" src={`/av/${p.n}.svg`} alt="" />
                  <span className="x">
                    <b>{p.n}</b>
                    <small>~/codes/{p.n}</small>
                  </span>
                  <span className="tag">
                    <Ic n={`st-${p.st.at(-1)}`} className="st" />
                  </span>
                  <span className="tag">
                    <Ic n="git-branch" style={{ width: 12, height: 12 }} />
                    {p.br}
                  </span>
                  {p.dirty > 0 && <span className="dirty">{p.dirty} uncommitted</span>}
                </div>
              ))}
            </div>
            <Credit>Claude Monet, Path in the Wheat Fields at Pourville, 1882</Credit>
          </figure>
        </Reveal>

        <Reveal className="row rev">
          <div className="txt">
            <span className="n">ii.</span>
            <h3>It sorts every chat.</h3>
            <p>
              Repobox reads the history each agent saves on your Mac and files every chat under the
              project it belongs to.
            </p>
            <AgentRow label={false} />
          </div>
          <figure className="pic" style={{ "--img": "url(/img/monet-poppy.jpg)" } as Img}>
            <div className="ui">
              <div className="hd">
                <Ic n="layers" />
                Sessions<span className="c3">newest first</span>
              </div>
              {SORTED.map((s, i) => (
                <div key={s.id} className="rw" style={{ "--i": i } as Indexed}>
                  <Lg a={s.a} style={{ width: 20, height: 20 }} />
                  <span className="x">
                    <b>{s.t}</b>
                    <small>› {s.lp}</small>
                  </span>
                  <span className="pill">
                    <span className="q">loose</span>
                    <span className="p">
                      <img src={`/av/${s.r}.svg`} alt="" />
                      {s.r}
                    </span>
                  </span>
                </div>
              ))}
            </div>
            <Credit>Claude Monet, Poppy Field, 1873</Credit>
          </figure>
        </Reveal>

        <Reveal className="row">
          <div className="txt">
            <span className="n">iii.</span>
            <h3>Resume in one keystroke.</h3>
            <p>
              Press <span className="k">⌘K</span>, type a few words, hit return. Your terminal opens
              in the right folder and the agent picks up where you stopped.
            </p>
          </div>
          <figure className="pic" style={{ "--img": "url(/img/vg-cypress.jpg)" } as Img}>
            <div className="stack">
              <div className="ui palx">
                <div className="qx">
                  <Ic n="search" className="c3" />
                  rate lim
                  <i className="car" />
                </div>
                <div className="hx">
                  <div className="rw on" style={{ "--i": 0 } as Indexed}>
                    <Lg a={RATE.a} />
                    <span className="x">
                      <b>{RATE.t}</b>
                    </span>
                    <span className="m">
                      {RATE.r} · {ago(RATE.m)}
                    </span>
                  </div>
                  <div className="rw" style={{ "--i": 1 } as Indexed}>
                    <img
                      className="av"
                      style={{ width: 22, height: 22, borderRadius: 6 }}
                      src={`/av/${RATE.r}.svg`}
                      alt=""
                    />
                    <span className="x">
                      <b>{RATE.r}</b>
                    </span>
                    <span className="m">{project(RATE.r ?? "").br}</span>
                  </div>
                </div>
              </div>
              <div className="termx">
                <span className="p">~/codes/{RATE.r}</span> <span className="g">❯</span>{" "}
                {resumeCommand(RATE)}
                <br />
                <span className="p">
                  Resuming “{RATE.t}” in {AGENT_NAME[RATE.a]} · {RATE.n} prompts so far
                </span>
              </div>
            </div>
            <Credit>Vincent van Gogh, Wheat Field with Cypresses, 1889</Credit>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
