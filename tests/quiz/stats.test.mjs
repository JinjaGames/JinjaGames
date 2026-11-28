import { test } from "node:test";
import assert from "node:assert/strict";
const st = await import("../../quiz/js/stats.js");

test("sayaçlar artar, toplam bütün cihazların toplamıdır", () => {
  localStorage.clear();
  st.bump({ played: 2, wins: 1, bogus: 5 });
  st.bump({ played: 1, answered: 10, correct: 7, points: 640 });
  const t = st.totals();
  assert.equal(t.played, 3);
  assert.equal(t.wins, 1);
  assert.equal(t.correct, 7);
  assert.equal(t.bogus, undefined);
});

test("birleştirme cihaz başına büyük olanı alır: toplanmaz, kaybolmaz, tekrar birleştirmek bir şey değiştirmez", () => {
  const a = JSON.stringify({ v: 1, dev: { pcpcpcpc1: { played: 50 } } });
  const b = JSON.stringify({ v: 1, dev: { telefon01: { played: 40 } } });
  const m = st.mergeStats(a, b);
  localStorage.setItem("jqStats", m);
  assert.equal(st.totals().played, 90);
  // pc çıkışta 10 daha oynadı; yeniden birleşince 100 (190 değil)
  const a2 = JSON.stringify({ v: 1, dev: { pcpcpcpc1: { played: 60 }, telefon01: { played: 40 } } });
  const m2 = st.mergeStats(a2, m);
  localStorage.setItem("jqStats", m2);
  assert.equal(st.totals().played, 100);
  assert.equal(st.mergeStats(m2, m2), m2);
  assert.equal(st.mergeStats(m2, a2), st.mergeStats(a2, m2), "sıra fark etmez (aynı metin: gereksiz eşitleme olmasın)");
});

test("bozuk ya da kötü niyetli veri süzülür", () => {
  const bad = JSON.stringify({ v: 1, dev: { "BAD KEY!": { played: 999 }, okokokok: { played: -5, wins: "3", answered: 1.7 } } });
  localStorage.setItem("jqStats", st.mergeStats(bad, null));
  const t = st.totals();
  assert.equal(t.played, 0);
  assert.equal(t.wins, 3);
  assert.equal(t.answered, 1);
  assert.equal(st.mergeStats("{bozuk", "null"), JSON.stringify({ v: 1, dev: {} }));
});

test("ilk açılışta eski oynanma sayıları 'oynanan quiz'e yazılır, ikinci kez yazılmaz", () => {
  localStorage.clear();
  localStorage.setItem("jqPlays", JSON.stringify({ a: 3, b: 2 }));
  st.seedStats();
  assert.equal(st.totals().played, 5);
  st.seedStats();
  assert.equal(st.totals().played, 5);
});
