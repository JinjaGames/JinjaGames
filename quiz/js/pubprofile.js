// Herkese açık oyuncu profili: sıralamada birine tıklayınca açılan sayfa. Sunucusuz: her oyuncunun tek bir imzalı
// Nostr kaydı vardır (NIP-78, kind 30078, d = "jqprofile"): adı, simgesi, istatistikleri, en çok oynadığı,
// favori ve son oynadığı quizler. Oyuncu profilini gizlerse kayıtta yalnızca adı ve simgesi kalır
// (bunlar zaten sıralamada görünüyor). Google ile giriş yapmayan oyuncular da profil paylaşabilir.
// Röleler eski kayıtları silebileceği için tools/archive_community.mjs bunları quiz/data/profiles.json içine biriktirir.
import { sign, valid, relayRead, onOutbox, outboxSoon } from "./community.js?v=6a3b6e91";
import { keysOf, loadAliases } from "./identity.js?v=62bf7d0b";
import { AVATARS } from "./avatars.js?v=7a799e4a";
import { STAT_FIELDS } from "./stats.js?v=07f89cd5";

const KIND = 30078;
export const PROF_TAG = "jinjaquiz-profile";
const D = "jqprofile";
const SENT = "jqProfSent";
const COLORS = ["coral", "violet", "mint", "gold", "sky", "rose"];
const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,16000}$/;
const ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const str = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "");
const int = (v) => (Number.isSafeInteger(Number(v)) && Number(v) > 0 ? Number(v) : 0);

// Profil fotoğrafı profilde büyük göründüğü için sıralamadakinden (40 px) büyük bir kopya gider (96 px).
const photoCache = new Map();
async function profPhoto(src) {
  if (!src || !/^data:image\/(jpeg|png|webp);base64,/.test(src)) return "";
  if (photoCache.has(src)) return photoCache.get(src);
  let out = "";
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const s = Math.min(img.width, img.height);
    c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 96, 96);
    out = c.toDataURL("image/jpeg", 0.75);
    if (!PHOTO.test(out)) out = "";
  } catch {}
  photoCache.set(src, out);
  return out;
}

/** Kaydın içeriğini süzer (gelen her kayıt bundan geçer). */
export function cleanProfile(c) {
  if (!c || c.v !== 1) return null;
  const base = { n: str(c.n, 24) || "Anonim", a: AVATARS.includes(c.a) ? c.a : "headphones", k: COLORS.includes(c.k) ? c.k : "coral", p: typeof c.p === "string" && PHOTO.test(c.p) ? c.p : "", g: typeof c.g === "boolean" ? c.g : null };
  if (c.pub !== true) return { ...base, pub: false };
  const pair = (x, withN) => Array.isArray(x) && ID.test(String(x[0])) ? [String(x[0]), str(x[1], 60), ...(withN ? [int(x[2])] : [])] : null;
  return {
    ...base, pub: true,
    st: Object.fromEntries(STAT_FIELDS.map((f) => [f, int(c.st?.[f])])),
    top: (Array.isArray(c.top) ? c.top : []).map((x) => pair(x, true)).filter(Boolean).slice(0, 8),
    fav: (Array.isArray(c.fav) ? c.fav : []).map((x) => pair(x)).filter(Boolean).slice(0, 12),
    rec: (Array.isArray(c.rec) ? c.rec : []).map((x) => pair(x, true)).filter(Boolean).slice(0, 10),
    nb: int(c.nb), days: int(c.days), made: int(c.made),
  };
}

// ---------- yayınlama ----------
let source = null; // () => profil içeriği (main.js verir)
export const profileSource = (fn) => (source = fn);
/** Profil ya da istatistikler değişti: kısa süre sonra (giden kutusuyla, toplu) yayınlanır. Değişmediyse gönderilmez. */
export function profileDirty(ms) { outboxSoon(ms); }
let building = null;
onOutbox(() => {
  // Fotoğrafın küçük kopyası eşzamansız hazırlanır; hazır değilse bir sonraki gönderimde gider.
  const c = source?.();
  if (!c) return [];
  const key = c.p || "";
  if (key && !photoCache.has(key)) {
    building ??= profPhoto(key).finally(() => { building = null; outboxSoon(1500); });
    return [];
  }
  const content = JSON.stringify({ ...c, p: key ? photoCache.get(key) || undefined : undefined });
  if (get(SENT) === content) return [];
  return [{ e: sign(KIND, [["d", D], ["t", PROF_TAG], ["client", "jinjagames.com/quiz"]], content), done: (ok) => ok && set(SENT, content) }];
});

// ---------- okuma ----------
let arcP = null;
const archive = () => (arcP ??= fetch(new URL("../data/profiles.json", import.meta.url), { cache: "no-cache" })
  .then((r) => (r.ok ? r.json() : null)).then((j) => (Array.isArray(j?.events) ? j.events : [])).catch(() => []));
const cache = new Map();
/** Oyuncunun profili (bütün anahtarlarından en yenisi); paylaşmamışsa null. */
export async function loadProfile(pk) {
  if (cache.has(pk)) return cache.get(pk);
  await loadAliases();
  const pubs = keysOf(pk);
  const [arc, live] = await Promise.all([archive(), relayRead({ kinds: [KIND], authors: pubs, "#d": [D] }).catch(() => [])]);
  let best = null;
  for (const e of [...arc.filter((x) => pubs.includes(x?.pubkey)).filter(valid), ...live]) {
    if (!pubs.includes(e.pubkey) || !e.tags.some((t) => t[0] === "d" && t[1] === D)) continue;
    if (!best || e.created_at > best.created_at) best = e;
  }
  let out = null;
  try { out = best ? cleanProfile(JSON.parse(best.content)) : null; } catch {}
  if (out) out.at = best.created_at;
  cache.set(pk, out);
  return out;
}
