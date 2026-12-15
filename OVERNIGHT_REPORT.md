# Overnight report, 2026-12-15: chat chronology, accessibility, metadata

**Built on PR #112's branch; rebased onto `main` once #112 was merged** (merge commit a8f4233), so this PR
targets `main`. Commit hashes in this report are from before that rebase.

No dependency was added. The overnight run spent nothing; the probes run afterwards, with Simon's approval,
used paid API calls (the amount was not measured).

**Updated the same day** with Simon's decisions (section 4 below) and the probe results: the chronology
fix is now confirmed by live answers. The suite scored 31 of 33. A second round of decisions is in section 5.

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

**4. Simon's decisions, applied** (5b53ab5)
- **Studies:** Computer Science at UFCG, 2016–2018, not completed, is in the Journey (EN, PT, FR) and the
  chat facts, as on the CV. The chat is told never to present it as a degree he holds.
- **Work intro:** "Selected projects" (PT "Projetos selecionados", FR "Projets sélectionnés") replaces
  "Five projects, five problems".
- **Share image:** one per language (`og-en.png`, `og-pt.png`, `og-fr.png`), showing revision 2026.5. The
  generator now reads the revision from the title block. The old `/og.png` is gone.
- **Meta descriptions:** all are 160 characters or fewer, and the smoke test fails above that.
- **Colours:** `--brass-text` and the undimmed labels are approved and unchanged.

**5. Second round of decisions**
- **Removed-project probe:** a technology now fails the probe only when the answer gives it to a project that
  doesn't use it, so "LABNOV, built with Next.js" passes. The first rerun scored 4 of 5: one correct answer said
  "I don't have any record of…", a wording the rule didn't know. With that added, 5 of 5 passed. Unit tests
  cover both cases, and the probe now prints why it failed.
- **Scout, demo offline:** if the demo doesn't answer, the card and dialog say "Demo offline", the demo link
  goes away, and a real logged run appears: one question and answer from the 10 November 2026 check of the
  deployed demo, word for word, linked to the public log. The demo is still live and linked.
- **How it checks:** a new endpoint, `GET /api/scout-status`, asks the demo's `/health` from the server and
  shares one answer for 5 minutes (1 when down). It reads no input. `SECURITY.md` and `/security` describe it.
- **Scout, video slot:** a placeholder strip in the dialog until the walkthrough is recorded. The existing
  25-second video stays.

## Results

| Check | Result |
|---|---|
| `npm test` | 33 of 33 pass |
| Lint, build | pass, run before every commit |
| Browser smoke test | pass, including Scout with the demo up and down |
| Scout dialog at 375, 768 and 1280 px | looked at in dark and light; no sideways scrolling |
| `npm run cv:check` | pass |
| Secret scan (pre-commit hook) | no leaks |
| Axe, 150 page states (pages, dialogs and chat; both themes; 375/768/1280 px) | 42 states with violations → **0** |
| Links, canonical, hreflang, titles, share images | no broken links; no metadata problems left |
| Chat probes, full suite against the local build of 5b53ab5 | **31 of 33** (no infrastructure errors) |

LinkedIn answers the link checker with 999, its usual response to bots, so that link was not confirmed.

### Chat probes

- **Chronology: passed.** Asked separately for his full history in English and Portuguese, the chat also
  listed everything oldest first, from UFCG to freelance. Asked about a UFCG degree, it said he does not
  hold one.
- **MedHelp: failed once.** The chat gave its safe "ask Simon directly" reply instead of an answer. The same
  question was then answered correctly 5 times out of 5. Earlier runs had the same kind of one-off.
- **Removed project: failed** (since fixed, section 5). The chat said it had no information and
  invented nothing. The likely cause is the probe's own rule: it treats "Next.js" as an invented detail, and
  the chat used the word, correctly, about LABNOV.

The date on `/security` is unchanged, because it only moves after a full pass.

### Lighthouse (local build, median of 3 runs, before section 4)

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

## Still to do

- **Record the Scout walkthrough.** The demo ends on 2027-01-01. From then on the offline example shows by
  itself, but the copy that says "live until 1 January 2027", the chat facts and the CV link need their own change.

## Unsure about

- The probes ran against a local build, not the deployed site. Merging to `main` starts the production run.
- Sites that already cached the old share image may show it until they fetch the page again.
- The demo's `/health` answers without touching its database, so a database failure alone would not trigger
  the offline example.
