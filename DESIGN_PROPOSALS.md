# Design proposals — three directions

Branch `overnight/2026-12-15-design-concepts`. Companion to `DESIGN_REVIEW.md`.

Each concept is built as an unlinked, `noindex` prototype on the site's real content bundle (so `/pt/…` and
`/fr/…` work too), with a home page and one project page (Scout):

| Concept | Home | Project page | Theme |
| --- | --- | --- | --- |
| A — The ledger | `/concepts/a/` | `/concepts/a/scout/` | drops the blueprint |
| B — Ask first | `/concepts/b/` | `/concepts/b/scout/` | drops the blueprint |
| C — The system drawing | `/concepts/c/` | `/concepts/c/scout/` | keeps the blueprint |

Index: `/concepts/`. Nothing links to these routes and they are not in the sitemap.

**Ground rules I held to**

- Every sentence about your work is read from `content/` — nothing was re-typed or reworded. Long case-study
  bodies are split at sentence ends for layout; the words are unchanged.
- New strings are interface labels only ("Case study", "Stack", "System layers", the concept index). They are
  English in every locale for now; they would move into `content/i18n` before shipping.
- **No new dependencies.** Motion is CSS only (plus one 15-line interval for B's typing field).
- Only `transform` and `opacity` animate. `prefers-reduced-motion` removes all of it, and the script verifies
  that nothing is still animating or left invisible.
- Production code is untouched: the prototypes live in `app/[locale]/concepts/`, plus one script and one
  `.gitignore` line.

---

## Concept A — The ledger

**One line:** the portfolio reads like an eval report — the claim, then the measured results, each next to
where you can check it.

**The wow moment (first 10 s).** No animation trick. The role line is the headline, at up to 62 px, in grey
with **"checked before they ship"** in black, underlined in green. Directly under it, before any scrolling
on a laptop, the first row of the ledger: `8,190` · `82.2%` · `19/20` in very large tabular figures with their
labels in mono beneath, a green check beside "Scout", and "Live demo, until 1 January 2027" as a chip. A
hiring manager's eye goes claim → number → source in one downward movement. What they remember is "the one
whose site was a results table" — and, a row later, "the one who printed *0.40* next to *0.88*".

**Home layout**

1. Top bar: name, four links (Work, Ask about my work, Journey, Contact).
2. Hero: name and role as a small mono line; the role line as the headline; a ruled strip with status,
   right to work, and the two buttons.
3. **The ledger** (Selected work): one full-width row per project, in three columns — identity (tag, title
   with check or dashed ring, status chip) · lead, stack and links · evidence. Evidence is whatever the card
   already carries: big figures for Scout, disease-ner-qlora and MedHelp; the verbatim terminal log for Contra
   and the Accenture work; nothing for NutriQuest and LABNOV, which makes the difference between measured and
   unmeasured work visible without commentary.
4. Ask about my work: a panel with the grounding control's title and body on the left ("Every answer is
   checked before you see it") and the assistant on the right, in the page.
5. Journey, Technical arsenal with certifications / training / languages, Contact.

**Project page.** A report: tag, title, status, lead; the three figures at up to 86 px between two rules;
then two columns — Outcome, links and the case study as numbered statements (one sentence per line, so "Two
pre-registered feature experiments are reported as negative results…" gets its own line) on the left; Role,
system layers and stack on the right; the assistant at the foot.

**Type and colour.** Inter 500/600 with tight tracking for headlines and figures (tabular numerals);
JetBrains Mono for labels; Fraunces is not used. Paper `#F4F2EC`, ink `#15171C`, secondary `#555B66`, one
signal green `#0A6B45` (checks, the claim's underline, link hover), amber `#8A5A00` for the dashed
"not released" ring. Dark version: `#101214` / `#ECEAE4` / green `#5FD39A`. Light is the default.

**Motion.** Almost none, on purpose. One 600 ms fade-and-rise for the hero (three elements, 60–140 ms apart);
ledger rows slide 16 px as they scroll in (CSS scroll-driven, transform only, no JavaScript; browsers without
it show static rows). Figures never count up — they appear already correct.

**The assistant.** A section of the page, not a floating button: a normal text field, the four suggested
questions as chips, answers in a two-column log (You / SL·AI). The guardrail explanation sits beside the
field, so the assistant is presented as *evidence* rather than as a widget.

**Risks**

- Performance: the lightest of the three. No map JSON, no rail, no canvas; the hero is text. LCP is the headline.
- Accessibility: passes the script at all three widths in both themes. Dense figure rows need care in
  translation (long French labels wrap under the figures; tested at 375 px in English only).
- Credibility: high, but it depends on the numbers staying true. The ledger makes a stale figure more
  visible than the carousel did.
- Brand: the largest break with the current identity. The OG image, favicon and CV header would need to follow.
- "Wow": it is typographic, not cinematic. Some visitors will read it as plain.

**Effort: M.** Layout and tokens are simple; most of the work is project pages with real URLs (routes,
hreflang, sitemap, three locales) and retiring the blueprint code.

---

## Concept B — Ask first

**One line:** the first thing on the site is a working, guarded AI assistant already typing the questions a
recruiter would ask.

**The wow moment (first 10 s).** The name in Fraunces at up to 168 px on warm black. To its right a card
labelled "ASK ABOUT MY WORK · Every answer is checked before you see it" with a large serif input that is
typing your four suggested questions itself, one after another, with a vermilion caret. Under it the same
questions as one-tap chips. Within ten seconds the visitor has either tapped one and is reading a grounded
answer about you — generated by the thing you say you build — or has understood that they could. What they
remember: "his portfolio answered my question."

**Home layout**

1. Minimal top bar: S·L mark, three links.
2. Hero, two columns under the name: left — role line, status, "Start a conversation" and CV as text links;
   right — the assistant card. Answers appear in the card in Fraunces, at reading size.
3. Selected work as an editorial index: each project is a row with the title very large (up to 70 px) on the
   left with its check or dashed ring, and tag, status, lead, readings and links on the right.
4. Journey, Technical arsenal, Contact — shared with concept A, in B's colours.

**Project page.** A long read: tag and status, the title at up to 102 px, the lead as a standfirst, the
three readings in large Fraunces figures. Then a narrow margin column (Role, Stack, System layers, links)
beside the article: the Outcome set as a pull quote, the body in three-sentence paragraphs at a 62-character
measure. The assistant returns at the foot.

**Type and colour.** Fraunces 300 at display sizes (the optical-size axis you already ship makes it elegant
when large), Inter for text, mono for labels. Ground `#131210`, cream `#F1EBDD`, secondary `#A9A295`, one
accent vermilion `#FF6B3D` (caret, dots, checks, link underlines). Light version: paper `#F6F1E7`, accent
`#B93C0A`. Dark is the default, as on the live site.

**Motion.** The typing field is the signature: 42 ms per character, a 1.9 s hold, then the next question.
It stops the moment there is a conversation, dims when the field has focus, and under reduced motion is the
static placeholder. Hero elements rise once (800 ms, 120 ms apart); index rows slide on scroll.

**The assistant.** It *is* the hero. Same endpoint, limits and notices as today; the privacy and accuracy
notes stay visible under the field rather than inside a dialog.

**Risks**

- **Dependency on a paid, rate-limited service for the first impression.** The cap is 200 answers a day and
  8 per visitor per 10 minutes; if the limiter or the API is down, the hero's main element answers with the
  fallback message. That is the correct fail-closed behaviour, but it is now the first thing a visitor sees.
  A day of unusual traffic (a post that gets shared) would exhaust the cap by mid-morning.
- Cost: more prominent means more questions. Worth watching the Anthropic workspace spend for a week.
- Many recruiters will not type. The chips and the index below carry them, but for those visitors the hero's
  right half is a form they skipped.
- Accessibility: the typing text is `aria-hidden` with a real `aria-label` on the input, so screen readers
  get a normal field. Passes the script in both themes.
- Performance: one small client component in the hero; the interval re-renders one `<span>`. No layout shift
  (the card's height is fixed by its content before any answer).
- Credibility: an AI front door can read as gimmick to a sceptical engineer. The "checked before you see it"
  line and the link to /security are what stop that; they must stay next to the field.
- The largest-type concept: long project titles ("Enterprise Billing Optimization") wrap to three lines.

**Effort: M.** The chat needs its logic lifted into a shared hook (the prototype copies it), and the hero
needs an answer state designed properly for long replies on phones.

---

## Concept C — The system drawing

**One line:** keep the blueprint, but make the drawing a drawing of your work — the hero diagrams the
assistant's own request path, guard by guard, and ends in the button that sends a real question through it.

**The wow moment (first 10 s).** The familiar sheet, name and role line. Under them a framed drawing titled
"LIVE QUERY CONSOLE": a brass trace draws left to right through six nodes — *Your question* → *Only this site
can call the assistant* → *Inputs are capped and checked first* → *Spending limits on the AI assistant* →
*Every answer is checked before you see it* → a solid button, **ASK ABOUT MY WORK**. After the trace lands
(≈0.8 s), a gold dot travels the path once (2.4 s) and the button pulses once as it arrives. The four guard
titles are the exact titles from /security, in the order `app/api/chat/route.ts` applies them, and each links
there. What a visitor remembers: "the diagram was the real system, and I could use it."

**Home layout**

1. Top bar instead of the left rail: mark, three links, theme toggle.
2. Hero: eyebrow, name, role line on the left; status, right to work and the two buttons on the right; the
   system drawing full width beneath.
3. **Work moves up to second**, as a vertical index: every project is a row with its exploded layer diagram
   (`IsoStack`, which spreads on hover) on the left and tag, title, status, lead, readings and links on the
   right. All seven are visible by scrolling down; no carousel.
4. The Lattes pipeline, Journey, Arsenal, Languages, Contact — the live components, unchanged.

**Project page.** The dialog's "full drawing" promoted to a sheet with its own URL: tag and title in the
section head with the lead beside it; the layer diagram, sticky, on the left with the status under it; on
the right the readings in large mono, a title-block-style record (Role / Outcome / Stack), the body in short
paragraphs, and the links.

**Type and colour.** Exactly today's: Fraunces, Inter, JetBrains Mono; blueprint and whiteprint tokens. The
only colour change is corrective — small labels that were brass on a surface (below 4.5:1) become paper.

**Motion.** The map's ≈14 s draft is replaced by ≈3.5 s that explains something: trace, nodes, one signal
pass, one pulse. Layer diagrams explode on row hover (pointer devices only). Everything else is the live
site's existing reveal logic. On phones the flow stands vertical and the signal is omitted.

**The assistant.** The existing dialog, unchanged — but introduced by the drawing, so the launcher is no
longer the only way in and the visitor knows what stands behind it before opening it.

**Risks**

- Performance: better than today (no map JSON, no Web Animations timeline, no rail). The flow is HTML and CSS.
- Accessibility: the drawing is a real ordered list with links, not an image. Passes the script in both
  themes *after* the inherited contrast and touch-target fixes listed in `DESIGN_REVIEW.md`.
- It is the most text-heavy hero: six node titles under a caption. At 768–900 px the flow becomes a vertical
  spine and pushes Work further down.
- It keeps the theme's cost: grid, frame and mono labels still compete with content, and the structure
  (rows instead of cards) is the real improvement, not the look.
- Losing the map loses a piece people may already associate with you; it could live on the Contact section
  or the 404 page instead.
- Smallest "wow" for someone who has not seen the current site; largest continuity for someone who has.

**Effort: S–M.** Mostly reuse. The work is the row layout, project routes, and deleting the map, rail and carousel.

---

## Side by side

| | A — Ledger | B — Ask first | C — System drawing |
| --- | --- | --- | --- |
| Remembered as | "the results table" | "the site that answered me" | "the blueprint of a real system" |
| Best for | hiring managers | freelance clients, curious visitors | visitors who liked the current site |
| Evidence above the fold (1440 px) | claim + first three figures | claim + live assistant | claim + guard path |
| Evidence above the fold (375 px) | claim, status, buttons | name, claim, status | name, claim, status |
| Depends on the API for first impression | no | **yes** | no |
| Break with current identity | large | large | small |
| JavaScript added to the home page | none (assistant section only) | small | less than today |
| Effort | M | M | S–M |

---

## Recommendation — A as the base, with one idea each from B and C

**Ship the ledger (A), put B's assistant on the second screen, and keep C's guard-path drawing as the one
illustration.**

Why A is the base:

- Your claim is "checked before they ship", and A is the only concept where the *design itself* behaves that
  way: claim, figure, source. It does not need an animation or a working API to make its point, so it cannot
  fail in front of a recruiter.
- It suits what your content is actually strong at. The honest qualifiers ("no gain over a linear baseline",
  "deployed to AWS once, then torn down") read as rigour in a report and as hedging in a glossy layout.
- It is the fastest and the most robust across three languages and two themes.
- EU hiring managers screening many candidates scan; A is built for scanning.

What to take from B: the in-page assistant with the self-typing questions — but as the **second** section,
not the hero, so a day at the rate limit never breaks the first impression. It replaces A's plainer field.

What to take from C: the six-node guard path, redrawn in A's ink and green, as the left half of the Ask
section (in place of the paragraph). It is the best single explanation of your work on any of the three
pages, and it keeps a thread of the "drawing" identity. `IsoStack` can likewise stay on project pages.

What I would not carry over: the map, the rail, the title block, the carousel, count-ups, and B's
display-size name (it costs the claim its top position).

If you would rather not change identity now, **C alone is a sound smaller step**: it fixes the structural
problems (work first, rows not carousel, project URLs, a hero about the work) for the least effort, and A
remains possible later because both need the same project routes.

### Migration plan

Each step is one PR through the normal gates. Steps 1–3 improve the live site on their own and commit you to
nothing.

1. **Fix what is broken today** — the contrast and touch-target items in `DESIGN_REVIEW.md`, and the
   "Five projects" intro (your wording). Small, CSS and copy only.
2. **Project pages with real URLs** on the *current* design: `/work/scout/` and localized slugs in
   `content/i18n/routes.ts`, `generateStaticParams`, hreflang, sitemap, a link from each card; the dialog
   stays as progressive enhancement or is removed. Move the three new labels into `content/i18n` (EN / PT /
   FR). Add the pages to `scripts/smoke.mjs`. Note: `content/i18n/**` is a chat-relevant path, so this push
   triggers the full probes run.
3. **One chat hook.** Extract the send logic from `ChatConsole` into `useChat`, used by the dialog and by a
   new in-page component (the prototype's `InlineChat`, which currently copies it). No visual change.
   Update SECURITY.md only if the surface changes (it should not: same endpoint, same limits).
4. **Tokens.** Add the new palette as a second token set in `globals.css` under a root class, both themes,
   with contrast checked by the script. Decide the theme default (A is light-first; the live site is
   dark-first) and update `site.themeColor` and `ThemeToggle`'s default together.
5. **New home on its own unlinked route:** build the hero + ledger + Ask section + restyled
   Journey / Arsenal / Contact at `/concepts/next/` from the prototype, reading the same bundle. Check at
   375 / 768 / 1280 px, both themes, three locales (French labels are the longest). Measure LCP and CLS
   against today's with the same throttling.
6. **Swap.** Point `app/[locale]/page.tsx` at the new home. Restyle `/security` and `/services` (they use
   `.subpage`, `.legend`, `.offer` — mostly token changes). Update the 404 copy ("Off the drawing").
7. **Remove the old world** in its own PR, so it is easy to revert: `MapDraft`, `SheetFrame`, the rail in
   `SiteChrome`, `WorkCarousel` and its morph, `RevealController`'s count-up, `content/geo.ts`, `public/map/`,
   `scripts/gen-map.mjs` and its three devDependencies, and the matching CSS (about half of `globals.css`).
   Update `scripts/smoke.mjs`, `scripts/shots.mjs`, `geo.test.mjs` and the "Features live" and "Gotchas"
   sections of CLAUDE.md.
8. **Identity follow-through:** `og.png` (`scripts/gen-assets.mjs`), favicon, footer line ("on the schematic
   identity…"), and — your call — the CV header styling.
9. **After launch:** run the probes by hand, watch assistant spend for a week (it will be more visible), and
   delete `app/[locale]/concepts/`.

One date to keep in mind: the Scout demo ends on **2027-01-01** and its replacement PR (demo → video) is due
before then. It touches the same card content, so do it before step 2 or fold the two together.

---

## Prototype notes

- Run: `npm run build && npm run start`, then open `/concepts/`.
- Checks and screenshots: `node scripts/concept-shots.mjs http://localhost:3000 overnight-screenshots`
  (one `<h1>`, heading order, accessible names, horizontal overflow, 44 px touch targets, WCAG AA contrast
  in both themes, and nothing animating or invisible under reduced motion). Last run: 27 of 27 passed; the
  log is `overnight-screenshots/checks.log`.
- Not built: the video player on project pages (`VideoFacade` is private to `WorkCarousel`), a language
  switcher on the concept routes, and translated interface labels.
- The assistant in the prototypes calls the real `/api/chat/`. Without `ANTHROPIC_API_KEY` locally it shows
  the "not configured" message; on a preview deployment it answers only if the preview's origin is in
  `ALLOWED_ORIGINS`.
- Simplifications are marked `ponytail:` in the code (the copied chat logic, the grounding item found by
  position, the C button that clicks the existing launcher).

### Screenshots (local, not committed — `overnight-screenshots/`, 34 MB)

For each of `a-home`, `a-project`, `b-home`, `b-project`, `c-home`, `c-project` and `current-home`:

- `<name>-desktop-fold.png`, `<name>-desktop-full.png` (1440 × 900)
- `<name>-tablet-fold.png`, `<name>-tablet-full.png` (768 × 1024)
- `<name>-mobile-fold.png`, `<name>-mobile-full.png` (375 × 812; fold at 2×)

Other theme, desktop fold: `a-home-desktop-fold-dark.png`, `b-home-desktop-fold-light.png`,
`c-home-desktop-fold-light.png`.
