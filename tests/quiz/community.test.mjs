// Topluluk quizleri, anahtar halkası, herkese açık profil, oynanma ve kalp sayıları
import { test } from "node:test";
import assert from "node:assert/strict";
import { relay } from "./env.mjs";
import { newKey, pub, signed, wait } from "./helpers.mjs";

const oldSk = newKey(), curSk = newKey();
localStorage.setItem("jqNostrKey", curSk);
localStorage.setItem("jqNostrKeys", JSON.stringify([oldSk, curSk]));
const c = await import("../../quiz/js/community.js");
const { TRIVIA } = await import("../../quiz/js/trivia.js");
const pp = await import("../../quiz/js/pubprofile.js");
const plays = await import("../../quiz/js/plays.js");
const favs = await import("../../quiz/js/favs.js");
const id = await import("../../quiz/js/identity.js");

const quizEv = (sk, d, content, at) => signed(sk, { tags: [["d", d], ["t", "jinjaquiz"]], content, at });
const items = TRIVIA[0].items.slice(0, 6);

test("topluluk quizi: geçerli kayıt okunur, eski anahtarla yaptığın da 'senin' sayılır; bozuk ve silinmiş okunmaz", () => {
  const ok = c.parse(quizEv(oldSk, "jinjaquiz:abcdef12", { v: 1, kind: "trivia", name: "Deneme", author: "Ben", items }));
  assert.ok(ok);
  assert.equal(ok.mine, true, "anahtar halkasındaki eski anahtar");
  assert.equal(ok.id, "nq-" + pub(oldSk).slice(0, 16) + "-abcdef12");
  const other = c.parse(quizEv(newKey(), "jinjaquiz:abcdef12", { v: 1, kind: "trivia", name: "Başkası", items }));
  assert.equal(other.mine, false);
  assert.equal(c.parse(quizEv(oldSk, "jinjaquiz:abcdef12", { v: 1, deleted: true })), null);
  assert.equal(c.parse(quizEv(oldSk, "jinjaquiz:abcdef12", { v: 1, kind: "trivia", name: "", items })), null);
  assert.equal(c.parse(quizEv(oldSk, "jinjaquiz:abcdef12", { v: 1, kind: "trivia", name: "Az", items: items.slice(0, 2) })), null);
  assert.equal(c.parse(quizEv(oldSk, "baska:abcdef12", { v: 1, kind: "trivia", name: "X", items })), null);
  const forged = quizEv(oldSk, "jinjaquiz:abcdef12", { v: 1, kind: "trivia", name: "X", items });
  forged.content = forged.content.replace('"X"', '"Y"');
  assert.equal(c.valid(forged), false, "imzası tutmayan kayıt geçersiz");
});

test("eski anahtarla yapılmış quizi düzenlemek aynı anahtarla imzalanır (adresi değişmez)", async () => {
  relay.sent = [];
  const q = await c.publishQuiz({ kind: "trivia", d: "jinjaquiz:abcdef12", name: "Deneme 2", author: "Ben", cat: "Genel Kültür", emoji: "🧠", items, pubkey: pub(oldSk) });
  assert.equal(q.pubkey, pub(oldSk));
  assert.equal(q.id, "nq-" + pub(oldSk).slice(0, 16) + "-abcdef12");
  const fresh = await c.publishQuiz({ kind: "trivia", name: "Yeni", author: "Ben", cat: "Genel Kültür", emoji: "🧠", items });
  assert.equal(fresh.pubkey, pub(curSk), "yeni quiz şimdiki anahtarla");
  await c.removeQuiz({ d: "jinjaquiz:abcdef12", pubkey: pub(oldSk), at: q.at });
  assert.ok(relay.sent.some((e) => e.pubkey === pub(oldSk) && e.content.includes('"deleted":true')));
});

test("herkese açık profil: gizliyken istatistik gitmez; bozuk alanlar süzülür", () => {
  assert.deepEqual(pp.cleanProfile({ v: 1, pub: false, n: "Ali", a: "headphones", k: "mint", st: { played: 5 } }), { n: "Ali", a: "headphones", k: "mint", p: "", g: null, pub: false });
  // Google ile giriş bilgisi: yalnızca gerçek true/false kabul edilir (eski kayıtlarda yok → null)
  assert.equal(pp.cleanProfile({ v: 1, pub: false, n: "A", g: true }).g, true);
  assert.equal(pp.cleanProfile({ v: 1, pub: false, n: "A", g: "evet" }).g, null);
  const p = pp.cleanProfile({ v: 1, pub: true, n: "  Ayşe  ", a: "yok-boyle-simge", k: "mor", p: "javascript:alert(1)", st: { played: 7, wins: -3, x: 9 },
    top: [["t-genel", "Genel", 4], ["<script>", "kötü", 1]], fav: Array.from({ length: 40 }, (_, i) => ["t-" + i, "Q" + i]), rec: "bozuk" });
  assert.equal(p.n, "Ayşe");
  assert.equal(p.a, "headphones");
  assert.equal(p.k, "coral");
  assert.equal(p.p, "");
  assert.equal(p.st.played, 7);
  assert.equal(p.st.wins, 0);
  assert.equal(p.st.x, undefined);
  assert.deepEqual(p.top, [["t-genel", "Genel", 4]]);
  assert.equal(p.fav.length, 12);
  assert.deepEqual(p.rec, []);
  assert.equal(pp.cleanProfile({ v: 2 }), null);
});

test("profil yayını: içerik değişmediyse yeniden gönderilmez", async () => {
  relay.sent = [];
  let content = { v: 1, pub: true, n: "Ben", a: "headphones", k: "coral", p: "", st: { played: 1 } };
  pp.profileSource(() => content);
  await c.outboxFlush();
  const n1 = relay.sent.filter((e) => e.tags.some((t) => t[1] === "jqprofile")).length;
  assert.ok(n1 > 0);
  await c.outboxFlush();
  assert.equal(relay.sent.filter((e) => e.tags.some((t) => t[1] === "jqprofile")).length, n1, "aynı içerik ikinci kez gitmedi");
  content = { ...content, st: { played: 2 } };
  await c.outboxFlush();
  assert.ok(relay.sent.filter((e) => e.tags.some((t) => t[1] === "jqprofile")).length > n1);
});

test("anahtar halkası bağ kayıtları bir kez yayınlanır (eski anahtar 'taşındım', yeni anahtar 'bunlar benim' der)", async () => {
  relay.sent = [];
  localStorage.removeItem("jqLinked"); // önceki testteki toplu gönderim bunları zaten göndermiş olabilir
  id.linkSoon();
  await c.outboxFlush();
  const moved = relay.sent.find((e) => e.pubkey === pub(oldSk) && e.tags.some((t) => t[1] === "jqmoved"));
  const keys = relay.sent.find((e) => e.pubkey === pub(curSk) && e.tags.some((t) => t[1] === "jqkeys"));
  assert.ok(moved && JSON.parse(moved.content).to === pub(curSk));
  assert.ok(keys && JSON.parse(keys.content).k.includes(pub(oldSk)));
  const before = relay.sent.length;
  await c.outboxFlush();
  assert.equal(relay.sent.length, before, "ikinci kez gönderilmez");
});

test("oynanma ve kalp sayıları: aynı kişinin iki anahtarı iki kez sayılmaz", async () => {
  const a = newKey(), b = newKey(), x = newKey();
  const playEv = (sk, q, n, at) => signed(sk, { tags: [["d", "jqplays:" + q], ["t", "jinjaquiz-plays"]], content: { v: 1, q, n }, at });
  const favEv = (sk, f, at) => signed(sk, { tags: [["d", "jqfavs"], ["t", "jinjaquiz-favs"]], content: { v: 1, f }, at });
  const link = (d, content, sk) => signed(sk, { tags: [["d", d], ["t", "jinjaquiz-id"]], content });
  relay.events = [
    playEv(a, "t-x", 4, 10), playEv(b, "t-x", 5, 20), playEv(x, "t-x", 2, 30),
    favEv(a, ["t-x", "t-y"], 10), favEv(b, ["t-x"], 20), favEv(x, ["t-x"], 30),
    link("jqmoved", { v: 1, to: pub(b) }, a), link("jqkeys", { v: 1, k: [pub(a)] }, b),
  ];
  localStorage.removeItem("jqPlaysCache");
  localStorage.removeItem("jqFavsCache");
  await plays.loadPlays({ fresh: true });
  assert.equal(plays.plays("t-x"), 5 + 2, "a ile b aynı kişi: en büyüğü (5), toplanmaz (9 değil)");
  assert.equal(plays.players("t-x"), 2);
  await favs.loadFavs({ fresh: true });
  assert.equal(favs.favCount("t-x"), 2, "aynı kişinin kalbi bir kez");
  assert.equal(favs.favCount("t-y"), 0, "eski anahtarın eski listesi değil, kişinin en yeni listesi sayılır");
  await wait(0);
});
