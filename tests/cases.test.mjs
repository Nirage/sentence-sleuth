import test from "node:test";
import assert from "node:assert/strict";
import { accuracy, cases, isUnlocked } from "../src/lib/cases.ts";

test("levels unlock only after every earlier case is complete", () => {
  const results = Object.fromEntries(cases.filter((item) => item.level === 1).map((item) => [item.id, { mistakes: 0, corrections: 1 }]));
  assert.equal(isUnlocked(1, {}), true);
  assert.equal(isUnlocked(2, {}), false);
  assert.equal(isUnlocked(2, results), true);
  assert.equal(isUnlocked(3, results), false);
});

test("accuracy counts mistakes as well as successful corrections", () => {
  assert.equal(accuracy({}), 0);
  assert.equal(accuracy({ 1: { corrections: 2, mistakes: 1 } }), 67);
});

test("every case has solvable corrections", () => {
  for (const item of cases) {
    const mistakes = item.words.filter((word) => word.mistake);
    assert.ok(mistakes.length > 0);
    for (const word of mistakes) assert.ok(word.mistake.options.includes(word.mistake.answer));
  }
});
