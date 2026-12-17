/* Short screen recordings of the hero and the transitions (needs ffmpeg on PATH).
   Usage: node scripts/record.mjs [baseUrl] [outDir] */
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const OUT = process.argv[3] || "scripts/.shots";
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
mkdirSync(OUT, { recursive: true });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** scroll at a steady pace, so scroll-driven motion is visible */
const glide = (page, to, ms) =>
  page.evaluate(
    (to, ms) =>
      new Promise((done) => {
        const from = scrollY;
        const t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / ms);
          scrollTo({ top: from + (to - from) * k, behavior: "instant" });
          if (k < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    to,
    ms,
  );
const yOf = (page, sel) => page.$eval(sel, (el) => el.getBoundingClientRect().top + scrollY);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });

// 1. desktop: hero entrance, the tape, a ledger row opening its page and coming back, the assistant, the theme
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const rec = await page.screencast({ path: `${OUT}/hero-and-transitions-1440.webm` });
  await page.goto(BASE + "/", { waitUntil: "load" });
  await wait(3600);
  // past the hero (the tape slides), then on to the ledger
  await glide(page, (await yOf(page, "#work")) - 80, 6500);
  await wait(700);
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click("#proj-scout .row__link")]);
  await wait(1600);
  await glide(page, 700, 1400);
  await wait(500);
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.goBack()]);
  await wait(1500);
  await glide(page, (await yOf(page, "#ask")) - 60, 1800);
  await wait(4200);
  await page.click(".theme-toggle");
  await wait(1400);
  await page.click(".theme-toggle");
  await wait(1200);
  await rec.stop();
  await page.close();
}

// 2. phone: hero entrance and the tape
{
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  const rec = await page.screencast({ path: `${OUT}/hero-390.webm` });
  await page.goto(BASE + "/", { waitUntil: "load" });
  await wait(2800);
  await glide(page, (await yOf(page, "#work")) + 500, 4200);
  await wait(800);
  await rec.stop();
  await ctx.close();
}

await browser.close();
console.log(`recordings in ${OUT}/`);
