import { test } from "node:test";
import assert from "node:assert/strict";
import { facts } from "./i18n-facts.mjs";

test("the same facts written three ways are equal", () => {
  const en = facts("8,190 players; MAE 0.357; ~13% lower; Jun 2022 – Jun 2023; 2024 – present; 23/25", "en");
  assert.deepEqual(facts("8 190 joueurs ; MAE 0,357 ; environ 13 % ; juin 2022 – juin 2023 ; 2024 – aujourd’hui ; 23/25", "fr"), en);
  assert.deepEqual(facts("8.190 jogadores; MAE 0,357; cerca de 13%; jun. 2022 – jun. 2023; 2024 – atual; 23/25", "pt-BR"), en);
});

test("words that look like months only count before a year", () => {
  assert.deepEqual(facts("Market-Value Forecasting", "en"), []);
  assert.deepEqual(facts("août 2026", "fr"), facts("Aug 2026", "en"));
});
