// 2-4 kişilik sunucusuz lobi (WebRTC, Trystero). Eşleşme herkese açık Nostr röleleri üzerinden olur;
// oyun verisi tarayıcılar arasında doğrudan ve şifreli (DTLS) akar.
//
// Güvenlik modeli: kurucu yetkilidir. Bütün hamleler kurucuya gider, kurucu her hamleyi oyun kurallarına göre
// doğrular, sıraya ekler ve herkese yayar. Oyuncu kimliği (pid) yalnızca aynı tarayıcının gizli anahtarıyla
// devralınabilir; şifreli lobide şifre art arda denenemez; her eşin mesaj sayısı ve boyutu sınırlıdır.
// Misafir yalnızca "merhaba" dediği ve ona lobi durumunu gönderen kurucudan gelen mesajları kabul eder.
import { joinRoom } from "../vendor/trystero.js";

export const RELAYS = ["wss://relay.damus.io", "wss://nos.lol", "wss://relay.primal.net", "wss://nostr.mom", "wss://offchain.pub"];
const CONFIG = {
  appId: "jinjagames.minigames.v1",
  relayConfig: { urls: RELAYS },
  rtcConfig: {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "stun:stun.cloudflare.com:3478" },
    ],
  },
};

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => ALPHABET[b % 32]).join("");
export const validCode = (c) => /^[A-HJ-NP-Z2-9]{5}$/.test(c);
export const cleanCode = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/[IO01]/g, "").slice(-5);
export const PID = /^[a-z0-9]{8,16}$/;
const KEY = /^[a-z0-9]{16,32}$/;

const rnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => (b % 36).toString(36)).join("");
function stored(name, re, len) {
  let k = "";
  try { k = localStorage.getItem(name) || ""; } catch {}
  if (!re.test(k)) {
    k = rnd(len);
    try { localStorage.setItem(name, k); } catch {}
  }
  return k;
}
// Bu tarayıcının oyuncu kimliği (herkes görür) ve gizli anahtarı (yalnızca kurucuya gider, yeniden bağlanınca
// aynı yeri geri almak için). Başka biri kimliği kopyalasa da anahtarı bilmeden o oyuncunun yerine geçemez.
export const myPid = stored("jmgPid", PID, 12);
export const deviceKey = stored("jmgKey", KEY, 24);

export const cleanName = (s) => String(s || "").replace(/[\u0000-\u001f\u007f<>​-‏‪-‮]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
// Yalnızca Google'ın profil fotoğrafı sunucusundan https adresler (sayfanın güvenlik kuralı da yalnızca bunu açar)
// Profil fotoğrafı: yalnızca küçük JPEG (JinjaQuiz profilindeki gibi); başka adres kabul edilmez
export const cleanPhoto = (u) => (typeof u === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,16000}$/.test(u) ? u : "");
const AVS = ["headphones", "guitar", "mic-vocal", "disc-3", "radio", "drum", ..."ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ"];
const COLS = ["coral", "violet", "mint", "gold", "sky", "rose"];
export const cleanAv = (a) => (AVS.includes(a) ? a : "headphones");
export const cleanCol = (c) => (COLS.includes(c) ? c : "coral");

// misafirden kurucuya en çok 24 KB; kurucudan gelen lobi durumu (4 oyuncunun fotoğrafı dahil) en çok 120 KB
const okMsg = (m, max = 24000) => {
  if (!m || typeof m !== "object" || Array.isArray(m)) return false;
  try { return JSON.stringify(m).length < max; } catch { return false; }
};

function open(code) {
  const room = joinRoom(CONFIG, "jmg-" + code);
  const a = room.makeAction("m");
  return { room, send: a.send.bind(a), on: (fn) => (a.onMessage = fn) };
}

/**
 * Kurucu.
 * h.onHello({ pid, key, name, photo, pw }) -> null (kabul) ya da { err: "full" | "pw" | "badpw" | "kicked" | ... }
 * h.onMsg(pid, m)         misafirden gelen her şey (hamle, istek, ayrılma)
 * h.onLeave(pid)          misafirin bağlantısı koptu
 * h.snapshot(pid)         o misafire gönderilecek lobi durumu
 */
export function hostRoom(code, h) {
  const { room, send, on } = open(code);
  const peers = new Map(); // peerId -> pid
  const rate = new Map(); // peerId -> { t, n, bad, until }
  on((m, ctx) => {
    const peerId = ctx?.peerId ?? ctx;
    if (!okMsg(m)) return;
    const now = Date.now();
    const r = rate.get(peerId) || { t: now, n: 0, bad: 0, until: 0 };
    if (now - r.t > 5000) { r.t = now; r.n = 0; }
    rate.set(peerId, r);
    if (++r.n > 120) return;
    if (m.t === "hello") {
      if (typeof m.pid !== "string" || !PID.test(m.pid) || typeof m.key !== "string" || !KEY.test(m.key)) return;
      if (r.until > now) return send({ t: "denied", reason: "wait" }, { target: peerId });
      const res = h.onHello({ pid: m.pid, key: m.key, name: cleanName(m.name), photo: cleanPhoto(m.photo), av: cleanAv(m.av), col: cleanCol(m.col), pw: typeof m.pw === "string" ? m.pw.slice(0, 40) : "" });
      if (res?.err) {
        if (res.err === "badpw" && ++r.bad >= 5) { r.bad = 0; r.until = now + 60000; }
        return send({ t: "denied", reason: res.err }, { target: peerId });
      }
      // aynı oyuncunun eski bağlantısı (sekme yenilendi) düşer
      for (const [p, id] of [...peers]) if (id === m.pid && p !== peerId) { peers.delete(p); send({ t: "denied", reason: "moved" }, { target: p }); }
      peers.set(peerId, m.pid);
      send({ t: "snap", s: h.snapshot(m.pid) }, { target: peerId });
      h.onJoined?.(m.pid);
      return;
    }
    const pid = peers.get(peerId);
    if (pid) h.onMsg(pid, m);
  });
  room.onPeerJoin = (peerId) => send({ t: "host", code }, { target: peerId });
  room.onPeerLeave = (peerId) => {
    const pid = peers.get(peerId);
    peers.delete(peerId);
    rate.delete(peerId);
    if (pid && ![...peers.values()].includes(pid)) h.onLeave(pid);
  };
  const targets = (pid) => [...peers].filter(([, id]) => !pid || id === pid).map(([p]) => p);
  return {
    online: (pid) => [...peers.values()].includes(pid),
    /** herkese (ya da yalnızca pid'e) */
    send(msg, pid) { const t = targets(pid); if (t.length) send(msg, { target: t }); },
    /** her misafire kendi lobi görünümü */
    snapAll() { for (const [p, pid] of peers) send({ t: "snap", s: h.snapshot(pid) }, { target: p }); },
    drop(pid, reason) {
      for (const p of targets(pid)) { send({ t: "denied", reason }, { target: p }); peers.delete(p); }
    },
    close({ quiet = false } = {}) {
      if (!quiet) try { send({ t: "bye" }); } catch {}
      setTimeout(() => room.leave(), quiet ? 0 : 300);
    },
  };
}

/** Misafir. h: { onSnap(s), onMsg(m), onDenied(reason), onHostLost(), onBye() } */
export function guestRoom(code, me, h) {
  const { room, send, on } = open(code);
  let hostPeer = null;
  const asked = new Set(); // kurucu olduğunu söyleyen ve merhaba dediğimiz eşler
  let hello = { t: "hello", pid: myPid, key: deviceKey, name: me.name, photo: me.photo || "", av: me.av, col: me.col, pw: me.pw || "" };
  on((m, ctx) => {
    const peerId = ctx?.peerId ?? ctx;
    if (!okMsg(m, 120000)) return;
    if (m.t === "host") {
      if (hostPeer && hostPeer !== peerId) return;
      asked.add(peerId);
      send(hello, { target: peerId });
      return;
    }
    if (m.t === "snap") {
      if (hostPeer ? hostPeer !== peerId : !asked.has(peerId)) return;
      hostPeer = peerId;
      h.onSnap(m.s);
      return;
    }
    if (m.t === "denied") {
      if (hostPeer ? hostPeer !== peerId : !asked.has(peerId)) return;
      if (hostPeer === peerId) hostPeer = null;
      h.onDenied(String(m.reason || ""));
      return;
    }
    if (peerId !== hostPeer) return;
    if (m.t === "bye") h.onBye();
    else h.onMsg(m);
  });
  room.onPeerLeave = (peerId) => {
    asked.delete(peerId);
    if (peerId !== hostPeer) return;
    hostPeer = null;
    h.onHostLost();
  };
  return {
    get connected() { return !!hostPeer; },
    send(o) { if (!hostPeer) return false; send(o, { target: hostPeer }); return true; },
    /** şifreyle (ya da yeni adla) yeniden merhaba */
    retry(patch) {
      hello = { ...hello, ...patch };
      for (const p of asked) send(hello, { target: p });
    },
    close({ quiet = false } = {}) {
      if (!quiet && hostPeer) try { send({ t: "leave" }, { target: hostPeer }); } catch {}
      setTimeout(() => room.leave(), quiet ? 0 : 300);
    },
  };
}
