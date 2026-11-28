// Google ile giriş ve cihazlar arası eşitleme (Firebase Authentication + Cloud Firestore).
// Giriş isteğe bağlıdır: girmeyen herkes eskisi gibi oynar. Giriş yapınca bu tarayıcıdaki oyuncu verileri
// (profil ve fotoğraf, kendi listelerin, favoriler, rekorlar, günün quizi sonuçları, gizlediğin quizler ve
// sıralamalardaki kimliğin) hesabına yazılır; başka cihazda aynı hesapla girince oraya gelir.
// Her kullanıcının tek bir belgesi vardır (users/<uid>); kurallar gereği yalnızca kendisi okuyup yazabilir.
// Firebase kütüphanesi yalnızca gerektiğinde (giriş düğmesi ya da önceden giriş yapılmışsa) yüklenir.
// Firebase web yapılandırması (herkese açık istemci kimlikleridir; erişimi Firestore kuralları ve yetkili alan adları sınırlar)
export const FIREBASE = {
  apiKey: "AIzaSyDd2VNBDJPiDGU2Oxj6rhmSZLUjmdqrkcc",
  authDomain: "jinjaquiz.firebaseapp.com",
  projectId: "jinjaquiz",
  appId: "1:601277947311:web:a7ea494e95c89a0705635a",
};

// Google ile giriş penceresi: tarayıcının kendi sade hesap seçicisi (Google Identity Services, FedCM).
// "jinjagames.com oturumunu google.com ile açın" diye açılır; uzun izin listesi gösteren eski pencere kullanılmaz.
export const GOOGLE_CLIENT = "601277947311-hnfats0hog6v7as6do71mah55c17f9uq.apps.googleusercontent.com";

import { mergeStats } from "./stats.js?v=07f89cd5";

const SYNC = ["jqStats", "jqProfile", "jqCustomLists", "jqFavs", "jqBest", "jqNumBest", "jqLbBest", "jqDaily", "jqPlays", "jqHidden", "jqNostrKey", "jqNostrKeys", "jqRecent"];
// Bu tarayıcıdaki verilerin sahibi olan hesap (çıkış yapınca da kalır). Başka bir hesapla girilirse önceki
// hesabın verileri o hesaba karışmaz: kenara (STASH) konur, o hesapla yeniden girilince geri birleşir.
const OWNER = "jqOwner";
const STASH = "jqStash";
const KEYBAK = "jqKeyBackup"; // bu tarayıcıda görülen bütün anahtarlar (yalnızca burada; hiçbir anahtar kaybolmasın)
const FLAG = "jqAuth"; // bu tarayıcıda giriş yapılmış (açılışta kütüphaneyi yüklemek için)
const SENT = "jqSyncSent"; // { uid, data: son eşitlenen değerler, at: anahtar başına değişiklik zamanı }
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const json = (s, d) => { try { return s == null ? d : JSON.parse(s) ?? d; } catch { return d; } };

let fb = null; // { auth, mod }
let user = null; // { uid, name, email, photo }
const listeners = new Set();
export const onAccount = (fn) => listeners.add(fn);
const tell = () => listeners.forEach((fn) => { try { fn(user); } catch {} });
export const account = () => user;
export const accountReady = () => !!FIREBASE;

async function load() {
  if (fb) return fb;
  if (!FIREBASE) throw Error("Giriş henüz hazır değil.");
  const app = await import("../vendor/firebase/firebase-app.js?v=dd327354");
  const mod = await import("../vendor/firebase/firebase-auth.js?v=a1a4f456");
  const a = app.initializeApp(FIREBASE);
  const auth = mod.initializeAuth(a, { persistence: [mod.indexedDBLocalPersistence, mod.browserLocalPersistence] });
  fb = { auth, mod };
  mod.onAuthStateChanged(auth, async (u) => {
    user = u ? { uid: u.uid, name: u.displayName || "", email: u.email || "", photo: u.photoURL || "" } : null;
    set(FLAG, u ? "1" : null);
    tell();
    if (u) await pull().catch(() => {});
  });
  return fb;
}

/** Açılışta: bu tarayıcıda daha önce giriş yapıldıysa oturumu geri yükle (ve hesaptaki yenilikleri al). */
export function initAccount() {
  const sent = json(get(SENT), null);
  if (sent?.uid && !get(OWNER)) set(OWNER, sent.uid);
  if (!FIREBASE || get(FLAG) !== "1") return;
  load().catch(() => {});
}
// Google'ın giriş betiği yalnızca giriş düğmesi gösterileceği zaman yüklenir
let gisP = null;
function gis() {
  gisP ??= new Promise((ok, no) => {
    if (window.google?.accounts?.id) return ok(window.google.accounts.id);
    const sc = document.createElement("script");
    sc.src = "https://accounts.google.com/gsi/client";
    sc.async = true;
    sc.onload = () => (window.google?.accounts?.id ? ok(window.google.accounts.id) : no(Error("Google girişi yüklenemedi.")));
    sc.onerror = () => { gisP = null; no(Error("Google girişi yüklenemedi.")); };
    document.head.append(sc);
  });
  return gisP;
}
let onError = () => {};
const fedcmOk = () => "IdentityCredential" in window && !!navigator.userAgentData?.brands?.some((x) => /Google Chrome|Microsoft Edge|Opera/.test(x.brand)) && !/Electron|Claude\//.test(navigator.userAgent);
let inited = null;
async function gid() {
  const id = await gis();
  if (inited !== id) {
    id.initialize({
      client_id: GOOGLE_CLIENT,
      callback: (r) => credential(r?.credential).catch((e) => onError(e)),
      // Tarayıcının kendi hesap seçicisi (FedCM) yalnızca bunu gerçekten gösteren tarayıcılarda (Chrome, Edge, Opera);
      // gömülü tarayıcılarda (uygulama içi pencereler) Google'ın küçük hesap seçici penceresi açılır.
      use_fedcm_for_prompt: fedcmOk(),
      use_fedcm_for_button: fedcmOk(),
      ux_mode: "popup",
      button_auto_select: false,
      auto_select: false,
      cancel_on_tap_outside: true,
      itp_support: true,
      context: "signin",
    });
    inited = id;
  }
  return id;
}
/** Google'ın giriş düğmesini el içine çizer (sitenin kendi düğmesinin üstüne, görünmez olarak konur:
 *  görünen tasarım sitenin, tıklama Google'ın düğmesine gider). Basınca hesap seçici açılır. */
export async function googleButton(el, { light = false, fail } = {}) {
  if (!el) return;
  if (fail) onError = fail;
  const id = await gid();
  if (!el.isConnected) return;
  el.innerHTML = "";
  id.renderButton(el, { type: "standard", theme: light ? "outline" : "filled_black", size: "large", text: "continue_with", shape: "pill", logo_alignment: "center", locale: "tr", width: Math.max(200, Math.min(400, Math.round(el.clientWidth || 320))) });
}
/** Klavyeyle (ya da Google düğmesi yüklenemeden) basılırsa: Google'ın hesap seçicisi istem olarak açılır. */
export async function googlePrompt(fail) {
  if (fail) onError = fail;
  const id = await gid();
  await new Promise((ok, no) => {
    id.prompt((n) => {
      if (n?.isNotDisplayed?.() || n?.isSkippedMoment?.()) no(Error("Google penceresi açılamadı."));
      else ok();
    });
    setTimeout(ok, 4000);
  });
}
async function credential(token) {
  if (!token) throw Error("Google girişi tamamlanamadı.");
  const { auth, mod } = await load();
  await mod.signInWithCredential(auth, mod.GoogleAuthProvider.credential(token));
}
export async function signOut() {
  if (!fb) return;
  await push().catch(() => {});
  await fb.mod.signOut(fb.auth);
  try { window.google?.accounts?.id?.disableAutoSelect(); } catch {}
  set(SENT, null);
}

// ---------- Firestore (REST): kullanıcı başına tek belge ----------
const docUrl = (uid) => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/users/${uid}`;
async function auth() {
  const u = fb?.auth.currentUser;
  if (!u) throw Error("Giriş yapılmamış.");
  return { Authorization: "Bearer " + (await u.getIdToken()) };
}
async function readDoc() {
  const r = await fetch(docUrl(user.uid), { headers: await auth() });
  if (r.status === 404) return null;
  if (!r.ok) throw Error("Hesap verisi okunamadı.");
  const f = (await r.json())?.fields || {};
  return { data: json(f.data?.stringValue, {}), at: json(f.at?.stringValue, {}) };
}
async function writeDoc(data, at) {
  const body = { fields: { data: { stringValue: JSON.stringify(data) }, at: { stringValue: JSON.stringify(at) }, updated: { timestampValue: new Date().toISOString() } } };
  const r = await fetch(docUrl(user.uid), { method: "PATCH", headers: { ...(await auth()), "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw Error("Hesaba yazılamadı.");
}
function backupKeys(...ks) {
  const all = new Set([...json(get(KEYBAK), []), ...ks].filter((k) => typeof k === "string" && /^[0-9a-f]{64}$/.test(k)));
  set(KEYBAK, JSON.stringify([...all].slice(-50)));
}
const snapshot = () => Object.fromEntries(SYNC.map((k) => [k, get(k)]).filter(([, v]) => v != null));
// Son eşitlemeden beri bu cihazda değişen anahtarlar, değişme zamanlarıyla
function localChanges(sent) {
  const now = Date.now(), at = { ...(sent?.at || {}) }, changed = new Set();
  for (const k of SYNC) if ((get(k) ?? null) !== (sent?.data?.[k] ?? null)) { at[k] = now; changed.add(k); }
  return { at, changed };
}

// ---------- ilk giriş: anonim oynarken biriken veriler hesaptakiyle birleşir ----------
const maxMap = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b || {})) o[k] = typeof v === "number" ? Math.max(Number(o[k]) || 0, v) : v && typeof v === "object" && o[k] && typeof o[k] === "object" ? maxMap(o[k], v) : o[k] ?? v; return o; };
function union(local, cloud) {
  const out = { ...cloud, ...local };
  const L = (k, d) => json(local[k], d), C = (k, d) => json(cloud[k], d);
  // profil ve sıralama kimliği: hesapta varsa hesabınki (her cihazda aynı ad, fotoğraf ve sıralama satırı)
  if (cloud.jqProfile) out.jqProfile = cloud.jqProfile;
  // sıralama kimliği: hesabınki; bu tarayıcının anahtarı da anahtar halkasına girer (puanları ve quizleri kaybolmaz)
  const ring = new Set([...C("jqNostrKeys", []), ...L("jqNostrKeys", []), cloud.jqNostrKey, local.jqNostrKey].filter((k) => typeof k === "string" && /^[0-9a-f]{64}$/.test(k)));
  if (/^[0-9a-f]{64}$/.test(cloud.jqNostrKey || "")) out.jqNostrKey = cloud.jqNostrKey;
  if (ring.size > 1) out.jqNostrKeys = JSON.stringify([...ring].slice(-20));
  const rec = new Map();
  for (const r of [...C("jqRecent", []), ...L("jqRecent", [])]) if (r?.id && !(rec.get(r.id)?.at >= r.at)) rec.set(r.id, r);
  out.jqRecent = JSON.stringify([...rec.values()].sort((a, b) => b.at - a.at).slice(0, 20));
  const lists = new Map([...C("jqCustomLists", []), ...L("jqCustomLists", [])].filter((l) => l?.id).map((l) => [l.id, l]));
  out.jqCustomLists = JSON.stringify([...lists.values()]);
  out.jqFavs = JSON.stringify([...new Set([...L("jqFavs", []), ...C("jqFavs", [])])].slice(0, 300));
  const hid = new Map([...C("jqHidden", []), ...L("jqHidden", [])].map((x) => [typeof x === "string" ? x : x?.id, x]).filter(([id]) => id));
  out.jqHidden = JSON.stringify([...hid.values()].slice(-500));
  for (const k of ["jqBest", "jqNumBest", "jqLbBest", "jqPlays"]) out[k] = JSON.stringify(maxMap(C(k, {}), L(k, {})));
  out.jqDaily = JSON.stringify({ ...C("jqDaily", {}), ...L("jqDaily", {}) });
  // istatistikler: cihaz başına sayaç, birleşince toplanır (bkz. stats.js)
  out.jqStats = mergeStats(local.jqStats, cloud.jqStats);
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v != null && v !== "null"));
}

/**
 * Açılışta / girişte: hesaptakiyle bu cihaz eşitlenir. Bu hesapla ilk kez eşitlenen cihazda ikisi birleşir;
 * sonrasında anahtar başına en son değiştirilen kazanır (bir cihazda silinen favori öbüründe geri gelmez).
 * Bu cihazın verisi değiştiyse sayfa bir kez yenilenir (oyun sürerken değil).
 */
/**
 * Bu hesapla bu cihazdaki ilk eşitlemenin sonucu (saf işlev; test edilebilsin diye ayrı).
 *  - Veriler misafirken birikmişse ya da aynı hesapla yeniden giriliyorsa: ikisi birleşir. İstatistikler cihaz başına
 *    tutulduğu için birleşince toplanmaz, kaybolmaz da (bkz. stats.js).
 *  - Veriler başka bir hesabınsa: o hesaba ait kalır (kenara konur), bu hesaba karışmaz; bu hesapla burada daha önce
 *    oynanmışsa kenardaki verisi geri gelir.
 *  - Hesapta hiç profil yoksa (ilk kez giriliyor): ad Google hesabından gelir; simge, harf, renk ve (yüklendiyse)
 *    fotoğraf bu cihazdaki gibi kalır. Google fotoğrafı alınmaz.
 */
export function firstSync({ local, cloud, owner, uid, gname, stash }) {
  let st = null;
  if (owner && owner !== uid) {
    st = { ...stash, [owner]: local };
    local = st[uid] || {};
    delete st[uid];
    st = Object.fromEntries(Object.entries(st).slice(-3));
  }
  const data = union(local, cloud);
  if (!cloud.jqProfile) {
    const lp = json(local.jqProfile, {}) || {};
    const name = String(gname || "").replace(/\s+/g, " ").trim().slice(0, 20) || lp.name || "Oyuncu";
    data.jqProfile = JSON.stringify({ name, avatar: lp.avatar || "headphones", color: lp.color || "coral", photo: lp.photo || "" });
  }
  if (!data.jqNostrKey) delete data.jqNostrKey; // önceki hesabın anahtarı kullanılmaz; yenisi oluşturulur
  return { data, stash: st };
}
async function pull() {
  const found = await readDoc();
  const doc = found || { data: {}, at: {} };
  const sent = json(get(SENT), null);
  const owner = get(OWNER) || "";
  let local = snapshot();
  backupKeys(local.jqNostrKey, doc.data.jqNostrKey, ...json(local.jqNostrKeys, []));
  let data, at;
  if (!sent || sent.uid !== user.uid) {
    const plan = firstSync({ local, cloud: doc.data, owner, uid: user.uid, gname: user.name, stash: json(get(STASH), {}) || {} });
    data = plan.data;
    if (plan.stash) set(STASH, JSON.stringify(plan.stash));
    at = Object.fromEntries(Object.keys(data).map((k) => [k, Date.now()]));
    // anahtar değiştiyse kalpler yeni kimlikle yeniden yayınlansın (eski kimliğin listesi bağla birleşir)
    if ((data.jqNostrKey ?? null) !== (get("jqNostrKey") ?? null)) set("jqFavsDirty", "1");
  } else {
    const mine = localChanges(sent);
    data = { ...doc.data };
    at = { ...doc.at };
    for (const k of mine.changed) if (!(Number(doc.at[k]) > mine.at[k])) { data[k] = local[k]; at[k] = mine.at[k]; }
    data.jqStats = mergeStats(doc.data.jqStats, local.jqStats);
  }
  const before = snapshot();
  const changed = SYNC.some((k) => (data[k] ?? null) !== (before[k] ?? null));
  for (const k of SYNC) set(k, data[k] ?? null);
  set(OWNER, user.uid);
  await writeDoc(data, at);
  set(SENT, JSON.stringify({ uid: user.uid, data, at }));
  if (changed && !document.body.dataset.phase) location.reload();
}
/** Bu cihazdaki değişiklikleri hesaba yazar (değişmeyen anahtarlar hesaptaki gibi kalır; değişiklik yoksa hiç gönderilmez). */
export async function push() {
  if (!user || !fb) return;
  const sent = json(get(SENT), null);
  if (!sent || sent.uid !== user.uid) return pull();
  const mine = localChanges(sent);
  if (!mine.changed.size) return;
  const doc = (await readDoc()) || { data: {}, at: {} };
  const data = { ...doc.data }, at = { ...doc.at };
  for (const k of mine.changed) { const v = k === "jqStats" ? mergeStats(doc.data.jqStats, get(k)) : get(k); if (v == null) delete data[k]; else data[k] = v; at[k] = mine.at[k]; }
  await writeDoc(data, at);
  set(SENT, JSON.stringify({ uid: user.uid, data: { ...sent.data, ...Object.fromEntries([...mine.changed].map((k) => [k, get(k)])) }, at }));
}
// değişiklikler 30 sn'de bir ve sekme gizlenirken toplu gider
setInterval(() => { if (user && !document.hidden) push().catch(() => {}); }, 30000).unref?.(); // (unref: yalnızca Node testlerinde; tarayıcıda yok)
addEventListener("visibilitychange", () => { if (document.hidden && user) push().catch(() => {}); });
