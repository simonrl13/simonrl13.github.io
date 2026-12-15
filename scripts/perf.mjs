/* Load metrics under Lighthouse's mobile conditions (4x CPU slowdown, slow 4G,
   412 px phone), read from the browser's own performance entries. A stand-in
   for when Lighthouse itself cannot record a trace; it reports the metrics,
   not a Lighthouse score.
   Usage: node scripts/perf.mjs [baseUrl] [runs] */
import puppeteer from "puppeteer-core";

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const RUNS = Number(process.argv[3] || 3);
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const paths = ["/", "/work/scout/", "/security/", "/pt/empresas/"];

const median = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });

for (const path of paths) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const ctx = await browser.createBrowserContext(); // cold cache, first visit
    const page = await ctx.newPage();
    await page.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
    const cdp = await page.createCDPSession();
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    // Lighthouse's "slow 4G" as applied throttling: 562.5 ms RTT, 1.44 Mbps down, 0.675 Mbps up
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 562.5, downloadThroughput: (1.44 * 1024 * 1024) / 8, uploadThroughput: (0.675 * 1024 * 1024) / 8 });
    await page.evaluateOnNewDocument(() => {
      window.__m = { lcp: 0, cls: 0, long: [] };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__m.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__m.cls += e.value))).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__m.long.push([e.startTime, e.duration]))).observe({ type: "longtask", buffered: true });
    });
    await page.goto(BASE + path, { waitUntil: "networkidle0", timeout: 90000 });
    await new Promise((r) => setTimeout(r, 5000)); // let the main thread go quiet
    runs.push(
      await page.evaluate(() => {
        const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
        // total blocking time: the part of each long task over 50 ms, after first paint
        const tbt = window.__m.long.filter(([start]) => start >= fcp).reduce((sum, [, d]) => sum + (d - 50), 0);
        return { fcp, lcp: window.__m.lcp, tbt, cls: window.__m.cls };
      }),
    );
    await ctx.close();
  }
  const m = (k) => median(runs.map((r) => r[k]));
  console.log(`${path.padEnd(16)} FCP ${(m("fcp") / 1000).toFixed(2)} s   LCP ${(m("lcp") / 1000).toFixed(2)} s   TBT ${Math.round(m("tbt"))} ms   CLS ${m("cls").toFixed(3)}   (median of ${RUNS})`);
}
await browser.close();
