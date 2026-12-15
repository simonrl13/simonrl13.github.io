/* Lower sections shared by concepts A and B: one markup, a skin per concept
   (concept C reuses the real site's section components). */
import { site } from "@/content/site";
import type { Bundle } from "@/content/i18n";
import type { Project } from "@/content/projects";

export function Journey({ b }: { b: Bundle }) {
  return (
    <section id="journey" className="cx-sec" aria-labelledby="journey-title">
      <h2 id="journey-title">{b.ui.journey.title}</h2>
      <ol className="cx-journey">
        {b.journey.map((item) => (
          <li key={item.when + item.title}>
            <p className="cx-journey__when mono">{item.when}</p>
            <div>
              <h3>{item.title}</h3>
              <p className="cx-journey__org">{item.org}</p>
              <p dangerouslySetInnerHTML={{ __html: item.body }} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Arsenal({ b }: { b: Bundle }) {
  return (
    <section id="arsenal" className="cx-sec" aria-labelledby="arsenal-title">
      <h2 id="arsenal-title">{b.ui.arsenal.title}</h2>
      <dl className="cx-arsenal">
        {b.arsenal.map((row) => (
          <div key={row.title}>
            <dt>{row.title}</dt>
            <dd>{row.items}</dd>
          </div>
        ))}
      </dl>
      <div className="cx-creds">
        <div>
          <h3>{b.ui.arsenal.certifications}</h3>
          <ul>
            {site.certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{b.ui.arsenal.training}</h3>
          <ul>
            {b.training.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{b.ui.languages.title}</h3>
          <ul>
            {site.languages.map((l) => (
              <li key={l.code}>
                {b.ui.languages.names[l.code]} — {l.level === "native" ? b.ui.languages.native : l.level}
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
    <section id="contact" className="cx-sec cx-contact" aria-labelledby="contact-title">
      <h2 id="contact-title">{b.ui.contact.title}</h2>
      <p className="cx-contact__intro">{b.site.contactIntro}</p>
      <p>{b.site.workRights}</p>
      <ul className="cx-contact__list">
        <li>
          <span className="mono">EMAIL</span>
          <a href={`mailto:${site.links.email}`}>{site.links.email}</a>
        </li>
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
          <span className="cx-contact__cvs">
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

/** A project's outbound links, as the dialog lists them (labels and notes verbatim). */
export function ProjectLinks({ p }: { p: Project }) {
  if (!p.links?.length) return null;
  return (
    <ul className="cx-links">
      {p.links.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label} ↗
          </a>
          {l.note && <span className="cx-links__note">{l.note}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Shipped = check; not publicly released (Project.draft) = dashed ring. Decorative, same rule as the live cards. */
export function Mark({ draft }: { draft?: boolean }) {
  return (
    <svg className={`cx-mark${draft ? " cx-mark--draft" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      {!draft && <path d="M7 12.5l3.4 3.4L17 9" pathLength={1} />}
    </svg>
  );
}

export function ConceptFoot({ base, home, label }: { base: string; home: string; label: string }) {
  return (
    <footer className="cx-foot">
      <p className="mono">
        {label} · <a href={base}>all concepts</a> · <a href={home}>current site</a>
      </p>
    </footer>
  );
}
