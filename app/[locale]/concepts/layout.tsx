import type { Metadata } from "next";

/* Prototypes only: unlinked from the site, out of the sitemap, and noindex. */
export const metadata: Metadata = {
  title: "Design concepts (prototype)",
  robots: { index: false, follow: false },
};

export default function ConceptsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
