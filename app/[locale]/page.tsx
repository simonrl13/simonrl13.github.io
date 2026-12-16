import type { Metadata } from "next";
import Shell from "@/components/Shell";
import Ask from "@/components/Ask";
import { Arsenal, Contact, Journey } from "@/components/HomeSections";
import DemoStatus from "@/components/DemoStatus";
import HeroFx from "@/components/HeroFx";
import { Chip, claimWords, Figures, Mark, ProjectLinks, readings } from "@/components/bits";
import { site } from "@/content/site";
import { alternatesFor, getBundle, languageAlternates, localizedProjects, shareCard } from "@/content/i18n";
import { projectPath } from "@/content/i18n/routes";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { title, description } = getBundle(locale).site;
  return { alternates: languageAlternates(locale), ...shareCard(locale, title, description) };
}

/* Home: the claim, then the evidence. The role line is the headline; under
   it a tape of the figures the projects carry, then the ledger (one row per
   project, each with what was measured and where to check it), the
   assistant, and the rest of the profile. */
export default async function Page({ params }: Props) {
  const { locale } = await params;
  const b = getBundle(locale);
  const { ui } = b;
  const projects = localizedProjects(b);
  // the CV in the page's language on the button; the locale's others beside it
  const cv = site.links.cvs.find((c) => c.lang === ui.meta.htmlLang) ?? site.links.cvs[0];
  const otherCvs = site.links.cvs.filter((c) => ui.origin.cvOthers.includes(c.lang));
  const tape = projects.flatMap((p) => readings(p).map((r) => ({ ...r, p })));

  return (
    <Shell b={b} alternates={alternatesFor()}>
      <main id="main">
        {/* .scene gives the hero room to stay put while its scroll scene plays (wide screens) */}
        <div className="scene inv">
        <section className="hero inv" aria-labelledby="hero-name">
          <HeroFx field={site.heroBackground} />
          <div className="wrap hero__body">
            <h1 id="hero-name" className="hero__id mono">
              {site.name} <span aria-hidden="true">/</span> <span>{b.site.role}</span>
            </h1>
            {/* repo-authored copy from content/, word-wrapped for the entrance */}
            <p className="hero__claim" dangerouslySetInnerHTML={{ __html: claimWords(b.site.roleLine) }} />

            <div className="hero__meta">
              <p className="status">
                <span className="status__dot" aria-hidden="true" />
                <strong>{b.site.status.label}</strong>
                <span>{b.site.status.available}</span>
              </p>
              <p>{b.site.workRights}</p>
              <div className="hero__actions">
                <a className="btn btn--solid" href="#contact">
                  {ui.origin.cta}
                </a>
                <a className="btn hero__cv" href={cv.href} download={cv.file}>
                  {ui.origin.cv} <span className="mono">{ui.origin.cvNote}</span>
                </a>
                {/* the other languages, each named in its own language */}
                <p className="hero__cv-others">
                  {otherCvs.map((c) => (
                    <a key={c.lang} href={c.href} download={c.file} lang={c.lang} hrefLang={c.lang}>
                      {c.label}
                    </a>
                  ))}
                </p>
              </div>
            </div>
          </div>

          {/* the same figures the ledger lists below, large: decorative here */}
          <div className="tape" aria-hidden="true">
            <ul className="tape__track">
              {tape.map((f, i) => (
                <li key={f.p.id + f.dt} style={{ ["--i" as string]: i }}>
                  {/* outlined, then filled: two copies of the figure, stacked */}
                  <span className="tape__val">
                    {["tape__ghost", "tape__ink"].map((layer) => (
                      <span className={layer} key={layer}>
                        {f.value}
                        {f.unit && <small>{f.unit}</small>}
                      </span>
                    ))}
                  </span>
                  <span className="tape__dt mono">{f.dt}</span>
                  <span className="tape__src mono">
                    <Mark draft={f.p.draft} /> {f.p.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
        </div>

        <div className="wrap">
          <section id="work" className="work" aria-labelledby="work-title">
            <h2 id="work-title">{ui.work.title}</h2>
            <ol className="ledger">
              {projects.map((p) => (
                <li className="row" key={p.id} id={`proj-${p.id}`}>
                  <div className="row__id">
                    <p className="row__tag mono">{p.tag}</p>
                    <h3 style={{ viewTransitionName: `t-${p.id}` }}>
                      <Mark draft={p.draft} />
                      <a className="row__link" href={projectPath(locale, p)}>
                        {p.title}
                      </a>
                    </h3>
                    <Chip p={p} offline={ui.carousel.demoOffline} />
                    {p.demo && <DemoStatus />}
                  </div>
                  <div className="row__body">
                    <p>{p.lead}</p>
                    <p className="row__stack mono">{p.detail.stack}</p>
                    <ProjectLinks p={p} />
                    <p className="row__open mono" aria-hidden="true">
                      {ui.project.open} <span>→</span>
                    </p>
                  </div>
                  <Figures p={p} />
                  {p.skin.kind === "term" && <pre className="log mono">{p.skin.log}</pre>}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <Ask b={b} />

        <div className="wrap">
          <Journey b={b} />
          <Arsenal b={b} />
          <Contact b={b} />
        </div>
      </main>
    </Shell>
  );
}
