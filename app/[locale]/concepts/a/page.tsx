import { site } from "@/content/site";
import InlineChat from "../InlineChat";
import { load, readings, type ConceptProps } from "../data";
import { Arsenal, ConceptFoot, Contact, Journey, Mark, ProjectLinks } from "../shared";
import "./a.css";

/* Concept A — "The ledger". No blueprint. Results first: the role line is
   the headline, and every project leads with the figures its card already
   carries, each next to where it can be checked. */
export default async function ConceptA(props: ConceptProps) {
  const { b, projects, base, home, chat, grounding } = await load(props);
  const { ui } = b;
  const cv = site.links.cvs.find((c) => c.lang === ui.meta.htmlLang) ?? site.links.cvs[0];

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
          <a href="#work">{ui.nav.work}</a>
          <a href="#ask">{ui.chat.title}</a>
          <a href="#journey">{ui.nav.journey}</a>
          <a href="#contact">{ui.nav.contact}</a>
        </nav>
      </header>

      <main id="main">
        <section className="a-hero" aria-labelledby="a-name">
          <h1 id="a-name" className="mono">
            {site.name} <span aria-hidden="true">/</span> <span>{b.site.role}</span>
          </h1>
          <p className="a-hero__claim" dangerouslySetInnerHTML={{ __html: b.site.roleLine }} />
          <div className="a-hero__meta">
            <p className="a-status">
              <span className="a-status__dot" aria-hidden="true" />
              <strong>{b.site.status.label}</strong>
              <span>{b.site.status.available}</span>
            </p>
            <p>{b.site.workRights}</p>
            <div className="a-actions">
              <a className="a-btn a-btn--solid" href="#contact">
                {ui.origin.cta}
              </a>
              <a className="a-btn" href={cv.href} download={cv.file}>
                {ui.origin.cv} <span className="mono">{ui.origin.cvNote}</span>
              </a>
            </div>
          </div>
        </section>

        <section id="work" className="a-work" aria-labelledby="work-title">
          <h2 id="work-title">{ui.work.title}</h2>
          <ol className="a-ledger">
            {projects.map((p, i) => {
              const figures = readings(p);
              return (
                <li className="a-row" key={p.id} style={{ ["--i" as string]: Math.min(i, 3) }}>
                  <div className="a-row__id">
                    <p className="mono">{p.tag}</p>
                    <h3>
                      <Mark draft={p.draft} />
                      {p.id === "scout" ? <a href={`${base}a/scout/`}>{p.title}</a> : p.title}
                    </h3>
                    {p.status && <p className="a-chip">{p.status}</p>}
                  </div>
                  <div className="a-row__body">
                    <p>{p.lead}</p>
                    <p className="a-row__stack mono">{p.detail.stack}</p>
                    <ProjectLinks p={p} />
                  </div>
                  {figures.length > 0 && (
                    <dl className="a-figures">
                      {figures.map((r) => (
                        <div key={r.dt}>
                          <dt>{r.dt}</dt>
                          <dd>
                            {r.value}
                            {r.unit && <span>{r.unit}</span>}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {p.skin.kind === "term" && <pre className="a-log mono">{p.skin.log}</pre>}
                </li>
              );
            })}
          </ol>
        </section>

        <section id="ask" className="a-ask" aria-labelledby="ask-title">
          <div>
            <h2 id="ask-title">{ui.chat.title}</h2>
            <p>{ui.chat.intro}</p>
            <h3>{grounding.title}</h3>
            <p>{grounding.body}</p>
          </div>
          <InlineChat {...chat} />
        </section>

        <Journey b={b} />
        <Arsenal b={b} />
        <Contact b={b} />
      </main>

      <ConceptFoot base={base} home={home} label="Concept A" />
    </div>
  );
}
