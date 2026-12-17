/* Rasterises the SVG sources into the PNGs the site references.
   Run: node scripts/gen-assets.mjs   (re-run whenever a source SVG changes) */
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

// one share image per locale (content/i18n shareCard picks it)
const ai = '<tspan fill="#5FD39A">';
const og = {
  en: { role: `Backend &amp; full-stack engineer — ${ai}AI / LLM</tspan> focus` },
  pt: { role: `Engenheiro backend e full-stack — foco em ${ai}IA / LLM</tspan>` },
  fr: { role: `Ingénieur backend et full-stack — orienté ${ai}IA / LLM</tspan>` },
};

async function main() {
  const source = readFileSync(resolve(here, "og-source.svg"), "utf8");
  for (const [locale, copy] of Object.entries(og)) {
    const svg = source.replace(/\{\{(\w+)\}\}/g, (_, k) => copy[k]);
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
