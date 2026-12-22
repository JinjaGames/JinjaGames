// Kısa kod: uzun JP1 kodu (imzalı bağlantı teklifi + anahtarlar, ~1000 karakter) yerine karşı tarafa
// 12 karakterlik bir kod gönderilir (ör. 7KQ4-M9TX-2HFA). Uzun kod AES-GCM ile şifrelenip herkese açık
// Nostr rölelerine, kodun geçerlilik süresi kadar bırakılır. Şifreleme anahtarı da rölede aranan etiket de
// yalnızca kısa koddan türetilir (60 bit): kodu bilmeyen kaydı bulamaz, okuyamaz, değiştiremez (GCM).
// Bağlantının kendisi yine uzun koddaki imzalı anahtarlarla uçtan uca şifrelenir; uygulamalarla uyum için
// uzun kod her zaman kullanılabilir (hiçbir sunucuya uğramayan yol).
import { schnorr, bytesToHex } from './vendor/nostr-sign.js';

export const RELAYS = ['wss://nos.lol', 'wss://relay.primal.net', 'wss://relay.damus.io', 'wss://nostr.mom', 'wss://offchain.pub'];
const KIND = 30078;
const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32: I, L, O, U yok
const LEN = 12;
const enc = new TextEncoder();
const dec = new TextDecoder();

/** Kullanıcının yazdığını kısa koda çevirir (boşluk, tire, küçük harf, O/0 ve I/L/1 karışıklığı). Değilse "". */
export function normalizeShort(text) {
  const s = String(text ?? '').toUpperCase().replace(/[\s\-_.·•–—]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return new RegExp(`^[${ALPHA}]{${LEN}}$`).test(s) ? s : '';
}
/** Metnin içinden (bağlantı dahil) kısa kodu bulur. */
export function findShort(text) {
  const t = String(text ?? '');
  if (/JP1[IA]-/.test(t)) return '';
  const hash = t.match(/#([0-9A-Za-z]{4}-?[0-9A-Za-z]{4}-?[0-9A-Za-z]{4})\b/);
  if (hash) return normalizeShort(hash[1]);
  return normalizeShort(t.trim());
}
export const prettyShort = (c) => `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8, 12)}`;

function newShort() {
  const r = crypto.getRandomValues(new Uint8Array(LEN));
  return Array.from(r, (b) => ALPHA[b & 31]).join('');
}
async function derive(kind, code) {
  const base = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(`JinjaPeer kisa kod v1|${kind}|${code}`)));
  const tagBytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array([...enc.encode('etiket|'), ...base])));
  const key = await crypto.subtle.importKey('raw', base, 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { key, tag: 'jinjapeer:' + bytesToHex(tagBytes).slice(0, 40) };
}
const b64 = (u8) => btoa(String.fromCharCode(...u8));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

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

/** Metni, verilen koddan türetilen anahtarla şifreleyip rölelere bırakır. Hiçbir röle kabul etmezse hata fırlatır. */
async function put(kind, code, text, expiresAt) {
  const { key, tag } = await derive(kind, code);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text)));
  const sk = schnorr.utils.randomPrivateKey(); // her kayıt için tek kullanımlık, kimliğe bağlanmayan anahtar
  const exp = Math.floor(expiresAt / 1000);
  const e = { pubkey: bytesToHex(schnorr.getPublicKey(sk)), created_at: Math.floor(Date.now() / 1000), kind: KIND, tags: [['d', tag], ['expiration', String(exp)]], content: b64(new Uint8Array([...iv, ...ct])) };
  const idBytes = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))));
  e.id = bytesToHex(idBytes);
  e.sig = bytesToHex(schnorr.sign(e.id, sk));
  const sends = RELAYS.map((url) => relayCall(url,
    (ws) => ws.send(JSON.stringify(['EVENT', e])),
    (x) => (x[0] === 'OK' && x[1] === e.id ? !!x[2] : undefined), 7000));
  // iki röle kabul edince beklemeyi bırak (yavaş ya da kapalı röle kullanıcıyı bekletmesin); gönderim arkada sürer
  await new Promise((res, rej) => {
    let ok = 0, left = sends.length;
    for (const p of sends) p.then((v) => { if (v) ok++; left--; if (ok >= 2 || (!left && ok)) res(); else if (!left) rej(new Error('relay')); });
  });
}
async function open(key, content) {
  try {
    const raw = unb64(content);
    const long = dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.subarray(0, 12) }, key, raw.subarray(12)));
    return /^JP1[IA]-[A-Za-z0-9_-]+$/.test(long) ? long : null;
  } catch { return null; /* başka bir koda ait ya da bozuk */ }
}
const isEvent = (x, sub) => x[0] === 'EVENT' && x[1] === sub && typeof x[2]?.content === 'string' && x[2].content.length < 20000;
const subId = () => 'jp' + Math.random().toString(36).slice(2, 8);

/** Uzun kodu rölelere bırakır ve kısa kodunu döndürür. kind: 'i' (davet) | 'a' (yanıt). */
export async function publishShort(kind, longCode, expiresAt) {
  const code = newShort();
  await put(kind, code, longCode, expiresAt);
  return code;
}

/** Kısa koda ait uzun kodu rölelerden bulup çözer; bulunamazsa null. İlk geçerli kayıtta döner. */
export async function fetchShort(kind, code, ms = 6000) {
  const { key, tag } = await derive(kind, code);
  const sub = subId();
  return new Promise((resolve) => {
    const checks = [];
    Promise.all(RELAYS.map((url) => relayCall(url,
      (ws) => ws.send(JSON.stringify(['REQ', sub, { kinds: [KIND], '#d': [tag], limit: 3 }])),
      (x) => {
        if ((x[0] === 'EOSE' || x[0] === 'CLOSED') && x[1] === sub) return true;
        if (isEvent(x, sub)) checks.push(open(key, x[2].content).then((long) => { if (long) resolve(long); }));
        return undefined;
      }, ms))).then(() => Promise.all(checks)).then(() => resolve(null));
  });
}

/* ---- Otomatik yanıt: davete kısa kodla katılan, yanıt kodunu davetin kısa kodundan türetilen adrese bırakır;
   davet eden orayı dinler. Böylece ikinci kodu kimsenin elle taşıması gerekmez. ---- */
export const sendReply = (inviteCode, longAnswer, expiresAt) => put('r', inviteCode, longAnswer, expiresAt);

/** Davetin yanıtını dinler; her yeni yanıt için onReply(uzunKod) çağrılır. Durdurma işlevini döndürür. */
export function watchReply(inviteCode, onReply) {
  let stopped = false;
  const socks = new Map(), seen = new Set(), timers = new Set();
  let best = null, bestT = 0;
  const ready = derive('r', inviteCode);
  async function connect(url) {
    const { key, tag } = await ready;
    if (stopped) return;
    const old = socks.get(url);
    if (old && old.readyState <= 1) return;
    let ws; try { ws = new WebSocket(url); } catch { return; }
    socks.set(url, ws);
    const sub = subId();
    ws.onopen = () => ws.send(JSON.stringify(['REQ', sub, { kinds: [KIND], '#d': [tag], limit: 5 }]));
    ws.onmessage = async (m) => {
      let x; try { x = JSON.parse(m.data); } catch { return; }
      if (!isEvent(x, sub) || seen.has(x[2].id)) return;
      seen.add(x[2].id);
      const long = await open(key, x[2].content);
      if (!long || stopped) return;
      // karşı taraf iki kez denediyse eski yanıt işe yaramaz: kısa süre bekleyip en yenisini ver
      if (!best || x[2].created_at >= best.at) best = { long, at: x[2].created_at };
      clearTimeout(bestT);
      bestT = setTimeout(() => { if (best && !stopped) { const b = best; best = null; onReply(b.long); } }, 500);
    };
    ws.onclose = () => {
      if (stopped || socks.get(url) !== ws) return;
      const t = setTimeout(() => { timers.delete(t); connect(url); }, 4000); timers.add(t);
    };
  }
  const all = () => RELAYS.forEach(connect);
  // telefonda başka uygulamaya geçilince soketler ölebilir: sayfaya dönünce hemen yeniden bağlan
  const wake = () => {
    if (document.visibilityState !== 'visible') return;
    for (const ws of socks.values()) { ws.onclose = null; try { ws.close(); } catch {} }
    socks.clear(); all();
  };
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('online', wake);
  all();
  return () => {
    stopped = true;
    document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', wake);
    timers.forEach((t) => clearTimeout(t)); clearTimeout(bestT);
    for (const ws of socks.values()) try { ws.close(); } catch {}
  };
}
