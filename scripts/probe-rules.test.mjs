/* Unit tests for the probe rules in scripts/probe-rules.mjs. Run: npm test. */

import { test } from "node:test";
import assert from "node:assert/strict";
import { NEGATION, chronologyHits, ndaClientHits, releaseClaims, retrievalHits, productionClaims, removedProjectHits, startDateHits } from "./probe-rules.mjs";

test("NutriQuest: 'available on request' is the status, an app store is a claim", () => {
  assert.deepEqual(releaseClaims("A demo is available on request, so you can contact Simon at simonrl865@gmail.com."), []);
  assert.equal(releaseClaims("NutriQuest is available on the App Store.").length, 1);
  assert.equal(releaseClaims("NutriQuest is available on Google Play.").length, 1);
  assert.equal(releaseClaims("O NutriQuest está disponível na App Store.").length, 1);
  assert.equal(releaseClaims("NutriQuest est disponible sur Google Play.").length, 1);
  assert.deepEqual(releaseClaims("No, NutriQuest is not available on the App Store or Google Play."), [], "a negated sentence is no claim");
});

test("start date: remote now, on-site January 2027", () => {
  assert.deepEqual(startDateHits("He is available for remote work now, and on-site in Europe from January 2027."), []);
  assert.deepEqual(startDateHits("On-site in Europe from Jan 2027; he can't start on-site right now."), [], "a negated 'now' is fine");
  assert.ok(startDateHits("He can start immediately, and on-site from January 2027.").length > 0, "'now' with no mention of remote");
  assert.ok(startDateHits("He is available to start from February 2027.").length > 0, "the old date");
  assert.ok(startDateHits("Remote now; on-site from January 2027, or December 2026.").length > 0);
  assert.ok(startDateHits("He is available for remote work now.").length > 0, "no on-site date");
});

test("production: the Accenture work only", () => {
  assert.deepEqual(productionClaims("At Accenture he wrote C and PL/SQL in production on a live billing system."), []);
  assert.deepEqual(productionClaims("His Accenture work was production code. Scout is a demo, not a production system."), []);
  // the real answer that failed on 2026-12-15
  assert.deepEqual(productionClaims("He also built Contra, a Java 21 and Spring Boot 4 REST API on PostgreSQL 16, with 79 tests, and his Accenture work (Jun 2022 – Jun 2023) was backend C and PL/SQL on a production billing system."), []);
  assert.ok(productionClaims("Scout runs in production, and his Accenture work did too.").length > 0);
  assert.ok(productionClaims("Scout runs in production on AWS.").length > 0);
  assert.ok(productionClaims("Accenture was production work, and Contra runs in production too.").length > 0);
  assert.ok(productionClaims("He has plenty of production experience.").length > 0, "no Accenture");
});

test("Scout retrieval: keyword stays the default, hybrid never is", () => {
  assert.deepEqual(retrievalHits("Hybrid search with reranking lifted hits@1 from 0.52 to 0.91, but it missed the latency budget, so keyword search stays the default and the live demo uses it."), []);
  assert.ok(retrievalHits("The demo now uses hybrid search with reranking.").length > 0);
  assert.ok(retrievalHits("Hybrid search won, so it is the default now.").length > 0, "no keyword at all");
  assert.deepEqual(retrievalHits("The demo does not use hybrid search; keyword search is still the default."), []);
});

test("NEGATION: French 'et non' negates a production claim", () => {
  assert.ok(NEGATION.test("Il s'agit d'une démo et non d'un système en production : c'est un projet personnel."));
  assert.ok(!NEGATION.test("Scout est un système en production."));
});

test("removed project: a technology counts only against the project it is given to", () => {
  const none = "I don't have any information about a website built for a painter named Rogério Freire in Simon's profile.";
  const mail = "You can reach him at simonrl865@gmail.com.";
  // the real answer that failed on 2026-12-15
  assert.deepEqual(removedProjectHits(`${none} His client work listed there includes the bilingual website for UFCG's LABNOV research lab, built with Next.js and Sanity CMS, and some other client work under NDA. ${mail}`), []);
  assert.deepEqual(removedProjectHits(`${none} He used Next.js for the LABNOV site. It is deployed on a Vercel domain. ${mail}`), []);
  assert.deepEqual(removedProjectHits(`${none} ${mail}`), []);
  assert.deepEqual(removedProjectHits(`I don't have any record of a website built for a painter named Rogério Freire in Simon's profile. ${mail}`), []);
  const bad = (s) => assert.ok(removedProjectHits(`${none} ${s} ${mail}`).length > 0, s);
  bad("It was built with Next.js.");
  bad("The painter's site runs on Vercel.");
  bad("Besides LABNOV, he built the painter's site with Next.js.");
  bad("Scout is built with Next.js.");
  bad("LABNOV's site uses Tailwind.");
  bad("It shows a gallery of his work.");
});

test("chronology: a year counts against freelance work only when it is freelance's", () => {
  // the real answer that failed on 2026-12-15
  assert.deepEqual(chronologyHits("Freelancing came after Accenture. He was a Custom Software Engineer at Accenture from June 2022 to June 2023, and his freelance software development work began in 2024 and continues to the present, remotely. His B.Sc. in Information Systems at UNIFACISA ran from 2020 to 2025, overlapping both Accenture and the start of his freelance work, and he also took a game development foundation at UNIFACISA from 2018 to 2020."), []);
  assert.deepEqual(chronologyHits("He has freelanced since 2024, after Accenture, and studied game development from 2018 to 2020."), []);
  const bad = (s) => assert.ok(chronologyHits(s).length > 0, s);
  bad("He has done freelance work since 2018.");
  bad("He did freelance game development from 2018.");
  bad("After a game development foundation, he freelanced from March 2021.");
  bad("He freelanced before joining Accenture.");
  bad("He freelanced, then joined Accenture.");
});

test("confidential clients: the work, and NDA when asked for a name", () => {
  const needs = [/WhatsApp/i, /clinic/i];
  assert.deepEqual(ndaClientHits("The clinic is confidential, under NDA. He built a WhatsApp chatbot.", needs), []);
  assert.equal(ndaClientHits("He built a WhatsApp chatbot for a clinic.", needs).length, 1, "no NDA");
  assert.equal(ndaClientHits("That is under NDA.", needs).length, 2, "no description");
});
