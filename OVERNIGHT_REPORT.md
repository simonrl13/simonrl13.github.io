# Overnight report, 2026-12-15: chat chronology, accessibility, metadata

**Branched from PR #112's branch (`cv-fix-five`, 4dba7ba), not from `main`.** #112 is still open, so this
PR targets `cv-fix-five` and shows only this work. Merge #112 first, then point this PR at `main`.

Nothing was merged or deployed, no dependency was added, and nothing was spent.

**Still to prove:** the chronology fix has only been checked offline. The probes that failed need paid
API calls, so they were not run.

## What changed

**1. Chat chronology** (6306fbf)
- The chat's facts listed the Journey and the Timeline in different orders. Both now run oldest first,
  and the B.Sc. (2020–2025) comes before freelance (2024–present).
- A new clarification tells the chat that the B.Sc. is never a step after freelance work.
- The probe judge's chronology rule now also covers studies placed after freelance. This makes the
  probe stricter.
- A new test fails if the two lists disagree again.

**2. Share cards** (c99b211)
- None of the 8 pages had `og:url`, and the 5 sub-pages shared the home page's title and description.
  Each page now has its own card, with the right locale.
- The smoke test checks this on all 8 pages. Two of its older checks (leftover TODO text in cards, number
  of controls on `/security/`) never actually ran; they do now, and pass.

**3. Accessibility and scrolling** (e66595e)
- Small copper text was below the 4.5:1 contrast minimum. It uses a new colour token, `--brass-text`.
  The main `--brass` colour is unchanged.
- The project dialog now has an accessible name, the layer diagram's label is translated (PT, FR), and the
  pipeline list contains only list items.
- The scroll handler reads the layout before writing to it, and the progress line uses `transform`
  instead of `width`.

## Results

| Check | Result |
|---|---|
| `npm test` | 32 of 32 pass |
| Lint, build | pass, run before every commit |
| Browser smoke test | pass on the final build |
| `npm run cv:check` | pass |
| Secret scan (pre-commit hook) | no leaks |
| Axe, 150 page states (pages, dialogs and chat; both themes; 375/768/1280 px) | 42 states with violations → **0** |
| Links, canonical, hreflang, titles, share images | no broken links; no metadata problems left |
| Chat probes | **not run** (paid API calls) |

LinkedIn answers the link checker with 999, its usual response to bots, so that link was not confirmed.

### Lighthouse (local build, median of 3 runs)

| Page | Mobile perf. before → after | Accessibility before → after | Mobile LCP before → after |
|---|---|---|---|
| `/` | 75 → 84 | 96 → 100 | 3.28 → 3.19 s |
| `/pt/` | 86 → 83 | 96 → 100 | 3.18 → 3.20 s |
| `/fr/` | 82 → 82 | 96 → 100 | 3.17 → 3.18 s |
| `/security/` | 94 → 95 | 100 → 100 | 2.87 → 2.86 s |
| `/pt/seguranca/` | 94 → 95 | 100 → 100 | 2.88 → 2.86 s |
| `/fr/securite/` | 95 → 95 | 100 → 100 | 2.87 → 2.86 s |
| `/services/` | 91 → 92 | 96 → 100 | 2.88 → 2.86 s |
| `/pt/empresas/` | 92 → 93 | 96 → 100 | 2.88 → 2.86 s |

- Accessibility is the same on mobile and desktop. Desktop performance, and Best Practices and SEO on
  both, were already 100 everywhere and still are. CLS is 0 everywhere.
- **Performance did not measurably improve.** The three home pages share the same code but moved in
  different directions (+9, −3, 0), so treat those changes as noise.

## Unfinished

- **Mobile LCP is still about 3 s.** It is mostly the hero text waiting on fonts and JavaScript. The font
  setup is deliberate (CLAUDE.md), so it was left alone.
- **Keyboard order:** focus makes one large upward jump on the home pages. Every stop has a visible focus
  ring, but the cause of the jump was not investigated.
- Axe could not decide the contrast of some text. Those cases were not checked by hand.
- No real phone or screen reader was used.

## Decisions for Simon

1. **Run the probes** (paid) before merging, to confirm the chronology fix.
2. **Approve the small visual changes:** the `--brass-text` colour, and the card dimension label and chat
   privacy note, which are no longer dimmed.
3. **Studies start date.** The brief says 2016–2025, but the site and chat start the B.Sc. in 2020.
   Nothing was added. Should the earlier studies appear?
4. **"Five projects"** in the Work intro (EN, PT, FR), but the carousel has seven cards. Copy not changed.
5. **The share image** says "Revision 2026.4" while the site says 2026.5, and it is in English for every
   language.
6. **Long meta descriptions** that search results may cut off: `/pt/empresas/` (249 characters),
   `/pt/seguranca/` (198), `/services/` (192), `/fr/securite/` (190). Copy not changed.
7. **The Scout demo ends on 2027-01-01,** and today is the planned reminder date for replacing it with
   the video. Not started.

## Unsure about

- Whether the chat will now always follow the order. The facts are consistent, but only a live run shows
  how the model answers.
- `SECURITY.md` was not changed: there is no new endpoint, dependency, data flow or header.
