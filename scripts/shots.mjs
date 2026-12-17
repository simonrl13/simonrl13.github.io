/* Screenshots of every page, at 1440 px and 390 px, via the installed Chrome.
   Usage: node scripts/shots.mjs [baseUrl] [outDir] [filter]
   `filter` keeps only the pages whose name contains it (e.g. "home", "-pt").
   Default targets `next start` (npm run build && npm run start). */
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
import { pages } from "./pages.mjs";

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const OUT = process.argv[3] || "scripts/.shots";
const FILTER = process.argv[4] || "";
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const views = [
  { name: "1440", width: 1440, height: 900, mobile: false },
  { name: "390", width: 390, height: 844, mobile: true },
];

mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
let overflowing = 0;
for (const v of views) {
  const page = await browser.newPage();
  await page.setViewport({ width: v.width, height: v.height, deviceScaleFactor: 1, isMobile: v.mobile, hasTouch: v.mobile });
  for (const p of pages.filter((p) => p.name.includes(FILTER))) {
    await page.goto(BASE + p.path, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.fonts.ready);
    // the home page's entrance runs once per tab session: let the first one finish
    await new Promise((r) => setTimeout(r, p.name === "home-en" ? 2600 : 700));
    if (p.name.startsWith("home")) await page.screenshot({ path: `${OUT}/${p.name}-${v.name}-fold.png` });
    await page.screenshot({ path: `${OUT}/${p.name}-${v.name}.png`, fullPage: true });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 0) overflowing++;
    console.log(`${p.name} ${v.name}${over > 0 ? `  OVERFLOW ${over}px` : ""}`);
  }
  await page.close();
}
await browser.close();
if (overflowing) process.exit(1);
