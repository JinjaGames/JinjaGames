// Puan sıralaması: rölelerden toplama, imza ve mantık sınırı, kendi rekorunu gönderme, kimlik bağları
import { test } from "node:test";
import assert from "node:assert/strict";
import { relay } from "./env.mjs";
import { newKey, pub, scoreEv, signed } from "./helpers.mjs";

const mySk = newKey();
localStorage.setItem("jqNostrKey", mySk);
const b = await import("../../quiz/js/board.js");
const id = await import("../../quiz/js/identity.js");

test("sıralama: herkesin en iyi puanı, bozuk imza ve sınır dışı puan sayılmaz, ben doğru sıradayım", async () => {
  const others = Array.from({ length: 15 }, newKey);
  relay.events = others.map((sk, i) => scoreEv(sk, "t-genel1", 1000 - i * 50, "P" + i, 100 + i));
  relay.events.push(scoreEv(others[0], "t-genel1", 10, "P0-eski", 50));
  relay.events.push(scoreEv(mySk, "t-genel1", 340, "Ben", 500));
  const bad = scoreEv(others[1], "t-genel1", 990, "Hileli", 600);
  bad.content = bad.content.replace("990", "999");
  relay.events.push(bad);
  relay.events.push(scoreEv(others[2], "t-genel1", 5000, "Sınır", 700));
  relay.events.push(scoreEv(others[3], "t-genel1", 900, "Tutarsız", 800, 3)); // 3 doğruyla 900 olmaz
  const rows = await b.loadBoard("t-genel1");
  assert.equal(rows.length, 16);
  assert.equal(rows[0].n, "P0");
  assert.equal(rows[0].s, 1000);
  assert.equal(rows.findIndex(b.isMine), 14);
  for (const n of ["Hileli", "Sınır", "P0-eski", "Tutarsız"]) assert.ok(!rows.some((r) => r.n === n), n);
});

test("yalnızca rekor kırılınca gönderilir", async () => {
  relay.sent = [];
  const r2 = await b.submitScore({ key: "t-genel1", score: 300, name: "Ben" });
  const r3 = await b.submitScore({ key: "t-genel1", score: 900, correct: 10, name: "Ben" });
  const r4 = await b.submitScore({ key: "t-genel1", score: 500, name: "Ben" });
  assert.ok(r2.sent && r3.sent && !r4.sent);
  assert.equal(b.peekBoard("t-genel1").find(b.isMine).s, 900);
  assert.ok(relay.sent.length > 0);
});

test("Sayı Quizi seri sınırı yalnızca Sayı Quizine uygulanır; topluluk quizleri ('nq-<16 hane>-…') puanlı sayılır", () => {
  assert.equal(b.plausible("nq-nufus", 300, 10), true);
  assert.equal(b.plausible("nq-nufus", 301, 10), false);
  assert.equal(b.plausible("nq-0123456789abcdef-aa11bb22cc33dd44", 900, 10), true);
  assert.equal(b.plausible("t-genel1", 1001, 10), false);
  assert.equal(b.plausible("an-op", 1500, 10), true);
});

test("sıralamada görünmeyen yerel rekor şimdiki kimlikle yazılır (hesaba bağlanınca kaybolan satır)", async () => {
  localStorage.setItem("jqLbBest", JSON.stringify({ "daily-20991231": 326 }));
  relay.events = [scoreEv(newKey(), "daily-20991231", 400, "Biri", 10)];
  await b.loadBoard("daily-20991231");
  assert.equal(await b.claimMine("daily-20991231", { name: "Ben", avatar: "headphones", color: "coral" }), true);
  const me = b.peekBoard("daily-20991231").find(b.isMine);
  assert.equal(me.s, 326);
  assert.equal(await b.claimMine("daily-20991231", { name: "Ben" }), false, "ikinci kez yazılmaz");
});

test("kimlik bağı: iki yönlü bağlı anahtarlar tek kişi, tek yönlü sayılmaz", async () => {
  const oldSk = newKey(), newSk = newKey(), liar = newKey(), victim = newKey();
  const tag = (d, content, sk) => signed(sk, { tags: [["d", d], ["t", "jinjaquiz-id"]], content });
  id._rebuildAliases([
    tag("jqmoved", { v: 1, to: pub(newSk) }, oldSk),
    tag("jqkeys", { v: 1, k: [pub(oldSk)] }, newSk),
    tag("jqmoved", { v: 1, to: pub(victim) }, liar), // kurbanın onayı yok
  ]);
  assert.equal(id.canon(pub(oldSk)), pub(newSk));
  assert.equal(id.canon(pub(liar)), pub(liar));
  assert.deepEqual(id.keysOf(pub(newSk)).sort(), [pub(newSk), pub(oldSk)].sort());
  relay.events = [scoreEv(oldSk, "t-bag", 700, "Eski ad", 10), scoreEv(newSk, "t-bag", 500, "Yeni ad", 20), scoreEv(liar, "t-bag", 900, "Yalancı", 30)];
  const rows = await b.loadBoard("t-bag", { fresh: true });
  // loadBoard bağları rölelerden yeniden okur; röleye de koyalım
  relay.events.push(tag("jqmoved", { v: 1, to: pub(newSk) }, oldSk), tag("jqkeys", { v: 1, k: [pub(oldSk)] }, newSk));
  const rows2 = await b.loadBoard("t-bag", { fresh: true });
  const r = rows2.find((x) => x.pk === pub(newSk));
  assert.ok(r, "bağlı kişi tek satır");
  assert.equal(r.s, 700, "en iyi puanı (eski anahtardan)");
  assert.equal(r.n, "Yeni ad", "en yeni adıyla");
  assert.ok(!rows2.some((x) => x.pk === pub(oldSk)), "eski anahtar ayrı satır değil");
  assert.ok(rows2.some((x) => x.pk === pub(liar)), "tek yönlü bağ sayılmaz");
  assert.ok(rows.length >= 2);
});
