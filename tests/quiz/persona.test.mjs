// Kişilik testleri: her cevap sonucu etkiler (tek bir şık değişince eksenler ve eşleşme oranları değişir),
// her sonuç gerçekten çıkabilir ve metinlerin iki dili de dolu.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PERSONAS, personaResult } from "../../quiz/js/persona-data.js";

const pick = (q) => Math.floor(Math.random() * q[2].length);

test("30 kişilik testi, her biri 15 soru, 4-6 şık ve en az 15 sonuç", () => {
  assert.equal(PERSONAS.length, 30);
  assert.equal(new Set(PERSONAS.map((t) => t.id)).size, 30);
  for (const t of PERSONAS) {
    assert.equal(t.q.length, 15, t.id);
    for (const q of t.q) {
      assert.ok(q[2].length >= 4 && q[2].length <= 6, `${t.id}: ${q[0]} (${q[2].length} şık)`);
      assert.ok(q[0] && q[1] && q[3], `${t.id}: soru metni`);
      for (const o of q[2]) assert.ok(o[0] && o[1] && o[2].length === 4 && o[2].every((v) => Math.abs(v) <= 2), `${t.id}: ${o[0]}`);
      // aynı sorudaki iki şık aynı etkiyi yapamaz
      assert.equal(new Set(q[2].map((o) => o[2].join())).size, q[2].length, `${t.id}: ${q[0]} şıkları aynı ağırlıkta`);
    }
    assert.ok(t.r.length >= 15, `${t.id}: ${t.r.length} sonuç`);
    assert.equal(new Set(t.r.map((r) => r.n[0])).size, t.r.length, `${t.id}: aynı isimli sonuç`);
    assert.equal(new Set(t.r.map((r) => r.e)).size, t.r.length, `${t.id}: aynı emojili sonuç`);
    for (const r of t.r) assert.ok(r.e && r.n[0] && r.n[1] && r.d[0] && r.d[1] && r.v.length === 4, `${t.id}: ${r.n[0]}`);
  }
});

test("tek bir cevap değişince sonuç da değişir", () => {
  for (const t of PERSONAS) {
    for (let n = 0; n < 200; n++) {
      const a = t.q.map(pick);
      const base = personaResult(t, a);
      const i = Math.floor(Math.random() * t.q.length);
      const k = t.q[i][2].length;
      const b = a.slice();
      b[i] = (a[i] + 1 + Math.floor(Math.random() * (k - 1))) % k;
      const other = personaResult(t, b);
      const sig = (r) => JSON.stringify([r.axes, r.ranked.map((x) => [x.i, x.match])]);
      assert.notEqual(sig(base), sig(other), `${t.id}: soru ${i + 1}`);
    }
  }
});

test("her sonuç çıkabiliyor", () => {
  for (const t of PERSONAS) {
    const seen = new Set();
    for (let n = 0; n < 30000 && seen.size < t.r.length; n++) seen.add(personaResult(t, t.q.map(pick)).ranked[0].i);
    assert.equal(seen.size, t.r.length, `${t.id}: çıkmayan ${t.r.filter((_, i) => !seen.has(i)).map((r) => r.n[0]).join(", ")}`);
  }
});
