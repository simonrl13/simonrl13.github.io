/* =========================================================
   Single source of truth for the Work carousel.
   Both the card and the detail dialog read from here, and the
   carousel dots are generated from the array length.
   ========================================================= */

type SkinClinical = {
  kind: "clinical";
  vitals: { dt: string; value: string; unit?: string }[];
  ecgPath: string;
};

type SkinGame = {
  kind: "game";
  xpMeta: string;
  xpAmount: string;
  xpPercent: number;
  board: { pos: string; name: string; pts: string; you?: boolean }[];
  caption: string;
};

type SkinLab = {
  kind: "lab";
  leadPt: string;
  leadEn: string;
  notePt: string;
  noteEn: string;
};

type SkinTerm = {
  kind: "term";
  log: string;
};

type SkinMetrics = {
  kind: "metrics";
  // headline readings only (no live-data widget); reuses the vitals grid
  readings: { dt: string; value: string; unit?: string }[];
};

type Video = { id: string; poster: string; seconds: number };

/** The public demo. A demo, never "production". */
export const SCOUT_DEMO_URL = "https://scout-246528398633.europe-west1.run.app";

export type Project = {
  id: string;
  /** the project page's URL segment, when the id isn't a good one (/work/<slug>/) */
  slug?: string;
  tag: string;
  title: string;
  /** dialog title, if different from the card title */
  dialogTitle?: string;
  lead: string;
  skin: SkinClinical | SkinGame | SkinLab | SkinTerm | SkinMetrics;
  skinClass:
    | "pcard--clinical"
    | "pcard--game"
    | "pcard--lab"
    | "pcard--term"
    | "pcard--data";
  /** shown as a label on the card and in the dialog, e.g. "In progress" */
  status?: string;
  /** not publicly released: the card's inspection pass ends in a dashed
      draft mark, not the check (which means shipped). Language-neutral, so it
      holds in every locale */
  draft?: boolean;
  accentTitle?: boolean; // colour the <h3> with the skin accent (NutriQuest)
  // system layers, top (what the user touches) → bottom (foundation);
  // rendered as an exploded isometric stack. Keep labels ≤ ~26 chars.
  layers: string[];
  /** `note` is shown under the link row in the dialog */
  links?: { label: string; href: string; note?: string }[];
  /** YouTube video in the dialog, behind a click-to-load poster
      (public/assets/video/): nothing loads from YouTube before the click */
  video?: Video;
  /** a longer recording of the demo in use; "pending" shows a placeholder
      until it is recorded (then give it the same three fields as `video`) */
  walkthrough?: Video | "pending";
  /** the live demo, and a real logged run to show when it doesn't answer
      (/api/scout-status); the run's date, time and tools are in ui.carousel.exampleMeta */
  demo?: { href: string; example: { question: string; answer: string; source: string } };
  /** a self-hosted clip on the project page (public/assets/projects/): it plays
      on click, never by itself; `label` names it for screen readers */
  clip?: { src: string; poster: string; width: number; height: number; label: string; caption: string };
  /** language of the dialog text (set by localizedProjects; English here) */
  detailLang?: string;
  detail: {
    body: string;
    role: string;
    outcome: string;
    stack: string;
  };
};

export const projects: Project[] = [
  {
    // Numbers verbatim from the Scout repo (README, reports/evals_heldout.md,
    // docs/TEST_LOG.md; checked 2026-10-14): 8,190 players; test MAE 0.357 vs
    // 0.410 no-change and 0.359 linear (does NOT beat linear); 80% intervals at
    // 82.2% coverage on 2023–24. Agent (M4) and MCP server (M5a) are built:
    // 19/20 held-out, 2/2 injection resisted. Two pre-registered feature passes
    // were negative. M3 (public-text features) still open. Live demo on Cloud Run
    // (europe-west1, Neon Postgres), with no end date (billing upgraded 2026-12-17): never write one.
    // Retrieval (M8, README): hybrid + reranking hits@1 0.52 → 0.91 vs keyword on 70
    // questions, latency budget missed, keyword stays the default (the demo uses it).
    // The older 4/36 → 24/36 (footballscout#41, open) stays out.
    id: "scout",
    tag: "01 · ML forecasting + Claude agent",
    title: "Scout",
    dialogTitle: "Scout — player market-value forecasting",
    status: "Live demo",
    lead: "Forecasts 12-month changes in Transfermarkt market value for 8,190 players across 7 European leagues (2013–2024), with a Claude agent and an MCP server on top — point-in-time, leakage-tested, with a sealed, logged test set.",
    skinClass: "pcard--data",
    layers: [
      "Claude agent · MCP server",
      "80% prediction intervals",
      "LightGBM · MLflow runs",
      "Point-in-time features",
      "Postgres · leakage tests",
    ],
    skin: {
      kind: "metrics",
      readings: [
        { dt: "Players", value: "8,190" },
        { dt: "Interval coverage", value: "82.2", unit: "%" },
        { dt: "Agent, held-out evals", value: "19/20" },
      ],
    },
    links: [
      {
        label: "Try the live demo",
        href: SCOUT_DEMO_URL,
        note: "The first question after a quiet period takes about 20 s while the demo wakes up.",
      },
      { label: "Source on GitHub", href: "https://github.com/simonrl13/footballscout" },
    ],
    video: { id: "nnWtgHnnf54", poster: "/assets/video/scout.webp", seconds: 25 },
    // unlisted on YouTube; poster self-hosted (from Simon's Scout_launch_poster.jpg, 2026-12-18)
    walkthrough: { id: "O8Tygq-cxKQ", poster: "/assets/video/scout-walkthrough.webp", seconds: 21 },
    demo: {
      href: SCOUT_DEMO_URL,
      // case sm-forecast, word for word (only the Markdown bold marks removed)
      example: {
        question: "What does the model forecast for Florian Wirtz's market value over the next 12 months?",
        answer: `The model forecasts Florian Wirtz's market value will fall about 18.6% over the next 12 months, to a median of EUR 81.4m. The 80% interval runs from -40.9% to +20.5%, which implies EUR 59.1m to EUR 120.5m.

For context, his Transfermarkt market value is EUR 100.0m (valuation date 3 June 2026). Data as of 12 June 2026. Market values are crowd estimates, not transfer fees, and the forecast is model output.

The main factors behind the forecast:
- Current market value (EUR 100.0m): lowers the forecast.
- Age (23.1): raises it.
- Value change over the last 12 months (-28.6%): lowers it.`,
        source: "https://github.com/simonrl13/footballscout/blob/main/reports/m7_smoke_2026-11-10_b537fe0-dirty.md",
      },
    },
    detail: {
      body: "Scout forecasts how footballers’ Transfermarkt market values will change over 12 months, with a Claude agent that answers questions about the forecasts. Every number in an agent answer must match the data its tools returned; an answer that doesn’t is retried, then blocked, and a spend cap is checked before each model call. The same five read-only tools are served by an MCP server (stdio) with read-only annotations, Pydantic-validated arguments and a read-only database role. Every model call is traced (tokens, cost, latency, tools, cache hits), with a dashboard of cost, cache hit rate, p50/p95 latency and violations. Wikipedia pages, linked through Wikidata, are split into 37,375 passages that keep their section and exact revision, so claims cite the revision. Trained on 8,190 players across seven European leagues (2013–2024). LightGBM beat the no-change baseline by ~13% MAE (0.357 vs 0.410) and tied a linear model; 82.2% coverage on 80% intervals; 19/20 on a held-out agent eval. Two pre-registered feature experiments are reported as negative results; a pre-registered retrieval test (70 blind-labelled questions) found hybrid search + reranking lifted hits@1 from 0.52 to 0.91 over keyword search but missed its latency budget, so keyword search stays the default. The agent runs on Claude Haiku 5.5, about 8x cheaper per question than Haiku 4.5 with the same dev-set result. Milestone M3 (public-text features) is still open.",
      role: "Independent project — live demo",
      outcome:
        "On the 2023–24 test seasons: MAE 0.357 vs 0.410 for a no-change baseline (no gain over a linear baseline) and 82.2% coverage for 80% prediction intervals; agent at 19/20 held-out evals with 2/2 injection attempts resisted; pre-registered retrieval test: hybrid + reranking hits@1 0.52 → 0.91 vs keyword, latency budget missed, keyword stays the default; CI with tests, dependency audits, secret scanning and CodeQL, and a documented threat model",
      stack: "Python · LightGBM · FastAPI · Pydantic · Postgres · MLflow · Claude API · MCP (stdio) · RAG · Cloud Run",
    },
  },
  {
    // Verified against github.com/simonrl13/disease-ner-qlora (README,
    // docs/test_results.json, docs/PREREGISTRATION.md, docs/DEVIATIONS.md;
    // 2026-12-05). Test micro-F1 on 940 sentences: B0 zero-shot base 0.4016 →
    // Q (QLoRA) 0.8762; Q − B0 = 0.4747, paired-bootstrap 95% CI
    // [0.4387, 0.5101]: the pre-registered "fine-tuning helped" criterion is met.
    // An experiment: never "production", "live" or "state of the art". No
    // comparison with BioBERT or any other published model, in either
    // direction: the repo's scoring differs, so the figures aren't comparable.
    id: "diseasener",
    slug: "disease-ner-qlora",
    tag: "02 · LLM fine-tuning experiment",
    title: "disease-ner-qlora",
    dialogTitle: "disease-ner-qlora — fine-tuning an open-weight LLM",
    status: "Pre-registered experiment · results in",
    lead: "QLoRA fine-tuning of an open-weight LLM (Qwen3-4B, 4-bit) to extract disease mentions from PubMed abstracts, trained on an 8 GB laptop GPU — pre-registered before any score, with every amendment and deviation public.",
    skinClass: "pcard--data",
    layers: [
      "Pre-registered protocol",
      "Paired-bootstrap test",
      "QLoRA adapter · PEFT",
      "Qwen3-4B · 4-bit NF4",
      "NCBI Disease corpus",
    ],
    skin: {
      kind: "metrics",
      readings: [
        { dt: "Test micro-F1, base", value: "0.40" },
        { dt: "Test micro-F1, QLoRA", value: "0.88" },
        { dt: "Gain, 95% CI 0.44–0.51", value: "+0.47" },
      ],
    },
    links: [
      { label: "Source on GitHub", href: "https://github.com/simonrl13/disease-ner-qlora" },
      { label: "Pre-registration", href: "https://github.com/simonrl13/disease-ner-qlora/blob/main/docs/PREREGISTRATION.md" },
      { label: "Deviations", href: "https://github.com/simonrl13/disease-ner-qlora/blob/main/docs/DEVIATIONS.md" },
    ],
    detail: {
      body: "Does QLoRA fine-tuning help a small open-weight LLM extract disease mentions? The model, Qwen3-4B-Instruct-2507 loaded in 4-bit NF4, reads one sentence from a PubMed abstract (NCBI Disease corpus) and returns the disease mentions as a JSON list; scoring is entity-level micro-F1 on exact span match. The protocol was pre-registered before any data download, model output or score: hyperparameters chosen on the dev split only, the test split scored once per system, and leakage checks across the splits. Every amendment and deviation is public in the repo, including that training moved to an 8 GB laptop GPU (RTX 5050 Laptop) and peaked above its memory, so the driver used shared system memory. On the 940 test sentences, micro-F1 rose from 0.4016 for the zero-shot base model to 0.8762 after QLoRA: a gain of 0.4747, with a paired-bootstrap 95% confidence interval of [0.4387, 0.5101], so the pre-registered criterion “fine-tuning helped” is met. The interval is computed over sentences, and sentences from the same abstract are correlated, so it may be too narrow. The scoring differs from published biomedical NER setups, so the figures aren’t comparable with theirs, and no state-of-the-art or parity claim is made. An experiment, not a product.",
      role: "Independent project — November–December 2026",
      outcome:
        "Test micro-F1 0.4016 (zero-shot base) → 0.8762 (QLoRA): +0.4747, paired-bootstrap 95% CI [0.4387, 0.5101], so the pre-registered “fine-tuning helped” criterion is met; 0 invalid outputs; every amendment and deviation published; CI with tests and CodeQL",
      stack: "Python · PyTorch · Hugging Face Transformers · PEFT · bitsandbytes (4-bit NF4) · QLoRA · Qwen3-4B · pytest · GitHub Actions",
    },
  },
  {
    // Verified against github.com/simonrl13/playread (README, docs/RESULTS.md;
    // 2026-12-17). Everything is measured on ONE game in ONE arena: say so
    // wherever a figure appears. Court keypoints fine-tuned on automatically
    // generated labels: fit 21/21 held-out frames, median court error 0.23 m
    // (before: fit 8/21, 0.72 m on those). Player position at the feet: median
    // 0.66 m. An experiment in progress: never "production", "live" or a
    // product; pick-and-roll detection is not measured, never claim it works.
    // The clip shows computed positions only (no broadcast footage).
    id: "playread",
    tag: "03 · Computer vision, basketball video",
    title: "Playread",
    dialogTitle: "Playread — from basketball broadcast video to court positions",
    status: "Experiment in progress · one game, one arena",
    lead: "Computer vision on NBB (Brazil) broadcast video: a court-keypoint model fine-tuned on automatically generated labels maps the players onto a 2D court. Measured on one game in one arena; other arenas are not measured yet.",
    skinClass: "pcard--data",
    layers: [
      "Spacing between attackers",
      "Players on a 2D court",
      "Keypoints → homography",
      "Auto-generated labels",
      "NBB broadcast video",
    ],
    skin: {
      kind: "metrics",
      readings: [
        { dt: "Court fitted, held-out frames", value: "21/21" },
        { dt: "Median court error", value: "0.23", unit: "m" },
        { dt: "Median error at the feet", value: "0.66", unit: "m" },
      ],
    },
    links: [
      { label: "Source on GitHub", href: "https://github.com/simonrl13/playread" },
      { label: "Results and limits", href: "https://github.com/simonrl13/playread/blob/main/docs/RESULTS.md" },
    ],
    clip: {
      src: "/assets/projects/playread-spacing.mp4",
      poster: "/assets/projects/playread-spacing.webp",
      width: 720,
      height: 400,
      label: "Top-down clip of one attack: the players’ computed positions and the spacing between the five attackers",
      caption: "Computed positions only, no broadcast footage. Shown at 0.5x speed.",
    },
    detail: {
      body: "Playread turns basketball broadcast video into player positions on a 2D court diagram, for the NBB (Brazil). Everything measured so far comes from one game in one arena, so nothing here shows that it works in another gym. A court-keypoint model finds the court in each frame, and a homography maps the image onto the floor. The first model fitted a court on 8 of 21 hand-labelled held-out frames, with a median court error of 0.72 m on those. It was then fine-tuned on 112 frames of the same game whose labels were generated automatically, by snapping the camera’s homography to the floor paint, with no hand correction. After fine-tuning it fits all 21 held-out frames, with a median court error of 0.23 m (p90 0.38 m); the hand labels themselves have a noise floor of 0.10 m. The held-out frames are minutes apart from the training frames, but from the same game and arena. Player positions come from the bottom of each detection box: against a body-pose model’s ankles on the hand-labelled court, the median error at the feet is 0.66 m (p90 1.01 m) over 124 players. The first basketball output is spacing, the average distance between the five attackers in half-court play. It covers 153 seconds of play, the moments in which exactly five players per team were tracked, and is good enough for a team average, not for judging a single play. No footage, datasets or weights are stored in the repository. An experiment in progress, not a product: a second arena comes next.",
      role: "Independent project — work in progress",
      outcome:
        "Court fitted on 21 of 21 held-out frames, with a median court error of 0.23 m (before fine-tuning: 8 of 21 frames, 0.72 m on those); player positions within 0.66 m at the feet (median); first output: spacing between attackers; one game and one arena, other arenas not measured",
      stack: "Python · PyTorch · Ultralytics YOLO · OpenCV · supervision · NumPy · pandas · pytest",
    },
  },
  {
    // Verified against github.com/simonrl13/contra (README, CI "Tests run: 79", NOTES.md stages
    // 7a/7b, docs/deploy-notes.md; 2026-12-03). Deployed to AWS ONCE and torn
    // down the same day: never "production", "in production" or "live". No
    // account ID, IP, host name or region here. The repo is on Spring Boot 4.2:
    // write "Spring Boot 4". 79 tests (contra#7 added the ProblemDetail
    // contract tests); the unit and web-slice tests don't touch a database,
    // so only "every integration test" runs on PostgreSQL as contra_app.
    id: "contra",
    tag: "04 · Banking API, Java + AWS",
    title: "Contra",
    dialogTitle: "Contra — accounts and transfers API",
    status: "Deployed to AWS once, then torn down",
    lead: "A REST API for bank accounts and transfers in Java 21 and Spring Boot 4: a double-entry ledger, idempotent transfers and pessimistic locking, with integration tests on real PostgreSQL; deployed to AWS once with CloudFormation, then torn down.",
    skinClass: "pcard--term",
    layers: [
      "AWS · ECS Fargate · RDS",
      "REST · RFC 9457 errors",
      "Idempotent transfers",
      "Double-entry ledger",
      "PostgreSQL 16 · Flyway",
    ],
    skin: {
      kind: "term",
      log: "$ ./mvnw verify\n[ok]   79 tests · integration on PostgreSQL 16 (Testcontainers)\n[ok]   8 concurrent requests · one Idempotency-Key: money moved once\n",
    },
    links: [
      { label: "Source on GitHub", href: "https://github.com/simonrl13/contra" },
      { label: "AWS deploy notes", href: "https://github.com/simonrl13/contra/blob/main/docs/deploy-notes.md" },
    ],
    detail: {
      body: "A REST API for bank accounts and money transfers, in Java 21 and Spring Boot 4 on PostgreSQL 16, with the schema owned by Flyway. Every transfer writes a debit and a credit to a double-entry ledger in the same transaction as the balance updates. Transfers are idempotent: a retry with the same Idempotency-Key returns the original transfer and moves no money, and 8 concurrent requests with one key still move money once. Pessimistic row locks, always taken in the same order, mean 200 concurrent transfers on 16 threads leave no negative balance. Errors are RFC 9457 ProblemDetail responses. The database itself keeps the ledger append-only: the app’s role has no UPDATE or DELETE on transfers or ledger entries. Deployed to AWS once with CloudFormation (ECS Fargate behind an Application Load Balancer, RDS PostgreSQL in private subnets, Secrets Manager, short-lived credentials and no access keys), smoke-tested over the load balancer (an idempotent retry, a 422 ProblemDetail, balances matching the ledger), then torn down the same day. A learning and portfolio project, built in November 2026, with no authentication. Built with Claude Code; the design decisions, review and verification are mine.",
      role: "Independent project — November 2026",
      outcome:
        "79 tests, integration tests on real PostgreSQL (Testcontainers) as a least-privilege role; 200 concurrent transfers on 16 threads leave no negative balance; deployed to AWS once with CloudFormation, smoke-tested, then torn down the same day",
      stack: "Java 21 · Spring Boot 4 · PostgreSQL 16 · Flyway · Testcontainers · Docker · GitHub Actions · AWS · CloudFormation · ECS Fargate · RDS · Secrets Manager",
    },
  },
  {
    id: "medhelp",
    tag: "05 · AI clinical decision support",
    title: "MedHelp",
    lead: "An NLP tool designed for Brazil’s public health system (SUS), built and evaluated on synthetic data, not real patient records: it normalizes clinical notes and flags preventive exams from patient demographics and history.",
    skinClass: "pcard--clinical",
    layers: ["Exam-recommendation output", "NLP normalisation layer", "Clinical-note input (synthetic)"],
    skin: {
      kind: "clinical",
      vitals: [
        { dt: "Terminology normalization (23/25 terms, synthetic data)", value: "92", unit: "%" },
        { dt: "Model surface", value: "NLP" },
      ],
      ecgPath:
        "M0 20 H120 l6 -14 l6 28 l6 -20 l5 6 H180 l8 -22 l7 34 l6 -12 H320",
    },
    detail: {
      body: "A Python NLP tool designed for Brazil’s public health system (SUS), built and evaluated on synthetic data, not real patient records. It reads free-text clinical notes, normalizes inconsistent terminology, and recommends preventive exams from patient demographics and medical history. It was my undergraduate thesis (final project), on natural language processing (NLP) for clinical decision support, graded 10/10.",
      role: "Undergraduate thesis project",
      outcome:
        "92% (23 of 25 terms) on clinical terminology normalization, evaluated on synthetic data in the thesis (chapter 4.3)",
      // the repo (C:\Projetos\Medhelper): a rule-based FastAPI service; pandas and
      // matplotlib appear only in its evaluation scripts
      stack: "Python · FastAPI · Pydantic · Uvicorn · rule-based guideline engine (MS/INCA, medical societies) · synthetic patient data",
    },
  },
  {
    id: "nutriquest",
    tag: "06 · gamified nutrition tracker",
    title: "NutriQuest",
    accentTitle: true,
    status: "Redesign complete · demo on request",
    // not publicly distributed: keeps the dashed draft ring
    draft: true,
    lead: "A mobile app that turns meal logging into a game — streaks, XP levels and weekly challenges, in Brazilian Portuguese.",
    skinClass: "pcard--game",
    layers: ["Mobile UI · streaks, XP, challenges", "Food search · TACO table", "On-device storage"],
    skin: {
      kind: "game",
      xpMeta: "Level 7 · Nutritionist-in-training",
      xpAmount: "1,840 / 2,400 XP",
      xpPercent: 76,
      board: [
        { pos: "1", name: "ana.map", pts: "3,120" },
        { pos: "2", name: "you", pts: "1,840", you: true },
        { pos: "3", name: "tiago.rn", pts: "1,610" },
      ],
      caption: "UI preview · sample data",
    },
    detail: {
      // only what the current code does: no sync, no backend, the leaderboard
      // runs on sample data and photo logging is planned. Redesign complete
      // (the NutriQuest repo's revamp brief ends at Phase 4, merged); an EAS
      // preview APK build exists (0.2.0); not publicly distributed
      body: "A mobile app that turns meal logging into a game, in Brazilian Portuguese. In the current code, meals are logged by searching a food-composition table (Brazil’s TACO, plus two milk entries from USDA FoodData Central) with calories and macros per portion, and a daily goal, streaks, XP levels, weekly challenges and achievements are derived from what is logged. Data is stored on the device; there is no backend or account yet.",
      // personal project — not freelance/client work; keep it that way
      role: "Personal project — architecture and UI",
      outcome: "Redesign complete. Working build, not publicly distributed; demo on request.",
      stack: "React Native · Expo · Expo Router · TypeScript · Reanimated · on-device storage (AsyncStorage)",
    },
    video: { id: "-yoaS_WkRfY", poster: "/assets/video/nutriquest.webp", seconds: 21 },
  },
  {
    id: "labnov",
    tag: "07 · bilingual research platform",
    title: "LABNOV",
    dialogTitle: "LABNOV Research Lab",
    lead: "Bilingual site for UFCG’s LABNOV research lab, with automatic publication sync from Brazil’s Plataforma Lattes and content editing through Sanity CMS for non-technical staff.",
    skinClass: "pcard--lab",
    layers: ["Bilingual Next.js site", "Sanity CMS content model", "Automated Lattes sync"],
    skin: {
      kind: "lab",
      leadPt:
        "Site bilíngue para o laboratório de pesquisa LABNOV, com sincronização automática de publicações a partir da Plataforma Lattes e edição de conteúdo via Sanity CMS para a equipe não-técnica.",
      leadEn:
        "Bilingual site for the LABNOV research lab, with automatic publication sync from Brazil’s Plataforma Lattes and content editing through Sanity CMS for non-technical staff.",
      notePt: "O toggle acima é o mesmo componente do site real.",
      noteEn: "The toggle above is the same component that ships on the real site.",
    },
    // TODO(simon): add the live LABNOV URL.
    links: [],
    detail: {
      body: "A fully bilingual (PT / EN) website for UFCG’s LABNOV research laboratory. Publications sync automatically from Brazil’s Plataforma Lattes through a custom integration — including a manual-assisted workaround for reCAPTCHA protection — while non-technical staff edit everything else through Sanity CMS. Sections for projects, people, and publications, tuned for academic SEO.",
      role: "Full-stack developer — integration, CMS modelling, i18n",
      outcome:
        "Near-zero-maintenance publication list; staff update content without developer involvement",
      stack: "Next.js · Sanity CMS · Lattes integration · bilingual routing",
    },
  },
  {
    id: "financial",
    slug: "enterprise-billing",
    tag: "08 · enterprise backend, Accenture",
    title: "Enterprise Billing Optimization",
    dialogTitle: "Enterprise Billing Optimization — Accenture",
    lead: "Backend performance and reporting-automation work on an enterprise billing platform — profiling and tuning batch processes and replacing manual reporting steps with scripted pipelines.",
    skinClass: "pcard--term",
    layers: ["BI Publisher reporting", "Batch rating & billing (C)", "Oracle BRM platform"],
    skin: {
      kind: "term",
      log: "$ ./run_billing_cycle\n[ok]   batch loaded\n[ok]   rating pipeline tuned\n[ok]   report job automated\n[ ]    client + figures under NDA\n",
    },
    detail: {
      body: "Backend performance and reporting-automation work on an enterprise billing platform. Profiled and tuned batch rating and billing processes on Oracle BRM with C, and replaced manual reporting steps with shell-scripted pipelines feeding Oracle BI Publisher, delivered inside an Agile team. The client, transaction volumes, and performance figures are covered by an NDA.",
      role: "Custom Software Engineer — backend optimization & reporting automation",
      outcome:
        "Worked on batch-processing optimization",
      stack: "Oracle BRM · C · Shell · Oracle BI Publisher · Agile / JIRA",
    },
  },
];
