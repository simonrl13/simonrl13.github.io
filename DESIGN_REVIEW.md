# Design review — simonlaborde.com as it stands

Reviewed 2026-12-15 on branch `overnight/2026-12-15-design-concepts` (PR #112's head, `4dba7ba`),
from a production build at 1440 px, 768 px and 375 px. Screenshots: `overnight-screenshots/current-home-*.png`
(local only, not committed). Lens: the `emil-design-eng` skill, plus the baseline rules in the global CLAUDE.md.

The question this review answers: **what does a hiring manager or a small-business client know about you
after ten seconds, and is it the thing you most want them to know?**

## The short version

The site is well made and unusually honest, but its strongest material arrives late. Your differentiator is
in the role line — AI features that are *checked before they ship* — and the proof is a set of hard,
carefully qualified numbers and a live, guarded assistant. Today a visitor's first ten seconds go to a
blueprint, a map and a title block. The first measured result is about 3,700 px down the desktop page,
inside a carousel that shows two of seven projects. The assistant, which is the proof running live, is a
small button in the corner.

The blueprint theme is distinctive and executed with real care. Its weakness is what it illustrates: where
you are and where you are going, not what you build.

## First impression (0–10 s)

| What happens | Verdict |
| --- | --- |
| Name, role line with "checked before they ship" in brass | **Works.** The sentence is the best thing on the page. Keep it verbatim in any redesign. |
| Map drafts itself for ≈14 s on wide screens (≈6 s on phones) | Beautiful, but it is the page's largest motion budget and it tells a geography story. The ten-second window ends before the drawing does. |
| Nine separate text blocks sit above the two buttons (eyebrow, role, name, role line, thesis, status label, two status lines, right to work) | Too many voices at the same volume. The thesis line repeats the role line more vaguely; the status is said twice in different words. |
| Title block (Drawn by, Origin, Bearing, Revision, Sheet, Scale) and the dimension line "SHEET 1 / 1 — SCALE 1:1" | Charming, but six labelled facts of which none is about your work. It reads as decoration to a recruiter scanning for evidence. |
| No number, no project name and no link to proof above the fold | **The main gap.** `8,190`, `82.2%`, `19/20`, `0.40 → 0.88`, `79 tests` exist and are verified; none is visible until the fourth section. |
| "ASK ABOUT MY WORK" launcher, bottom right | The site's best demonstration is the smallest thing on screen, and on a 375 px phone it shrinks to "ASK" and sits on top of body text. |

## Hierarchy and structure

- **Section order is Origin → Journey → Arsenal → Work → Pipeline → Languages → Contact.** Work is fourth.
  For both audiences the order of interest is the reverse: what did you build, can I check it, then who are you.
- **The Work carousel hides most of the work.** At 1440 px two cards are visible and a third is cut off; the
  other four need horizontal scrolling, which many visitors never do. Each card also carries seven kinds of
  information (tag, status, title, layer diagram, lead, readings, links, button), so the readings — the part
  that persuades — are one-seventh of the card.
- **Case studies have no address.** They live in a dialog, so you cannot send a recruiter a link to the Scout
  case study, a search engine cannot index it, and the browser's back button does not close it.
- **Case-study bodies are one paragraph.** Scout's is 224 words in a single block. The content is
  excellent (the negative results are the most credible sentences on the site) but nobody will find them.
- **Journey comes before any proof**, and the 2018–2020 game-development entry has the same visual weight as
  the freelance work.
- **Arsenal is a tag wall** despite the "legend, not a tag cloud" intro: the AI / LLM row is 17 items long.

## Typography

- Fraunces for display, Inter for text, JetBrains Mono for labels is a good trio and should survive.
- Mono uppercase with wide tracking is used for eyebrows, tags, status, labels, the launcher and the title
  block. Used that often it stops signalling "label" and becomes texture.
- Body text is 17 px in a cool grey-blue on navy. It passes contrast, but with the grid behind it long
  paragraphs feel dimmer than they measure.
- The readings in the cards are set in brass mono at about 1.4 rem: the most important figures on the site
  are smaller than the section headings.
- `font-display: optional` on Inter is a sound CLS decision, but in a cold-cache headless load the home page
  rendered its body text in the Arial fallback. A first-time visitor on a slow connection may never see Inter
  on their first view.

## Motion

- Craft is high and reduced motion is honoured. Easing is a single strong ease-out, and press feedback is consistent.
- The budget is spent on atmosphere: rail draw-in, node pops, hero dimension lines, map, signature, AS-BUILT
  stamp, section connectors, meters, count-ups, the inspection pass, the card-to-sheet morph. Each is
  defensible; together they make the page feel like it is performing before it informs.
- Count-up on the vitals briefly shows numbers that are not the result. For a site whose claim is accuracy,
  figures should appear already correct.
- Nothing in the motion explains *how you work* (a check, a gate, a retry). That is the motion worth paying for.

## Mobile (375 px)

- The fold shows the name, the role line and the thesis. No button, no project and no number is visible; the
  primary button is about two screens down.
- The header holds five controls (mark, three language buttons, theme, menu) in one row; it works, but it is
  the densest part of the screen.
- The floating "ASK" button overlaps the right-to-work paragraph while scrolling.
- The carousel becomes a one-card-at-a-time swipe: seven swipes to see the work.

## What feels generic

Less than on most portfolios, to be fair. What is generic is structural rather than visual:

- Journey / Skills / Projects / Languages / Contact is the default portfolio outline.
- A skills grid with icons.
- A floating chat bubble in the bottom-right corner — visually the same affordance as every support widget,
  which undersells an assistant that has a grounding check, spend caps and injection probes behind it.
- "I bridge the gap between complex systems and the people who depend on them" could be on anyone's site.
  The role line above it could only be on yours.

## Measured problems (accessibility)

Found while building concept C, which reuses the live components, by `scripts/concept-shots.mjs`
(WCAG AA contrast and 44 px touch targets). These exist on the live site today and are worth one small PR
regardless of any redesign:

| Where | Problem |
| --- | --- |
| `.pipeline__meta dt` (Problem / Approach / Result) | brass on surface, 4.15:1 (needs 4.5) |
| Languages level label (`.meter__name .mono`, "native", "C2"…) | 4.27:1 dark, 4.15:1 light |
| Pipeline gate title and "manual step" tag, whiteprint theme | 4.39:1 |
| `.nav__mark` (S·L) | 30 px tall touch target |
| `.theme-toggle` | 34 px |
| `.subnav__back` on sub-pages | 24 px |
| `.chat-launcher` at tablet width | 39 px |
| Contact links (email, GitHub, LinkedIn) | 29 px |

## A copy inconsistency (not changed — yours to decide)

`ui.work.intro` says "Five projects, five problems" (EN, and the PT and FR equivalents) but the carousel now
has **seven** projects. I did not edit it; the prototypes simply leave that line out.

## What already works and should survive

1. **The role line**, exactly as written, and the precision of every claim ("deployed to AWS once, then torn
   down"; "no gain over a linear baseline"). That honesty is the brand.
2. **The assistant and its guardrails**, and the /security page that explains them. Most portfolios cannot show this at all.
3. **The readings** on the cards — real figures with their qualifiers attached.
4. **Check = shipped, dashed ring = not publicly released**, driven by data rather than by a string.
5. **The exploded layer diagrams** (`IsoStack`): the one blueprint element that describes the work itself.
6. **The Lattes pipeline flow**: a diagram of a real system with its one manual step marked. This is the
   pattern the hero should have used.
7. **Engineering discipline**: no third-party requests, self-hosted fonts, strict CSP, three languages with
   checked numbers, reduced-motion support, CLS-safe fonts. Any new design must keep all of it.
8. **Two themes** and the 1 px press feedback.

## What this implies for the redesign

- Lead with the claim and put evidence directly under it.
- Give every project a URL.
- Move the assistant from a corner button into the page.
- Spend motion on checks and gates, not on atmosphere.
- If the blueprint stays, it should draw your systems, not your location.

The three concepts in `DESIGN_PROPOSALS.md` each take these points in a different direction.
