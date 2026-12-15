import { load, type ConceptProps } from "./data";

const CONCEPTS = [
  { id: "a", name: "A — The ledger", line: "Results first: every project leads with its measured figures." },
  { id: "b", name: "B — Ask first", line: "The assistant is the front door; the page reads like an article." },
  { id: "c", name: "C — The system drawing", line: "Blueprint kept: the hero draws the assistant's own guardrails." },
];

export default async function ConceptsIndex(props: ConceptProps) {
  const { base, home } = await load(props);
  return (
    <main className="subpage">
      <section className="section" aria-labelledby="concepts-title">
        <header className="sec-head">
          <div>
            <p className="sec-head__eyebrow mono">Prototype — not linked from the site</p>
            <h1 id="concepts-title">Design concepts</h1>
          </div>
          <p>
            Three directions, built on the site&rsquo;s real content. See DESIGN_PROPOSALS.md on this branch.{" "}
            <a href={home}>Current site</a>.
          </p>
        </header>
        <ul className="subpage__list">
          {CONCEPTS.map((c) => (
            <li key={c.id}>
              <a href={`${base}${c.id}/`}>{c.name}</a> — {c.line} <a href={`${base}${c.id}/scout/`}>Project page</a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
