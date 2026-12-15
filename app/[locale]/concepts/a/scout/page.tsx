import { site } from "@/content/site";
import InlineChat from "../../InlineChat";
import { load, readings, sentences, type ConceptProps } from "../../data";
import { ConceptFoot, Mark, ProjectLinks } from "../../shared";
import "../a.css";

/* Concept A, project page: the case study laid out as a report — figures,
   outcome, then the body one statement per line. */
export default async function ConceptAProject(props: ConceptProps) {
  const { b, scout: p, base, home, chat } = await load(props);
  const { ui } = b;

  return (
    <div className="cx cx-a">
      <a className="skip-link" href="#main">
        {ui.skipLink}
      </a>
      <header className="a-top">
        <a className="a-top__mark" href={`${base}a/`}>
          {site.name}
        </a>
        <nav aria-label={ui.navLabel}>
          <a href={`${base}a/#work`}>← {ui.work.title}</a>
          <a href="#ask">{ui.chat.title}</a>
        </nav>
      </header>

      <main id="main" className="a-report">
        <header className="a-report__head">
          <p className="mono">{p.tag}</p>
          <h1>
            <Mark draft={p.draft} />
            {p.dialogTitle ?? p.title}
          </h1>
          {p.status && <p className="a-chip">{p.status}</p>}
          <p className="a-report__lead">{p.lead}</p>
        </header>

        <dl className="a-figures a-figures--wide">
          {readings(p).map((r) => (
            <div key={r.dt}>
              <dt>{r.dt}</dt>
              <dd>
                {r.value}
                {r.unit && <span>{r.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="a-report__grid" lang={p.detailLang}>
          <section aria-labelledby="r-outcome">
            <h2 id="r-outcome">{ui.carousel.outcome}</h2>
            <p className="a-report__outcome">{p.detail.outcome}</p>
            <ProjectLinks p={p} />
            <h2 id="r-study">Case study</h2>
            <ol className="a-statements">
              {sentences(p.detail.body).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="r-role">
            <h2 id="r-role">{ui.carousel.role}</h2>
            <p>{p.detail.role}</p>
            <h2 id="r-layers">System layers, top to bottom</h2>
            <ol className="a-layers mono">
              {p.layers.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ol>
            <h2 id="r-stack">Stack</h2>
            <p className="mono a-report__stack">{p.detail.stack}</p>
          </section>
        </div>

        <section id="ask" className="a-ask" aria-labelledby="ask-title">
          <div>
            <h2 id="ask-title">{ui.chat.title}</h2>
            <p>{ui.chat.intro}</p>
          </div>
          <InlineChat {...chat} />
        </section>
      </main>

      <ConceptFoot base={base} home={home} label="Concept A" />
    </div>
  );
}
