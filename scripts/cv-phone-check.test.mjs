import { test } from "node:test";
import assert from "node:assert/strict";
import { phoneHits } from "./cv-phone-check.mjs";

test("a phone number is caught in any common format; year ranges are not", () => {
  for (const t of ["+55 83 91234-5678", "(83) 91234-5678", "+33 6 12 34 56 78", "+1 555.123.4567"])
    assert.equal(phoneHits(`Campina Grande | ${t} | mail`).length, 1, t);
  assert.deepEqual(phoneHits("Jun 2022 – Jun 2023 · 2024 – present · 2020 - 2025 · 8,190 players · 24,260 docs"), []);
});
