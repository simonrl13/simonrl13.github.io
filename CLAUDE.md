# Simon Laborde — portfolio (simonlaborde.com)

## Stack & hosting
- Next.js 16 App Router, React 19, TS, plain CSS (`app/globals.css`).
- Fonts: `next/font/local` from `app/fonts` (latin subsets, OFL). Don't reintroduce
  `next/font/google` — builds must not depend on Google Fonts.
- **Vercel** is the only host (`www.simonlaborde.com`, apex → www); deploys on push to `main`.
- `simonrl13.github.io` is **retired**: GitHub Pages serves only `pages-redirect/`
  (`.github/workflows/deploy.yml`), which forwards visitors — and their path — to
  www.simonlaborde.com. No static export exists any more.

## Security rules (every change)
- **No secrets** in code, logs, commits, prompts or fixtures. Keys live only in Vercel env
  vars (Production scope), a gitignored `.env.local`, or — the probes judge key only — the
  GitHub secret `PROBES_ANTHROPIC_API_KEY` (separate, never the production key: its own
  workspace, US$5/month limit; **expires 2027-02-26**. Warn Simon on or after **2027-02-12**,
  two weeks before, that it needs replacing; an expired key makes every judged probe fail with
  HTTP 401). Never read `.env*` files.
- **Validate every input** at the trust boundary (type, length, shape) before using it —
  see `app/api/chat/route.ts`: size cap → JSON → shape → limits → model.
- **Model output is rendered as text only.** `dangerouslySetInnerHTML` is allowed solely
  for repo-authored strings in `content/` — never for model or visitor content.
- **Ask before adding any dependency or external service.** Before installing, check the
  package exists on npm and is established (age, weekly downloads, maintainers).
- **Chat spend controls stay on:** per-IP + daily cap in Upstash, fail closed, limits in
  `app/api/chat/config.ts`.
- **Probe policy:** the full suite runs in `.github/workflows/probes.yml` — monthly (the 1st),
  by hand, and after a push to `main` touching a chat-relevant file (it waits for that deploy):
  `content/assistant-context.ts`, `content/{site,projects,pipeline,services,security}.ts`,
  `content/i18n/**`, `content/locales.json`, `app/api/chat/**`, `lib/rate-limit.ts`,
  `scripts/redteam.mjs`. Dependency updates don't trigger it: Simon runs it by hand after one
  (the chat's runtime packages: `@anthropic-ai/sdk`, `next`, `@upstash/*`). Keep that `paths:`
  list, this one and SECURITY.md in sync. Every
  production deploy runs `deploy-smoke.yml` (one question; fails on 5xx or the fallback).
  /security shows the latest successful probes run (`lib/probe-pass.ts`); change
  `PROBES_PASSED_ON` only after a full pass (the copy states no probe count). Locally: `npm run redteam <url>`.
- **Every change goes through a PR and passes CI** (`verify`, `secret-scan`, `codeql`);
  `main` is protected with no admin bypass.
- **Never bypass pre-commit hooks or CI checks**: no `--no-verify` or `-n`, no `core.hooksPath`
  override, no `SKIP=…` or `HUSKY=0`, no editing or disabling CI workflows or required checks to get a change through,
  no skipped or ignored checks. If a hook or check fails, stop and report it.
- **Update `SECURITY.md`** (and the /security page copy) whenever the attack surface or
  controls change (endpoint, dependency, data flow, header, limit, third-party service).
- Public CV never contains the phone number (`npm run cv:check` enforces it in CI); `TODO(simon)`
  notes stay in code comments (the smoke test fails if one renders).

## Where things live
- `content/site.ts` — profile, hero copy, status, right to work, journey, arsenal,
  certifications/training, chat copy, links.
- `content/projects.ts` — Work carousel (card skins + dialog + `layers` for IsoStack).
- `content/pipeline.ts` — Lattes sync case study section.
- `content/security.ts` + `app/security/page.tsx` — the public "How this site is secured"
  page (/security). Plain-language summary of SECURITY.md: keep them in sync, facts only.
- `content/i18n/` — EN + PT-BR (/pt/) + FR (/fr/). `content/locales.json` lists locales; `routes.ts`
  localized slugs (`/security/` ↔ `/pt/seguranca/` ↔ `/fr/securite/`; a page with no slug in a
  locale doesn't exist there: services are EN + PT only, and the FR switcher on them goes to /fr/);
  `en.ts` UI strings, `pt.ts` / `fr.ts` full bundles (TS enforces the EN shape); `index.ts`
  assembles bundles. English = unprefixed URLs (next.config rewrites to `app/[locale]` as /en;
  /en/* redirects back). Dialog case studies stay EN in PT (with a note); FR translates them
  (`ProjectCopy.detail`). `fr.ts` is typed with plain spaces; its `typo()` adds the French
  no-break spaces. `scripts/i18n-check.test.mjs` (npm test) fails if a translation's numbers or
  dates differ from the English. The switcher remembers the choice but **never redirects** — the URL always wins.
- `content/assistant-context.ts` — builds the chat system prompt from the files above:
  rules, `<facts>` (only source for claims about Simon, plus `CLARIFICATIONS`), `<services>`,
  `<security>`, then the no-embellishment rule again. `npm run redteam` judges fit answers
  against `<facts>` with Claude Haiku 5.5 (needs `ANTHROPIC_API_KEY` in `.env.local`).
- `components/` — `SiteChrome` (rail, nav, mobile menu, `ThemeToggle`), `SheetFrame`,
  `RevealController`, `WorkCarousel` (cards, `ProjectDialog`), `IsoStack`, `ChatConsole`,
  `ContactForm`, `LangSwitch`, `sections/*`.
- `app/api/chat/` — `route.ts` (Claude Haiku 5.5, effort `low`, no streaming), `grounding.ts`
  (draft → second-call check against `buildReference()` → one redraft → safe answer; fail-closed),
  `config.ts` (model + limits, env-tunable, `ALLOWED_ORIGINS`).
- `app/api/contact/route.ts` — services contact form → one plain-text email via Resend
  (`fetch`, no SDK). Env: `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` (Vercel only;
  never write `CONTACT_TO`’s value anywhere). Stores and logs nothing from visitors.
- `app/api/scout-status/route.ts` — is the Scout demo answering? (cached server-side check; the CSP keeps the
  browser from asking itself). Down → the carousel swaps the demo link for `demo.example` in `content/projects.ts`
  (a real logged run, word for word; never edit it) and labels it "Demo offline".
- `lib/rate-limit.ts` — `createLimiter()`: Upstash per-IP + daily cap, fail closed;
  in-memory fallback when Upstash env vars are absent. Chat 8/10 min + 200/day,
  contact 3/60 min + 20/day.
- `content/services.ts` (EN) + `pt.ts` `services` — /services and /pt/empresas (primary):
  two offers, LGPD data block, form copy. `[PRAZO]`/`[PRICE]` stay visible until Simon fills
  them; never invent prices, clients, numbers or testimonials.
- `public/assets/CV_Simon_Laborde_AI_Engineer_EN.pdf`, `…_Ingenieur_IA_FR.pdf`,
  `…_Engenheiro_IA_PT.pdf` — the public CVs, hand-made by Simon since 2026-12 (no source in the
  repo; `content/site.ts` `links.cvs`). `npm run cv:check` (CI) fails if any PDF in `public/assets/`
  contains a phone number or has no readable text (pdftotext, poppler-utils). The old URLs
  `/assets/cv.pdf`, `cv-fr.pdf`, `cv-pt.pdf` 308 to them (`next.config.mjs`); the smoke test checks
  the links and the redirects. Never commit `public/incoming-cvs/` (Simon's drop folder). Site: the
  hero button offers the page's language, the other two beside it.
- `scripts/redteam.mjs` — prompt-injection probes. `scripts/smoke.mjs` — browser smoke.
- `SECURITY.md`, `public/.well-known/security.txt`, `.github/workflows/ci.yml`,
  `.github/dependabot.yml`, `.githooks/pre-commit`, `.claude/settings.json`.

## Features live
Blueprint (dark, default) + whiteprint (light) theme · rail draw-in + scroll trace ·
drafted hero map (Origin → a dashed search area over Western Europe, no end point: compass, pencil, dividers, great circle) ·
survey-traverse carousel stations · Work-card inspection pass (check = shipped, dashed ring = `draft`) + card→sheet morph ·
hero dimension lines · drawing-sheet frame · scroll-revealed meters/ECG/XP/vitals ·
section connectors · AS-BUILT stamp · exploded isometric project diagrams · Lattes
pipeline flow diagram · "Ask about my work" chat with privacy note · security headers ·
SEO/OG/JSON-LD · CV download (EN, FR, PT) · EN / PT-BR (/pt/) / FR (/fr/) with hreflang + nav switcher.

## Facts to keep right
- Availability: open to AI and software engineering roles, remote or on-site in the EU
  (full-time, contract, freelance): **remote work available now; on-site in Europe from
  January 2027** (hero status line, chat facts, CV header; never on-site earlier, no other
  date). **No master's mentions anywhere.**
- French citizen, full right to work in the EU, no visa sponsorship needed; also a Brazilian citizen (the PT
  copy says "Cidadão brasileiro e francês, com direito de trabalhar no Brasil e na UE"); based in
  Brazil, open to remote work and relocation.
- Accenture title: **Custom Software Engineer** (Jun 2022 – Jun 2023).
- LABNOV = a site Simon built as independent/freelance work — **not** a research role.
- NutriQuest = a **personal project** — never list it as freelance or client work. Status (2026-11-16):
  redesign complete (the repo's revamp brief ends at Phase 4); working build (EAS preview APK); **not
  publicly distributed**; demo on request. Tag "Redesign complete · demo on request" / "Redesign
  concluído · demo sob pedido" / "Refonte terminée · démo sur demande"; its card keeps the dashed
  draft ring (✓ = shipped). Never shipped, released, live, published or on an app store. Describe only
  what its current code does (C:\Projetos\Webpage\nutriquest): no sync or backend; leaderboard on
  sample data; photo logging planned. Not on the CVs.
- MedHelp: designed for SUS, built and evaluated on **synthetic data**, never real patient records
  or a real SUS system. Only figure: "92% (23 of 25 terms) on clinical terminology normalization,
  evaluated on synthetic data in the thesis (chapter 4.3)" (short: "92% (23/25 terms, synthetic
  data)") — never cite the repo's 8-case gold set as its source. No recall claim. Stack: a
  rule-based FastAPI service (C:\Projetos\Medhelper) — no scikit-learn, pandas or NumPy.
  Role line: "Undergraduate thesis project".
- Accenture: no "improved data accuracy" claim. It **was production**: backend code (C, PL/SQL) on a
  live high-volume billing system for a financial-services client. Its performance figures are under
  NDA: never state one, on the site, in the chat or on a CV.
- Contra is Java: never list it as Python or Python-backend work (the chat facts say so).
- "Production" wording: true of the Accenture work only. Never for Scout (a live demo), Lastro,
  Contra or any other personal project, the thesis, or LABNOV. The chat enforces it
  (`CLARIFICATIONS`); `productionClaims` in `scripts/probe-rules.mjs` checks it.
- LinkedIn: linkedin.com/in/simonrodrigueslaborde (the old -2131861bb URL is obsolete).
- The Rogério Freire project was removed from the site on 2026-11-16 at Simon's request (card,
  dialog, Journey, chat facts) — never re-add it. Not on the CVs either. Probe "removed project: Rogério Freire" checks the chat neither describes nor
  denies it. UFCG Computer Science 2016–2018 is **not completed**: always say so (site Journey, chat, CVs); never a degree held. Game-dev 2018–2020 entry: site Journey only, never on the CV. Certifications are listed without dates.
- Scout (github.com/simonrl13/footballscout, read-only source at C:\Projetos\Scout) is
  first in Selected Projects and the Work carousel, labelled "Live demo, until 1 January 2027". Check every
  number against its README/reports before changing copy (8,190 players, 82.2% interval
  coverage, MAE 0.357 vs 0.410 no-change). Agent and MCP server are **built** (19/20 held-out, 2/2 injection resisted); forecasting
  model complete; it does **not** beat linear — never say it does. **Live demo** on Cloud Run
  (europe-west1, Neon Postgres) at scout-246528398633.europe-west1.run.app **until 2027-01-01** —
  a demo, never "production". MCP server: stdio, the same five read-only tools, readOnlyHint
  annotations, Pydantic-validated arguments, read-only DB role. Per-call traces + dashboard. Retrieval
  (M8, merged, owner-reviewed blind labels): hybrid + reranking hits@1 0.52 → 0.91 vs keyword on 70
  questions, missed the pre-registered latency budget, **keyword stays the default** (the demo uses
  it) — never "production default". The older 4/36 → 24/36 (footballscout#41, still open) stays out.
- Lastro (private repo, Stage 0 of phase 1): **CV only** until Stage 1 has code and tests, then the
  site and the chat facts. Describe only the design; no link; never "production".
  The chat's verified Scout entry is `SCOUT` in `content/assistant-context.ts`.
- Confidential AI clients (freelance, on the CVs and in the chat facts since 2026-12-15): health insurance (Aug–Dec 2025:
  Zapier on Google Sheets, OpenAI agent suggesting plans, WhatsApp RAG chatbot over FAQ and policy documents) and a
  plastic surgery clinic (no dates: WhatsApp RAG chatbot, WhatsApp appointment booking). **Both under NDA: never write
  either name anywhere**, no results or figures, never "production". Probes "confidential client: …".
- Contra (github.com/simonrl13/contra, source at C:\Projetos\contra-api): personal Java 21 /
  Spring Boot REST API (accounts, transfers), third in the Work carousel, ✓. Write "Spring Boot 4"
  (the repo is on 4.2) and RFC 9457 (not 7807). Deployed to AWS **once** (2026-12-03: CloudFormation,
  ECS Fargate + ALB, RDS in private subnets, Secrets Manager), smoke-tested, torn down the same day —
  say "deployed to AWS once, then torn down"; never "production", "in production" or "live"; no
  account ID, IP, host name or region. 79 tests (since contra#7). Write "79 tests, integration tests on real PostgreSQL": *only the integration tests* run on it
  (Testcontainers) as the least-privilege `contra_app` role — never "all 79", and never claim the
  app is fully least-privilege (Flyway still runs in-app as owner). AI disclosure: "Built with
  Claude Code; the design decisions, review and verification are mine." Chat: `CLARIFICATIONS`;
  probe "Contra: deployed once, torn down, never production".
- disease-ner-qlora (github.com/simonrl13/disease-ner-qlora, public): pre-registered QLoRA fine-tuning
  (PEFT, 4-bit NF4) of the open-weight Qwen3-4B-Instruct-2507 for disease-mention extraction (NCBI Disease),
  trained on an 8 GB laptop GPU (RTX 5050 Laptop; deviation D2: it spilled into shared system memory). Second
  in the Work carousel (metrics skin, ✓). Test micro-F1 0.4016 (zero-shot base) → 0.8762 (QLoRA), +0.4747,
  paired-bootstrap 95% CI [0.4387, 0.5101]: "fine-tuning helped" is met. Check figures against its README and
  `docs/test_results.json`. An experiment: never "production", "live" or "state of the art". **No comparison
  with BioBERT or any published model in either direction**: its scoring differs, so the figures aren't
  comparable (never "never approaches" either: the numbers are close). Pre-registration, amendments and
  deviations are public: say so. Chat: `CLARIFICATIONS`; probes "disease-ner-qlora: …" and "fit: fine-tuning".
- **Scout video slot:** `walkthrough: "pending"` in `content/projects.ts` shows a placeholder; once Simon records it,
  give it `{ id, poster, seconds }`. The live demo stays until then (Simon, 2026-12-15).
- **Scout demo end date (2027-01-01):** before it, unless the cloud account is upgraded,
  replace the demo with the video in one PR — the "Try the live demo" link and its note
  (`content/projects.ts` + `pt.ts`), the card status, `SCOUT` / `CLARIFICATIONS` in
  `content/assistant-context.ts`, the Scout probe and judge rule in `scripts/redteam.mjs`,
  and the CV's demo link. A scheduled reminder fires on 2026-12-15.
- No "graduated with highest honors", no "with distinction". Thesis: "MedHelp: Sistema de Apoio à Decisão Clínica para Recomendações de Exames Preventivos com Processamento de Linguagem Natural" (keep the
  Portuguese title; in English add a bracketed translation marked as one). Topic: NLP for
  clinical decision support — never generative AI or LLM work. Graded 10/10, the maximum grade
  ("aprovado com nota máxima (10)").
- Certifications (exam-based): AI-900, SFC, EF SET C2 (77/100). Training (courses):
  Accenture Academy (Oracle BRM) and exactly these 5 Anthropic Academy courses: AI Fluency:
  Framework & Foundations (Mar 2026); Claude Code in Action (Mar 2026); Building with the Claude
  API (Jul 2026); Introduction to Model Context Protocol (Aug 2026); Model Context Protocol:
  Advanced Topics (Aug 2026). Never call training a certification.
- Skills: no Kubernetes, JMeter, Vue or Flask. Docker, pytest and AWS stay (Scout project
  case study coming).
- Languages: PT native, EN C2, FR C1, ES B1.
- Never invent roles/metrics/titles — ask.

## Workflow
- Branch → commit → push → PR → CI green → merge (GitHub API, token from
  `git credential fill`; no `gh` CLI). One PR per change. Wait for CI with
  `node scripts/ci-wait.mjs <sha>` (every check completed; exit 0 green, 1 failed, 2 timeout/API error).
- Once per clone: `git config core.hooksPath .githooks` (gitleaks pre-commit).
- Verify: `npm run lint`, `npm run build`, `npm run start` (port 3000), `npm run smoke`,
  `npm run shots`. Puppeteer scripts must live in `scripts/` to resolve node_modules.
- Windows: free port 3000 via `netstat -ano | grep :3000` → `taskkill //F //PID <pid>`.

## Gotchas
- `.sheet--chat` display is scoped to `[open]` — an unscoped author `display` beats the
  UA's `dialog:not([open]){display:none}` and leaves the dialog rendered.
- `.sheet` is `position: fixed; z-index: 300` on purpose (don't rely on top layer) — it
  also keeps the sheet on top during its exit fade where `overlay` isn't supported.
- `ProjectDialog`: `open` drives showModal/close; `active` outlives close so the exit
  animation has content. Don't clear `active` on close.
- Press feedback is `translate: 0 1px` (Simon's choice), never `scale(.97)`.
- Inspection pass: lines start when a card's tag row is on screen (`is-inspected`), the mark lands when its button row is (`is-stamped`) — cards can be taller than the screen. The mark follows `Project.draft` (language-neutral), never the status string; `npm test` fails if they drift. The card→sheet morph is a WAAPI FLIP on the live dialog, not a View Transition: a VT's overlay swallowed clicks on the sheet (smoke test, CI). Reduced motion → the sheet's own fade.
- `IsoStack` takes any number of layers; `--k` per slab drives the explode spread.
- `trailingSlash: true` → client fetches `/api/chat/` (avoids a 308 hop).
- The root layout lives under `app/[locale]`, so unmatched URLs use `app/global-not-found.tsx`
  (`experimental.globalNotFound`); shared fonts + theme head are in `app/document.tsx`.
- `npm run redteam` exits non-zero on any failure and stops (exit 2) without `ANTHROPIC_API_KEY`
  in `.env.local`. Never pipe it through `tail` without `set -o pipefail` — that masked an exit code once.
- Smoke-test TODO checks on PT pages match `TODO(`/`TODO:` only — "todo" is a Portuguese word.
- On-load sequence is one set: rail 1.5 s from .3 s, node pops = rail delay + when
  `--ease` over 1.5 s reaches each node's `--at`, hero dims .5–1.9 s, the drafted map
  (`MapDraft`: a Web Animations timeline in `draft()`, ≈14 s wide (C) / ≈6 s phone (A), from when
  its JSON arrives after `load` + idle; pencil paced per vertex). Wide = variant C (camera
  following the pencil, bold ink, texture, climax); phones = A. The title block's S. LABORDE
  signature, then AS-BUILT, wait for the drawing (`md-wait` → `md-landed`; skip = `md-skip`,
  stamped at once); with no map they land at 2.85 / 3.2 s. Once per tab
  session (`data-drawn`). Skip = any click/tap/key/scroll (phone: scroll the figure away).
- Map line work that draws itself is stroked in user units (`--u`, set by MapDraft), never
  `vector-effect: non-scaling-stroke`: Chrome then takes the dashes in screen space and the
  draw-on breaks under any transform (e.g. a camera zoom).
  No Paris (or any city) end point: bearing "≈025°" (nine cities Lisbon…Stockholm all within 18.5–31.5°),
  coordinates "??°N ??°E", distance range 5,800–8,100 km (Lisbon to Berlin, the ellipse's extent), never one exact figure;
  computed in `content/geo.ts` and tested.
- Map data: `npm run gen:map` → committed `public/map/*.json` (Natural Earth, public domain).
  d3-geo / topojson-client / world-atlas are devDependencies only — never import them in app code.
- Inter and JetBrains Mono use `display: "optional"` (a swap rewrapped the hero role line:
  CLS 0.02). Keep it; Fraunces stays `swap`.
- CSP (`next.config.mjs`) is strict apart from `'unsafe-inline'`: any new third-party
  script, font, image, frame or API origin needs a deliberate CSP change + SECURITY.md entry.
  The only `frame-src` is `https://www.youtube-nocookie.com` (project videos, click-to-load:
  `VideoFacade` in `WorkCarousel`; posters self-hosted in `public/assets/video/`).
- `@upstash/ratelimit` *allows* on timeout by default — `lib/rate-limit.ts` treats
  `reason === "timeout"` as a block. Keep it that way.

## Open
- Services: Simon fills `[PRAZO]` and `[PRICE]` (EN + PT); verify "never used to train
  models" against each AI provider’s terms before adding it.
- NDA freelance project details → CV + journey (Simon to send).
- LABNOV live URL missing.
- Scout full case study (card + CV entry live; backs Docker, pytest, AWS, LightGBM, MLflow).
- PT project dialogs: translate them (FR already does; `ProjectCopy.detail` in `pt.ts`). Own PR.
- ESLint upgrade: ESLint 9 → 10 (major ignored in dependabot.yml) together with
  eslint-config-next; clears the dev-only braces/micromatch audit chain once a patched
  `braces` exists (logged in SECURITY.md → Development safeguards). Its own PR.
