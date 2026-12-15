import IsoStack from "@/components/IsoStack";
import { load, readings, sentences, type ConceptProps } from "../../data";
import { ConceptFoot, ProjectLinks } from "../../shared";
import Chrome from "../Chrome";
import "../c.css";

/* Concept C, project page: the dialog's "full drawing" promoted to its own
   sheet with a URL — exploded stack on the left, the record on the right. */
export default async function ConceptCProject(props: ConceptProps) {
  const { b, scout: p, base, home, chat } = await load(props);
  const { ui } = b;
  const body = sentences(p.detail.body);
  const paragraphs = Array.from({ length: Math.ceil(body.length / 3) }, (_, i) => body.slice(i * 3, i * 3 + 3).join(" "));

  return (
    <div className="cx-c">
      <Chrome ui={ui} chat={chat} markHref={`${base}c/`} back={{ href: `${base}c/#work`, label: ui.subpage.back }} />

      <main id="main" className="subpage">
        <section className="section" aria-labelledby="sheet-title">
          <header className="sec-head">
            <div>
              <p className="sec-head__eyebrow mono">{p.tag}</p>
              <h1 id="sheet-title">{p.dialogTitle ?? p.title}</h1>
            </div>
            <p>{p.lead}</p>
          </header>

          <div className="c-drawing">
            <div className="c-drawing__iso">
              <IsoStack layers={p.layers} />
              {p.status && <p className="c-sheet__status mono">{p.status}</p>}
            </div>
            <div lang={p.detailLang}>
              <dl className="c-readings c-readings--lg">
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
              <dl className="pipeline__meta c-record">
                <div>
                  <dt>{ui.carousel.role}</dt>
                  <dd>{p.detail.role}</dd>
                </div>
                <div>
                  <dt>{ui.carousel.outcome}</dt>
                  <dd>{p.detail.outcome}</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd className="mono">{p.detail.stack}</dd>
                </div>
              </dl>
              {paragraphs.map((t) => (
                <p className="subpage__p" key={t}>
                  {t}
                </p>
              ))}
              <ProjectLinks p={p} />
            </div>
          </div>
        </section>
      </main>

      <div className="c-foot">
        <ConceptFoot base={base} home={home} label="Concept C" />
      </div>
    </div>
  );
}
