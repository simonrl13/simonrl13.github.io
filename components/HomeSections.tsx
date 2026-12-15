/* The home page's lower sections, and the Lattes pipeline drawing shown on
   the LABNOV project page. Copy comes from the locale bundle. */
import { site } from "@/content/site";
import type { Bundle } from "@/content/i18n";

export function Journey({ b }: { b: Bundle }) {
  return (
    <section id="journey" className="sec" aria-labelledby="journey-title">
      <header className="sec__head">
        <h2 id="journey-title">{b.ui.journey.title}</h2>
        <p>{b.ui.journey.intro}</p>
      </header>
      <ol className="journey">
        {b.journey.map((item) => (
          <li key={item.when + item.title}>
            <p className="journey__when mono">{item.when}</p>
            <div>
              <h3>{item.title}</h3>
              <p className="journey__org">{item.org}</p>
              {/* repo-authored copy from content/ (may contain <em>) */}
              <p dangerouslySetInnerHTML={{ __html: item.body }} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Arsenal({ b }: { b: Bundle }) {
  const { ui } = b;
  return (
    <section id="arsenal" className="sec" aria-labelledby="arsenal-title">
      <header className="sec__head">
        <h2 id="arsenal-title">{ui.arsenal.title}</h2>
        <p>{ui.arsenal.intro}</p>
      </header>
      <dl className="arsenal">
        {b.arsenal.map((row) => (
          <div key={row.title}>
            <dt>{row.title}</dt>
            <dd>{row.items}</dd>
          </div>
        ))}
      </dl>

      <div className="creds">
        <div>
          <h3>{ui.arsenal.certifications}</h3>
          <ul>
            {site.certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{ui.arsenal.training}</h3>
          <ul>
            {b.training.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div id="languages">
          <h3>{ui.languages.title}</h3>
          <p className="creds__intro">{ui.languages.intro}</p>
          <ul className="meter">
            {site.languages.map((l) => (
              <li key={l.code}>
                <span>{ui.languages.names[l.code]}</span>
                <span className="mono">{l.level === "native" ? ui.languages.native : l.level}</span>
                <span className="meter__bar" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <i key={n} className={n <= l.bars ? "is-on" : undefined} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Contact({ b }: { b: Bundle }) {
  return (
    <section id="contact" className="sec contact" aria-labelledby="contact-title">
      <h2 id="contact-title">{b.ui.contact.title}</h2>
      <p className="contact__intro">{b.site.contactIntro}</p>
      <p className="contact__rights">{b.site.workRights}</p>
      <a className="contact__mail" href={`mailto:${site.links.email}`}>
        {site.links.email} <span aria-hidden="true">→</span>
      </a>
      <ul className="contact__list">
        <li>
          <span className="mono">GITHUB</span>
          <a href={site.links.github} target="_blank" rel="noopener noreferrer">
            {site.links.githubHandle}
          </a>
        </li>
        <li>
          <span className="mono">LINKEDIN</span>
          <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer">
            {site.links.linkedinHandle}
          </a>
        </li>
        <li>
          <span className="mono">CV</span>
          <span className="contact__cvs">
            {site.links.cvs.map((c) => (
              <a key={c.lang} href={c.href} download={c.file} lang={c.lang} hrefLang={c.lang}>
                {c.label}
              </a>
            ))}
          </span>
        </li>
      </ul>
    </section>
  );
}

/** The Lattes → Sanity publication pipeline: six stages, one manual gate. */
export function Pipeline({ b }: { b: Bundle }) {
  const { pipeline, ui } = b;
  return (
    <section className="pipe" aria-labelledby="pipeline-title">
      <header className="sec__head">
        <div>
          <p className="eyebrow mono">{pipeline.eyebrow}</p>
          <h2 id="pipeline-title">{pipeline.title}</h2>
        </div>
        <p>{pipeline.lead}</p>
      </header>

      <ol className="flow">
        {pipeline.nodes.map((node) => (
          <li key={node.idx} className={`flow__node${node.kind === "gate" ? " flow__node--gate" : ""}`}>
            <span className="flow__dot" aria-hidden="true" />
            <p className="flow__idx mono">{node.idx}</p>
            <h3>{node.title}</h3>
            <p>{node.body}</p>
            {node.kind === "gate" && <p className="flow__assist mono">{ui.pipeline.manualStep}</p>}
          </li>
        ))}
      </ol>

      <dl className="pipe__meta">
        {pipeline.meta.map((m) => (
          <div key={m.dt}>
            <dt>{m.dt}</dt>
            <dd>{m.dd}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
