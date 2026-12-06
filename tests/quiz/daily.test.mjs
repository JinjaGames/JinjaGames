// Günün quizi: her gün 10 soru, her biri ayrı kategoriden, aynı soru iki kez gelmez; aynı gün herkese aynı.
import { test } from "node:test";
import assert from "node:assert/strict";
const { TRIVIA } = await import("../../quiz/js/trivia.js");
const { dailyQuiz, FILL_FROM } = await import("../../quiz/js/daily.js");

const days = (from, n) => Array.from({ length: n }, (_, i) => new Date(Date.parse(from + "T12:00:00Z") + i * 86400e3).toISOString().slice(0, 10));

test("her gün tam 10 soru, 10 ayrı kategori, dört şıklı ve tekrarsız", () => {
  for (const d of days(FILL_FROM, 3 * 366)) {
    const q = dailyQuiz(TRIVIA, d);
    assert.equal(q.items.length, 10, `${d}: ${q.items.length} soru`);
    assert.equal(new Set(q.cats).size, 10, `${d}: kategori tekrarı`);
    assert.equal(new Set(q.items.map((it) => it.q)).size, 10, `${d}: aynı soru iki kez`);
    for (const it of q.items) assert.ok(it.a.length === 4 && !it.img && !it.qf && !it.qs, `${d}: ${it.q}`);
  }
});

test("aynı tarih her seferinde aynı quizi verir", () => {
  for (const d of days("2026-12-01", 30)) assert.deepEqual(dailyQuiz(TRIVIA, d), dailyQuiz(TRIVIA, d), d);
});
