/* Design-concept prototypes (unlinked, noindex): /concepts/a, /b, /c.
   Every string a visitor reads about Simon's work comes from the same content
   bundle the real site uses — nothing is re-typed here. */
import { fill, getBundle, localizedProjects } from "@/content/i18n";
import { pathFor } from "@/content/i18n/routes";
import type { Project } from "@/content/projects";

export type ConceptProps = { params: Promise<{ locale: string }> };

export async function load({ params }: ConceptProps) {
  const { locale } = await params;
  const b = getBundle(locale);
  const projects = localizedProjects(b);
  const securityHref = pathFor(locale, "security");
  return {
    locale,
    b,
    projects,
    scout: projects.find((p) => p.id === "scout")!,
    home: pathFor(locale),
    base: `${pathFor(locale)}concepts/`,
    securityHref,
    // "Every answer is checked before you see it" — the grounding control on /security
    // ponytail: found by position (5th item, same order in every locale); give it an id if a concept ships
    grounding: b.security.items[4],
    chat: { copy: b.site, ui: { ...b.ui.chat, fallback: fill(b.ui.chat.fallback) }, locale, securityHref },
  };
}

/** The numeric readings a project's card already carries (metrics and clinical skins). */
export function readings(p: Project) {
  const rows = p.skin.kind === "metrics" ? p.skin.readings : p.skin.kind === "clinical" ? p.skin.vitals : [];
  return rows.filter((r) => /\d/.test(r.value));
}

/** A case-study body as its sentences, text unchanged (the bodies are one long paragraph). */
export function sentences(text: string) {
  return text.split(/(?<=[.!?])\s+(?=\p{Lu})/u);
}
