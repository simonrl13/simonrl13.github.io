import { site } from "@/content/site";
import IsoStack from "@/components/IsoStack";
import Journey from "@/components/sections/Journey";
import Arsenal from "@/components/sections/Arsenal";
import Pipeline from "@/components/sections/Pipeline";
import Languages from "@/components/sections/Languages";
import Contact from "@/components/sections/Contact";
import { load, readings, type ConceptProps } from "../data";
import { ConceptFoot, ProjectLinks } from "../shared";
import AskNode from "./AskNode";
import Chrome from "./Chrome";
import "./c.css";

/* Concept C — "The system drawing". The blueprint stays. The hero drawing
   is no longer a map of where Simon is: it is the assistant's own request
   path, guard by guard (titles verbatim from /security), ending in the
   button that sends a real question through it. Work moves up to second. */
export default async function ConceptC(props: ConceptProps) {
  const { b, projects, base, home, chat, securityHref } = await load(props);
  const { ui } = b;
  const cv = site.links.cvs.find((c) => c.lang === ui.meta.htmlLang) ?? site.links.cvs[0];
  // the order app/api/chat/route.ts applies them in: origin → input checks → limits → (model) → answer check
  const guards = [2, 1, 0, 4].map((i) => b.security.items[i].title);

  return (
    <div className="cx-c">
      <Chrome ui={ui} chat={chat} markHref={`${base}c/`} />

      <main id="main" className="subpage">
        <section id="origin" className="section c-hero" aria-labelledby="c-name">
          <p className="c-hero__eyebrow mono">
            {ui.origin.eyebrow}&nbsp;SL&#8209;2026 · {b.site.role}
          </p>
          <div className="c-hero__cols">
            <div>
              <h1 id="c-name">{site.name}</h1>
              <p className="c-hero__role" dangerouslySetInnerHTML={{ __html: b.site.roleLine }} />
            </div>
            <div className="c-hero__side">
              <p className="c-hero__status">
                <span className="mono">
                  {ui.origin.statusKey} <span className="origin__status-dot" aria-hidden="true" /> {b.site.status.label}
                </span>
                <span>{b.site.status.available}</span>
              </p>
              <p>{b.site.workRights}</p>
              <div className="c-hero__actions">
                <a className="btn btn--solid" href="#contact">
                  {ui.origin.cta}
                </a>
                <a className="btn btn--ghost" href={cv.href} download={cv.file}>
                  {ui.origin.cv} <span className="mono">{ui.origin.cvNote}</span>
                </a>
              </div>
            </div>
          </div>

          <figure className="pipeline__frame c-sys" aria-labelledby="c-sys-cap">
            <figcaption id="c-sys-cap">
              <span className="mono">{ui.chat.tag}</span> {ui.chat.intro}
            </figcaption>
            <ol className="flow c-flow" data-reveal>
              <li className="flow__trace" aria-hidden="true" />
              <li className="c-flow__signal" aria-hidden="true" />
              <li className="flow__node">
                <span className="flow__dot" aria-hidden="true" />
                <p className="flow__idx mono">01</p>
                <h2>{ui.chat.inputLabel}</h2>
              </li>
              {guards.map((title, i) => (
                <li className={`flow__node${i === guards.length - 1 ? " flow__node--gate" : ""}`} key={title}>
                  <span className="flow__dot" aria-hidden="true" />
                  <p className="flow__idx mono">0{i + 2}</p>
                  <h2>
                    <a href={securityHref}>{title}</a>
                  </h2>
                </li>
              ))}
              <li className="flow__node c-flow__end">
                <span className="flow__dot" aria-hidden="true" />
                <p className="flow__idx mono">06</p>
                <AskNode label={b.site.chatLauncher.full} />
              </li>
            </ol>
          </figure>
        </section>

        <section id="work" className="section" aria-labelledby="work-title">
          <header className="sec-head">
            <h2 id="work-title">{ui.work.title}</h2>
          </header>
          <ol className="c-sheets">
            {projects.map((p) => (
              <li className="c-sheet" key={p.id}>
                <IsoStack layers={p.layers} className="c-sheet__iso" />
                <div>
                  <p className="c-sheet__tag mono">{p.tag}</p>
                  <h3>{p.id === "scout" ? <a href={`${base}c/scout/`}>{p.title}</a> : p.title}</h3>
                  {p.status && <p className={`c-sheet__status mono${p.draft ? " c-sheet__status--draft" : ""}`}>{p.status}</p>}
                  <p>{p.lead}</p>
                  {readings(p).length > 0 && (
                    <dl className="c-readings">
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

        <Pipeline pipeline={b.pipeline} ui={ui} />
        <Journey items={b.journey} ui={ui} />
        <Arsenal arsenal={b.arsenal} training={b.training} ui={ui} />
        <Languages ui={ui} />
        <Contact copy={b.site} ui={ui} />
      </main>

      <div className="c-foot">
        <ConceptFoot base={base} home={home} label="Concept C" />
      </div>
    </div>
  );
}
