/* Every page of the site, for the screenshot and accessibility scripts.
   Project ids are read from content/projects.ts, so a new project is picked up. */
import { readFileSync } from "node:fs";

const ids = [...readFileSync(new URL("../content/projects.ts", import.meta.url), "utf8").matchAll(/^    id: "([^"]+)"/gm)].map((m) => m[1]);

const locales = [
  { name: "en", prefix: "", work: "work", security: "security", services: "services" },
  { name: "pt", prefix: "/pt", work: "trabalhos", security: "seguranca", services: "empresas" },
  { name: "fr", prefix: "/fr", work: "projets", security: "securite" },
];

export const pages = [
  ...locales.flatMap((l) => [
    { name: `home-${l.name}`, path: `${l.prefix}/` },
    ...ids.map((id) => ({ name: `project-${id}-${l.name}`, path: `${l.prefix}/${l.work}/${id}/` })),
    { name: `security-${l.name}`, path: `${l.prefix}/${l.security}/` },
    ...(l.services ? [{ name: `services-${l.name}`, path: `${l.prefix}/${l.services}/` }] : []),
  ]),
  { name: "404", path: "/no-such-page/" },
];
