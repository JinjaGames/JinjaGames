// JinjaQuiz topluluk quizlerini kalıcı tutar.
// Herkese açık Nostr röleleri eski kayıtları zamanla silebilir; bu betik rölelerdeki imzalı kayıtları
// quiz/data/community.json içine biriktirir (tam arşiv; sınırsız, hiçbir quiz atılmaz; yedek ve YouTube işi okur).
// Site bunu değil, buradan üretilen bölünmüş arşivi okur (quiz/data/community/). Rölelerde eksik kalanları
// betik rölelere geri gönderir. Kayıtlar imzalı olduğu için arşivdeki hiçbir quiz değiştirilemez.
// Puan sıralaması kayıtlarını da (quiz/js/board.js) quiz/data/scores.json içine biriktirir.
// Kullanım: node tools/archive_community.mjs   (GitHub Actions'ta 6 saatte bir çalışır)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { plausible } from "../quiz/js/scorerules.js";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { schnorr, sha256, bytesToHex, hexToBytes } from "../quiz/vendor/nostr-sign.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "quiz/data/community.json");
const RELAYS = ["wss://nos.lol", "wss://relay.primal.net", "wss://relay.damus.io", "wss://nostr.mom", "wss://relay.nostr.band", "wss://offchain.pub"];
const KIND = 30078;
const TAG = "jinjaquiz";
// Sitedeki SONG_CUTOFF ile aynı: bu tarihten önceki şarkı listeleri arşive alınmaz.
const SONG_CUTOFF = Number((readFileSync(join(ROOT, "quiz/js/community.js"), "utf8").match(/SONG_CUTOFF = (\d+)/) || [])[1] || 0);
const enc = new TextEncoder();

const dTag = (e) => (e.tags.find((t) => t[0] === "d") || [])[1] || "";
function valid(e) {
  try {
    if (!e || e.kind !== KIND || typeof e.content !== "string" || e.content.length > 60000) return false;
    if (!/^jinjaquiz:[a-z0-9]{6,24}$/.test(dTag(e))) return false;
    if (!e.tags.some((t) => t[0] === "t" && t[1] === TAG)) return false;
    if (e.created_at < SONG_CUTOFF && !/"kind":"trivia"/.test(e.content)) return false;
    const id = bytesToHex(sha256(enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))));
    if (id !== e.id) return false;
    return schnorr.verify(hexToBytes(e.sig), hexToBytes(e.id), hexToBytes(e.pubkey));
  } catch {
    return false;
  }
}
const pick = ({ id, pubkey, created_at, kind, tags, content, sig }) => ({ id, pubkey, created_at, kind, tags, content, sig });

function fetchRelay(url) {
  return new Promise((resolve) => {
    const got = [];
    let ws;
    const done = () => { clearTimeout(t); try { ws.close(); } catch {} resolve(got); };
    const t = setTimeout(done, 12000);
    try { ws = new WebSocket(url); } catch { return done(); }
    ws.onopen = () => ws.send(JSON.stringify(["REQ", "arc", { kinds: [KIND], "#t": [TAG], limit: 1000 }]));
    ws.onerror = done;
    ws.onmessage = (m) => {
      let x;
      try { x = JSON.parse(m.data); } catch { return; }
      if (x[0] === "EVENT" && x[1] === "arc") got.push(x[2]);
      if ((x[0] === "EOSE" || x[0] === "CLOSED") && x[1] === "arc") done();
    };
  });
}

let old = [];
try { old = JSON.parse(readFileSync(OUT, "utf8")).events || []; } catch {}
const best = new Map();
const add = (e) => {
  if (!valid(e)) return;
  const k = e.pubkey + "|" + dTag(e);
  const p = best.get(k);
  // NIP-01: daha yeni olan, eşitse kimliği küçük olan kazanır. Silinmiş sürüm de saklanır ki geri gelmesin.
  if (!p || p.created_at < e.created_at || (p.created_at === e.created_at && e.id < p.id)) best.set(k, pick(e));
};
old.forEach(add);
const before = JSON.stringify(old.map((e) => e.id).sort());
const results = await Promise.all(RELAYS.map(fetchRelay));
results.flat().forEach(add);
const events = [...best.values()].sort((a, b) => b.created_at - a.created_at);
const after = JSON.stringify(events.map((e) => e.id).sort());
console.log(`Röleler: ${results.map((r, i) => `${RELAYS[i].slice(6)}=${r.length}`).join(", ")}`);
console.log(`Arşiv: ${old.length} → ${events.length} kayıt`);
if (before === after && old.length) {
  console.log("Değişiklik yok.");
} else {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify({ note: "JinjaQuiz topluluk quizleri arşivi (imzalı Nostr kayıtları). tools/archive_community.mjs üretir.", events }) + "\n");
}

// ---- Site için bölünmüş arşiv ----
// Site community.json'u indirmez (quiz sayısıyla büyür): ana sayfa için hafif dizin (quiz/data/community/index.json),
// her quizin imzalı kaydı da kendi dosyasında (quiz/data/community/q/<anahtar16>-<kimlik>.json; quiz açılınca indirilir).
// Dizindeki alanlar sitenin kendi süzgecinden (quiz/js/community.js, parse) geçirilerek yazılır.
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { parse } = await import("../quiz/js/community.js");
const CDIR = join(ROOT, "quiz/data/community");
const QDIR = join(CDIR, "q");
mkdirSync(QDIR, { recursive: true });
const writeIfChanged = (path, body) => {
  let old = "";
  try { old = readFileSync(path, "utf8"); } catch {}
  if (old !== body) { writeFileSync(path, body); return true; }
  return false;
};
const items = [];
const keepFiles = new Set();
let upto = 0, changedFiles = 0;
for (const e of events) {
  upto = Math.max(upto, e.created_at);
  const d = dTag(e);
  const q = parse(e);
  if (!q) { items.push({ d, pk: e.pubkey, at: e.created_at, del: 1 }); continue; } // sahibince kaldırılmış ya da geçersiz
  items.push({
    d, pk: e.pubkey, at: e.created_at, kind: q.kind, name: q.name, desc: q.desc || undefined, author: q.author,
    emoji: q.emoji || undefined, picture: q.picture || undefined, artist: q.artist || undefined, artistId: q.artistId || undefined,
    cat: q.kind === "trivia" ? q.cat : undefined, rev: q.rev ? 1 : undefined, n: (q.tracks || q.items || []).length,
    pics: q.pics?.length > 1 ? q.pics : undefined,
  });
  const file = `${e.pubkey.slice(0, 16)}-${d.slice(10)}.json`;
  keepFiles.add(file);
  if (writeIfChanged(join(QDIR, file), JSON.stringify(pick(e)) + "\n")) changedFiles++;
}
// Dosyası kalan ama artık geçerli sürümü olmayan (sahibinin kaldırdığı) quizlerin içeriği sunulmaz.
for (const f of readdirSync(QDIR)) if (f.endsWith(".json") && !keepFiles.has(f)) { unlinkSync(join(QDIR, f)); changedFiles++; }
const indexChanged = writeIfChanged(join(CDIR, "index.json"), JSON.stringify({ note: "JinjaQuiz topluluk quizleri dizini (tools/archive_community.mjs üretir). İçerik: q/<anahtar16>-<kimlik>.json", upto, items }) + "\n");
console.log(`Bölünmüş arşiv: ${items.length} dizin satırı, ${keepFiles.size} quiz dosyası, ${changedFiles} dosya değişti${indexChanged ? ", dizin güncellendi" : ""}`);

// ---- Rölelerde eksik kalan kayıtları geri yaz ----
// Röleler eski kayıtları silebilir; arşivdeki imzalı kayıt değiştirilemez, olduğu gibi geri gönderilir.
const onRelays = new Map();
for (const e of results.flat()) {
  if (!valid(e)) continue;
  const k = e.pubkey + "|" + dTag(e);
  const p = onRelays.get(k);
  if (!p || e.created_at > p.created_at) onRelays.set(k, e);
}
const heal = events.filter((e) => { const r = onRelays.get(e.pubkey + "|" + dTag(e)); return !r || r.created_at < e.created_at; }).slice(0, 40);
function publish(url, e) {
  return new Promise((resolve) => {
    let ws;
    const done = (v) => { clearTimeout(t); try { ws.close(); } catch {} resolve(v); };
    const t = setTimeout(() => done(false), 8000);
    try { ws = new WebSocket(url); } catch { return done(false); }
    ws.onopen = () => ws.send(JSON.stringify(["EVENT", e]));
    ws.onerror = () => done(false);
    ws.onmessage = (m) => { try { const x = JSON.parse(m.data); if (x[0] === "OK" && x[1] === e.id) done(!!x[2]); } catch {} };
  });
}
let healed = 0;
for (const e of heal) if ((await Promise.all(RELAYS.map((u) => publish(u, e)))).some(Boolean)) healed++;
if (heal.length) console.log(`Rölelere geri yazılan: ${healed}/${heal.length}`);
// Arşivdeki imzalı kayıtlardan rölelerde hiç karşılığı (aynı kişi + aynı d) kalmayanlar geri yazılır (her çalışmada en çok `max`).
// Röleler eski kayıtları silse de puanlar, kimlik bağları ve profiller böylece rölelerde de yaşamaya devam eder.
async function healMissing(label, archived, fetched, max = 40) {
  const seen = new Set(fetched.filter(Boolean).map((e) => e.pubkey + "|" + dTag(e)));
  const todo = archived.filter((e) => !seen.has(e.pubkey + "|" + dTag(e))).slice(0, max);
  let n = 0;
  for (const e of todo) if ((await Promise.all(RELAYS.map((u) => publish(u, e)))).some(Boolean)) n++;
  if (todo.length) console.log(`${label}: rölelere geri yazılan ${n}/${todo.length}`);
}


// ---- Engel listesi (quiz/data/blocked.json) ----
// Engellenen oyuncu anahtarlarının (ör. test kimlikleri) puan, oynanma ve kalp kayıtları arşive alınmaz.
// (Topluluk quizleri engellense de yedek olarak yukarıda arşivlenmeye devam eder; site göstermez.)
let BLOCKED = new Set();
try { BLOCKED = new Set((JSON.parse(readFileSync(join(ROOT, "quiz/data/blocked.json"), "utf8")).pubkeys || []).map((k) => String(k).toLowerCase())); } catch {}
const BLOCKED12 = new Set([...BLOCKED].map((k) => k.slice(0, 12)));

// ---- Puan sıralaması kayıtları (quiz/js/board.js) ----
// Her oyuncunun her quizdeki en İYİ kaydı saklanır (röleler yalnızca en yenisini tutar).
const SCORES = join(ROOT, "quiz/data/scores.json");
const SCORE_TAG = "jinjaquiz-score";
const MAX_SCORES = 20000;
const scoreOf = (e) => { try { const c = JSON.parse(e.content); return Number.isInteger(c?.s) ? c.s : -1; } catch { return -1; } };
function validScore(e) {
  try {
    if (!e || e.kind !== KIND || typeof e.content !== "string" || e.content.length > 600) return false;
    const d = dTag(e);
    if (!/^jqscore:[a-z0-9][a-z0-9-]{0,63}$/.test(d)) return false;
    if (!e.tags.some((t) => t[0] === "t" && t[1] === SCORE_TAG)) return false;
    const c = JSON.parse(e.content);
    if (!c || c.v !== 1 || "jqscore:" + c.q !== d || !Number.isInteger(c.s) || c.s < 0 || c.s > 2000) return false;
    // sitenin kuralları (quiz/js/scorerules.js): en yüksek puan, insan hızı, tarih
    if (!plausible(c.q, c.s, Math.max(0, Math.min(10, Number(c.c) | 0)), e.created_at)) return false;
    const id = bytesToHex(sha256(enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))));
    if (id !== e.id) return false;
    return schnorr.verify(hexToBytes(e.sig), hexToBytes(e.id), hexToBytes(e.pubkey));
  } catch {
    return false;
  }
}
function fetchScores(url) {
  return new Promise((resolve) => {
    const got = [];
    let ws;
    const done = () => { clearTimeout(t); try { ws.close(); } catch {} resolve(got); };
    const t = setTimeout(done, 15000);
    try { ws = new WebSocket(url); } catch { return done(); }
    ws.onopen = () => ws.send(JSON.stringify(["REQ", "sc", { kinds: [KIND], "#t": [SCORE_TAG], limit: 5000 }]));
    ws.onerror = done;
    ws.onmessage = (m) => {
      let x;
      try { x = JSON.parse(m.data); } catch { return; }
      if (x[0] === "EVENT" && x[1] === "sc") got.push(x[2]);
      if ((x[0] === "EOSE" || x[0] === "CLOSED") && x[1] === "sc") done();
    };
  });
}
let oldS = [];
try { oldS = JSON.parse(readFileSync(SCORES, "utf8")).events || []; } catch {}
const bestS = new Map();
const addS = (e) => {
  if (!validScore(e) || BLOCKED.has(e.pubkey)) return;
  const k = e.pubkey + "|" + dTag(e);
  const p = bestS.get(k);
  const s = scoreOf(e), ps = p ? scoreOf(p) : -1;
  if (!p || s > ps || (s === ps && e.created_at > p.created_at)) bestS.set(k, pick(e)); // eşit puanda yenisi: güncel ad / fotoğraf
};
oldS.forEach(addS);
const beforeS = JSON.stringify(oldS.map((e) => e.id).sort());
const resS = await Promise.all(RELAYS.map(fetchScores));
resS.flat().forEach(addS);
const scoreEvents = [...bestS.values()].sort((a, b) => b.created_at - a.created_at).slice(0, MAX_SCORES);
console.log(`Puan kayıtları: ${oldS.length} → ${scoreEvents.length}`);
await healMissing("Puan kayıtları", scoreEvents, resS.flat());
if (beforeS !== JSON.stringify(scoreEvents.map((e) => e.id).sort()) || !oldS.length) {
  mkdirSync(dirname(SCORES), { recursive: true });
  writeFileSync(SCORES, JSON.stringify({ note: "JinjaQuiz puan sıralaması arşivi (imzalı Nostr kayıtları, oyuncu başına en iyi puan). tools/archive_community.mjs üretir.", events: scoreEvents }) + "\n");
}
// ---- Oynanma sayıları (quiz/js/plays.js) ----
// Her oyuncunun her quiz için kaydında o quizi kaç kez bitirdiği yazar; arşiv kişi başına en yüksek sayıyı tutar
// (kişi = açık anahtarın ilk 12 hanesi). Site toplamı arşiv + rölelerden hesaplar.
const PLAYS = join(ROOT, "quiz/data/plays.json");
const PLAYS_TAG = "jinjaquiz-plays";
const PLAYS_MAX = 100;
function playOf(e) {
  try {
    if (!e || e.kind !== KIND || typeof e.content !== "string" || e.content.length > 400) return null;
    if (!e.tags.some((t) => t[0] === "t" && t[1] === PLAYS_TAG)) return null;
    const c = JSON.parse(e.content);
    const k = String(c?.q || "");
    if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(k) || /^(my|dz)/.test(k) || dTag(e) !== "jqplays:" + k || c.v !== 1 || !Number.isInteger(c.n) || c.n < 1) return null;
    const id = bytesToHex(sha256(enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))));
    if (id !== e.id || !schnorr.verify(hexToBytes(e.sig), hexToBytes(e.id), hexToBytes(e.pubkey))) return null;
    return { k, pk: e.pubkey.slice(0, 12), n: Math.min(PLAYS_MAX, c.n) };
  } catch {
    return null;
  }
}
function fetchPlays(url) {
  return new Promise((resolve) => {
    const got = [];
    let ws;
    const done = () => { clearTimeout(t); try { ws.close(); } catch {} resolve(got); };
    const t = setTimeout(done, 15000);
    try { ws = new WebSocket(url); } catch { return done(); }
    ws.onopen = () => ws.send(JSON.stringify(["REQ", "pl", { kinds: [KIND], "#t": [PLAYS_TAG], limit: 5000 }]));
    ws.onerror = done;
    ws.onmessage = (m) => {
      let x;
      try { x = JSON.parse(m.data); } catch { return; }
      if (x[0] === "EVENT" && x[1] === "pl") got.push(x[2]);
      if ((x[0] === "EOSE" || x[0] === "CLOSED") && x[1] === "pl") done();
    };
  });
}
let by = {};
try { by = JSON.parse(readFileSync(PLAYS, "utf8")).by || {}; } catch {}
const beforeP = JSON.stringify(by);
const resP = await Promise.all(RELAYS.map(fetchPlays));
let nP = 0;
for (const e of resP.flat()) {
  const p = playOf(e);
  if (p && BLOCKED12.has(p.pk)) continue;
  if (!p) continue;
  nP++;
  by[p.k] ||= {};
  if (!(by[p.k][p.pk] >= p.n)) by[p.k][p.pk] = p.n;
}
const sortedBy = Object.fromEntries(Object.keys(by).sort().map((k) => [k, Object.fromEntries(Object.entries(by[k]).sort())]));
console.log(`Oynanma kayıtları: ${nP} geçerli, ${Object.keys(sortedBy).length} quiz`);
if (JSON.stringify(sortedBy) !== beforeP) {
  writeFileSync(PLAYS, JSON.stringify({ note: "JinjaQuiz oynanma sayıları (kişi başına en yüksek sayı; kişi = açık anahtarın ilk 12 hanesi). tools/archive_community.mjs üretir.", by: sortedBy }) + "\n");
}

// ---- Favoriler / kalp sayıları (quiz/js/favs.js) ----
// Her oyuncunun tek kaydı (d = "jqfavs") favori quizlerinin listesidir; arşiv kişi başına EN YENİ listeyi tutar
// (kalbi geri alan sayılmasın). Kişi = açık anahtarın ilk 12 hanesi.
const FAVS = join(ROOT, "quiz/data/favs.json");
const FAVS_TAG = "jinjaquiz-favs";
const favId = (k) => /^[a-z0-9][a-z0-9-]{0,63}$/.test(k) && !/^(my|dz)/.test(k);
function favOf(e) {
  try {
    if (!e || e.kind !== KIND || typeof e.content !== "string" || e.content.length > 30000) return null;
    if (dTag(e) !== "jqfavs" || !e.tags.some((t) => t[0] === "t" && t[1] === FAVS_TAG)) return null;
    const c = JSON.parse(e.content);
    if (!c || c.v !== 1 || !Array.isArray(c.f)) return null;
    const id = bytesToHex(sha256(enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))));
    if (id !== e.id || !schnorr.verify(hexToBytes(e.sig), hexToBytes(e.id), hexToBytes(e.pubkey))) return null;
    return { pk: e.pubkey.slice(0, 12), at: e.created_at, f: [...new Set(c.f.map((x) => String(x).toLowerCase()).filter(favId))].slice(0, 300) };
  } catch {
    return null;
  }
}
function fetchFavs(url) {
  return new Promise((resolve) => {
    const got = [];
    let ws;
    const done = () => { clearTimeout(t); try { ws.close(); } catch {} resolve(got); };
    const t = setTimeout(done, 15000);
    try { ws = new WebSocket(url); } catch { return done(); }
    ws.onopen = () => ws.send(JSON.stringify(["REQ", "fv", { kinds: [KIND], "#t": [FAVS_TAG], limit: 5000 }]));
    ws.onerror = done;
    ws.onmessage = (m) => {
      let x;
      try { x = JSON.parse(m.data); } catch { return; }
      if (x[0] === "EVENT" && x[1] === "fv") got.push(x[2]);
      if ((x[0] === "EOSE" || x[0] === "CLOSED") && x[1] === "fv") done();
    };
  });
}
let favBy = {};
try { favBy = JSON.parse(readFileSync(FAVS, "utf8")).by || {}; } catch {}
const beforeF = JSON.stringify(favBy);
for (const e of (await Promise.all(RELAYS.map(fetchFavs))).flat()) {
  const f = favOf(e);
  if (f && BLOCKED12.has(f.pk)) continue;
  if (f && !(favBy[f.pk]?.at >= f.at)) favBy[f.pk] = { at: f.at, f: f.f };
}
const sortedF = Object.fromEntries(Object.keys(favBy).sort().map((k) => [k, favBy[k]]));
console.log(`Favori listeleri: ${Object.keys(sortedF).length} kişi`);
if (JSON.stringify(sortedF) !== beforeF || !Object.keys(sortedF).length) {
  writeFileSync(FAVS, JSON.stringify({ note: "JinjaQuiz favori listeleri (kişi başına en yeni liste; kişi = açık anahtarın ilk 12 hanesi). tools/archive_community.mjs üretir.", by: sortedF }) + "\n");
}
// ---- Kimlik bağları (quiz/js/identity.js) ve herkese açık profiller (quiz/js/pubprofile.js) ----
// İkisi de oyuncu başına değiştirilebilir kayıt: arşiv kişi + d başına EN YENİ kaydı tutar.
function verifySig(e) {
  try {
    const id = bytesToHex(sha256(enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))));
    return id === e.id && schnorr.verify(hexToBytes(e.sig), hexToBytes(e.id), hexToBytes(e.pubkey));
  } catch {
    return false;
  }
}
function fetchTag(url, tag, sub) {
  return new Promise((resolve) => {
    const got = [];
    let ws;
    const done = () => { clearTimeout(t); try { ws.close(); } catch {} resolve(got); };
    const t = setTimeout(done, 15000);
    try { ws = new WebSocket(url); } catch { return done(); }
    ws.onopen = () => ws.send(JSON.stringify(["REQ", sub, { kinds: [KIND], "#t": [tag], limit: 5000 }]));
    ws.onerror = done;
    ws.onmessage = (m) => {
      let x;
      try { x = JSON.parse(m.data); } catch { return; }
      if (x[0] === "EVENT" && x[1] === sub) got.push(x[2]);
      if ((x[0] === "EOSE" || x[0] === "CLOSED") && x[1] === sub) done();
    };
  });
}
async function archiveLatest(file, tag, ds, maxLen, note) {
  const path = join(ROOT, file);
  let old = [];
  try { old = JSON.parse(readFileSync(path, "utf8")).events || []; } catch {}
  const last = new Map();
  const add = (e) => {
    if (!e || e.kind !== KIND || typeof e.content !== "string" || e.content.length > maxLen || !/^[0-9a-f]{64}$/.test(e.pubkey || "")) return;
    if (!ds.includes(dTag(e)) || !e.tags.some((t) => t[0] === "t" && t[1] === tag) || BLOCKED.has(e.pubkey) || !verifySig(e)) return;
    const k = e.pubkey + "|" + dTag(e), p = last.get(k);
    if (!p || e.created_at > p.created_at) last.set(k, pick(e));
  };
  old.forEach(add);
  const fetched = (await Promise.all(RELAYS.map((u) => fetchTag(u, tag, "x" + tag.slice(-3))))).flat();
  fetched.forEach(add);
  const events = [...last.values()].sort((a, b) => b.created_at - a.created_at).slice(0, 20000);
  console.log(`${file}: ${old.length} → ${events.length}`);
  await healMissing(file, events, fetched);
  if (JSON.stringify(old.map((e) => e.id).sort()) !== JSON.stringify(events.map((e) => e.id).sort())) {
    writeFileSync(path, JSON.stringify({ note, events }) + "\n");
  }
}
await archiveLatest("quiz/data/ids.json", "jinjaquiz-id", ["jqmoved", "jqkeys"], 4000, "JinjaQuiz kimlik bağları (aynı oyuncunun anahtarları; kişi başına en yeni kayıt). tools/archive_community.mjs üretir.");
await archiveLatest("quiz/data/profiles.json", "jinjaquiz-profile", ["jqprofile"], 30000, "JinjaQuiz herkese açık oyuncu profilleri (kişi başına en yeni kayıt). tools/archive_community.mjs üretir.");
process.exit(0);
