import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { languageAlternates, projectAlternates } from "@/content/i18n";
import { hasPage, locales, pageSlugs, type PageKey } from "@/content/i18n/routes";
import { projects } from "@/content/projects";

export const dynamic = "force-static";

/** Every page in every locale it exists in, each listing its translations (hreflang). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: (PageKey | undefined)[] = [undefined, ...(Object.keys(pageSlugs) as PageKey[])];
  const abs = (path: string) => `${site.canonical}${path}`;
  const entry = ({ canonical, languages }: ReturnType<typeof languageAlternates>, priority: number) => ({
    url: abs(canonical),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority,
    alternates: {
      languages: Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, abs(v)])),
    },
  });
  return [
    ...pages.flatMap((page) =>
      locales.filter((locale) => hasPage(locale, page)).map((locale) => entry(languageAlternates(locale, page), page ? 0.5 : 1)),
    ),
    // one page per project, in every locale
    ...projects.flatMap((p) => locales.map((locale) => entry(projectAlternates(locale, p.id), 0.8))),
  ];
}
