import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import Ask from "@/components/Ask";
import DemoStatus from "@/components/DemoStatus";
import IsoStack from "@/components/IsoStack";
import VideoFacade from "@/components/VideoFacade";
import { Pipeline } from "@/components/HomeSections";
import { Chip, Figures, Mark, ProjectLinks, sentences } from "@/components/bits";
import { getBundle, localizedProjects, projectAlternates, projectSwitch, shareCard } from "@/content/i18n";
import { locales, pathFor, projectPath, workSlugs } from "@/content/i18n/routes";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

/* One page per project, at its own address: /work/<slug>/, /pt/trabalhos/<slug>/,
   /fr/projets/<slug>/ (the project's slug, or its id). The case study laid out as a report: figures, outcome,
   then the body one statement per line. Anything else under these slugs 404s. */
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => projects.map((p) => ({ locale, page: workSlugs[locale], project: p.slug ?? p.id })));
}

type Props = { params: Promise<{ locale: string; page: string; project: string }> };

async function resolve(params: Props["params"]) {
  const { locale, page, project } = await params;
  const b = getBundle(locale);
  const all = localizedProjects(b);
  const i = all.findIndex((p) => (p.slug ?? p.id) === project);
  if (page !== workSlugs[locale] || i < 0) notFound();
  return { locale, b, all, i, p: all[i] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, p } = await resolve(params);
  const title = p.dialogTitle ?? p.title;
  const alternates = projectAlternates(locale, p);
  return {
    title,
    description: p.lead,
    alternates,
    ...shareCard(locale, `${title} — ${site.name}`, p.lead, undefined, alternates.canonical),
  };
}

export default async function ProjectPage({ params }: Props) {
  const { locale, b, all, i, p } = await resolve(params);
  const { ui } = b;
  const title = p.dialogTitle ?? p.title;
  const prev = all[(i + all.length - 1) % all.length];
  const next = all[(i + 1) % all.length];

  return (
    <Shell b={b} alternates={projectSwitch(p)}>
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
            <Chip p={p} offline={ui.carousel.demoOffline} />
            {p.demo && <DemoStatus />}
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
              {/* the demo doesn't answer: a real logged run instead, word for word */}
              {p.demo && (
                <figure className="demolog demo-down">
                  <figcaption>{ui.carousel.demoOfflineNote}</figcaption>
                  <blockquote lang="en">
                    <p className="demolog__q">{p.demo.example.question}</p>
                    <p>{p.demo.example.answer}</p>
                  </blockquote>
                  <p className="demolog__meta mono">
                    {ui.carousel.exampleMeta} ·{" "}
                    <a href={p.demo.example.source} target="_blank" rel="noopener noreferrer">
                      {ui.carousel.exampleSource} ↗
                    </a>
                  </p>
                </figure>
              )}
              {/* self-hosted, plays on click (never by itself), so it needs no reduced-motion case */}
              {p.clip && (
                <figure className="clip">
                  <video controls loop muted playsInline preload="none" poster={p.clip.poster} width={p.clip.width} height={p.clip.height} aria-label={p.clip.label}>
                    <source src={p.clip.src} type="video/mp4" />
                  </video>
                  <figcaption>{p.clip.caption}</figcaption>
                </figure>
              )}
              {p.video && <VideoFacade video={p.video} title={p.title} labels={ui.carousel} />}
              {p.walkthrough === "pending" ? (
                <p className="video video--pending mono">{ui.carousel.walkthroughPending}</p>
              ) : (
                p.walkthrough && <VideoFacade video={p.walkthrough} title={`${p.title}, ${ui.carousel.walkthrough}`} labels={ui.carousel} />
              )}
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
                <h2 id="r-layers">{ui.carousel.layers}</h2>
                <IsoStack layers={p.layers} label={ui.carousel.layers} />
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
            <a href={projectPath(locale, prev)} rel="prev">
              <span className="mono">← {ui.carousel.prev}</span>
              <strong>{prev.title}</strong>
            </a>
            <a href={projectPath(locale, next)} rel="next">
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
