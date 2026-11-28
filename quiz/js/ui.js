// Ortak arayüz yardımcıları: DOM kısayolları, kaçış, simge, yerel kayıt, iskelet görünüm, bildirim
// ve kurucudan gelen oyun durumunun süzülmesi (cleanView). Hiçbir modüle bağlı değildir (yaprak modül).
import { AVATARS, ICON_AVATARS } from "./avatars.js?v=7a799e4a";
import { lbKey } from "./board.js?v=4881a5df";
import { cdn } from "./music.js?v=9d038163";
import { ANI_IMG, EMOJIS, FLAG, IMG, SHAPE, cleanEmo } from "./trivia.js?v=407248e6";

// ---------- yardımcılar ----------
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const ic = (n, cls = "") =>
  `<i class="ic ${esc(cls)}" aria-hidden="true" style="--i:url(assets/icons/${/^[a-z0-9-]{1,32}$/.test(n) ? n : "music"}.svg?v=2)"></i>`;
export const store = {
  get(k, d, s = localStorage) {
    try {
      return JSON.parse(s.getItem(k)) ?? d;
    } catch {
      return d;
    }
  },
  set(k, v, s = localStorage) {
    try {
      s.setItem(k, JSON.stringify(v));
    } catch {}
  },
  del(k, s = localStorage) {
    try {
      s.removeItem(k);
    } catch {}
  },
};
export const uid = () => Math.random().toString(36).slice(2, 12);
// Yüklenirken iskelet görünüm (dönen simge yerine içeriğin taslağı)
export const skRows = (n = 4) => `<div class="skWrap" aria-busy="true" aria-label="Yükleniyor">${Array.from({ length: n }, (_, i) => `<div class="skRow" style="--i:${i}"><span class="sk skAv"></span><span class="skCol"><span class="sk skL" style="width:${60 - (i % 3) * 12}%"></span><span class="sk skL" style="width:${34 + (i % 2) * 10}%"></span></span></div>`).join("")}</div>`;
export const skCards = (n = 4) => Array.from({ length: n }, (_, i) => `<div class="skCard" style="--i:${i}" aria-hidden="true"><span class="sk skArt"></span><span class="sk skL" style="width:70%"></span><span class="sk skL" style="width:45%"></span></div>`).join("");

export const AVATAR_ICONS = ICON_AVATARS;
export const COLORS = ["coral", "violet", "mint", "gold", "sky", "rose"];
const LEVELS = { 5: "Kolay", 3: "Orta", 1: "Zor" };
// tersten çalınan quizde zorluklar: kolay 10, orta 5, zor 3 sn
const RLEVELS = { 10: "Kolay", 5: "Orta", 3: "Zor" };
export const lvl = (clip, rev) => (rev ? RLEVELS : LEVELS)[clip] || "";
export const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]{1,30000}$/;
export const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

// Kurucudan gelen oyun durumu (başka birinin tarayıcısı) tür tür süzülür: sayılar sayı, kimlikler
// güvenli karakter, adresler yalnızca Deezer CDN'i, profil parçaları izin listesinden.
const NUM = new Set(["ys", "slots", "rankAt", "pts", "count", "clip", "score", "round", "points", "ms", "index", "set", "seconds", "start", "end", "offset", "autoAt", "now", "streak", "lbr", "hits", "pool", "v", "out", "bonus"]);
const IDK = new Set(["id", "pid", "host", "me", "code"]);
export function cleanView(x, k = "", depth = 0) {
  if (depth > 10) return null;
  if (Array.isArray(x)) return x.slice(0, 500).map((y) => cleanView(y, k, depth + 1));
  if (x && typeof x === "object") {
    const o = {};
    for (const [kk, v] of Object.entries(x).slice(0, 300)) {
      if (kk === "__proto__" || kk === "constructor" || kk === "prototype") continue;
      o[kk.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40)] = cleanView(v, kk, depth + 1);
    }
    return o;
  }
  if (NUM.has(k)) return x == null ? null : num(x);
  if (IDK.has(k)) return String(x ?? "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
  if (k === "url" || k === "cover" || k === "picture") return cdn(x);
  if (k === "photo") return PHOTO.test(x || "") ? x : "";
  if (k === "pic") return IMG.test(x || "") || ANI_IMG.test(x || "") ? x : null;
  if (k === "flag" || k === "qflag") return FLAG.test(x || "") ? x : null;
  if (k === "qshape") return SHAPE.test(x || "") ? x : null;
  if (k === "emo") return cleanEmo(x) || null;
  if (k === "avatar") return AVATARS.includes(x) ? x : "headphones";
  if (k === "color") return COLORS.includes(x) ? x : "coral";
  if (k === "art") return x === "hero" ? "hero" : "";
  if (k === "emoji") return EMOJIS.includes(x) ? x : "";
  if (k === "kind") return ["trivia", "rank", "op", "num"].includes(x) ? x : "song";
  if (k === "f") return /^[a-z]{2}(-[a-z]{2,3})?$/.test(x || "") ? x : "";
  if (k === "e") return cleanEmo(x) || "";
  if (k === "lid") return lbKey(x);
  if (k === "yt") return /^[\w-]{11}$/.test(x || "") ? x : null;
  if (typeof x === "string") return x.slice(0, 300);
  return typeof x === "number" || typeof x === "boolean" || x === null ? x : null;
}

export const app = $("#app");
export const sheet = $("#sheet");
export const sheetBody = $("#sheetBody");
// ---------- bildirim ----------
let toastT;
export function toast(msg, kind = "") {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "show " + kind;
  clearTimeout(toastT);
  toastT = setTimeout(() => (t.className = ""), 3200);
}
export const fail = (e) => toast(e?.message || String(e), "bad");

// ana sayfa ve lobi seçicinin durumu (sekme, arama, topluluk listesi…); modüller ortak kullanır
export const ui = { cat: "", genre: "Keşfet", query: "", results: null, searching: false, community: null, communityErr: false };
