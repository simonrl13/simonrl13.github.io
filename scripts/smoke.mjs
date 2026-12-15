/* Interactive smoke test of the ported client behaviour. */
import puppeteer from "puppeteer-core";

// Default targets `next start` — see the note in shots.mjs.
const BASE = process.argv[2] || "http://localhost:3000";
const CHROME =
  process.env.CHROME_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
const fails = [];
page.on("console", (m) => {
  // the browser logs a "Failed to load resource" diagnostic for any non-2xx
  // fetch — expected here, since the chat test below exercises /api/chat
  // without an ANTHROPIC_API_KEY (its designed fallback path, not a bug)
  if (m.type() === "error" && !/Failed to load resource/.test(m.text())) {
    fails.push("console.error: " + m.text());
  }
});
page.on("pageerror", (e) => fails.push("pageerror: " + e.message));
// project videos are click-to-load: nothing may reach YouTube before play is pressed
const youtube = [];
page.on("request", (r) => {
  if (/youtube|ytimg|googlevideo/i.test(new URL(r.url()).hostname)) youtube.push(r.url());
});

await page.setViewport({ width: 1440, height: 900 });
await page.goto(BASE, { waitUntil: "networkidle0" });

// 1. project dialog opens + closes
await page.click('#proj-medhelp .pcard__more');
await page.waitForSelector("dialog.sheet[open]", { timeout: 2000 });
// scope to the OPEN sheet — the chat console adds a second dialog.sheet
const dlgTitle = await page.$eval("dialog.sheet[open] h2", (el) => el.textContent);
if (dlgTitle !== "MedHelp") fails.push(`dialog title: ${dlgTitle}`);
await page.keyboard.press("Escape");
await page.waitForFunction(() => !document.querySelector("dialog.sheet[open]"), {
  timeout: 2000,
});

// 1b. no rendered dialog or card leaks an internal TODO note
for (const id of await page.$$eval(".pcard", (cs) => cs.map((c) => c.id))) {
  await page.click(`#${id} .pcard__more`);
  await page.waitForSelector("dialog.sheet[open]", { timeout: 2000 });
  const txt = await page.$eval("dialog.sheet[open]", (el) => el.textContent);
  if (/TODO/i.test(txt)) fails.push(`${id} dialog shows a TODO note`);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog.sheet[open]"), { timeout: 2000 });
}
if (/TODO/i.test(await page.$eval("main", (el) => el.textContent))) fails.push("page body shows a TODO note");

// 1c. video facade: no YouTube request after loading the page and opening every
// dialog; pressing play injects the youtube-nocookie player, closing removes it
if (youtube.length) fails.push(`YouTube contacted before play: ${youtube[0]}`);
await page.click("#proj-scout .pcard__more");
await page.waitForSelector("dialog.sheet[open] .video__play", { timeout: 2000 });
await page.click("dialog.sheet[open] .video__play");
const player = await page.$eval("dialog.sheet[open] .video iframe", (f) => f.src).catch(() => "");
if (!player.startsWith("https://www.youtube-nocookie.com/embed/")) fails.push(`video player after play: ${player || "none"}`);
// focus is inside the cross-origin player now, which keeps Escape: use the close button
await page.click("dialog.sheet[open] .sheet__close");
await page.waitForFunction(() => !document.querySelector("dialog.sheet[open]"), { timeout: 2000 });
if (await page.$("dialog.sheet .video iframe")) fails.push("video player still mounted after closing the dialog");

// 1d. Scout demo: a slot for the recording, and the logged run when the demo is down
const scout = async (up) => {
  const p = await browser.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.setRequestInterception(true);
  p.on("request", (r) =>
    r.url().includes("/api/scout-status/")
      ? r.respond({ contentType: "application/json", body: JSON.stringify({ up }) })
      : r.continue());
  const asked = p.waitForResponse((r) => r.url().includes("/api/scout-status/"), { timeout: 10000 });
  await p.goto(BASE, { waitUntil: "networkidle0" });
  await p.$eval("#proj-scout", (el) => el.scrollIntoView({ block: "center" }));
  await asked;
  await new Promise((r) => setTimeout(r, 300));
  await p.click("#proj-scout .pcard__more");
  const state = await p.evaluate(() => ({
    links: document.querySelectorAll('a[href*="run.app"]').length,
    label: document.querySelector("#proj-scout .status-label").textContent,
    log: !!document.querySelector(".demolog"),
    slot: !!document.querySelector(".video--pending"),
  }));
  await p.close();
  return state;
};
const demoUp = await scout(true), demoDown = await scout(false);
if (demoUp.links !== 2 || demoUp.log || !demoUp.slot) fails.push(`Scout, demo up: ${JSON.stringify(demoUp)}`);
if (demoDown.links !== 0 || !demoDown.log || demoDown.label !== "Demo offline") fails.push(`Scout, demo down: ${JSON.stringify(demoDown)}`);

// 2. LABNOV PT/EN toggle
const ptText = await page.$eval("#proj-labnov .pcard__lead", (el) => el.textContent);
// the card can start off-screen in the carousel: bring the toggle into view and
// let the scroll snap settle first, or the click lands where the button was
const toggle = '#proj-labnov .lang-switch button[aria-pressed="false"]';
await page.$eval(toggle, (el) => el.scrollIntoView({ block: "center", inline: "center" }));
await page.waitForFunction(
  (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; },
  { timeout: 3000 }, toggle,
);
await new Promise((r) => setTimeout(r, 400));
await page.click(toggle);
await page
  .waitForFunction((t) => document.querySelector("#proj-labnov .pcard__lead")?.textContent !== t, { timeout: 3000 }, ptText)
  .catch(() => {});
const enText = await page.$eval("#proj-labnov .pcard__lead", (el) => el.textContent);
if (ptText === enText) fails.push("LABNOV toggle did not change copy");
if (!enText.includes("Bilingual")) fails.push(`LABNOV EN copy: ${enText.slice(0, 40)}`);

// 3. carousel next button advances scroll
const x0 = await page.$eval(".carousel__track", (el) => el.scrollLeft);
await page.click('.carousel__btn[aria-label="Next project"]');
await new Promise((r) => setTimeout(r, 600));
const x1 = await page.$eval(".carousel__track", (el) => el.scrollLeft);
if (x1 <= x0) fails.push(`carousel next did not scroll (${x0} -> ${x1})`);

// 4. mobile menu
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await new Promise((r) => setTimeout(r, 200));
await page.click(".nav__toggle");
const menuOpen = await page.$eval("#nav-list-mobile", (el) => !el.hidden);
if (!menuOpen) fails.push("mobile menu did not open");

// 5. rail node lights on scroll
await page.setViewport({ width: 1440, height: 900 });
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await new Promise((r) => setTimeout(r, 400));
const litCount = await page.$$eval(".rail__node.is-lit", (n) => n.length);
if (litCount === 0) fails.push("no rail nodes lit after scroll to bottom");

// 6. chat console opens, suggestion chip sends, a fallback/response renders
await page.click(".chat-launcher");
await page.waitForSelector("dialog.sheet--chat[open]", { timeout: 2000 });
await page.click(".chat__suggestions button");
await page.waitForFunction(
  () => {
    const p = document.querySelector(".chat__msg--assistant p");
    return !!p && p.textContent && p.textContent.trim().length > 0;
  },
  { timeout: 15000 },
);
const chatReply = await page.$eval(".chat__msg--assistant p", (el) => el.textContent);
if (!chatReply || chatReply.trim().length === 0) {
  fails.push("chat console produced no reply text");
}
await page.keyboard.press("Escape");
await page.waitForFunction(
  () => !document.querySelector("dialog.sheet--chat[open]"),
  { timeout: 2000 },
);

// 7. /security renders, is linked from the footer, and leaks no TODO
const footerLink = await page.$eval(".foot a[href='/security/']", (a) => a.textContent).catch(() => null);
if (!footerLink) fails.push("footer has no link to /security/");
const sec = await page.goto(BASE.replace(/\/$/, "") + "/security/", { waitUntil: "networkidle0" });
if (!sec || sec.status() !== 200) fails.push(`/security/ status ${sec && sec.status()}`);
const secH1 = await page.$eval("h1", (el) => el.textContent).catch(() => "");
if (!/secured/i.test(secH1)) fails.push(`/security/ h1: ${secH1}`);
const secItems = await page.$$eval(".legend__row", (r) => r.length);
if (secItems < 8) fails.push(`/security/ lists only ${secItems} controls`);
if (/TODO/i.test(await page.$eval("main", (el) => el.textContent))) fails.push("/security/ shows a TODO note");

// 8. Portuguese: /pt/ is translated, dialogs stay English with a note
const url = (path) => BASE.replace(/\/$/, "") + path;
await page.goto(url("/pt/"), { waitUntil: "networkidle0" });
const htmlLang = () => page.$eval("html", (el) => el.lang);
if ((await htmlLang()) !== "pt-BR") fails.push(`/pt/ html lang: ${await htmlLang()}`);
const hreflangs = await page.$$eval("link[rel=alternate][hreflang]", (ls) => ls.map((l) => l.hreflang).sort().join(","));
if (hreflangs !== "en,fr,pt-BR,x-default") fails.push(`/pt/ hreflang: ${hreflangs}`);
const ptTitle = await page.$eval("#journey-title", (el) => el.textContent);
if (ptTitle !== "Trajetória") fails.push(`/pt/ journey title: ${ptTitle}`);
// note markers only: "todo" is an ordinary Portuguese word
const leaksTodo = (text) => /TODO[(:]/.test(text);
if (leaksTodo(await page.$eval("main", (el) => el.textContent))) fails.push("/pt/ shows a TODO note");
await page.click("#proj-medhelp .pcard__more");
await page.waitForSelector("dialog.sheet[open]", { timeout: 2000 });
const ptDlg = await page.$eval("dialog.sheet[open]", (el) => ({
  h2: el.querySelector("h2").textContent,
  note: el.querySelector(".sheet__note")?.textContent,
}));
if (ptDlg.h2 !== "MedHelp" || ptDlg.note !== "Estudo de caso em inglês.") fails.push(`/pt/ dialog: ${JSON.stringify(ptDlg)}`);
await page.keyboard.press("Escape");
await page.waitForFunction(() => !document.querySelector("dialog.sheet[open]"), { timeout: 2000 });
if (!(await page.$(".foot a[href='/pt/seguranca/']"))) fails.push("/pt/ footer has no link to /pt/seguranca/");

// 9. switcher: goes to the other language, remembers it, never redirects
await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click(".nav .lang-switch--nav a[hreflang='en']")]);
if (new URL(page.url()).pathname !== "/" || (await htmlLang()) !== "en") fails.push(`switcher EN landed on ${page.url()}`);
const stored = await page.evaluate(() => localStorage.getItem("lang"));
if (stored !== "en") fails.push(`switcher stored lang: ${stored}`);
await page.goto(url("/pt/"), { waitUntil: "networkidle0" }); // stored "en" must not win over the URL
if (new URL(page.url()).pathname !== "/pt/" || (await htmlLang()) !== "pt-BR") fails.push(`/pt/ redirected to ${page.url()}`);

// 10. /pt/seguranca/ and localized 404s
const ptSec = await page.goto(url("/pt/seguranca/"), { waitUntil: "networkidle0" });
if (!ptSec || ptSec.status() !== 200) fails.push(`/pt/seguranca/ status ${ptSec && ptSec.status()}`);
if (!/protegido/.test(await page.$eval("h1", (el) => el.textContent))) fails.push("/pt/seguranca/ h1 not Portuguese");
if ((await page.$$eval(".legend__row", (r) => r.length)) < 8) fails.push("/pt/seguranca/ lists too few controls");
if (leaksTodo(await page.$eval("main", (el) => el.textContent))) fails.push("/pt/seguranca/ shows a TODO note");
if (!(await page.$(".lang-switch--nav a[href='/security/']"))) fails.push("/pt/seguranca/ switcher misses /security/");
for (const [path, h1] of [["/pt/nada/", "Fora do desenho"], ["/nothing-here/", "Off the drawing"]]) {
  const r = await page.goto(url(path), { waitUntil: "networkidle0" });
  const got = await page.$eval("h1", (el) => el.textContent).catch(() => "");
  if (!r || r.status() !== 404 || got !== h1) fails.push(`${path}: ${r && r.status()} "${got}"`);
}

// 11. services: /pt/empresas (PT nav) and /services (EN footer only), placeholders visible
await page.goto(url("/pt/"), { waitUntil: "networkidle0" });
if (!(await page.$(".nav__list a[href='/pt/empresas/']"))) fails.push("/pt/ nav has no Para empresas link");
if (!(await page.$(".foot a[href='/pt/empresas/']"))) fails.push("/pt/ footer has no services link");
await page.goto(url("/"), { waitUntil: "networkidle0" });
if (await page.$(".nav__list a[href='/services/']")) fails.push("EN nav should not link /services/");
if (!(await page.$(".foot a[href='/services/']"))) fails.push("EN footer has no /services/ link");
for (const [path, h1] of [["/pt/empresas/", "Projetos para empresas"], ["/services/", "Project work for businesses"]]) {
  const r = await page.goto(url(path), { waitUntil: "networkidle0" });
  if (!r || r.status() !== 200) fails.push(`${path} status ${r && r.status()}`);
  if ((await page.$eval("h1", (el) => el.textContent)) !== h1) fails.push(`${path} h1`);
  const main = await page.$eval("main", (el) => el.textContent);
  if (leaksTodo(main)) fails.push(`${path} shows a TODO note`);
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
  await page.goto(url("/pt/empresas/"), { waitUntil: "networkidle0" });
  await page.type("input[name=name]", valid.name);
  await page.type("input[name=business]", valid.business);
  await page.type("input[name=email]", valid.email);
  await page.type("textarea[name=message]", valid.message);
  await page.click("input[name=consent]");
  await page.click(".cform button[type=submit]");
  await page.waitForFunction(() => document.querySelector(".cform__status")?.textContent.trim(), { timeout: 15000 });
  const status = await page.$eval(".cform__status", (el) => el.textContent);
  // locally: "not configured" without Resend vars, "sent" with them
  if (!/não está configurado|foi enviada/.test(status)) fails.push(`form submit status: ${status}`);
}

// 12b. French: /fr/ is translated, dialogs too; no services page or links
await page.goto(url("/fr/"), { waitUntil: "networkidle0" });
if ((await htmlLang()) !== "fr") fails.push(`/fr/ html lang: ${await htmlLang()}`);
const frHreflangs = await page.$$eval("link[rel=alternate][hreflang]", (ls) => ls.map((l) => l.hreflang).sort().join(","));
if (frHreflangs !== "en,fr,pt-BR,x-default") fails.push(`/fr/ hreflang: ${frHreflangs}`);
if ((await page.$eval("#journey-title", (el) => el.textContent)) !== "Parcours") fails.push("/fr/ journey title not French");
if (leaksTodo(await page.$eval("main", (el) => el.textContent))) fails.push("/fr/ shows a TODO note");
if (await page.$("a[href*='/services/'], a[href*='/empresas/']")) fails.push("/fr/ links a services page");
if (!(await page.$(".foot a[href='/fr/securite/']"))) fails.push("/fr/ footer has no link to /fr/securite/");
await page.click("#proj-medhelp .pcard__more");
await page.waitForSelector("dialog.sheet[open]", { timeout: 2000 });
const frDlg = await page.$eval("dialog.sheet[open]", (el) => ({
  note: el.querySelector(".sheet__note")?.textContent ?? "",
  lang: el.querySelector(".sheet__body").lang,
  dt: el.querySelector(".sheet__meta dt").textContent,
}));
if (frDlg.note || frDlg.lang !== "fr" || frDlg.dt !== "Rôle") fails.push(`/fr/ dialog: ${JSON.stringify(frDlg)}`);
await page.keyboard.press("Escape");
await page.waitForFunction(() => !document.querySelector("dialog.sheet[open]"), { timeout: 2000 });
const frSec = await page.goto(url("/fr/securite/"), { waitUntil: "networkidle0" });
if (!frSec || frSec.status() !== 200) fails.push(`/fr/securite/ status ${frSec && frSec.status()}`);
if (!/sécurisé/.test(await page.$eval("h1", (el) => el.textContent))) fails.push("/fr/securite/ h1 not French");
if (!(await page.$(".lang-switch--nav a[href='/pt/seguranca/']"))) fails.push("/fr/securite/ switcher misses /pt/seguranca/");
for (const [path, h1] of [["/fr/services/", "Hors du dessin"], ["/fr/empresas/", "Hors du dessin"], ["/fr/rien/", "Hors du dessin"]]) {
  const r = await page.goto(url(path), { waitUntil: "networkidle0" });
  const got = await page.$eval("h1", (el) => el.textContent).catch(() => "");
  if (!r || r.status() !== 404 || got !== h1) fails.push(`${path}: ${r && r.status()} "${got}"`);
}
// the services pages exist in EN and PT only: FR in their switcher goes to the French home
await page.goto(url("/services/"), { waitUntil: "networkidle0" });
const svcHreflangs = await page.$$eval("link[rel=alternate][hreflang]", (ls) => ls.map((l) => l.hreflang).sort().join(","));
if (svcHreflangs !== "en,pt-BR,x-default") fails.push(`/services/ hreflang: ${svcHreflangs}`);
if (!(await page.$(".lang-switch--nav a[hreflang='fr'][href='/fr/']"))) fails.push("/services/ FR switcher doesn't go to /fr/");

// 13. no horizontal overflow on a phone, in every language
await page.setViewport({ width: 360, height: 780, isMobile: true, hasTouch: true });
for (const path of ["/", "/pt/", "/fr/", "/security/", "/pt/seguranca/", "/fr/securite/", "/services/", "/pt/empresas/"]) {
  await page.goto(url(path), { waitUntil: "networkidle0" });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (over > 0) fails.push(`${path} overflows by ${over}px at 360px`);
}

// 13b. share card: every page describes itself, not the home page
for (const path of ["/", "/pt/", "/fr/", "/security/", "/pt/seguranca/", "/fr/securite/", "/services/", "/pt/empresas/"]) {
  await page.goto(url(path), { waitUntil: "networkidle0" });
  const m = await page.evaluate(() => {
    const get = (k) => document.querySelector(`meta[property="${k}"], meta[name="${k}"]`)?.content;
    return { title: document.title, desc: get("description"), ogTitle: get("og:title"), ogDesc: get("og:description"), ogUrl: get("og:url"), ogImage: get("og:image"), twTitle: get("twitter:title"), canonical: document.querySelector("link[rel=canonical]")?.href };
  });
  if (!m.title || m.ogTitle !== m.title || m.twTitle !== m.title) fails.push(`${path} share title: ${m.ogTitle} / ${m.twTitle}, page title ${m.title}`);
  if (!m.desc || m.ogDesc !== m.desc) fails.push(`${path} og:description: ${m.ogDesc}`);
  if (!m.canonical || m.ogUrl !== m.canonical) fails.push(`${path} og:url ${m.ogUrl}, canonical ${m.canonical}`);
  const img = `/og-${/^\/(pt|fr)\//.exec(path)?.[1] ?? "en"}.png`;
  if (!m.ogImage?.endsWith(img) || !(await fetch(url(img))).ok) fails.push(`${path} og:image: ${m.ogImage}, expected ${img}`);
  if (m.desc.length > 160) fails.push(`${path} description: ${m.desc.length} characters (max 160)`);
}

// 14. CVs: the hero button offers the page's language, the locale's others
// sit beside it (French: English only), every PDF is served, and each old
// address (cv.pdf, cv-fr.pdf, cv-pt.pdf) redirects permanently to its new file
const CV = { en: "/assets/CV_Simon_Laborde_AI_Engineer_EN.pdf", fr: "/assets/CV_Simon_Laborde_Ingenieur_IA_FR.pdf", pt: "/assets/CV_Simon_Laborde_Engenheiro_IA_PT.pdf" };
for (const [path, main, others] of [
  ["/", CV.en, `${CV.fr},${CV.pt}`],
  ["/pt/", CV.pt, `${CV.en},${CV.fr}`],
  ["/fr/", CV.fr, CV.en],
]) {
  await page.goto(url(path), { waitUntil: "networkidle0" });
  const cv = await page.evaluate(() => ({
    button: document.querySelector(".origin__actions .btn--ghost")?.getAttribute("href"),
    others: [...document.querySelectorAll(".origin__cv-others a")].map((a) => a.getAttribute("href")),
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
