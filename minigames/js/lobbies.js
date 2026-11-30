// Herkese açık lobiler: sunucusuz. Kurucu, lobisini "herkese açık" yaptıysa birkaç dakikalık ömrü olan imzalı
// bir duyuru (Nostr NIP-78, kind 30078, d = "jmglobby:<kod>", NIP-40 son kullanma etiketiyle) yayınlar ve
// dakikada bir tazeler. Ana sayfa son 3 dakikada tazelenen duyuruları listeler.
// Her lobi kendi rastgele anahtarıyla imzalanır (kişiyle ilişkilendirilemez). Özel lobiler hiç duyurulmaz.
// Duyuruda yalnızca kod, oyun, kurucunun adı ve kişi sayısı vardır; şifre, oyuncu listesi ya da hamle yoktur.
import { schnorr, sha256, bytesToHex, hexToBytes } from "../vendor/nostr-sign.js";
import { RELAYS, cleanName } from "./net.js";

const KIND = 30078;
const TAG = "jinjaminigames-lobby";
export const LOBBY_TTL = 180;
const CODE = /^[A-HJ-NP-Z2-9]{5}$/;
const GAME = /^[a-z]{2,10}$/;
const enc = new TextEncoder();
const OFFLINE = (() => { try { return localStorage.getItem("jmgOffline") === "1"; } catch { return false; } })();

const eventId = (e) => bytesToHex(sha256(enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))));
function valid(e) {
  try {
    if (!e || e.kind !== KIND || typeof e.content !== "string" || e.content.length > 2000 || !Array.isArray(e.tags)) return false;
    if (!/^[0-9a-f]{64}$/.test(e.pubkey) || !/^[0-9a-f]{64}$/.test(e.id) || !/^[0-9a-f]{128}$/.test(e.sig)) return false;
    if (eventId(e) !== e.id) return false;
    return schnorr.verify(hexToBytes(e.sig), hexToBytes(e.id), hexToBytes(e.pubkey));
  } catch { return false; }
}
function relayCall(url, onOpen, onMsg, ms) {
  return new Promise((resolve) => {
    let ws;
    const done = (v) => { clearTimeout(t); try { ws.close(); } catch {} resolve(v); };
    const t = setTimeout(() => done(null), ms);
    try { ws = new WebSocket(url); } catch { return done(null); }
    ws.onopen = () => onOpen(ws);
    ws.onerror = () => done(null);
    ws.onmessage = (m) => { let x; try { x = JSON.parse(m.data); } catch { return; } const r = onMsg(x); if (r !== undefined) done(r); };
  });
}
function lobbyKey(code) {
  let k = "";
  try { k = sessionStorage.getItem("jmgLK" + code) || ""; } catch {}
  if (!/^[0-9a-f]{64}$/.test(k)) {
    k = bytesToHex(schnorr.utils.randomPrivateKey());
    try { sessionStorage.setItem("jmgLK" + code, k); } catch {}
  }
  return k;
}

/** Lobiyi duyurur; info.open = false ise duyuruyu kısa ömürlü bir "kapandı" kaydıyla değiştirir. */
export async function announceLobby(code, info) {
  if (OFFLINE || !CODE.test(code)) return false;
  const now = Math.floor(Date.now() / 1000);
  const content = JSON.stringify({
    v: 1, code, open: !!info.open, lock: !!info.lock, phase: info.phase === "game" ? "game" : "lobby",
    g: GAME.test(info.game) ? info.game : "", host: cleanName(info.host) || "Oyuncu",
    n: Math.max(1, Math.min(4, info.players | 0)), max: Math.max(2, Math.min(4, info.max | 0)),
  });
  const sk = lobbyKey(code);
  const e = { pubkey: bytesToHex(schnorr.getPublicKey(sk)), created_at: now, kind: KIND, content,
    tags: [["d", "jmglobby:" + code], ["t", TAG], ["expiration", String(now + (info.open ? LOBBY_TTL + 60 : 60))]] };
  e.id = eventId(e);
  e.sig = bytesToHex(schnorr.sign(e.id, sk));
  const res = await Promise.all(RELAYS.map((url) => relayCall(url, (ws) => ws.send(JSON.stringify(["EVENT", e])), (x) => (x[0] === "OK" && x[1] === e.id ? !!x[2] : undefined), 6000)));
  return res.some(Boolean);
}

function parse(e) {
  const d = (e.tags.find((t) => t[0] === "d") || [])[1] || "";
  let c;
  try { c = JSON.parse(e.content); } catch { return null; }
  if (!c || c.v !== 1 || !CODE.test(c.code) || d !== "jmglobby:" + c.code || !GAME.test(c.g)) return null;
  return {
    code: c.code, at: e.created_at, open: c.open === true, lock: c.lock === true, phase: c.phase === "game" ? "game" : "lobby",
    game: c.g, host: cleanName(c.host) || "Oyuncu",
    players: Math.max(1, Math.min(4, Number(c.n) | 0)), max: Math.max(2, Math.min(4, Number(c.max) | 0)),
  };
}

/** Açık lobiler (en yeni önce; dolu olanlar da "dolu" diye gösterilsin diye listede kalır). */
export async function listLobbies() {
  if (OFFLINE) return [];
  const since = Math.floor(Date.now() / 1000) - LOBBY_TTL;
  const sub = "mg" + Math.random().toString(36).slice(2, 8);
  const best = new Map();
  await Promise.all(RELAYS.map((url) => relayCall(url,
    (ws) => ws.send(JSON.stringify(["REQ", sub, { kinds: [KIND], "#t": [TAG], since, limit: 200 }])),
    (x) => {
      if ((x[0] === "EOSE" || x[0] === "CLOSED") && x[1] === sub) return true;
      if (x[0] !== "EVENT" || x[1] !== sub || !valid(x[2])) return undefined;
      const l = x[2].created_at >= since ? parse(x[2]) : null;
      const p = l && best.get(l.code);
      if (l && (!p || l.at > p.at)) best.set(l.code, l);
      return undefined;
    }, 4500)));
  return [...best.values()].filter((l) => l.open).sort((a, b) => (a.players >= a.max) - (b.players >= b.max) || b.at - a.at).slice(0, 30);
}
