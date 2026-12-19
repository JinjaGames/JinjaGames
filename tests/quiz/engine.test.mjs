// Oyun motoru (engine.js): akış, puanlama, otomatik geçiş, hayatta kalma, Sayı Quizi, sıralama sorusu.
// Zaman sahte saatle ilerletilir (gerçekte beklenmez).
import { test, mock } from "node:test";
import assert from "node:assert/strict";
const { Game, RANK_PTS, NUM_PTS } = await import("../../quiz/js/engine.js");
const { TRIVIA } = await import("../../quiz/js/trivia.js");
const { NUMCATS } = await import("../../quiz/js/numdata.js");

mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_800_000_000_000 });
const tick = (ms) => mock.timers.tick(ms);
const prof = (name) => ({ name, avatar: "headphones", color: "coral" });
const host = (solo) => new Game({ code: "TEST1", solo, host: { pid: "h", profile: prof("Kurucu") }, onChange: () => {} });
const trivia = TRIVIA[0];
const openQ = (g) => tick(Math.max(0, g.question.start - Date.now()) + 1);
const right = (g) => g.question.item.a[0];
const wrong = (g) => g.question.options.find((o) => o !== g.question.item.a[0]);

test("solo trivia: cevap verince sonuç, 5 sn sonra kendiliğinden sıradaki soru; son sorudan sonra bitiş", () => {
  const g = host(true);
  g.addSet({ list: trivia, kind: "trivia", items: trivia.items, count: 3, lid: trivia.id, qid: trivia.id });
  g.begin();
  assert.equal(g.phase, "question");
  openQ(g);
  g.answer("h", right(g));
  assert.equal(g.phase, "reveal");
  assert.ok(g.view("h").question.autoAt, "solo görünümde de geri sayım var");
  tick(4900);
  assert.equal(g.phase, "reveal");
  tick(200);
  assert.equal(g.phase, "question");
  assert.equal(g.index, 1);
  g.handle("h", { type: "next" }); // soru açıkken "sonraki" bir şey yapmaz
  assert.equal(g.index, 1);
  openQ(g); g.answer("h", wrong(g));
  g.handle("h", { type: "next" }); // sonuçta beklemeden geç
  assert.equal(g.index, 2);
  openQ(g); g.answer("h", right(g)); tick(5100);
  assert.equal(g.phase, "done");
  assert.equal(g.history.length, 1);
  assert.equal(g.history[0].top[0].pid, "h");
});

test("puan: doğru cevap hızla 10–100 arası, yanlış 0; süre bitince cevapsız soru kapanır", () => {
  const g = host(true);
  g.addSet({ list: trivia, kind: "trivia", items: trivia.items, count: 2, lid: trivia.id });
  g.begin(); openQ(g);
  g.answer("h", right(g));
  const a = g.question.answers.h;
  assert.ok(a.correct && a.points >= 99 && a.points <= 100, String(a.points));
  tick(5100); openQ(g);
  tick(g.seconds * 1000 + 200); // kimse cevaplamadı
  assert.equal(g.phase, "reveal");
  assert.equal(g.players[0].score, a.points);
});

test("lobi: herkes cevaplayınca sonuç, ayrılan oyuncu beklenmez, kurucu öne alamaz", () => {
  const g = host(false);
  g.join("p2", prof("İki"));
  g.join("p3", prof("Üç"));
  g.addSet({ list: trivia, kind: "trivia", items: trivia.items, count: 2, lid: trivia.id });
  g.handle("h", { type: "start" });
  openQ(g);
  g.handle("h", { type: "answer", q: g.question.id, answer: right(g) });
  g.handle("p2", { type: "answer", q: g.question.id, answer: wrong(g) });
  assert.equal(g.phase, "question", "biri daha cevaplamadı");
  g.players.find((p) => p.pid === "p3").online = false;
  g.checkAllAnswered();
  assert.equal(g.phase, "reveal");
  g.handle("h", { type: "next" });
  assert.equal(g.phase, "reveal", "lobide kurucu sonucu öne alamaz");
  assert.throws(() => g.handle("p2", { type: "start" }), /kurucu/);
  tick(5100);
  assert.equal(g.index, 1);
  assert.throws(() => g.handle("p2", { type: "answer", q: "eski", answer: "x" }), /kapandı/);
});

test("hayatta kalma (solo): ilk yanlışta oyun biter, seri sayılır", () => {
  const g = host(true);
  g.addSet({ list: trivia, kind: "trivia", items: trivia.items, survival: true, lid: trivia.id });
  g.begin();
  for (let i = 0; i < 3; i++) { openQ(g); g.answer("h", right(g)); tick(5100); }
  assert.equal(g.queue[0].streak, 3);
  openQ(g); g.answer("h", wrong(g)); tick(5100);
  assert.equal(g.phase, "done");
  assert.equal(g.queue[0].ranked, false, "hayatta kalma sıralamaya girmez");
});

test("Sayı Quizi (lobi): yanlış bilen elenir, son kalan kazanır, sıralama bonusu dağıtılır", () => {
  const g = host(false);
  g.join("p2", prof("İki"));
  g.addSet({ kind: "num", numcat: NUMCATS[0].id });
  g.begin();
  openQ(g);
  const q = g.question, big = q.item[0].v >= q.item[1].v ? 0 : 1;
  g.answer("h", q.options[big]);
  g.answer("p2", q.options[1 - big]);
  assert.equal(g.phase, "reveal");
  assert.equal(g.question.answers.h.points, NUM_PTS);
  assert.equal(g.players.find((p) => p.pid === "p2").out, 1, "p2 1. soruda elendi");
  tick(5100);
  assert.equal(g.phase, "done", "tek kişi kalınca oyun biter");
  const hp = g.players.find((p) => p.pid === "h");
  assert.ok(hp.bonus > 0 && hp.score === NUM_PTS + hp.bonus);
});

test("sıralama sorusu: tam doğru sıra en yüksek puan, yanlış biçim reddedilir", () => {
  const g = host(true);
  const pool = Array.from({ length: 20 }, (_, i) => `Şarkı ${i + 1}`);
  const items = [{ q: "En çok dinlenen", artist: "Test", cover: "", top: pool.slice(0, 5), pool }];
  g.addSet({ list: { name: "Test sıralama" }, kind: "rank", items, count: 1 });
  g.begin(); openQ(g);
  assert.throws(() => g.answer("h", ["Şarkı 1", "Şarkı 1"]), /farklı/);
  g.answer("h", pool.slice(0, 5));
  const a = g.question.answers.h;
  assert.ok(a.correct);
  assert.ok(a.points > (RANK_PTS.exact * 5 + RANK_PTS.perfect) * 0.95);
});

test("görünüm (view) başka oyuncunun cevabını ve gizli anahtarı sızdırmaz", () => {
  const g = host(false);
  g.join("p2", prof("İki"), "gizli-anahtar");
  g.addSet({ list: trivia, kind: "trivia", items: trivia.items, count: 2, lid: trivia.id });
  g.begin(); openQ(g);
  g.answer("h", right(g));
  const v = JSON.stringify(g.view("p2"));
  assert.ok(!v.includes("gizli-anahtar"));
  assert.ok(!v.includes(`"answer":"${right(g)}"`), "soru sürerken başkasının cevabı görünmez");
});

test("lobi: herkes 'Hazırım' derse sonuç ekranı beklemeden sıradaki soruya geçer", () => {
  const g = host(false);
  g.join("p2", prof("İki"));
  g.join("p3", prof("Üç"));
  g.addSet({ list: trivia, kind: "trivia", items: trivia.items, count: 3, lid: trivia.id });
  g.handle("h", { type: "start" });
  openQ(g);
  assert.doesNotThrow(() => g.handle("p2", { type: "ready" }), "soru sırasında hazır bir şey yapmaz");
  for (const p of ["h", "p2", "p3"]) g.handle(p, { type: "answer", q: g.question.id, answer: right(g) });
  assert.equal(g.phase, "reveal");
  g.handle("h", { type: "ready" });
  g.handle("p2", { type: "ready" });
  assert.equal(g.phase, "reveal", "biri daha hazır değil");
  assert.deepEqual(g.view("p3").ready, ["h", "p2"]);
  g.handle("p2", { type: "ready", on: false }); // geri alınabilir
  assert.deepEqual(g.view("p3").ready, ["h"]);
  g.players.find((p) => p.pid === "p3").online = false; // ayrılan oyuncu beklenmez
  g.handle("p2", { type: "ready" });
  assert.equal(g.phase, "question");
  assert.equal(g.index, 1);
  assert.deepEqual(g.view("h").ready, [], "yeni soruda hazırlar sıfırlanır");
});

test("lobi: quiz arasında yarıdan fazlası hazırsa sıradaki quiz başlar (2'de 2, 3'te 2)", () => {
  const play = (n) => {
    const g = host(false);
    for (let i = 2; i <= n; i++) g.join("p" + i, prof("O" + i));
    for (let k = 0; k < 2; k++) g.addSet({ list: trivia, kind: "trivia", items: trivia.items, count: 1, lid: trivia.id });
    g.handle("h", { type: "start" });
    openQ(g);
    tick(g.seconds * 1000 + 200);
    tick(5100);
    assert.equal(g.phase, "ranking");
    return g;
  };
  const g2 = play(2);
  g2.handle("p2", { type: "ready" });
  assert.equal(g2.phase, "ranking", "2 kişide 1 hazır yetmez");
  g2.handle("h", { type: "ready" });
  assert.equal(g2.phase, "question");
  assert.equal(g2.set, 1);
  const g3 = play(3);
  g3.handle("p2", { type: "ready" });
  assert.equal(g3.phase, "ranking");
  assert.equal(g3.view("p2").readyNeed, 2);
  g3.handle("p3", { type: "ready" });
  assert.equal(g3.phase, "question", "3 kişide 2 hazır yeter");
  const g4 = play(3);
  g4.handle("h", { type: "next" }); // kurucu beklemeden başlatabilir
  assert.equal(g4.phase, "question");
});

test("anime opening: ya anime ya şarkı sorulur, tek şık; diğerlerinin seçimleri görünür", () => {
  const items = Array.from({ length: 6 }, (_, i) => ({ yt: `abcdefghij${i}`, s: 0, anime: `Anime ${i}`, song: `Şarkı ${i}` }));
  for (const ask of ["anime", "song"]) {
    const g = host(false);
    g.join("p2", prof("İki"));
    g.addSet({ list: { name: "Op" }, kind: "op", items, count: 3, ask, lid: "an-op-" + ask });
    g.handle("h", { type: "start" });
    openQ(g);
    const q = g.question;
    const target = q.item[ask];
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(target));
    assert.ok(q.options.every((o) => o.startsWith(ask === "song" ? "Şarkı" : "Anime")));
    g.handle("h", { type: "answer", q: q.id, answer: target });
    assert.equal(g.view("h").question.votes.h, target, "kendi seçimi görünür");
    assert.ok(q.answers.h.correct && q.answers.h.points >= 99);
    g.handle("p2", { type: "answer", q: q.id, answer: q.options.find((o) => o !== target) });
    const v = g.view("p2").question;
    assert.equal(v.mode, "choice");
    assert.equal(Object.keys(v.votes).length, 2, "çözümde herkesin seçimi görünür");
    assert.equal(v.reveal.title, target);
    assert.equal(v.reveal.song, ask === "song" ? q.item.anime : q.item.song);
    assert.equal(q.answers.p2.points, 0);
  }
});

test("şarkı sorusu: herkes kesiti indirince geri sayım öne çekilir, indiremeyen varsa bekler", () => {
  const g = host(false);
  g.join("p2", prof("İki"), "anahtar2");
  const now = Date.now();
  g.phase = "question";
  g.queue = [{ kind: "song" }];
  g.set = 0;
  g.question = { id: "q1", answers: {}, minStart: now + 3000, start: now + 7000, end: now + 22000, loaded: [] };
  g.handle("h", { type: "loaded", q: "q1" });
  assert.equal(g.question.start, now + 7000, "ikinci oyuncu henüz indirmedi");
  g.handle("p2", { type: "loaded", q: "q1" });
  assert.equal(g.question.start, now + 3000);
  assert.equal(g.question.end, now + 18000, "cevap süresi aynı kalır");
  clearTimeout(g.timer);
});
