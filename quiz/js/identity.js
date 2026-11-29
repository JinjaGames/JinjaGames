// Aynı oyuncunun birden çok anahtarı: Google hesabına bağlanınca bu tarayıcının eski (misafir) anahtarı,
// hesabın anahtarıyla birleşir. Herkes bunu doğrulayabilsin diye iki imzalı kayıt yayınlanır:
//   eski anahtar: d = "jqmoved", { to: <yeni açık anahtar> }   (yalnızca eski anahtarın sahibi imzalayabilir)
//   yeni anahtar: d = "jqkeys",  { k: [<eski açık anahtarlar>] } (yalnızca yeni anahtarın sahibi imzalayabilir)
// İkisi birbirini gösteriyorsa eski anahtarın puanları, oynanmaları ve kalpleri yeni anahtarın sahibine sayılır
// (aynı kişi iki kez görünmez, iki kez sayılmaz). Tek taraflı kayıt sayılmaz: kimse başkasının kimliğine yapışamaz.
// Röleler eski kayıtları silebileceği için tools/archive_community.mjs bunları quiz/data/ids.json içine biriktirir.
import { sign, valid, relayRead, myKeys, myPubkey, pubOf, onOutbox, outboxSoon } from "./community.js?v=e3e2da7c";

const KIND = 30078;
export const ID_TAG = "jinjaquiz-id";
const LINKED = "jqLinked";
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const dOf = (e) => (e.tags.find((t) => t[0] === "d") || [])[1] || "";
const HEX = /^[0-9a-f]{64}$/;

// ---------- yayınlama: anahtar halkasında birden çok anahtar varsa bağ kayıtları (bir kez) ----------
function linkSig() {
  const cur = myPubkey();
  const old = myKeys().map(pubOf).filter((p) => p !== cur).sort();
  return old.length ? cur + ":" + old.join(",") : "";
}
onOutbox(() => {
  const sig = linkSig();
  if (!sig || get(LINKED) === sig) return [];
  const cur = myPubkey();
  const olds = myKeys().filter((k) => pubOf(k) !== cur);
  const tags = (d) => [["d", d], ["t", ID_TAG], ["client", "jinjagames.com/quiz"]];
  const items = [sign(KIND, tags("jqkeys"), JSON.stringify({ v: 1, k: olds.map(pubOf) })), ...olds.map((sk) => sign(KIND, tags("jqmoved"), JSON.stringify({ v: 1, to: cur }), 0, sk))];
  let left = items.length, allOk = true;
  return items.map((e) => ({ e, done: (ok) => { allOk &&= ok; if (--left === 0 && allOk) set(LINKED, sig); } }));
});
/** Anahtar halkası değişti (ör. hesaba bağlanıldı): bağ kayıtları kısa süre içinde gönderilir. */
export function linkSoon() { if (linkSig() && get(LINKED) !== linkSig()) outboxSoon(4000); }

// ---------- okuma: kim kimdir ----------
let alias = new Map(); // açık anahtar -> asıl açık anahtar
let alias12 = new Map(); // ilk 12 hane -> asıl anahtarın ilk 12 hanesi (oynanma ve kalp arşivleri kısaltılmış tutar)
function own() {
  const cur = myPubkey();
  for (const sk of myKeys()) { const p = pubOf(sk); if (p !== cur && !alias.has(p)) alias.set(p, cur); }
}
function rebuild(events) {
  const last = new Map(); // pubkey|d -> en yeni kayıt
  for (const e of events) {
    if (!e || e.kind !== KIND || !HEX.test(e.pubkey)) continue;
    const d = dOf(e);
    if (d !== "jqmoved" && d !== "jqkeys") continue;
    const k = e.pubkey + "|" + d, p = last.get(k);
    if (!p || e.created_at > p.created_at) last.set(k, e);
  }
  const moved = new Map(), keys = new Map();
  for (const e of last.values()) {
    let c;
    try { c = JSON.parse(e.content); } catch { continue; }
    if (c?.v !== 1) continue;
    if (dOf(e) === "jqmoved" && HEX.test(c.to) && c.to !== e.pubkey) moved.set(e.pubkey, c.to);
    if (dOf(e) === "jqkeys" && Array.isArray(c.k)) keys.set(e.pubkey, new Set(c.k.filter((x) => HEX.test(x)).slice(0, 50)));
  }
  const next = new Map();
  for (const [from, to] of moved) if (keys.get(to)?.has(from)) next.set(from, to);
  // zincir: A -> B -> C ise A da C'ye
  const out = new Map();
  for (const from of next.keys()) {
    let to = next.get(from), n = 0;
    while (next.has(to) && to !== from && n++ < 8) to = next.get(to);
    if (to !== from) out.set(from, to);
  }
  alias = out;
  own();
  alias12 = new Map([...alias].map(([a, b]) => [a.slice(0, 12), b.slice(0, 12)]));
}
own();
let loadP = null;
/** Bağ kayıtlarını arşivden ve rölelerden okur (sayfa başına bir kez). */
export function loadAliases() {
  loadP ??= (async () => {
    const arc = fetch(new URL("../data/ids.json", import.meta.url), { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null)).then((j) => (Array.isArray(j?.events) ? j.events.slice(0, 5000).filter(valid) : [])).catch(() => []);
    const live = relayRead({ kinds: [KIND], "#t": [ID_TAG], limit: 3000 }).catch(() => []);
    rebuild([...(await arc), ...(await live)]);
  })().catch(() => own());
  return loadP;
}
/** Anahtarın asıl sahibi (bağlı değilse kendisi) */
export const canon = (pk) => alias.get(pk) || pk;
export const canon12 = (pk12) => alias12.get(pk12) || pk12;
/** Asıl anahtara bağlı bütün anahtarlar (kendisi dahil) */
export const keysOf = (pk) => { const c = canon(pk); return [c, ...[...alias].filter(([, to]) => to === c).map(([from]) => from)]; };
/** (testler için) bağ kayıtlarından eşleşmeyi yeniden kurar */
export const _rebuildAliases = (events) => rebuild(events);
