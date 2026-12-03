/* Facts that must match across the site's languages: every number, every
   month + year date and "present". scripts/i18n-check.test.mjs compares each
   translation with the English through these.
   Each language writes the same fact its own way:
     EN 8,190 · 0.357 · Jun 2022 · present
     FR 8 190 · 0,357 · juin 2022 · aujourd’hui   (narrow no-break spaces)
     PT 8.190 · 0,357 · jun. 2022 · atual */

const NUMBER = {
  en: /\d+(?:,\d{3})*(?:\.\d+)?/g,
  fr: /\d+(?:[   ]\d{3})*(?:,\d+)?/g,
  "pt-BR": /\d+(?:\.\d{3})*(?:,\d+)?/g,
};
const toNumber = {
  en: (s) => s.replaceAll(",", ""),
  fr: (s) => s.replace(/[   ]/g, "").replace(",", "."),
  "pt-BR": (s) => s.replaceAll(".", "").replace(",", "."),
};
// a month only counts right before a year, so "Market-Value" or "mai" in a
// sentence never reads as a date
const MONTH = {
  en: /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?=\s+\d{4})/gi,
  fr: /\b(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)(?=\s+\d{4})/gi,
  // the CV abbreviates (jun. 2022), the site spells out (1º de janeiro de 2027)
  "pt-BR": /\b(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?(?=\s+(?:de\s+)?\d{4})/gi,
};
const MONTH_INDEX = {
  en: ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"],
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
  "pt-BR": ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};
const PRESENT = { en: /\bpresent\b/gi, fr: /aujourd[’']hui/gi, "pt-BR": /\batual\b/gi };

/** The sorted facts in one language's text: numbers, months (M1–M12), "present". */
export function facts(text, lang) {
  const out = [];
  for (const [n] of text.matchAll(NUMBER[lang])) out.push(String(Number(toNumber[lang](n))));
  for (const m of text.matchAll(MONTH[lang])) {
    const word = m[1].toLowerCase();
    out.push(`M${MONTH_INDEX[lang].findIndex((x) => (lang === "en" ? word.startsWith(x) : word === x)) + 1}`);
  }
  for (const _ of text.matchAll(PRESENT[lang])) out.push("PRESENT");
  return out.sort();
}
