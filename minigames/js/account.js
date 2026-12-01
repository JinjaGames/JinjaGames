// Profil ve isteğe bağlı Google girişi: JinjaQuiz ile ortak.
// Aynı sitede (jinjagames.com) oldukları için JinjaQuiz ile aynı tarayıcı depolamasını ve aynı Firebase projesini
// kullanır: JinjaQuiz'de koyulan ad, simge, renk ve fotoğraf (localStorage "jqProfile") burada da görünür,
// JinjaQuiz'de giriş yapılmışsa burada da giriş yapılmış olur (ve tersi).
// Hesap belgesi (users/<uid>) JinjaQuiz'inkiyle aynıdır; JinjaMiniGames yalnızca kendi alanını ("jmgStats") ve
// profili ("jqProfile") günceller, JinjaQuiz'in öbür alanlarına dokunmaz. Google kimlik bilgisi başka oyunculara gitmez.

// JinjaQuiz'in Firebase web yapılandırması (herkese açık istemci kimlikleri; erişimi Firestore kuralları sınırlar)
export const FIREBASE = {
  apiKey: "AIzaSyDd2VNBDJPiDGU2Oxj6rhmSZLUjmdqrkcc",
  authDomain: "jinjaquiz.firebaseapp.com",
  projectId: "jinjaquiz",
  appId: "1:601277947311:web:a7ea494e95c89a0705635a",
};
export const GOOGLE_CLIENT = "601277947311-hnfats0hog6v7as6do71mah55c17f9uq.apps.googleusercontent.com";

import { cleanName, deviceKey } from "./net.js";

const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const json = (s, d) => { try { return s == null ? d : JSON.parse(s) ?? d; } catch { return d; } };
const FLAG = "jqAuth"; // JinjaQuiz ile ortak: bu tarayıcıda giriş yapılmış
const DEV = deviceKey.slice(0, 12); // bu cihazın sayaç anahtarı (cihaz başına sayaç: birleşince toplanır)

/* ---------- profil (JinjaQuiz ile aynı biçim) ---------- */
export const ICON_AVATARS = ["headphones", "guitar", "mic-vocal", "disc-3", "radio", "drum"];
export const LETTER_AVATARS = [..."ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ"];
export const AVATARS = [...ICON_AVATARS, ...LETTER_AVATARS];
export const COLORS = ["coral", "violet", "mint", "gold", "sky", "rose"];
export const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]{1,30000}$/;
export function cleanProfile(p) {
  if (!p || typeof p !== "object") return null;
  return {
    name: cleanName(p.name).slice(0, 20),
    avatar: AVATARS.includes(p.avatar) ? p.avatar : "headphones",
    color: COLORS.includes(p.color) ? p.color : "coral",
    photo: typeof p.photo === "string" && PHOTO.test(p.photo) ? p.photo : "",
  };
}
// eski sürümde yalnızca ad tutuluyordu: profile taşınır
(() => {
  const old = cleanName(get("jmgName"));
  if (old && !get("jqProfile")) set("jqProfile", JSON.stringify({ name: old.slice(0, 20), avatar: "headphones", color: "coral", photo: "" }));
})();
export const profile = () => {
  const p = cleanProfile(json(get("jqProfile"), null));
  if (!p) return null;
  const raw = json(get("jqProfile"), {}) || {};
  return { ...raw, ...p }; // JinjaQuiz'in ek alanları (ör. görünürlük) korunur
};
export function saveProfile(patch) {
  const cur = profile() || { name: "", avatar: "headphones", color: "coral", photo: "" };
  const next = { ...cur, ...patch };
  const c = cleanProfile(next);
  set("jqProfile", JSON.stringify({ ...next, ...c }));
  set("jmgProfAt", String(Date.now()));
  if (user) dirty = true;
  tell();
}
export const localName = () => profile()?.name || "";
export function setName(n) {
  n = cleanName(n).slice(0, 20);
  if (n === localName()) return;
  saveProfile({ name: n });
}
// lobideki oyunculara gönderilen fotoğraf: yalnızca küçük JPEG (mesaj sınırı)
export const photo = () => { const p = profile()?.photo || ""; return /^data:image\/jpeg;base64,/.test(p) && p.length <= 16000 ? p : ""; };

/* ---------- istatistikler ---------- */
let user = null; // { uid, name, email, photo }
let cloud = null; // { stats: { dev: { g: { w, l, d } } } }
let dirty = false;
const statKey = () => (user ? "jmgStats:" + user.uid : "jmgStats");
const cleanStats = (o) => {
  const out = {};
  if (!o || typeof o !== "object") return out;
  for (const [g, v] of Object.entries(o)) {
    if (!/^[a-z]{2,10}$/.test(g) || !v || typeof v !== "object") continue;
    out[g] = { w: Math.max(0, v.w | 0), l: Math.max(0, v.l | 0), d: Math.max(0, v.d | 0) };
  }
  return out;
};
const addInto = (a, b) => { for (const [g, v] of Object.entries(cleanStats(b))) { a[g] ||= { w: 0, l: 0, d: 0 }; a[g].w += v.w; a[g].l += v.l; a[g].d += v.d; } return a; };
export function record(g, r) {
  if (!/^[a-z]{2,10}$/.test(g) || !["w", "l", "d"].includes(r)) return;
  const s = cleanStats(json(get(statKey()), {}));
  s[g] ||= { w: 0, l: 0, d: 0 };
  s[g][r]++;
  set(statKey(), JSON.stringify(s));
  if (user) dirty = true;
  tell();
}
export function totals() {
  const sum = {};
  if (user && cloud) for (const [dev, o] of Object.entries(cloud.stats || {})) if (dev !== DEV) addInto(sum, o);
  addInto(sum, json(get(statKey()), {}));
  return sum;
}

/* ---------- Firebase ---------- */
let fb = null;
const listeners = new Set();
export const onAccount = (fn) => listeners.add(fn);
function tell() { listeners.forEach((fn) => { try { fn(user); } catch {} }); }
export const account = () => user;
async function load() {
  if (fb) return fb;
  const app = await import("../vendor/firebase/firebase-app.js?v=dd327354");
  const mod = await import("../vendor/firebase/firebase-auth.js");
  const a = app.initializeApp(FIREBASE);
  const auth = mod.initializeAuth(a, { persistence: [mod.indexedDBLocalPersistence, mod.browserLocalPersistence] });
  fb = { auth, mod };
  mod.onAuthStateChanged(auth, async (u) => {
    user = u ? { uid: u.uid, name: cleanName(u.displayName || ""), email: u.email || "", photo: u.photoURL || "" } : null;
    cloud = null;
    set(FLAG, u ? "1" : null);
    tell();
    if (u) { await pull().catch(() => {}); tell(); }
  });
  return fb;
}
/** Açılışta: bu tarayıcıda (JinjaQuiz'de ya da burada) giriş yapılmışsa oturumu geri yükle. */
export function initAccount() {
  if (get(FLAG) === "1" || get("jmgAuth") === "1") load().catch(() => {});
  set("jmgAuth", null);
}

let gisP = null;
function gis() {
  gisP ??= new Promise((ok, no) => {
    if (window.google?.accounts?.id) return ok(window.google.accounts.id);
    const sc = document.createElement("script");
    sc.src = "https://accounts.google.com/gsi/client";
    sc.async = true;
    sc.onload = () => (window.google?.accounts?.id ? ok(window.google.accounts.id) : no(Error("gis")));
    sc.onerror = () => { gisP = null; no(Error("gis")); };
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
export async function googleButton(el, { light = false, lang = "tr", fail } = {}) {
  if (!el) return;
  if (fail) onError = fail;
  const id = await gid();
  if (!el.isConnected) return;
  el.innerHTML = "";
  id.renderButton(el, { type: "standard", theme: light ? "outline" : "filled_black", size: "large", text: "continue_with", shape: "pill", logo_alignment: "center", locale: lang, width: Math.max(200, Math.min(320, Math.round(el.clientWidth || 260))) });
}
async function credential(token) {
  if (!token) throw Error("token");
  const { auth, mod } = await load();
  await mod.signInWithCredential(auth, mod.GoogleAuthProvider.credential(token));
}
export async function signOut() {
  if (!fb) return;
  await push().catch(() => {});
  await fb.mod.signOut(fb.auth);
  try { window.google?.accounts?.id?.disableAutoSelect(); } catch {}
}

/* ---------- Firestore (REST): JinjaQuiz ile aynı belge, yalnızca kendi alanlarımız ---------- */
const docUrl = (uid) => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/users/${uid}`;
async function authH() {
  const u = fb?.auth.currentUser;
  if (!u) throw Error("auth");
  return { Authorization: "Bearer " + (await u.getIdToken()) };
}
async function readDoc() {
  const r = await fetch(docUrl(user.uid), { headers: await authH() });
  if (r.status === 404) return { data: {}, at: {} };
  if (!r.ok) throw Error("read");
  const f = (await r.json())?.fields || {};
  return { data: json(f.data?.stringValue, {}) || {}, at: json(f.at?.stringValue, {}) || {} };
}
async function writeDoc(data, at) {
  const body = { fields: { data: { stringValue: JSON.stringify(data) }, at: { stringValue: JSON.stringify(at) }, updated: { timestampValue: new Date().toISOString() } } };
  const r = await fetch(docUrl(user.uid), { method: "PATCH", headers: { ...(await authH()), "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw Error("write");
}
const devStats = (doc) => {
  const all = json(doc.data.jmgStats, {}) || {};
  const out = {};
  for (const [dev, o] of Object.entries(all)) if (/^[a-z0-9]{8,32}$/.test(dev)) out[dev] = cleanStats(o);
  return out;
};
async function pull() {
  const doc = await readDoc();
  // bu cihazda girişsiz (ya da eski projede) birikmiş oyunlar bu hesaba geçer (yalnızca bir kez)
  const mine = cleanStats(json(get("jmgStats:" + user.uid), {}));
  addInto(mine, devStats(doc)[DEV] && !get("jmgStats:" + user.uid) ? devStats(doc)[DEV] : {});
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (k && k.startsWith("jmgStats") && k !== "jmgStats:" + user.uid) { addInto(mine, json(get(k), {})); set(k, null); }
  }
  set("jmgStats:" + user.uid, JSON.stringify(mine));
  cloud = { stats: { ...devStats(doc), [DEV]: mine } };
  // profil: hesaptaki daha yeniyse ya da bu cihazda yoksa o alınır; bu cihazdaki daha yeniyse hesaba yazılır
  const cp = cleanProfile(json(doc.data.jqProfile, null));
  const lp = profile();
  const localAt = Number(get("jmgProfAt")) || 0, cloudAt = Number(doc.at.jqProfile) || 0;
  let profOut = false;
  if (cp && (!lp || cloudAt >= localAt)) set("jqProfile", doc.data.jqProfile);
  else if (lp) profOut = true;
  else if (user.name) { set("jqProfile", JSON.stringify({ name: user.name.split(" ")[0].slice(0, 20), avatar: "headphones", color: "coral", photo: "" })); profOut = true; }
  await save(doc, profOut);
}
async function save(doc, profOut) {
  const data = { ...doc.data, jmgStats: JSON.stringify(Object.fromEntries(Object.entries(cloud.stats).slice(-40))) };
  const at = { ...doc.at, jmgStats: Date.now() };
  if (profOut && get("jqProfile")) { data.jqProfile = get("jqProfile"); at.jqProfile = Number(get("jmgProfAt")) || Date.now(); }
  await writeDoc(data, at);
  dirty = false;
}
export async function push() {
  if (!user || !cloud || !dirty) return;
  dirty = false;
  const doc = await readDoc();
  cloud = { stats: { ...devStats(doc), [DEV]: cleanStats(json(get("jmgStats:" + user.uid), {})) } };
  const localAt = Number(get("jmgProfAt")) || 0;
  await save(doc, localAt > (Number(doc.at.jqProfile) || 0));
}
setInterval(() => { if (user && !document.hidden) push().catch(() => { dirty = true; }); }, 20000);
addEventListener("visibilitychange", () => { if (document.hidden && user) push().catch(() => { dirty = true; }); });
