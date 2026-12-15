import { fill, type Bundle } from "@/content/i18n";
import { pathFor } from "@/content/i18n/routes";
import InlineChat from "./InlineChat";

/* "Ask about my work": the assistant in the page, beside a drawing of the
   path a question takes through its guards. The four guard titles are the
   /security page's own, in the order app/api/chat/route.ts applies them
   (origin → input checks → limits → model → answer check), and each links
   to its control there. */

// ponytail: the controls are picked by position in content/security.ts `items`
// (same order in every locale); give them ids if that list is ever reordered
const GUARD_ORDER = [2, 1, 0, 4];

export default function Ask({ b }: { b: Bundle }) {
  const { ui, locale } = b;
  const securityHref = pathFor(locale, "security");

  return (
    <section id="ask" className="ask inv" aria-labelledby="ask-title">
      <div className="wrap ask__grid" data-ask>
        <div className="ask__intro">
          <p className="eyebrow mono">{ui.chat.tag}</p>
          <h2 id="ask-title">{ui.chat.title}</h2>
          <p>{ui.chat.intro}</p>

          <ol className="guard">
            <li className="guard__node" style={{ ["--n" as string]: 0 }}>
              <span className="guard__dot" aria-hidden="true" />
              <span className="guard__idx mono">01</span>
              <span className="guard__label">{ui.chat.inputLabel}</span>
            </li>
            {GUARD_ORDER.map((item, i) => (
              <li className="guard__node" key={item} style={{ ["--n" as string]: i + 1 }}>
                <span className="guard__dot" aria-hidden="true" />
                <span className="guard__idx mono">0{i + 2}</span>
                <a className="guard__label" href={`${securityHref}#control-${item + 1}`}>
                  {b.security.items[item].title}
                </a>
              </li>
            ))}
          </ol>
        </div>

        <InlineChat
          copy={b.site}
          ui={{ ...ui.chat, fallback: fill(ui.chat.fallback) }}
          locale={locale}
          securityHref={securityHref}
        />
      </div>
    </section>
  );
}
