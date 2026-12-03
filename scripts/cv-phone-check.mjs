/* Fails if any PDF in public/assets/ contains a phone number: the public CVs
   must never carry one. Reads the text with pdftotext (poppler-utils; CI
   installs it). Fails closed: no pdftotext, no PDFs, or a PDF with no
   readable text (it can't be checked) is a failure too.
   Run: npm run cv:check */

import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Phone-number-like strings in the text; whole year ranges (2022 – 2023, 2024 – present) don't count. */
export function phoneHits(text) {
  // only whole 19xx/20xx year ranges — a looser \d{4}-\d{4} would also eat
  // the "1234-5678" tail of a phone number and hide it from the check
  const withoutYears = text.replace(/\b(?:19|20)\d{2}\s*[–-]\s*(?:(?:19|20)\d{2}|present|aujourd[’']hui|atual)\b/gi, "");
  return withoutYears.match(/\+?\d[\d\s().-]{8,}\d/g) ?? [];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = "public/assets";
  const pdfs = readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".pdf"));
  if (!pdfs.length) {
    console.error(`No PDF in ${dir}: nothing to check (expected the CVs).`);
    process.exit(1);
  }
  let failed = false;
  for (const f of pdfs) {
    let text;
    try {
      text = execFileSync("pdftotext", ["-enc", "UTF-8", path.join(dir, f), "-"], { encoding: "utf8" });
    } catch (e) {
      console.error(`Can't read ${f} with pdftotext (${e.code ?? e.message}). Install poppler-utils.`);
      process.exit(1);
    }
    const hits = phoneHits(text);
    if (!text.trim()) {
      console.error(`${f}: no readable text, so it can't be checked for a phone number.`);
      failed = true;
    } else if (hits.length) {
      // never print the number itself
      console.error(`${f}: contains ${hits.length} phone-number-like string(s). The public CV must not.`);
      failed = true;
    } else console.log(`${f}: no phone number`);
  }
  process.exit(failed ? 1 : 0);
}
