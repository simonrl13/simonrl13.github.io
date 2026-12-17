/* Accessibility checks on every page: axe-core (WCAG 2.x A/AA + best
   practices) in both themes at 1440 px and 390 px, 44 px touch targets on
   the phone, and nothing left animating or invisible under reduced motion.
   Usage: node scripts/a11y.mjs [baseUrl] [filter]     Exits 1 on any finding. */
import puppeteer from "puppeteer-core";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pages } from "./pages.mjs";

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const FILTER = process.argv[3] || "";
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const views = [
  { name: "1440", width: 1440, height: 900, mobile: false },
  { name: "390", width: 390, height: 844, mobile: true },
];

/* Runs in the page: standalone controls (not links inside a sentence) under 44 px tall. */
function smallTargets() {
  const out = [];
  for (const el of document.querySelectorAll("a:not(.skip-link), button, input, textarea")) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || el.closest("[aria-hidden=true]") || getComputedStyle(el).visibility === "hidden") continue;
    if (el.closest("p, dd, li > span")?.textContent.trim().length > el.textContent.trim().length + 12) continue;
    // a small checkbox inside a label that is itself tall enough
    const box = el.matches("input[type=checkbox]") ? el.closest("label")?.getBoundingClientRect() ?? r : r;
    if (box.height < 43.5) out.push(`${Math.round(box.height)}px: <${el.tagName.toLowerCase()}> "${(el.textContent || el.name || "").trim().slice(0, 40)}"`);
  }
  return out;
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
let failed = 0;
let runs = 0;
const report = (label, problems) => {
  runs++;
  failed += problems.length;
  console.log(`${problems.length ? "FAIL" : "ok  "} ${label}${problems.map((x) => `\n       ${x}`).join("")}`);
};

for (const p of pages.filter((p) => p.name.includes(FILTER))) {
  for (const theme of ["light", "dark"]) {
    for (const v of views) {
      // a fresh context per run: the theme lives in localStorage
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: v.width, height: v.height, isMobile: v.mobile, hasTouch: v.mobile });
      await page.evaluateOnNewDocument((t) => {
        localStorage.setItem("theme", t);
        sessionStorage.setItem("drawn", "1"); // skip the one-off entrance: check the settled page
      }, theme);
      await page.goto(BASE + p.path, { waitUntil: "networkidle0" });
      await page.evaluate(() => document.fonts.ready);
      await new Promise((r) => setTimeout(r, 900));
      await page.evaluate(axeSource);
      const res = await page.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] }));
      const problems = res.violations.flatMap((viol) => viol.nodes.map((n) => `${viol.id} (${viol.impact}): ${n.target.join(" ")} — ${(n.failureSummary || "").split("\n").slice(1, 2).join("").trim()}`));
      if (v.mobile && theme === "light") problems.push(...(await page.evaluate(smallTargets)).map((t) => `touch target ${t}`));
      report(`${p.name} ${theme} ${v.name} (${res.passes.length} axe rules passed)`, problems);
      await ctx.close();
    }
  }

  // reduced motion: nothing may still be animating, nothing left invisible
  const rm = await browser.newPage();
  await rm.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await rm.goto(BASE + p.path, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 900));
  const state = await rm.evaluate(() => ({
    running: document.getAnimations().filter((a) => a.playState === "running").length,
    hidden: [...document.querySelectorAll("main *")].filter((el) => el.getBoundingClientRect().height > 0 && getComputedStyle(el).opacity === "0" && !el.closest("[aria-hidden=true]")).length,
  }));
  report(`${p.name} reduced motion`, [state.running && `${state.running} running animations`, state.hidden && `${state.hidden} invisible elements`].filter(Boolean));
  await rm.close();
}

await browser.close();
console.log(`\n${runs} runs, ${failed} problem(s)`);
if (failed) process.exit(1);
