/* Design-concept prototypes: screenshots + basic accessibility checks.
   Usage: node scripts/concept-shots.mjs [baseUrl] [outDir]
   Exits 1 if any check fails. Screenshots are not committed (.gitignore). */
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] || "http://localhost:3000";
const OUT = process.argv[3] || "overnight-screenshots";
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
mkdirSync(OUT, { recursive: true });

const pages = [
  // the live home, for the critique: checks off (it has its own smoke test)
  { name: "current-home", path: "/", wait: 16000, check: false },
  { name: "a-home", path: "/concepts/a/" },
  { name: "a-project", path: "/concepts/a/scout/" },
  { name: "b-home", path: "/concepts/b/" },
  { name: "b-project", path: "/concepts/b/scout/" },
  { name: "c-home", path: "/concepts/c/", wait: 4500 },
  { name: "c-project", path: "/concepts/c/scout/" },
];
const views = [
  { name: "desktop", width: 1440, height: 900, dsf: 1, mobile: false },
  { name: "tablet", width: 768, height: 1024, dsf: 1, mobile: true },
  { name: "mobile", width: 375, height: 812, dsf: 2, mobile: true },
];
// the non-default theme, desktop fold only
const altTheme = { "a-home": "dark", "b-home": "light", "c-home": "light" };

/* Runs in the page. Returns a list of problems (empty = pass). */
function audit(isMobile) {
  const problems = [];
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && !el.closest("[aria-hidden=true], dialog:not([open])");
  };
  const label = (el) => `<${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : ""}> "${(el.textContent || "").trim().slice(0, 40)}"`;

  if (!document.documentElement.lang) problems.push("no <html lang>");
  const h1 = document.querySelectorAll("h1").length;
  if (h1 !== 1) problems.push(`${h1} <h1> elements`);
  let prev = 0;
  for (const h of document.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
    if (!visible(h)) continue;
    const level = Number(h.tagName[1]);
    if (prev && level > prev + 1) problems.push(`heading skips h${prev} → h${level}: ${label(h)}`);
    prev = level;
  }
  if (!document.querySelector("main")) problems.push("no <main>");
  for (const img of document.querySelectorAll("img:not([alt])")) problems.push(`img without alt: ${img.src}`);
  for (const el of document.querySelectorAll("a, button, input, [role=img]")) {
    if (!visible(el)) continue;
    const name = el.getAttribute("aria-label") || el.textContent.trim() || el.getAttribute("title") || (el.labels && el.labels[0]?.textContent);
    if (!name) problems.push(`no accessible name: ${label(el)}`);
  }
  if (document.documentElement.scrollWidth > window.innerWidth + 1) problems.push(`horizontal overflow: ${document.documentElement.scrollWidth} > ${window.innerWidth}`);

  // touch targets: standalone controls (not links inside a sentence) under 44px tall
  if (isMobile) {
    for (const el of document.querySelectorAll("a:not(.skip-link), button, input")) {
      if (!visible(el) || el.closest("p, dd, li > span")?.textContent.trim().length > el.textContent.trim().length + 12) continue;
      const r = el.getBoundingClientRect();
      if (r.height < 43.5) problems.push(`touch target ${Math.round(r.height)}px tall: ${label(el)}`);
    }
  }

  // contrast (WCAG AA): text colour against the nearest opaque background colour
  const parse = (c) => {
    const m = c.match(/[\d.]+/g).map(Number);
    return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const bgOf = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c.a > 0) layers.push(c);
      if (c.a === 1) break;
    }
    return layers.reduceRight((acc, c) => over(c, acc), { r: 255, g: 255, b: 255, a: 1 });
  };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode()); ) {
    const el = node.parentElement;
    if (!node.textContent.trim() || !visible(el) || el.closest("svg, [disabled]")) continue;
    const s = getComputedStyle(el);
    if (Number(s.opacity) === 0) continue;
    const bg = bgOf(el);
    const fgRaw = parse(s.color);
    const fg = over({ ...fgRaw, a: fgRaw.a * Number(s.opacity) }, bg);
    const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    const ratio = (hi + 0.05) / (lo + 0.05);
    const size = parseFloat(s.fontSize);
    const need = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5;
    const key = `${s.color}|${JSON.stringify(bg)}|${need}`;
    if (ratio < need && !seen.has(key)) {
      seen.add(key);
      problems.push(`contrast ${ratio.toFixed(2)} < ${need}: ${label(el)}`);
    }
  }
  return problems;
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
let failed = 0;
const written = [];

for (const p of pages) {
  for (const v of views) {
    const page = await browser.newPage();
    await page.setViewport({ width: v.width, height: v.height, deviceScaleFactor: v.dsf, isMobile: v.mobile, hasTouch: v.mobile });
    await page.goto(BASE + p.path, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, p.wait ?? 1800));
    for (const kind of ["fold", "full"]) {
      const path = `${OUT}/${p.name}-${v.name}-${kind}.png`;
      if (kind === "full") await page.setViewport({ width: v.width, height: v.height, deviceScaleFactor: 1, isMobile: v.mobile, hasTouch: v.mobile });
      await page.screenshot({ path, fullPage: kind === "full" });
      written.push(path);
    }
    if (p.check !== false) {
      const problems = await page.evaluate(audit, v.mobile);
      failed += problems.length;
      console.log(`${problems.length ? "FAIL" : "ok  "} ${p.name} ${v.name}${problems.map((x) => `\n       ${x}`).join("")}`);
    }
    await page.close();
  }

  if (p.check === false) continue;

  // reduced motion: nothing may still be animating
  const rm = await browser.newPage();
  await rm.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await rm.goto(BASE + p.path, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 1200));
  const running = await rm.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
  const hidden = await rm.evaluate(() => [...document.querySelectorAll("main *")].filter((el) => el.getBoundingClientRect().height > 0 && getComputedStyle(el).opacity === "0" && !el.closest("[aria-hidden=true]")).length);
  if (running || hidden) failed++;
  console.log(`${running || hidden ? "FAIL" : "ok  "} ${p.name} reduced-motion (${running} running animations, ${hidden} invisible elements)`);
  await rm.close();

  // the other theme, and its contrast
  const theme = altTheme[p.name];
  if (theme) {
    const ctx = await browser.createBrowserContext();
    const t = await ctx.newPage();
    await t.setViewport({ width: 1440, height: 900 });
    await t.evaluateOnNewDocument((th) => localStorage.setItem("theme", th), theme);
    await t.goto(BASE + p.path, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, p.wait ?? 1800));
    const path = `${OUT}/${p.name}-desktop-fold-${theme}.png`;
    await t.screenshot({ path });
    written.push(path);
    const problems = await t.evaluate(audit, false);
    failed += problems.length;
    console.log(`${problems.length ? "FAIL" : "ok  "} ${p.name} ${theme} theme${problems.map((x) => `\n       ${x}`).join("")}`);
    await ctx.close();
  }
}

await browser.close();
console.log(`\n${written.length} screenshots in ${OUT}/`);
if (failed) {
  console.error(`${failed} accessibility problem(s)`);
  process.exit(1);
}
