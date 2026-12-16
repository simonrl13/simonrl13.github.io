/* Small pieces shared by the home page and the project pages. Every string a
   visitor reads about the work comes from content/ — nothing is re-typed here. */
import type { Project } from "@/content/projects";

/** The numeric readings a project already carries (metrics and clinical skins). */
export function readings(p: Project) {
  const rows = p.skin.kind === "metrics" ? p.skin.readings : p.skin.kind === "clinical" ? p.skin.vitals : [];
  return rows.filter((r) => /\d/.test(r.value));
}

/** A case-study body as its sentences, text unchanged (the bodies are one long paragraph). */
export function sentences(text: string) {
  return text.split(/(?<=[.!?])\s+(?=\p{Lu})/u);
}

/** The hero claim (repo-authored HTML from content/: text plus one <strong>)
    with every word wrapped, so the entrance can stagger them and draw the
    underline word by word. Whitespace and wording are untouched. */
export function claimWords(html: string): string {
  let i = 0;
  return html
    .split(/(<strong>.*?<\/strong>)/)
    .map((part) => {
      const inner = part.match(/^<strong>(.*)<\/strong>$/)?.[1];
      const text = inner ?? part;
      const total = text.match(/\S+/g)?.length ?? 0;
      let k = 0;
      const wrapped = text.replace(/\S+/g, (w) => `<span class="w${++k === total ? " w--end" : ""}" style="--i:${i++}">${w}</span>`);
      return inner === undefined ? wrapped : `<strong style="--k0:${i - total}">${wrapped}</strong>`;
    })
    .join("");
}

/** Shipped = check; not publicly released (Project.draft) = dashed ring. Decorative. */
export function Mark({ draft }: { draft?: boolean }) {
  return (
    <svg className={`mark${draft ? " mark--draft" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      {!draft && <path d="M7 12.5l3.4 3.4L17 9" />}
    </svg>
  );
}

export function Figures({ p, wide }: { p: Project; wide?: boolean }) {
  const rows = readings(p);
  if (!rows.length) return null;
  return (
    <dl className={`figs${wide ? " figs--wide" : ""}`} style={{ viewTransitionName: `f-${p.id}` }}>
      {rows.map((r) => (
        <div key={r.dt}>
          <dt>{r.dt}</dt>
          <dd>
            {r.value}
            {r.unit && <span>{r.unit}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A project's status. With a live demo it carries both labels: CSS shows the
    "offline" one while the demo doesn't answer (components/DemoStatus). */
export function Chip({ p, offline }: { p: Project; offline: string }) {
  if (!p.status) return null;
  if (!p.demo) return <p className="chip">{p.status}</p>;
  return (
    <p className="chip">
      <span className="demo-up">{p.status}</span>
      <span className="demo-down">{offline}</span>
    </p>
  );
}

/** A project's outbound links, labels and notes verbatim. */
export function ProjectLinks({ p }: { p: Project }) {
  if (!p.links?.length) return null;
  return (
    <ul className="links">
      {p.links.map((l) => (
        <li key={l.href} className={l.href === p.demo?.href ? "demo-up" : undefined}>
          <a href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label} ↗
          </a>
          {l.note && <span className="links__note">{l.note}</span>}
        </li>
      ))}
    </ul>
  );
}
