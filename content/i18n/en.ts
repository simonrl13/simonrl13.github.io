/* English interface copy and section intros — the strings that used to be
   hard-coded in components. Profile facts and longer copy stay in
   content/site.ts, projects.ts, pipeline.ts and security.ts (the English
   source the chat assistant also reads). Every other locale must provide
   the same keys (see ./index.ts). */

export const enUi = {
  meta: { htmlLang: "en", ogLocale: "en_US", languageName: "English" },

  skipLink: "Skip to content",
  navLabel: "Section index",
  nav: { journey: "Journey", arsenal: "Arsenal", work: "Work", languages: "Languages", contact: "Contact", ask: "Ask" },
  /** nav link to the services page; empty = footer link only (English) */
  navServices: "",
  rail: { origin: "Origin", journey: "Journey", arsenal: "Arsenal", work: "Work", pipeline: "Detail", languages: "Languages", contact: "Contact" },
  menu: { open: "Open menu", close: "Close menu" },
  theme: { toLight: "Switch to the light theme", toDark: "Switch to the dark theme", lightTitle: "Light", darkTitle: "Dark" },
  langSwitch: { label: "Language" },

  origin: {
    eyebrow: "DRAWING",
    statusKey: "STATUS",
    cta: "Start a conversation",
    cv: "Download CV",
    cvNote: "(PDF)",
    /** the other CVs linked beside the button (site.links.cvs langs) */
    cvOthers: ["fr", "pt-BR"],
    titleBlockLabel: "Drawing title block",
    languagesLabel: "Spoken languages",
    dimLabel: "SHEET 1 / 1 — SCALE 1:1",
    /** {deg} = approximate initial great-circle bearing Origin → Western Europe (content/geo.ts) */
    bearingLabel: "BRG ≈{deg} → EUROPE",
  },
  journey: {
    title: "Journey",
    intro: "One throughline: learning how systems behave, then making them serve real needs — from physics engines to research infrastructure.",
  },
  arsenal: {
    title: "Technical arsenal",
    intro: "Read as a legend, not a tag cloud — grouped by the layer of the system each part touches.",
    credentials: "Certifications & Training",
    certifications: "Certifications",
    training: "Training",
  },
  work: {
    title: "Selected work",
    intro: "Selected projects. Each drawing is styled after what the thing actually is.",
    hint: "scroll →",
  },
  carousel: {
    label: "Project carousel, scrollable",
    prev: "Previous project",
    next: "Next project",
    more: "Read the full drawing",
    cardLanguage: "Card language",
    close: "Close",
    /** screen-reader label of a project's layer diagram; the layers follow */
    layers: "System layers, top to bottom",
    /** shown at the top of an English project dialog in another locale; empty in English */
    detailNote: "",
    /** dialog labels, in the dialog's language (PT keeps them English, like its dialogs) */
    role: "Role",
    outcome: "Outcome",
    /** card marker for projects with a video in the dialog */
    videoMark: "Video",
    /** the poster button reads "Play video: Scout (25 s)" */
    playVideo: "Play video",
    /** iframe title: "Scout, video (YouTube)" */
    videoFrame: "video (YouTube)",
    /** the slot for the recording of the demo, before and after it exists */
    walkthrough: "Demo walkthrough",
    walkthroughPending: "Demo walkthrough: video not recorded yet",
    /** shown instead of the demo link when the demo doesn't answer */
    demoOffline: "Demo offline",
    demoOfflineNote: "The live demo isn’t answering right now. Here is a real logged run instead, word for word.",
    exampleMeta: "Automated check of the deployed demo, 10 November 2026 · 5.6 s · tools: search_players, predict_value_change",
    exampleSource: "Full log on GitHub",
  },
  /** project pages (/work/<id>/): interface labels around the case study */
  project: {
    open: "Read the case study",
    caseStudy: "Case study",
    stack: "Stack",
    all: "All work",
  },
  pipeline: { manualStep: "manual step" },
  languages: {
    title: "Languages",
    intro: "Multilingual and Europe-bound — measured on the CEFR scale, read like a signal meter.",
    names: { PT: "Portuguese", EN: "English", FR: "French", ES: "Spanish" },
    native: "native",
  },
  contact: { title: "Contact" },
  footer: {
    builtWith: "built by hand with Next.js, TypeScript & plain CSS.",
    security: "How this site is secured",
  },
  securityUi: {
    controls: "Controls",
    limitations: "Known limitations",
    report: "Report a vulnerability",
    threatModel: "Full threat model: SECURITY.md on GitHub",
  },
  subpage: { back: "← Back to the drawing", footerBack: "back to simonlaborde.com" },
  notFound: { title: "No entry at this address", body: "This page doesn’t exist.", home: "Back to the home page" },

  chat: {
    tag: "LIVE QUERY CONSOLE",
    title: "Ask about my work",
    intro: "Grounded on this site’s content — a small demo of the AI/LLM work described above it.",
    dialogLabel: "Ask an assistant about Simon's work",
    close: "Close",
    you: "You",
    thinking: "Thinking",
    placeholder: "e.g. What's his strongest project?",
    inputLabel: "Your question",
    send: "Send",
    /** {email} is replaced with the contact email */
    fallback: "Couldn't reach the assistant just now — check your connection and try again, or email {email} directly.",
  },
  /** server responses from /api/chat, in the visitor's language */
  chatServer: {
    ip: "That's a lot of questions in a short time — try again in a few minutes, or email {email} directly.",
    global: "The assistant has reached today's limit — it resets at midnight UTC. In the meantime, email {email}.",
    unavailable: "The assistant is briefly unavailable — please try again shortly, or email {email}.",
    notConfigured: "This assistant isn't configured yet. Email {email} in the meantime.",
    rateLimited: "The assistant is in high demand right now — please try again shortly, or email {email}.",
    streamError: "Something went wrong answering that. Please try again, or email {email}.",
    /** the model API refuses the account (no credit, or the key): retrying won't help */
    offline: "The chat is offline for a moment. My projects and CV are on this page — or email {email}.",
    /** sent when no draft passes the grounding check */
    unverified: "I couldn't give you an answer I can stand behind on that one. Please ask Simon directly at {email}.",
  },
};
