/* Interactive smoke test of the site in headless Chrome.
   Usage: node scripts/smoke.mjs [baseUrl]   (default: `next start` on :3000) */
import puppeteer from "puppeteer-core";
import { readFileSync } from "node:fs";

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const url = (path) => BASE + path;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage();
const fails = [];
page.on("console", (m) => {
  // the browser logs a "Failed to load resource" diagnostic for any non-2xx
  // fetch — expected here: the chat test exercises /api/chat without an
  // ANTHROPIC_API_KEY (its designed fallback path), and the 404 checks load 404s
  if (m.type() === "error" && !/Failed to load resource/.test(m.text())) fails.push("console.error: " + m.text());
});
page.on("pageerror", (e) => fails.push("pageerror: " + e.message));
// project videos are click-to-load: nothing may reach YouTube before play is pressed
const youtube = [];
page.on("request", (r) => {
  if (/youtube|ytimg|googlevideo/i.test(new URL(r.url()).hostname)) youtube.push(r.url());
});

const go = (path) => page.goto(url(path), { waitUntil: "networkidle0" });
const text = (sel) => page.$eval(sel, (el) => el.textContent).catch(() => "");
const htmlLang = () => page.$eval("html", (el) => el.lang);
// note markers only: "todo" is an ordinary Portuguese word
const leaksTodo = (t) => /TODO[(:]/.test(t);
const hreflangs = () => page.$$eval("link[rel=alternate][hreflang]", (ls) => ls.map((l) => l.hreflang).sort().join(","));

await page.setViewport({ width: 1440, height: 900 });
await go("/");

// 1. the ledger: one row per project, each linking to its own page; no TODO note
const rows = await page.$$eval(".ledger .row", (rs) => rs.map((r) => ({ id: r.id.replace("proj-", ""), href: r.querySelector(".row__link")?.getAttribute("href") ?? "" })));
if (rows.length < 7) fails.push(`ledger lists ${rows.length} projects`);
for (const r of rows) {
  r.slug = /^\/work\/([a-z0-9-]+)\/$/.exec(r.href)?.[1];
  if (!r.slug) fails.push(`row ${r.id} links ${r.href}`);
}
if (/TODO/i.test(await text("main"))) fails.push("home shows a TODO note");
if ((await page.$$eval("h1", (h) => h.length)) !== 1) fails.push("home should have exactly one h1");

// 2. every project page: served, titled, no TODO, its title/figures named for the page transition
for (const r of rows) {
  const res = await go(r.href);
  if (!res || res.status() !== 200) fails.push(`${r.href} status ${res && res.status()}`);
  if (!(await text("h1")).trim()) fails.push(`${r.href} has no h1`);
  if (/TODO/i.test(await text("main"))) fails.push(`${r.href} shows a TODO note`);
  const vt = await page.$eval("h1", (el) => getComputedStyle(el).viewTransitionName);
  if (vt !== `t-${r.id}`) fails.push(`${r.href} h1 view-transition-name: ${vt}`);
  if ((await page.$$(".pager a")).length !== 2) fails.push(`${r.href} has no previous/next links`);
}
// the two pages renamed from their internal ids keep answering at the old address
for (const [old, now] of [["/work/diseasener/", "/work/disease-ner-qlora/"], ["/pt/trabalhos/financial/", "/pt/trabalhos/enterprise-billing/"], ["/fr/projets/diseasener/", "/fr/projets/disease-ner-qlora/"]]) {
  const r = await fetch(url(old), { redirect: "manual" });
  const to = r.headers.get("location") ?? "";
  if (r.status !== 308 || new URL(to, url("/")).pathname !== now) fails.push(`${old}: HTTP ${r.status} → ${to}, expected 308 → ${now}`);
}
// the Lattes pipeline lives on the LABNOV page
await go("/work/labnov/");
if ((await page.$$(".flow__node")).length !== 6) fails.push("/work/labnov/ should draw the 6-stage pipeline");

// 3. video facade: no YouTube request so far; pressing play injects the youtube-nocookie player
if (youtube.length) fails.push(`YouTube contacted before play: ${youtube[0]}`);
await go("/work/scout/");
await page.click(".video__play");
const player = await page.$eval(".video iframe", (f) => f.src).catch(() => "");
if (!player.startsWith("https://www.youtube-nocookie.com/embed/")) fails.push(`video player after play: ${player || "none"}`);

// 3a. the Scout walkthrough in every language: its poster is self-hosted, nothing reaches
// YouTube before the click, and the click loads that video in the youtube-nocookie player
for (const path of ["/work/scout/", "/pt/trabalhos/scout/", "/fr/projets/scout/"]) {
  const p = await browser.newPage();
  const early = [];
  p.on("request", (r) => /youtube|ytimg|googlevideo/i.test(new URL(r.url()).hostname) && early.push(r.url()));
  await p.goto(url(path), { waitUntil: "networkidle0" });
  const before = early.length;
  const poster = await p.$$eval(".video__play img", (imgs) => imgs.map((i) => i.getAttribute("src")));
  const buttons = await p.$$(".video__play");
  await buttons[0]?.click();
  const src = await p.$eval(".video iframe", (f) => f.src).catch(() => "");
  if (before || poster.length !== 1 || poster[0] !== "/assets/video/scout-walkthrough.webp" || !src.startsWith("https://www.youtube-nocookie.com/embed/O8Tygq-cxKQ"))
    fails.push(`Scout walkthrough on ${path}: ${JSON.stringify({ before, poster, src })}`);
  await p.close();
}

// 3b. Scout demo: a slot for the recording; while the demo is down, its link and
// status give way to "Demo offline" and the logged run (home row and project page)
const scout = async (up, path) => {
  const p = await browser.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.setRequestInterception(true);
  p.on("request", (r) =>
    r.url().includes("/api/scout-status/") ? r.respond({ contentType: "application/json", body: JSON.stringify({ up }) }) : r.continue());
  const asked = p.waitForResponse((r) => r.url().includes("/api/scout-status/"), { timeout: 10000 });
  await p.goto(url(path), { waitUntil: "networkidle0" });
  await p.$eval(".demo-probe", (el) => el.scrollIntoView({ block: "center" }));
  await asked;
  await new Promise((r) => setTimeout(r, 300));
  const shown = (el) => !!el && el.getClientRects().length > 0;
  const state = await p.evaluate(`(() => { const shown = ${shown}; return {
    links: [...document.querySelectorAll('a[href*="run.app"]')].filter(shown).length,
    label: [...document.querySelectorAll("#proj-scout .chip span, .report__head .chip span")].filter(shown).map((s) => s.textContent).join("|"),
    log: shown(document.querySelector(".demolog")),
    videos: [...document.querySelectorAll(".video__play")].filter(shown).length,
    pending: shown(document.querySelector(".video--pending")),
  }; })()`);
  await p.close();
  return state;
};
const homeUp = await scout(true, "/"), homeDown = await scout(false, "/");
if (homeUp.links !== 1 || homeUp.label !== "Live demo") fails.push(`Scout row, demo up: ${JSON.stringify(homeUp)}`);
if (homeDown.links !== 0 || homeDown.label !== "Demo offline") fails.push(`Scout row, demo down: ${JSON.stringify(homeDown)}`);
const pageUp = await scout(true, "/work/scout/"), pageDown = await scout(false, "/work/scout/");
// one video on the Scout page (the walkthrough), no empty slot
if (pageUp.links !== 1 || pageUp.log || pageUp.videos !== 1 || pageUp.pending) fails.push(`Scout page, demo up: ${JSON.stringify(pageUp)}`);
if (pageDown.links !== 0 || !pageDown.log || pageDown.label !== "Demo offline") fails.push(`Scout page, demo down: ${JSON.stringify(pageDown)}`);

// 3c. the hero on a wide screen: the figures on screen fill on load (CSS), the background
// mounts, and scrolling lets the hero go (nothing is pinned) while the tape slides a
// little. No animation library anywhere. Nothing moves with reduced motion, and a phone
// never gets the background.
{
  const p = await browser.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(url("/"), { waitUntil: "networkidle0" });
  const suite = await p.evaluate(() => document.querySelector(".tape li .tape__ink").getAnimations().length);
  if (!suite) fails.push("hero suite: the first figure has no fill animation at load");
  // the background: only with a mouse (CI's browser has none) and the flag in content/site.ts
  const flag = /heroBackground: true/.test(readFileSync(new URL("../content/site.ts", import.meta.url), "utf8"));
  const mouse = await p.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
  await new Promise((r) => setTimeout(r, 2500));
  const canvas = !!(await p.$(".hero__field canvas"));
  if (canvas !== (flag && mouse)) fails.push(`hero background: ${canvas ? "mounted" : "not mounted"} with flag ${flag}, mouse ${mouse}`);
  // the check mark never sits under the words: its box clears the text and the tape
  if (canvas) {
    for (const width of [1280, 1440, 1920]) {
      await p.setViewport({ width, height: 900 });
      await new Promise((r) => setTimeout(r, 500));
      const hit = await p.evaluate(() => {
        const hero = document.querySelector(".hero").getBoundingClientRect();
        const [l, t, r, b] = document.querySelector(".hero__field canvas").dataset.mark.split(" ").map(Number);
        const over = [".hero__id", ".hero__claim", ".hero__meta", ".tape"].filter((sel) => {
          const e = document.querySelector(sel).getBoundingClientRect();
          return e.left - hero.left < r && e.right - hero.left > l && e.top - hero.top < b && e.bottom - hero.top > t;
        });
        return { over, size: r - l, inside: l >= 0 && r <= hero.width };
      });
      if (hit.over.length || !hit.inside || hit.size < 200) fails.push(`hero background at ${width}px: ${JSON.stringify(hit)}`);
    }
    await p.setViewport({ width: 1440, height: 900 });
    await new Promise((r) => setTimeout(r, 300));
  }
  const top0 = await p.evaluate(() => document.querySelector(".hero").getBoundingClientRect().top);
  await p.evaluate(() => scrollTo({ top: 400, behavior: "instant" }));
  await new Promise((r) => setTimeout(r, 300));
  const after = await p.evaluate(() => ({
    top: document.querySelector(".hero").getBoundingClientRect().top,
    x: document.querySelector(".tape").scrollLeft,
    libs: performance.getEntriesByType("resource").filter((r) => /gsap|ScrollTrigger|HeroScene/i.test(r.name)).length,
  }));
  if (Math.abs(top0 - after.top - 400) > 2) fails.push(`hero: moved ${top0 - after.top}px for 400px of scroll (pinned?)`);
  if (!(after.x > 100 && after.x < 400)) fails.push(`hero tape: scrolled ${after.x}px after 400px of page scroll, expected a nudge`);
  // and the visitor can scroll it: a mouse drag moves it
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await new Promise((r) => setTimeout(r, 300));
  const box = await (await p.$(".tape")).boundingBox();
  const x0 = await p.$eval(".tape", (el) => el.scrollLeft);
  await p.mouse.move(box.x + 900, box.y + 40);
  await p.mouse.down();
  await p.mouse.move(box.x + 500, box.y + 40, { steps: 5 });
  await p.mouse.up();
  const x1 = await p.$eval(".tape", (el) => el.scrollLeft);
  if (Math.abs(x1 - x0 - 400) > 5) fails.push(`hero tape: a 400px mouse drag scrolled it ${x1 - x0}px`);
  if (after.libs) fails.push("hero: an animation library was downloaded");
  await p.close();
  for (const [what, setup] of [["phone", (q) => q.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })], ["reduced motion", (q) => q.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }])]]) {
    const q = await browser.newPage();
    await q.setViewport({ width: 1440, height: 900 });
    await setup(q);
    await q.goto(url("/"), { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 1200));
    // the tape scrolls by hand everywhere; the page nudges it on a phone, never with reduced motion
    await q.evaluate(() => scrollTo({ top: 300, behavior: "instant" }));
    await new Promise((r) => setTimeout(r, 300));
    const st = await q.evaluate(() => {
      const tape = document.querySelector(".tape");
      const nudged = tape.scrollLeft;
      tape.scrollLeft = nudged + 200;
      return { canvas: !!document.querySelector(".hero__field canvas"), moving: document.querySelector(".hero").getAnimations({ subtree: true }).length, nudged, byHand: tape.scrollLeft - nudged };
    });
    if (st.byHand !== 200 || (what === "phone") !== st.nudged > 0) fails.push(`hero tape on ${what}: ${JSON.stringify(st)}`);
    if (st.canvas || (what === "reduced motion" && st.moving)) fails.push(`hero effects ran on ${what}: ${JSON.stringify(st)}`);
    await q.close();
  }
}

// 3d. the Playread clip is self-hosted and never plays by itself
{
  const p = await browser.newPage();
  await p.goto(url("/work/playread/"), { waitUntil: "networkidle0" });
  const v = await p.evaluate(() => {
    const el = document.querySelector(".clip video");
    return el && { paused: el.paused, auto: el.autoplay, controls: el.controls, src: el.querySelector("source").getAttribute("src"), label: el.getAttribute("aria-label") };
  });
  if (!v || !v.paused || v.auto || !v.controls || !v.src.startsWith("/assets/") || !v.label) fails.push(`Playread clip: ${JSON.stringify(v)}`);
  const file = await fetch(url("/assets/projects/playread-spacing.mp4"));
  if (file.status !== 200) fails.push(`Playread clip file: HTTP ${file.status}`);
  await p.close();
}

// 4. a folder URL lands on the ledger; an unknown project 404s
const folder = await fetch(url("/work/"), { redirect: "manual" });
if (folder.status !== 307 || !/\/#work$/.test(folder.headers.get("location") ?? "")) fails.push(`/work/: HTTP ${folder.status} → ${folder.headers.get("location")}`);
const ghost = await go("/work/nothing/");
if (!ghost || ghost.status() !== 404) fails.push(`/work/nothing/ status ${ghost && ghost.status()}`);

// 5. theme toggle switches and remembers
await go("/");
const before = await page.$eval("html", (el) => el.dataset.theme);
await page.click(".theme-toggle");
await page.waitForFunction((b) => document.documentElement.dataset.theme !== b, { timeout: 3000 }, before).catch(() => {});
const after = await page.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem("theme")]);
if (after[0] === before || after[1] !== after[0]) fails.push(`theme toggle: ${before} → ${after}`);
await page.evaluate(() => localStorage.removeItem("theme"));

// 6. the assistant, in the page: a suggestion sends, a reply (or the fallback) renders,
// and the guard path was signalled; every guard links to a control that exists on /security
await go("/");
await page.click(".chat__suggestions button");
await page.waitForFunction(() => document.querySelector(".chat__msg--assistant p")?.textContent.trim().length > 0 && !document.querySelector(".chat__thinking"), { timeout: 20000 }).catch(() => {});
if (!(await text(".chat__msg--assistant p")).trim()) fails.push("the assistant produced no reply text");
if (!(await page.$eval("[data-ask]", (el) => el.dataset.state))) fails.push("the guard path was not signalled");
const guards = await page.$$eval(".guard a", (as) => as.map((a) => a.getAttribute("href")));
if (guards.length !== 4) fails.push(`guard path links ${guards.length} controls`);

// 7. /security renders, is linked from the footer, and leaks no TODO
if (!(await page.$(".foot a[href='/security/']"))) fails.push("footer has no link to /security/");
const sec = await go("/security/");
if (!sec || sec.status() !== 200) fails.push(`/security/ status ${sec && sec.status()}`);
if (!/secured/i.test(await text("h1"))) fails.push(`/security/ h1: ${await text("h1")}`);
if ((await page.$$eval(".legend__row", (r) => r.length)) < 8) fails.push("/security/ lists too few controls");
if (/TODO/i.test(await text("main"))) fails.push("/security/ shows a TODO note");
for (const g of guards) if (!(await page.$(g.slice(g.indexOf("#"))))) fails.push(`guard link ${g} has no target`);

// 8. Portuguese: /pt/ is translated; case studies stay English, with a note
await go("/pt/");
if ((await htmlLang()) !== "pt-BR") fails.push(`/pt/ html lang: ${await htmlLang()}`);
if ((await hreflangs()) !== "en,fr,pt-BR,x-default") fails.push(`/pt/ hreflang: ${await hreflangs()}`);
if ((await text("#journey-title")) !== "Trajetória") fails.push(`/pt/ journey title: ${await text("#journey-title")}`);
if (leaksTodo(await text("main"))) fails.push("/pt/ shows a TODO note");
if (!(await page.$(".foot a[href='/pt/seguranca/']"))) fails.push("/pt/ footer has no link to /pt/seguranca/");
if (!(await page.$(".row__link[href='/pt/trabalhos/medhelp/']"))) fails.push("/pt/ ledger doesn't link /pt/trabalhos/medhelp/");
await go("/pt/trabalhos/medhelp/");
const ptStudy = { note: await text(".report__note"), lang: await page.$eval(".statements", (el) => el.lang), hreflang: await hreflangs() };
if (ptStudy.note !== "Estudo de caso em inglês." || ptStudy.lang !== "en" || ptStudy.hreflang !== "en,fr,pt-BR,x-default") fails.push(`/pt/ case study: ${JSON.stringify(ptStudy)}`);

// 9. switcher: goes to the same page in the other language, remembers it, never redirects
await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click(".lang-switch a[hreflang='en']")]);
if (new URL(page.url()).pathname !== "/work/medhelp/" || (await htmlLang()) !== "en") fails.push(`switcher EN landed on ${page.url()}`);
const stored = await page.evaluate(() => localStorage.getItem("lang"));
if (stored !== "en") fails.push(`switcher stored lang: ${stored}`);
await go("/pt/"); // stored "en" must not win over the URL
if (new URL(page.url()).pathname !== "/pt/" || (await htmlLang()) !== "pt-BR") fails.push(`/pt/ redirected to ${page.url()}`);

// 10. /pt/seguranca/ and localized 404s
const ptSec = await go("/pt/seguranca/");
if (!ptSec || ptSec.status() !== 200) fails.push(`/pt/seguranca/ status ${ptSec && ptSec.status()}`);
if (!/protegido/.test(await text("h1"))) fails.push("/pt/seguranca/ h1 not Portuguese");
if ((await page.$$eval(".legend__row", (r) => r.length)) < 8) fails.push("/pt/seguranca/ lists too few controls");
if (leaksTodo(await text("main"))) fails.push("/pt/seguranca/ shows a TODO note");
if (!(await page.$(".lang-switch a[href='/security/']"))) fails.push("/pt/seguranca/ switcher misses /security/");
const lost = async (path, h1) => {
  const r = await go(path);
  const got = await text("h1");
  if (!r || r.status() !== 404 || got !== h1) fails.push(`${path}: ${r && r.status()} "${got}"`);
};
await lost("/pt/nada/", "Nenhum registro neste endereço");
await lost("/nothing-here/", "No entry at this address");

// 11. services: /pt/empresas (PT nav) and /services (EN footer only), placeholders visible
await go("/pt/");
if (!(await page.$(".top__nav a[href='/pt/empresas/']"))) fails.push("/pt/ nav has no Para empresas link");
if (!(await page.$(".foot a[href='/pt/empresas/']"))) fails.push("/pt/ footer has no services link");
await go("/");
if (await page.$(".top__nav a[href='/services/']")) fails.push("EN nav should not link /services/");
if (!(await page.$(".foot a[href='/services/']"))) fails.push("EN footer has no /services/ link");
for (const [path, h1] of [["/pt/empresas/", "Projetos para empresas"], ["/services/", "Project work for businesses"]]) {
  const r = await go(path);
  if (!r || r.status() !== 200) fails.push(`${path} status ${r && r.status()}`);
  if ((await text("h1")) !== h1) fails.push(`${path} h1`);
  if (leaksTodo(await text("main"))) fails.push(`${path} shows a TODO note`);
  if ((await page.$$(".offer")).length !== 2) fails.push(`${path} should list 2 offers`);
  if (!(await page.$("form.cform input[type=checkbox][name=consent][required]"))) fails.push(`${path} form has no required consent box`);
}

// 12. contact API from the page's own origin: honeypot is swallowed, missing consent is refused
const post = (body) =>
  page.evaluate(async (b) => {
    const r = await fetch("/api/contact/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
    return { status: r.status, text: await r.text() };
  }, body);
const valid = { name: "Smoke Test", business: "CI", email: "smoke@example.com", message: "Automated smoke test, please ignore.", consent: true, locale: "pt" };
const hp = await post({ ...valid, website: "http://spam.example" });
if (hp.status !== 200) fails.push(`honeypot post: ${hp.status}`);
const noConsent = await post({ ...valid, consent: false });
if (noConsent.status !== 400 || !/consentimento/.test(noConsent.text)) fails.push(`no-consent post: ${noConsent.status} ${noConsent.text}`);
// a real submission only against a local server — never email Simon from a prod smoke run
if (/localhost|127\.0\.0\.1/.test(BASE)) {
  await go("/pt/empresas/");
  await page.type("input[name=name]", valid.name);
  await page.type("input[name=business]", valid.business);
  await page.type("input[name=email]", valid.email);
  await page.type("textarea[name=message]", valid.message);
  await page.click("input[name=consent]");
  await page.click(".cform button[type=submit]");
  await page.waitForFunction(() => document.querySelector(".cform__status")?.textContent.trim(), { timeout: 15000 });
  // locally: "not configured" without Resend vars, "sent" with them
  if (!/não está configurado|foi enviada/.test(await text(".cform__status"))) fails.push(`form submit status: ${await text(".cform__status")}`);
}

// 13. French: /fr/ is translated, case studies too; no services page or links
await go("/fr/");
if ((await htmlLang()) !== "fr") fails.push(`/fr/ html lang: ${await htmlLang()}`);
if ((await hreflangs()) !== "en,fr,pt-BR,x-default") fails.push(`/fr/ hreflang: ${await hreflangs()}`);
if ((await text("#journey-title")) !== "Parcours") fails.push("/fr/ journey title not French");
if (leaksTodo(await text("main"))) fails.push("/fr/ shows a TODO note");
if (await page.$("a[href*='/services/'], a[href*='/empresas/']")) fails.push("/fr/ links a services page");
if (!(await page.$(".foot a[href='/fr/securite/']"))) fails.push("/fr/ footer has no link to /fr/securite/");
await go("/fr/projets/medhelp/");
const frStudy = { note: await text(".report__note"), lang: await page.$eval(".statements", (el) => el.lang), label: await text("#r-role") };
if (frStudy.note || frStudy.lang !== "fr" || frStudy.label !== "Rôle") fails.push(`/fr/ case study: ${JSON.stringify(frStudy)}`);
const frSec = await go("/fr/securite/");
if (!frSec || frSec.status() !== 200) fails.push(`/fr/securite/ status ${frSec && frSec.status()}`);
if (!/sécurisé/.test(await text("h1"))) fails.push("/fr/securite/ h1 not French");
if (!(await page.$(".lang-switch a[href='/pt/seguranca/']"))) fails.push("/fr/securite/ switcher misses /pt/seguranca/");
for (const path of ["/fr/services/", "/fr/empresas/", "/fr/rien/", "/fr/work/scout/"]) await lost(path, "Aucune entrée à cette adresse");
// the services pages exist in EN and PT only: FR in their switcher goes to the French home
await go("/services/");
if ((await hreflangs()) !== "en,pt-BR,x-default") fails.push(`/services/ hreflang: ${await hreflangs()}`);
if (!(await page.$(".lang-switch a[hreflang='fr'][href='/fr/']"))) fails.push("/services/ FR switcher doesn't go to /fr/");

// 14. no horizontal overflow on a phone, in every language
await page.setViewport({ width: 360, height: 780, isMobile: true, hasTouch: true });
for (const path of ["/", "/pt/", "/fr/", "/security/", "/pt/seguranca/", "/fr/securite/", "/services/", "/pt/empresas/", ...rows.flatMap((r) => [`/work/${r.slug}/`, `/pt/trabalhos/${r.slug}/`, `/fr/projets/${r.slug}/`])]) {
  await go(path);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (over > 0) fails.push(`${path} overflows by ${over}px at 360px`);
}

// 14b. share card: every page describes itself, not the home page
for (const path of ["/", "/pt/", "/fr/", "/security/", "/pt/seguranca/", "/fr/securite/", "/services/", "/pt/empresas/", "/work/scout/", "/pt/trabalhos/enterprise-billing/", "/fr/projets/disease-ner-qlora/"]) {
  await go(path);
  const m = await page.evaluate(() => {
    const get = (k) => document.querySelector(`meta[property="${k}"], meta[name="${k}"]`)?.content;
    return { title: document.title, desc: get("description"), ogTitle: get("og:title"), ogDesc: get("og:description"), ogUrl: get("og:url"), ogImage: get("og:image"), twTitle: get("twitter:title"), canonical: document.querySelector("link[rel=canonical]")?.href };
  });
  if (!m.title || m.ogTitle !== m.title || m.twTitle !== m.title) fails.push(`${path} share title: ${m.ogTitle} / ${m.twTitle}, page title ${m.title}`);
  if (!m.desc || m.ogDesc !== m.desc) fails.push(`${path} og:description: ${m.ogDesc}`);
  if (!m.canonical || m.ogUrl !== m.canonical) fails.push(`${path} og:url ${m.ogUrl}, canonical ${m.canonical}`);
  const img = `/og-${/^\/(pt|fr)\//.exec(path)?.[1] ?? "en"}.png`;
  if (!m.ogImage?.endsWith(img) || !(await fetch(url(img))).ok) fails.push(`${path} og:image: ${m.ogImage}, expected ${img}`);
  // a project page's description is its lead, verbatim: longer than a search snippet
  if (!/\/(work|trabalhos|projets)\//.test(path) && m.desc.length > 160) fails.push(`${path} description: ${m.desc.length} characters (max 160)`);
}

// 15. CVs: the hero button offers the page's language, the locale's others
// sit beside it (French: English only), every PDF is served, and each old
// address (cv.pdf, cv-fr.pdf, cv-pt.pdf) redirects permanently to its new file
const CV = { en: "/assets/CV_Simon_Laborde_AI_Engineer_EN.pdf", fr: "/assets/CV_Simon_Laborde_Ingenieur_IA_FR.pdf", pt: "/assets/CV_Simon_Laborde_Engenheiro_IA_PT.pdf" };
for (const [path, main, others] of [
  ["/", CV.en, `${CV.fr},${CV.pt}`],
  ["/pt/", CV.pt, `${CV.en},${CV.fr}`],
  ["/fr/", CV.fr, CV.en],
]) {
  await go(path);
  const cv = await page.evaluate(() => ({
    button: document.querySelector(".hero__cv")?.getAttribute("href"),
    others: [...document.querySelectorAll(".hero__cv-others a")].map((a) => a.getAttribute("href")),
  }));
  if (cv.button !== main) fails.push(`${path} CV button links ${cv.button}, expected ${main}`);
  if (cv.others.join(",") !== others) fails.push(`${path} other CVs: ${cv.others.join(", ")}`);
}
for (const pdf of Object.values(CV)) {
  const r = await fetch(url(pdf));
  if (!r.ok || !/pdf/.test(r.headers.get("content-type") ?? "")) fails.push(`${pdf}: HTTP ${r.status} ${r.headers.get("content-type")}`);
}
for (const [old, now] of [["/assets/cv.pdf", CV.en], ["/assets/cv-fr.pdf", CV.fr], ["/assets/cv-pt.pdf", CV.pt]]) {
  const r = await fetch(url(old), { redirect: "manual" });
  const to = r.headers.get("location") ?? "";
  if (r.status !== 308 || new URL(to, url("/")).pathname !== now) fails.push(`${old}: HTTP ${r.status} → ${to}, expected 308 → ${now}`);
}

await browser.close();

if (fails.length) {
  console.error("SMOKE FAILURES:\n" + fails.map((f) => " - " + f).join("\n"));
  process.exit(1);
}
console.log("smoke: all checks passed");
