// İsteğe bağlı Google ile giriş (Firebase Authentication) ve cihazlar arası eşitleme (Cloud Firestore, REST).
// Girmeyen herkes eskisi gibi oynar. Giriş yapınca adın ve oyun istatistiklerin hesabına yazılır; başka cihazda
// aynı hesapla girince oraya gelir. Hesapta başka bir şey tutulmaz (oyunlar, hamleler, lobiler hesaba girmez).
// Her kullanıcının tek belgesi vardır (users/<uid>); Firestore kuralları gereği yalnızca kendisi okuyup yazabilir,
// belge yalnızca "data" (en çok 20 KB metin) ve "updated" alanlarını taşıyabilir.
// Google kimlik bilgisi (token) hiçbir zaman başka oyunculara gönderilmez.

// Firebase web yapılandırması: herkese açık istemci kimlikleridir; erişimi Firestore kuralları ve yetkili alan adları sınırlar.
export const FIREBASE = {
  apiKey: "AIzaSyDgGPhcja1FJ3zNdjSNYB804zI2PpUVB6A",
  authDomain: "jinjaminigames.firebaseapp.com",
  projectId: "jinjaminigames",
  appId: "1:1092257034781:web:e1892bbf67fe9f70c00cf4",
};
export const GOOGLE_CLIENT = "1092257034781-as6fug3nbmbid98di6rvutr2am3ffsi0.apps.googleusercontent.com";

import { cleanName, cleanPhoto, deviceKey } from "./net.js";

const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const json = (s, d) => { try { return s == null ? d : JSON.parse(s) ?? d; } catch { return d; } };
const FLAG = "jmgAuth";
const DEV = deviceKey.slice(0, 12); // bu cihazın sayaç anahtarı (cihaz başına sayaç: birleşince toplanır, kaybolmaz)

let fb = null;
let user = null; // { uid, name, photo }
let cloud = null; // { name, stats: { dev: { g: { w, l, d } } } }
const listeners = new Set();
export const onAccount = (fn) => listeners.add(fn);
const tell = () => listeners.forEach((fn) => { try { fn(user); } catch {} });
export const account = () => user;

/* ---------- istatistikler ---------- */
// Girişsiz oyunlar "jmgStats" içinde; girişliyken "jmgStats:<uid>" içinde birikir.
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
/** Oyun sonucu: r = "w" | "l" | "d" */
export function record(g, r) {
  if (!/^[a-z]{2,10}$/.test(g) || !["w", "l", "d"].includes(r)) return;
  const s = cleanStats(json(get(statKey()), {}));
  s[g] ||= { w: 0, l: 0, d: 0 };
  s[g][r]++;
  set(statKey(), JSON.stringify(s));
  if (user) dirty = true;
}
/** Toplam (hesaptaki öbür cihazlar + bu cihaz) */
export function totals() {
  const sum = {};
  const add = (o) => { for (const [g, v] of Object.entries(cleanStats(o))) { sum[g] ||= { w: 0, l: 0, d: 0 }; sum[g].w += v.w; sum[g].l += v.l; sum[g].d += v.d; } };
  if (user && cloud) for (const [dev, o] of Object.entries(cloud.stats || {})) if (dev !== DEV) add(o);
  add(json(get(statKey()), {}));
  return sum;
}

/* ---------- ad ---------- */
export const localName = () => cleanName(user && cloud?.name ? cloud.name : get("jmgName"));
export function setName(n) {
  n = cleanName(n);
  set("jmgName", n);
  if (user && cloud && n && n !== cloud.name) { cloud.name = n; dirty = true; }
}
export const photo = () => (user ? cleanPhoto(user.photo) : "");

/* ---------- Firebase ---------- */
async function load() {
  if (fb) return fb;
  const app = await import("../vendor/firebase/firebase-app.js?v=dd327354");
  const mod = await import("../vendor/firebase/firebase-auth.js");
  const a = app.initializeApp(FIREBASE);
  const auth = mod.initializeAuth(a, { persistence: [mod.indexedDBLocalPersistence, mod.browserLocalPersistence] });
  fb = { auth, mod };
  mod.onAuthStateChanged(auth, async (u) => {
    user = u ? { uid: u.uid, name: cleanName(u.displayName || ""), photo: cleanPhoto(u.photoURL || "") } : null;
    cloud = null;
    set(FLAG, u ? "1" : null);
    tell();
    if (u) { await pull().catch(() => {}); tell(); }
  });
  return fb;
}
export function initAccount() {
  if (get(FLAG) === "1") load().catch(() => {});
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
/** Google'ın giriş düğmesini el içine çizer. */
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

/* ---------- Firestore (REST): kullanıcı başına tek belge ---------- */
const docUrl = (uid) => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/users/${uid}`;
async function authH() {
  const u = fb?.auth.currentUser;
  if (!u) throw Error("auth");
  return { Authorization: "Bearer " + (await u.getIdToken()) };
}
async function readDoc() {
  const r = await fetch(docUrl(user.uid), { headers: await authH() });
  if (r.status === 404) return { name: "", stats: {} };
  if (!r.ok) throw Error("read");
  const d = json((await r.json())?.fields?.data?.stringValue, {}) || {};
  const stats = {};
  for (const [dev, o] of Object.entries(d.stats || {})) if (/^[a-z0-9]{8,32}$/.test(dev)) stats[dev] = cleanStats(o);
  return { name: cleanName(d.name), stats };
}
async function writeDoc(d) {
  // en çok 40 cihaz tutulur; belge 20 KB sınırını aşmasın
  const devs = Object.entries(d.stats).slice(-40);
  const body = { fields: { data: { stringValue: JSON.stringify({ name: d.name, stats: Object.fromEntries(devs) }) }, updated: { timestampValue: new Date().toISOString() } } };
  const r = await fetch(docUrl(user.uid), { method: "PATCH", headers: { ...(await authH()), "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw Error("write");
}
let dirty = false;
async function pull() {
  const doc = await readDoc();
  // girişsiz oynanan oyunlar bu hesaba geçer (yalnızca bir kez)
  const anon = cleanStats(json(get("jmgStats"), {}));
  const mine = cleanStats({ ...(doc.stats[DEV] || {}), ...json(get("jmgStats:" + user.uid), {}) });
  for (const [g, v] of Object.entries(anon)) { mine[g] ||= { w: 0, l: 0, d: 0 }; mine[g].w += v.w; mine[g].l += v.l; mine[g].d += v.d; }
  set("jmgStats", null);
  set("jmgStats:" + user.uid, JSON.stringify(mine));
  cloud = { name: doc.name || cleanName(get("jmgName")) || user.name.split(" ")[0] || "", stats: { ...doc.stats, [DEV]: mine } };
  if (cloud.name) set("jmgName", cloud.name);
  await writeDoc(cloud);
  dirty = false;
}
export async function push() {
  if (!user || !cloud || !dirty) return;
  dirty = false;
  const doc = await readDoc();
  cloud = { name: cloud.name, stats: { ...doc.stats, [DEV]: cleanStats(json(get("jmgStats:" + user.uid), {})) } };
  await writeDoc(cloud);
}
setInterval(() => { if (user && !document.hidden) push().catch(() => { dirty = true; }); }, 30000);
addEventListener("visibilitychange", () => { if (document.hidden && user) push().catch(() => { dirty = true; }); });
