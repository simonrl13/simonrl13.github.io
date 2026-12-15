import { site } from "@/content/site";
import InlineChat from "../../InlineChat";
import { load, readings, sentences, type ConceptProps } from "../../data";
import { ConceptFoot, ProjectLinks } from "../../shared";
import "../b.css";

/* Concept B, project page: the case study as a long read — standfirst,
   the outcome as the pull quote, facts in the margin, the assistant at the end. */
export default async function ConceptBProject(props: ConceptProps) {
  const { b, scout: p, base, home, chat } = await load(props);
  const { ui } = b;
  const body = sentences(p.detail.body);
  // three sentences to a paragraph; the text itself is untouched
  const paragraphs = Array.from({ length: Math.ceil(body.length / 3) }, (_, i) => body.slice(i * 3, i * 3 + 3).join(" "));

  return (
    <div className="cx cx-b">
      <a className="skip-link" href="#main">
        {ui.skipLink}
      </a>
      <header className="b-top">
        <a className="b-top__mark mono" href={`${base}b/`} aria-label={site.name}>
          S·L
        </a>
        <nav aria-label={ui.navLabel}>
          <a href={`${base}b/#work`}>← {ui.work.title}</a>
        </nav>
      </header>

      <main id="main" className="b-article">
        <header>
          <p className="b-index__tag mono">
            {p.tag}
            {p.status && <span> — {p.status}</span>}
          </p>
          <h1>{p.dialogTitle ?? p.title}</h1>
          <p className="b-standfirst">{p.lead}</p>
          <dl className="b-stats b-stats--lg">
            {readings(p).map((r) => (
              <div key={r.dt}>
                <dt>{r.dt}</dt>
                <dd>
                  {r.value}
                  {r.unit}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="b-article__cols" lang={p.detailLang}>
          <aside aria-label={p.title}>
            <h2 className="mono">{ui.carousel.role}</h2>
            <p>{p.detail.role}</p>
            <h2 className="mono">Stack</h2>
            <p>{p.detail.stack}</p>
            <h2 className="mono">System layers</h2>
            <ol>
              {p.layers.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ol>
            <ProjectLinks p={p} />
          </aside>
          <div className="b-prose">
            <h2 className="mono">{ui.carousel.outcome}</h2>
            <p className="b-pull">{p.detail.outcome}</p>
            {paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>

        <section className="b-ask b-ask--foot" aria-labelledby="ask-title">
          <h2 id="ask-title" className="mono">
            <span className="b-status__dot" aria-hidden="true" /> {ui.chat.title}
          </h2>
          <InlineChat {...chat} typed />
        </section>
      </main>

      <ConceptFoot base={base} home={home} label="Concept B" />
    </div>
  );
}
