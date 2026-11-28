// Google hesabıyla eşitleme senaryoları (account.js firstSync) + istatistiklerin cihazlar arası toplanması
import { test } from "node:test";
import assert from "node:assert/strict";
const { firstSync } = await import("../../quiz/js/account.js");
const st = await import("../../quiz/js/stats.js");

const SYNC = ["jqStats", "jqProfile", "jqCustomLists", "jqFavs", "jqBest", "jqNumBest", "jqLbBest", "jqDaily", "jqPlays", "jqHidden", "jqNostrKey", "jqNostrKeys", "jqRecent"];
class Mem { constructor() { this.m = new Map(); } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } clear() { this.m.clear(); } }
const snap = (ls) => Object.fromEntries(SYNC.map((k) => [k, ls.getItem(k)]).filter(([, v]) => v != null));
const apply = (ls, data) => { for (const k of SYNC) (data[k] == null ? ls.removeItem(k) : ls.setItem(k, data[k])); };
const use = (ls) => (globalThis.localStorage = ls);
const played = () => st.totals().played;
const K = (c) => c.repeat(64);

test("cihazlar, çıkış ve hesap değiştirme: sayılar kaybolmaz, iki kez sayılmaz, hesaplar karışmaz", () => {
  let cloudA = {}, cloudB = {};
  const PC = new Mem(), TEL = new Mem();
  // telefon: A hesabıyla 40 quiz
  use(TEL); TEL.setItem("jqNostrKey", K("b")); st.bump({ played: 40 });
  cloudA = firstSync({ local: snap(TEL), cloud: cloudA, owner: "", uid: "A", gname: "Eren", stash: {} }).data; apply(TEL, cloudA);
  // bilgisayar: misafirken 50 quiz, kendi anahtarı ve simgesi
  use(PC); PC.setItem("jqNostrKey", K("a")); PC.setItem("jqProfile", JSON.stringify({ name: "JinjaGames", avatar: "A", color: "mint", photo: "data:x" })); st.bump({ played: 50 });
  PC.setItem("jqLbBest", JSON.stringify({ "daily-x": 326 }));
  let r = firstSync({ local: snap(PC), cloud: cloudA, owner: "", uid: "A", gname: "Eren Oğur", stash: {} }); apply(PC, r.data); cloudA = r.data;
  assert.equal(played(), 90, "giriş: 50 + 40");
  assert.equal(JSON.parse(PC.getItem("jqProfile")).name, "Eren", "hesabın profili gelir");
  assert.equal(PC.getItem("jqNostrKey"), K("b"), "hesabın sıralama kimliği");
  assert.deepEqual(JSON.parse(PC.getItem("jqNostrKeys")).sort(), [K("a"), K("b")], "bilgisayarın eski anahtarı kaybolmaz");
  assert.equal(JSON.parse(PC.getItem("jqLbBest"))["daily-x"], 326, "rekor korunur");
  // çıkış: hiçbir şey silinmez; çıkışken 10 daha
  st.bump({ played: 10 });
  assert.equal(played(), 100);
  r = firstSync({ local: snap(PC), cloud: cloudA, owner: "A", uid: "A", gname: "Eren", stash: {} }); apply(PC, r.data); cloudA = r.data;
  assert.equal(played(), 100, "aynı hesaba yeniden giriş: 100 (190 değil)");
  // telefon sonraki eşitlemede (artımlı birleştirme)
  use(TEL); TEL.setItem("jqStats", st.mergeStats(cloudA.jqStats, TEL.getItem("jqStats")));
  assert.equal(played(), 100, "telefon da 100");
  // bilgisayarda başka hesap (B, yeni)
  use(PC); r = firstSync({ local: snap(PC), cloud: cloudB, owner: "A", uid: "B", gname: "Ayşe", stash: {} }); apply(PC, r.data); cloudB = r.data;
  let stash = r.stash;
  assert.equal(played(), 0, "B, A'nın sayılarını almaz");
  assert.deepEqual(JSON.parse(PC.getItem("jqProfile")), { name: "Ayşe", avatar: "headphones", color: "coral", photo: "" }, "B'ye A'nın fotoğrafı geçmez");
  assert.equal(PC.getItem("jqNostrKey"), null, "B'ye A'nın anahtarı geçmez (yenisi oluşturulur)");
  assert.ok(stash.A, "A'nın verisi kenarda");
  st.bump({ played: 5 });
  r = firstSync({ local: snap(PC), cloud: cloudA, owner: "B", uid: "A", gname: "Eren", stash }); apply(PC, r.data); stash = r.stash;
  assert.equal(played(), 100, "A'ya dönüş: kenardaki veriyle 100");
  assert.ok(stash.B, "B kenarda");
});

test("yeni hesap: ad Google'dan, simge ve fotoğraf yerelden; Google fotoğrafı alınmaz; başka cihaza simge gelir", () => {
  const N = new Mem(); use(N);
  N.setItem("jqNostrKey", K("c"));
  N.setItem("jqProfile", JSON.stringify({ name: "Misafir", avatar: "B", color: "sky", photo: "" }));
  st.bump({ played: 3 });
  const r = firstSync({ local: snap(N), cloud: {}, owner: "", uid: "C", gname: "  Can   Yılmaz  ", stash: {} }); apply(N, r.data);
  assert.equal(N.getItem("jqNostrKey"), K("c"));
  assert.deepEqual(JSON.parse(N.getItem("jqProfile")), { name: "Can Yılmaz", avatar: "B", color: "sky", photo: "" });
  const T2 = new Mem(); use(T2);
  T2.setItem("jqProfile", JSON.stringify({ name: "x", avatar: "headphones", color: "coral", photo: "" }));
  const r2 = firstSync({ local: snap(T2), cloud: r.data, owner: "", uid: "C", gname: "Can", stash: {} }); apply(T2, r2.data);
  assert.equal(JSON.parse(T2.getItem("jqProfile")).avatar, "B");
  assert.equal(T2.getItem("jqNostrKey"), K("c"));
});

test("listeler, favoriler, gizlenenler ve son oynananlar birleşir", () => {
  const local = {
    jqCustomLists: JSON.stringify([{ id: "my1", name: "Benim" }]),
    jqFavs: JSON.stringify(["a", "b"]),
    jqHidden: JSON.stringify([{ id: "x" }]),
    jqRecent: JSON.stringify([{ id: "q1", n: "Q1", at: 5 }, { id: "q2", n: "Q2", at: 9 }]),
    jqBest: JSON.stringify({ q1: 10, q2: 50 }),
  };
  const cloud = {
    jqCustomLists: JSON.stringify([{ id: "my2", name: "Öbür" }]),
    jqFavs: JSON.stringify(["b", "c"]),
    jqHidden: JSON.stringify([{ id: "y" }]),
    jqRecent: JSON.stringify([{ id: "q1", n: "Q1", at: 20 }]),
    jqBest: JSON.stringify({ q1: 30 }),
    jqProfile: JSON.stringify({ name: "Hesap" }),
  };
  const { data } = firstSync({ local, cloud, owner: "", uid: "Z", gname: "", stash: {} });
  assert.deepEqual(JSON.parse(data.jqCustomLists).map((l) => l.id).sort(), ["my1", "my2"]);
  assert.deepEqual(JSON.parse(data.jqFavs).sort(), ["a", "b", "c"]);
  assert.equal(JSON.parse(data.jqHidden).length, 2);
  assert.deepEqual(JSON.parse(data.jqRecent).map((r) => [r.id, r.at]), [["q1", 20], ["q2", 9]]);
  assert.deepEqual(JSON.parse(data.jqBest), { q1: 30, q2: 50 });
});
