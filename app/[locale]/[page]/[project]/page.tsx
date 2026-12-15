import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import Ask from "@/components/Ask";
import IsoStack from "@/components/IsoStack";
import VideoFacade from "@/components/VideoFacade";
import { Pipeline } from "@/components/HomeSections";
import { Figures, Mark, ProjectLinks, sentences } from "@/components/bits";
import { getBundle, localizedProjects, projectAlternates, projectSwitch } from "@/content/i18n";
import { locales, pathFor, projectPath, workSlugs } from "@/content/i18n/routes";
import { projects } from "@/content/projects";

/* One page per project, at its own address: /work/<id>/, /pt/trabalhos/<id>/,
   /fr/projets/<id>/. The case study laid out as a report: figures, outcome,
   then the body one statement per line. Anything else under these slugs 404s. */
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => projects.map((p) => ({ locale, page: workSlugs[locale], project: p.id })));
}

type Props = { params: Promise<{ locale: string; page: string; project: string }> };

async function resolve(params: Props["params"]) {
  const { locale, page, project } = await params;
  const b = getBundle(locale);
  const all = localizedProjects(b);
  const i = all.findIndex((p) => p.id === project);
  if (page !== workSlugs[locale] || i < 0) notFound();
  return { locale, b, all, i, p: all[i] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, p } = await resolve(params);
  const title = p.dialogTitle ?? p.title;
  const alternates = projectAlternates(locale, p.id);
  return {
    title,
    description: p.lead,
    alternates,
    openGraph: { title, description: p.lead, url: alternates.canonical },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { locale, b, all, i, p } = await resolve(params);
  const { ui } = b;
  const title = p.dialogTitle ?? p.title;
  const prev = all[(i + all.length - 1) % all.length];
  const next = all[(i + 1) % all.length];

  return (
    <Shell b={b} alternates={projectSwitch(p.id)}>
      <main id="main" className="report">
        <div className="wrap">
          <p className="crumb mono">
            <a href={`${pathFor(locale)}#proj-${p.id}`}>← {ui.project.all}</a>
          </p>

          <header className="report__head">
            <p className="row__tag mono">{p.tag}</p>
            <h1 style={{ viewTransitionName: `t-${p.id}` }}>
              <Mark draft={p.draft} />
              <span>{title}</span>
            </h1>
            {p.status && <p className="chip">{p.status}</p>}
            <p className="report__lead">{p.lead}</p>
          </header>

          <Figures p={p} wide />
          {p.skin.kind === "term" && <pre className="log log--wide mono">{p.skin.log}</pre>}

          <div className="report__grid">
            <div>
              {/* an untranslated case study stays English, and says so */}
              {ui.carousel.detailNote && <p className="report__note mono">{ui.carousel.detailNote}</p>}
              <section aria-labelledby="r-outcome" lang={p.detailLang}>
                <h2 id="r-outcome">{ui.carousel.outcome}</h2>
                <p className="report__outcome">{p.detail.outcome}</p>
              </section>
              <ProjectLinks p={p} />
              {p.video && <VideoFacade video={p.video} title={p.title} labels={ui.carousel} />}
              <section aria-labelledby="r-study">
                <h2 id="r-study">{ui.project.caseStudy}</h2>
                <ol className="statements" lang={p.detailLang}>
                  {sentences(p.detail.body).map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </section>
            </div>

            <aside className="report__side">
              <section aria-labelledby="r-role" lang={p.detailLang}>
                <h2 id="r-role">{ui.carousel.role}</h2>
                <p>{p.detail.role}</p>
              </section>
              <section aria-labelledby="r-layers">
                <h2 id="r-layers">{ui.project.layers}</h2>
                <IsoStack layers={p.layers} label={ui.project.layers} />
              </section>
              <section aria-labelledby="r-stack">
                <h2 id="r-stack">{ui.project.stack}</h2>
                <p className="report__stack mono" lang={p.detailLang}>
                  {p.detail.stack}
                </p>
              </section>
            </aside>
          </div>

          {p.id === "labnov" && <Pipeline b={b} />}

          <nav className="pager" aria-label={ui.work.title}>
            <a href={projectPath(locale, prev.id)} rel="prev">
              <span className="mono">← {ui.carousel.prev}</span>
              <strong>{prev.title}</strong>
            </a>
            <a href={projectPath(locale, next.id)} rel="next">
              <span className="mono">{ui.carousel.next} →</span>
              <strong>{next.title}</strong>
            </a>
          </nav>
        </div>

        <Ask b={b} />
      </main>
    </Shell>
  );
}
