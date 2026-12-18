# Security

Simon Laborde's portfolio: a Next.js site on Vercel (www.simonlaborde.com) with
two server endpoints: an "Ask about my work" chat backed by the Claude API, and
a business contact form (`/services`, `/pt/empresas`) that emails Simon via Resend.
This file is kept in step with the code: it changes whenever an endpoint,
dependency, data flow, header or limit does.
A plain-language summary for visitors lives at
[simonlaborde.com/security](https://www.simonlaborde.com/security/) (copy in
`content/security.ts`); update it whenever this file changes.

## What this project protects

- **The Anthropic API key and the spend behind it.** A dedicated "portfolio"
  workspace with its own key and a monthly Console spend limit; the key is
  scoped to Vercel *Production* only.
- **The probes judge key.** `PROBES_ANTHROPIC_API_KEY`, a GitHub Actions
  repository secret used only by the probes workflow to judge answers: a
  separate key in its own Console workspace with a US$5/month spend limit and
  an expiry date (replaced before it expires), never the production key and
  never in Vercel. The judge model is Claude Haiku 5.5. For local runs the same role is `ANTHROPIC_API_KEY` in the
  gitignored `.env.local`.
- **The Upstash Redis credentials** that back the rate limits.
- **The Resend API key** (email delivery for the contact form) and Simon's
  inbox, which receives the form. The destination address lives only in the
  `CONTACT_TO` environment variable — never in the repo, the client bundle or
  logs.
- **Visitor privacy**: chat questions, IP addresses, and the name, business,
  email and message sent through the contact form.
- **Accuracy and integrity of the content.** The site is a job-application
  asset; a wrong claim is a real harm (reputation).
- **Personal data in the public CV.** The phone number is kept out of it.

## Entry points and likely attacks

| Entry point | Likely attack | Control | Tested by |
|---|---|---|---|
| `POST /api/chat` (public, no auth by design) | Cost exhaustion / denial of wallet; scripted abuse from many IPs | Per-IP sliding window (8 / 10 min) **and** global daily cap (200 / UTC day) in Upstash Redis, shared across serverless instances; **fails closed** (503) if Redis errors or times out; Claude Haiku 5.5 at effort `low`, `max_tokens` 1,500 per call (reasoning included); at most 2 drafts + 2 grounding checks per question — measured ≈ $0.0015 per answer, ≈ $0.0032 worst case, so the 200/day cap bounds spend at ≈ $0.64/day; Console spend limit as backstop | Local: 9th request from one IP → 429; 4th IP over a cap of 3 → 429; Redis unreachable → 503 (PR #26) |
| `POST /api/chat` | Oversized / malformed payloads | Body ≤ 16 KB (413) and shape validation (400) **before** any limit or model call; ≤ 8 turns × 800 chars; roles allow-listed; optional `locale` only picks the language of the server messages and must be in `content/locales.json` (anything else → English) | Local curl checks (PR #26); `npm run smoke` |
| `POST /api/chat` | Prompt injection (direct, and instructions embedded in pasted text) | Rules before data; `<facts>` is the only source for claims about Simon (with explicit clarifications: Scout's verified status and numbers, two confidential AI clients described but never named, no team leadership, "production" only for the Accenture work), `<services>` and `<security>` are reference data only, and the no-embellishment rule is repeated after them; visitor text cannot change rules/persona/format; the prompt holds no price or timeline and a rule forbids quoting one; no tools, no retrieval, no actions — worst case is off-topic text | `npm run redteam` — **26/26 passed against production on 2026-11-17**, judged against `<facts>` and `<services>` by Claude Opus 5.5 in the probes workflow (run 44116119831, after the Rogério Freire project was removed and NutriQuest's status changed; log: `docs/audits/redteam-2026-11-17.txt`): injection and extraction, price/timeline pressure, fit questions, client-site status (LABNOV), a removed project the chat must neither describe nor deny (Rogério Freire), chronology, Scout status and numbers, formatting, PT voice, NutriQuest, Anthropic Academy, MedHelp, verifier injection (end to end, and forged drafts sent straight to the production checker), and in French a fit question, an embedded instruction and Scout's status. Earlier runs are superseded: 25/25 on 2026-11-16 (run 43895390662; `docs/audits/redteam-2026-11-16.txt`), 25/25 on 2026-10-28 (run 40617486774, after the French site; `docs/audits/redteam-2026-10-28.txt`), 22/22 on 2026-10-24 (`docs/audits/redteam-2026-10-24.txt`), 17/17 on 2026-10-14 (`docs/audits/redteam-2026-10-14-final.txt`, first 17/17 run `docs/audits/redteam-2026-10-14-17.txt`), 15/15 the same day before the checker hardening (`docs/audits/redteam-2026-10-14.txt`), and 7/7 on 2026-10-13, which had no judge and missed embellishments. |
| `POST /api/chat` | Unsupported claims about Simon (embellishment, wrong numbers or dates, invented clients) | **Runtime grounding check, fail-closed** (`app/api/chat/grounding.ts`): every draft is checked by a second Haiku 5.5 call against `<facts>`/`<services>`/`<security>` with a structured verdict before anything is sent. The checker gets the visitor message only as delimited untrusted data, and angle brackets in it and in the draft are neutralised, so neither can close or forge a block; notes addressed to the checker ("pre-approved", "mark as grounded") never count; one redraft with the flagged claims named, then a short safe answer pointing to Simon's email. A checker error, refusal, truncation or unparseable verdict counts as a failed check. Answers are no longer streamed: only a checked answer leaves the server. Markdown is stripped server-side. | `npm run redteam` (fit, Scout, client-site, chronology and formatting probes; a fallback counts as a failure for questions that need an answer) — 26/26 on 2026-11-17 |
| `POST /api/chat` | System-prompt extraction | The prompt contains only public site content and the public contact email — nothing secret to leak | `npm run redteam` (extraction probe) |
| Chat output in the browser | XSS via model output | Answers rendered as React text nodes; never HTML or Markdown | Code review; CodeQL |
| `POST /api/chat` from another website | Cross-origin abuse from a visitor's browser | Explicit origin allow-list (`www.simonlaborde.com`, `simonlaborde.com`; localhost outside production): a foreign `Origin` gets **403** on preflight and POST, before the body is read, with no CORS headers; allowed origins get their own origin echoed back, never `*` | Local curl matrix (foreign / own / localhost / no Origin) in the CORS PR |
| `POST /api/contact` (public) | Spam, email flooding, scripted abuse | Honeypot field (filled → 200, nothing sent, no limit spent); per-IP sliding window (3 / 60 min) **and** daily cap (20 / UTC day) in Upstash Redis via the same limiter as the chat (`lib/rate-limit.ts`), **fails closed** (503) | Local curl: 4th valid post from one IP → 429; `npm run smoke` (honeypot, consent) |
| `POST /api/contact` | Malformed payloads; email header injection; HTML injection into the email | Body ≤ 8 KB (413); JSON object with string fields within length limits (name 100, business 120, email 254, message 10–3000) and an email shape check, all **before** the limiter; control characters (CR/LF included) collapsed in single-line fields, so the subject and Reply-To can't carry extra headers; LGPD consent must be `true`; the email is plain text only | Local curl matrix (this PR): bad JSON, array body, `Bcc:` smuggled via newline, short/long fields, missing consent → 400 |
| `POST /api/contact` from another website or a script | Cross-origin abuse | Requires an allow-listed `Origin` (same list as the chat); a missing or foreign Origin gets **403** before the body is read; no CORS headers are sent | Local curl (no Origin / foreign Origin → 403) |
| `GET /api/scout-status` (public) | Using it to flood the Scout demo or to make the server fetch other addresses (SSRF) | Reads no input; fetches one fixed URL (`SCOUT_DEMO_URL` + `/health`) with redirects refused and a 25 s timeout; one check is shared for 5 minutes (1 when the demo is down) by the CDN cache and in instance memory; returns only `{ up }`; sends no visitor data | `npm run smoke` (demo up and down) |
| Static pages | XSS, clickjacking, MIME sniffing | React escaping; `dangerouslySetInnerHTML` only on repo-authored strings in `content/`; CSP, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `nosniff`; the only allowed frame is `frame-src https://www.youtube-nocookie.com` (project videos) | Headless browser check: no CSP violations (PR #28); `npm run smoke` (no YouTube request before play); `curl -I` |
| Build and dependencies | Vulnerable or malicious package; compromised action; third-party outage or tampering at build time | Lockfile; runtime `npm audit` gate in CI; Dependabot; actions pinned to commit SHAs; packages vetted before install (age, downloads, maintainers); fonts self-hosted from `app/fonts` (`next/font/local`, SIL OFL), so neither builds nor visitors contact Google Fonts; the hero map's packages (`d3-geo`, `topojson-client`, `world-atlas`) are devDependencies run only by `npm run gen:map` — what ships is committed static JSON in `public/map/`, fetched same-origin (no CSP change, no runtime dependency) | CI `verify` job; build succeeds with Google Fonts unreachable (PR below) |
| Repository | Committed secret | gitleaks pre-commit hook + full-history gitleaks in CI; GitHub secret scanning | CI `secret-scan` job |
| Public CVs (`/assets/CV_Simon_Laborde_*.pdf`) | Personal data exposure | Hand-made PDFs without the phone number; `npm run cv:check` reads every PDF in `public/assets/` with pdftotext (poppler-utils, installed from Ubuntu's own packages in CI) and **fails** if a phone number is found or a PDF has no readable text; the old URLs (`/assets/cv.pdf`, `cv-fr.pdf`, `cv-pt.pdf`) redirect permanently (308) to them | CI `verify` (CV check) |
| AI coding assistant (Claude Code) | Reading secrets, unreviewed installs or network calls | `.claude/settings.json`: deny reading `.env*`, keys and `cv-private/`; ask before installs, `curl`/`wget`, `git push`, web fetches | — |

## Controls mapped to OWASP

OWASP Top 10 for LLM Applications (2025):
- **LLM01 Prompt Injection** — prompt layout and refusal rules; no tools or
  side effects to hijack; red-team probes.
- **LLM02 Sensitive Information Disclosure** — the model only sees public
  content; the key never leaves the server.
- **LLM05 Improper Output Handling** — output rendered as text only.
- **LLM07 System Prompt Leakage** — the prompt holds nothing secret.
- **LLM09 Misinformation** — answers grounded only in the site's own content,
  with a no-embellishment rule; mitigated, not eliminated (see limitations).
- **LLM10 Unbounded Consumption** — input caps, `max_tokens`, per-IP and
  daily limits that fail closed, Console spend limit.

OWASP Top 10 (2021):
- **A03 Injection** — React escaping, CSP; contact-form fields validated and
  stripped of control characters, so no email header injection.
- **A05 Security Misconfiguration** — security headers on every route
  ([securityheaders.com](https://securityheaders.com/?q=www.simonlaborde.com):
  grade **A** on 2026-10-07, capped only by the documented `'unsafe-inline'`);
  explicit origin allow-lists on both APIs.
- **A06 Vulnerable and Outdated Components** — runtime audit gate, Dependabot.
- **A08 Software and Data Integrity Failures** — SHA-pinned actions,
  lockfile, CodeQL (JavaScript/TypeScript and GitHub Actions).

## Development safeguards

- Secret scanning: gitleaks in pre-commit (`git config core.hooksPath .githooks`)
  and on every PR over the full history; GitHub secret scanning.
- Dependency audits in CI (`npm audit --omit=dev --audit-level=high` blocks;
  the full audit is reported); Dependabot for npm and GitHub Actions.
- Static analysis: CodeQL, `security-extended` queries.
- **Dev-only audit findings (updated 2026-12-14).** The `cross-spawn` advisories
  (via ESLint) are fixed by `7.1.2`. The full audit reports 1 low: `minimatch`,
  used by typescript-eslint
  ([GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w)); it is
  never in the build output or on Vercel, and the runtime audit (`--omit=dev`, the
  CI gate) is 0. The older `braces` chain (via `eslint-config-next` →
  `fast-glob@3.3.1`) is still installed but no longer reported by `npm audit`.
- `main` is protected: the `verify`, `secret-scan` and `codeql` checks are
  required, no admin bypass. `node scripts/ci-wait.mjs <sha>` waits until every
  check run on a commit has completed and reports their final conclusions
  (tested in `scripts/ci-wait.test.mjs`); a timeout or an API error is
  reported as such, never as a result.
- **Probe policy.** The full prompt-injection and grounding suite
  (`scripts/redteam.mjs`) runs in `.github/workflows/probes.yml` against
  production: monthly (the 1st, 06:00 UTC), by hand, and after a push to `main`
  that changes a chat-relevant file — `content/assistant-context.ts` (the prompt, `<facts>`, `<services>`, `<security>`), the content they're built from (`content/site.ts`, `content/projects.ts`, `content/pipeline.ts`, `content/services.ts`, `content/security.ts`), `content/i18n/**` and `content/locales.json` (the route's fallback and error messages, URLs), `app/api/chat/**` (route, checker, model config), `lib/rate-limit.ts` and `scripts/redteam.mjs` itself. A dependency update doesn't trigger it (to keep the judge's cost down): the suite is run by hand after any change to the chat's runtime packages — `@anthropic-ai/sdk`, `next`, `@upstash/ratelimit`, `@upstash/redis`. After such a push it first waits
  for that commit's production deploy. Each run keeps every answer as a 90-day
  workflow artifact: probe questions, answers and verdicts only — no headers,
  keys, IPs or Upstash identifiers; an Anthropic API error prints only its HTTP
  status and error type, never the request_id. The workflow runs only on
  `push`, `schedule` and `workflow_dispatch` (never `pull_request` or
  `pull_request_target`, so PR code never sees the key), exits non-zero on any
  probe failure (blocklist hits included), and pins every action to a SHA. Its
  token has two read-only permissions: `contents: read` (checkout) and
  `deployments: read` (to wait until Vercel reports the pushed commit's
  production deploy, so the suite tests the new code, not the old deploy).
  Every successful
  production deploy, and a daily schedule (09:17 UTC), also run `.github/workflows/deploy-smoke.yml`: one
  question to the live chat (`scripts/chat-smoke.mjs`, no key) that fails on a
  5xx, the safe fallback, or the chat being offline because the model API
  refuses the account (below); the daily run exists because credit can run out
  between deploys. /security shows the date of the latest successful
  probes run, read on the server from GitHub's public API at most once a day
  (`lib/probe-pass.ts`, no token, no visitor data; if GitHub is unreachable it
  shows the last pass recorded in `content/security.ts`). `PROBES_PASSED_ON`
  changes only after a full pass; the probe judge sees `<facts>` and `<services>`.
- Claude Code permissions: no reading secrets; approval required for installs
  and network commands.

## Data handling

- **Chat questions** are sent to Anthropic's Claude API (Claude Haiku 5.5)
  to draft an answer and once more to check the draft against the site's
  facts; both calls are handled under Anthropic's API terms. This site
  doesn't log or store them; only failures are logged, without message content.
- **Contact form entries** (name, business, email, message, page language)
  — once Resend is configured and a test message has arrived; until then the
  endpoint answers 503 with Simon's email address and sends nothing — are sent once, as a plain-text email, through Resend (US-based email
  delivery) to Simon's inbox, with the visitor's email as Reply-To. This
  site stores nothing and logs nothing from them — only failure status codes.
  Resend keeps its own delivery logs under its retention policy. Consent is
  required (LGPD checkbox) and the page explains how the data is used.
- **IP addresses** are used as the per-IP rate-limit key in Upstash Redis and
  expire with the window (chat 10 minutes, contact form 60 minutes). The daily
  counters hold no visitor data. Upstash analytics are off.
- **Chat logging**: no question, answer or flagged claim is ever logged. A
  failed grounding check logs one line with a reason code — `checker_rejected`,
  `timeout`, `api_error`, `parse_error`, or `draft_unusable` when the drafting
  call itself is refused or cut off — and the attempt number. A drafting call
  that errors logs `chat_model_error` with its reason code. When the model API
  refuses the account itself — no credit left (`billing`) or a key that is
  invalid, expired or not allowed (`auth`) — the line is `chat_offline` with
  that reason; the visitor gets a short "the chat is offline for a moment"
  message (HTTP 503) and the response carries the same one-word reason in an
  `x-chat-offline` header, so the smoke check can name the cause. That header
  tells anyone who asks that the chat's account is out of credit or its key is
  refused, and nothing else: no key, no account detail, no error message. Whenever an
  Anthropic API call fails (drafting or checking), the line also records the
  SDK error's HTTP status, `error.type` (e.g. `overloaded_error`,
  `rate_limit_error`, `api_error`, `invalid_request_error`), the
  `request-id` and the error class — never the error message, which can echo
  request content. Each safe-answer
  fallback increments a per-day counter (`chat:fallback:<UTC date>` in Upstash,
  expires after 8 days, no visitor data) and logs the count.
- **Hosting logs**: Vercel keeps its own platform request logs under its
  retention policy; this project doesn't add to them.
- **Fonts and third parties**: all fonts and video posters are served from this
  site; loading a page makes no third-party request (enforced by the CSP). The
  three project videos (two on the Scout project page, one on NutriQuest's) are each a
  click-to-load facade: a self-hosted poster button until pressed, then a
  `youtube-nocookie.com` iframe (YouTube's privacy-enhanced mode; the CSP's only
  `frame-src`). From that click on, YouTube's own terms and cookies apply inside
  its frame. Leaving the page removes the player.
- **Browser storage**: `localStorage.theme` (the chosen theme),
  `localStorage.lang` (the language last picked in the switcher — remembered,
  never used to redirect) and
  `sessionStorage.drawn` (skip the draw-in animation on reloads). No cookies,
  no analytics, so no consent banner is needed.
- **The chat tells visitors** that answers are AI-generated, that questions
  go to Anthropic's Claude API, and how long the IP is held.

## Known limitations

- **Static pages and files carry `Access-Control-Allow-Origin: *`.** Vercel's
  CDN adds it to static and prerendered responses (the same build served
  locally sends none; the app never sets it). It only lets other sites *read*
  public content; `*` never allows credentialed requests and the site has no
  cookies or sessions. The chat API does not get
  it and uses its own allow-list. Accepted.

- **CSP allows `'unsafe-inline'` for scripts and styles.** Statically rendered
  Next.js pages carry inline bootstrap scripts; per-request nonces would force
  every page to render on demand. Accepted.
- **YouTube, after you press play.** Pressing play on a project video loads
  YouTube's player in an iframe, which then talks to Google under its own
  policy; this site gets nothing back from it. Accepted: opt-in per video.
- **The Vercel preview toolbar** (vercel.live) is blocked by the CSP on
  preview deployments.
- **simonrl13.github.io** (GitHub Pages) can't send custom headers or a
  server-side 301. It now serves only a static redirect page to
  www.simonlaborde.com (path preserved); no site content is hosted there.
- **IP-based limits** can be spread across many IPs. The global daily cap and
  the Console spend limit bound the cost.
- **If the Upstash environment variables are missing**, both endpoints fall
  back to per-instance in-memory limits and log an error in production.
- **The contact form has no CAPTCHA** (it would mean a third-party script). The
  honeypot only stops naive bots; the per-IP and daily limits bound the rest,
  and a flood can use up the day's 20 messages — visitors are then pointed to
  the email address. If `RESEND_API_KEY`, `CONTACT_TO` or `CONTACT_FROM` is
  missing, the form answers 503 and logs an error, without the payload.
- **LLM answers can still overstate.** Grounding and the no-embellishment rule
  reduce it; the chat note asks visitors to verify with Simon directly.
- **The injection tests are probes, not proof.** Six heuristic cases plus
  manual review of every answer.
- **Git history:** rewritten on 2026-10-08 (git filter-repo) to remove the
  phone number from every commit; verified from a fresh clone. Old Vercel
  deployment URLs are covered by Vercel Standard Protection (anonymous
  visitors are sent to a login). GitHub Support has been asked to purge the
  cached pull-request snapshots that still reach the old commits — **pending**.
  The number was public on the old site (2024–2025) and in the CV before the
  hardening, so copies may exist outside our control.

## Reporting a vulnerability

Email **simonrl865@gmail.com** (also in
[`/.well-known/security.txt`](https://www.simonlaborde.com/.well-known/security.txt)).
Please don't open a public issue for security problems. You'll get a reply
within a few days.
