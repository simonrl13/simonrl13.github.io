import { site } from "@/content/site";
import InlineChat from "../InlineChat";
import { load, readings, type ConceptProps } from "../data";
import { Arsenal, ConceptFoot, Contact, Journey, Mark, ProjectLinks } from "../shared";
import "./b.css";

/* Concept B — "Ask first". No blueprint. The assistant is the front door:
   it sits in the hero, already typing the questions a recruiter would ask,
   and the rest of the page reads like an article. */
export default async function ConceptB(props: ConceptProps) {
  const { b, projects, base, home, chat, grounding } = await load(props);
  const { ui } = b;
  const cv = site.links.cvs.find((c) => c.lang === ui.meta.htmlLang) ?? site.links.cvs[0];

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
          <a href="#work">{ui.nav.work}</a>
          <a href="#journey">{ui.nav.journey}</a>
          <a href="#contact">{ui.nav.contact}</a>
        </nav>
      </header>

      <main id="main">
        <section className="b-hero" aria-labelledby="b-name">
          <h1 id="b-name">{site.name}</h1>
          <div className="b-hero__intro">
            <p className="b-hero__role" dangerouslySetInnerHTML={{ __html: b.site.roleLine }} />
            <p className="b-status">
              <span className="b-status__dot" aria-hidden="true" />
              <strong>{b.site.status.label}</strong>
              <span>{b.site.status.available}</span>
            </p>
            <div className="b-actions">
              <a className="b-btn" href="#contact">
                {ui.origin.cta}
              </a>
              <a className="b-btn b-btn--quiet" href={cv.href} download={cv.file}>
                {ui.origin.cv} <span className="mono">{ui.origin.cvNote}</span>
              </a>
            </div>
          </div>
          <div className="b-ask">
            <h2 className="mono">
              <span className="b-status__dot" aria-hidden="true" /> {ui.chat.title}
            </h2>
            <p className="b-ask__checked mono">{grounding.title}</p>
            <InlineChat {...chat} typed />
          </div>
        </section>

        <section id="work" className="cx-sec" aria-labelledby="work-title">
          <h2 id="work-title">{ui.work.title}</h2>
          <ol className="b-index">
            {projects.map((p) => (
              <li key={p.id}>
                <h3>
                  {p.id === "scout" ? <a href={`${base}b/scout/`}>{p.title}</a> : p.title}
                  <Mark draft={p.draft} />
                </h3>
                <div>
                  <p className="b-index__tag mono">
                    {p.tag}
                    {p.status && <span> — {p.status}</span>}
                  </p>
                  <p className="b-index__lead">{p.lead}</p>
                  {readings(p).length > 0 && (
                    <dl className="b-stats">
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
                  )}
                  <ProjectLinks p={p} />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Journey b={b} />
        <Arsenal b={b} />
        <Contact b={b} />
      </main>

      <ConceptFoot base={base} home={home} label="Concept B" />
    </div>
  );
}
