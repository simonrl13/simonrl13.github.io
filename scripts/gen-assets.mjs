/* Rasterises the SVG sources into the PNGs the site references.
   Run: node scripts/gen-assets.mjs   (re-run whenever a source SVG changes) */
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

// one share image per locale (content/i18n shareCard picks it); the revision
// comes from the title block, so it can't fall behind the page again
const rev = /dt: "Revision", dd: "([^"]+)"/.exec(readFileSync(resolve(root, "content/site.ts"), "utf8"))[1];
const ai = '<tspan fill="#B8763E">';
const og = {
  en: { drawing: "DRAWING SL-2026 — SHEET 1 / 1", role: `Backend &amp; full-stack engineer — ${ai}AI / LLM</tspan> focus`, origin: "ORIGIN", bearing: "BEARING", route: "Brazil → Europe", revision: "REVISION", scale: "SCALE" },
  pt: { drawing: "DESENHO SL-2026 — FOLHA 1 / 1", role: `Engenheiro backend e full-stack — foco em ${ai}IA / LLM</tspan>`, origin: "ORIGEM", bearing: "RUMO", route: "Brasil → Europa", revision: "REVISÃO", scale: "ESCALA" },
  fr: { drawing: "DESSIN SL-2026 — FEUILLE 1 / 1", role: `Ingénieur backend et full-stack — orienté ${ai}IA / LLM</tspan>`, origin: "ORIGINE", bearing: "CAP", route: "Brésil → Europe", revision: "RÉVISION", scale: "ÉCHELLE" },
};

async function main() {
  const source = readFileSync(resolve(here, "og-source.svg"), "utf8");
  for (const [locale, copy] of Object.entries(og)) {
    const svg = source.replace(/\{\{(\w+)\}\}/g, (_, k) => ({ ...copy, rev })[k]);
    await sharp(Buffer.from(svg), { density: 144 })
      .resize(1200, 630)
      .png()
      .toFile(resolve(root, `public/og-${locale}.png`));
  }

  const icon = readFileSync(resolve(root, "app/icon.svg"));
  await sharp(icon, { density: 384 })
    .resize(180, 180)
    .png()
    .toFile(resolve(root, "app/apple-icon.png"));

  console.log("assets written: public/og-{en,pt,fr}.png, app/apple-icon.png");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
