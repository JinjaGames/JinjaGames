/* JinjaPeer web: UI. Protocol lives in core.js / session.js / transfer.js. */
import * as C from './core.js';
import { PeerSession, S, buildIceServers } from './session.js?v=2';
import { TransferService, isFinal, makeZip } from './transfer.js?v=2';
import { t, setLangCode, getLang, applyStatic } from './i18n.js?v=4';
import { publishShort, fetchShort, findShort, prettyShort, sendReply, watchReply } from './short.js?v=3';
import { sfx, sfxOn, setSfxOn } from './sfx.js?v=1';

const $ = (id) => document.getElementById(id);
const root = document.documentElement;

/* ---------- tiny helpers ---------- */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined) el.append(kid);
  return el;
}
function lsGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
const fmtB = (n) => C.formatBytes(n, getLang());
const MEMORY_LIMIT = 1024 * 1024 * 1024; // receiving into browser memory is capped at 1 GB
const fmtD = (s) => C.formatDuration(s, getLang());

function toast(text, kind) {
  const el = h('div', { class: 'toast' + (kind === 'error' || kind === 'err' ? ' err' : ''), text });
  $('toasts').append(el);
  setTimeout(() => el.remove(), 4500);
}

async function copyText(text, fallbackEl) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch { /* fall through */ }
  try {
    const ta = fallbackEl || h('textarea', { 'aria-hidden': 'true', readonly: true, tabindex: '-1' });
    if (!fallbackEl) { ta.value = text; ta.className = 'sr'; document.body.append(ta); }
    const ro = ta.readOnly; ta.readOnly = false; ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.readOnly = ro;
    if (!fallbackEl) ta.remove();
    return ok;
  } catch { return false; }
}
async function readClip() {
  try { if (navigator.clipboard && navigator.clipboard.readText) return await navigator.clipboard.readText(); } catch { /* denied */ }
  return null;
}
function flashCopied(btn) {
  const label = btn.querySelector('span') || btn;
  const old = label.getAttribute('data-orig') || label.textContent;
  label.setAttribute('data-orig', old);
  clearTimeout(btn._t);
  label.textContent = t('copied'); btn.classList.add('done');
  $('copy-live').textContent = t('copied');
  btn._t = setTimeout(() => { label.removeAttribute('data-orig'); label.textContent = label.dataset.i18n ? t(label.dataset.i18n) : old; btn.classList.remove('done'); $('copy-live').textContent = ''; }, 2000);
}

/* ---------- feature detection ---------- */
const FEAT = {
  webrtc: typeof RTCPeerConnection === 'function',
  gzip: typeof CompressionStream === 'function' && typeof DecompressionStream === 'function',
  rand: !!(window.crypto && crypto.getRandomValues),
  fsa: typeof window.showDirectoryPicker === 'function',
  share: typeof navigator.share === 'function',
  clipRead: !!(navigator.clipboard && navigator.clipboard.readText) && window.isSecureContext,
  dirInput: 'webkitdirectory' in document.createElement('input'),
  dirDrop: typeof DataTransferItem !== 'undefined' && 'webkitGetAsEntry' in DataTransferItem.prototype,
  touch: (navigator.maxTouchPoints || 0) > 0,
};

/* ---------- settings + identity ---------- */
const settings = (() => {
  let s = {};
  try { s = JSON.parse(lsGet('jp_settings') || '{}') || {}; } catch { s = {}; }
  s.turn = s.turn || { url: '', user: '', pass: '' };
  if (!s.name) s.name = 'Web ' + (100 + (C.randomBytes(2)[0] * 256 + C.randomBytes(1)[0]) % 900);
  return s;
})();
function saveSettings() { lsSet('jp_settings', JSON.stringify(settings)); }
let identity = (() => {
  try {
    const raw = lsGet('jp_identity');
    if (raw) { const seed = C.unb64(raw); if (seed.length === 32) return C.newIdentity(seed); }
  } catch { /* regenerate */ }
  const id = C.newIdentity();
  lsSet('jp_identity', C.b64(id.seed));
  return id;
})();

/* ---------- state ---------- */
let session = null;
let view = 'start';
let queue = [];
let fsaRoot = null; // FileSystemDirectoryHandle chosen by the user
let expiryTimer = null;
let lostInfo = null;
const svc = new TransferService({
  onUpdate: () => renderTransfers(),
  onNotice: (kind, key, params) => toast(t(key, params), kind),
});

/* ---------- language / theme ---------- */
function setLang(l) {
  setLangCode(l); root.setAttribute('data-lang', l); root.lang = l; lsSet('jg_lang', l);
  $('lang-cur').textContent = l === 'tr' ? 'EN' : 'TR'; // JinjaQuiz gibi: geçilecek dil
  applyStatic();
  document.title = l === 'tr' ? 'JinjaPeer | Dosyaları doğrudan ve uçtan uca şifreli gönder' : 'JinjaPeer | Send files directly, end to end encrypted';
  document.querySelectorAll('#set-lang button').forEach((b) => b.classList.toggle('on', b.dataset.langSet === l));
  renderSupport(); renderAll(); updBack();
}
function setTheme(th) {
  root.setAttribute('data-theme', th); lsSet('jg_theme', th);
  document.querySelectorAll('#set-theme button').forEach((b) => b.classList.toggle('on', b.dataset.themeSet === th));
}

/* ---------- views ---------- */
// Tarayıcının geri tuşu (fare 4/5 dahil) siteden çıkmak yerine başlangıç ekranına döner.
// Ekranların kendi adresi var: /peer/send (davet oluştur), /peer/receive (koda katıl). Canlı bağlantı geldiği ekranın adresinde kalır.
const BASE = new URL('./', location.href).pathname; // /peer/
const SLUG = { invite: 'send', join: 'receive' };
function updBack() {
  const b = $('jg-back'); if (!b) return;
  const home = view === 'start';
  b.href = home ? '/' : BASE;
  b.title = t(home ? 'backJG' : 'backApp');
  b.setAttribute('aria-label', b.title);
}
function showView(name) {
  view = name;
  const url = SLUG[name] ? BASE + SLUG[name] : location.pathname;
  if (name === 'start') { if (location.pathname !== BASE) { try { history.replaceState(null, '', BASE + location.hash); } catch {} } }
  else if (!(history.state && history.state.peer)) { try { history.pushState({ peer: 1 }, '', url); } catch {} }
  else if (location.pathname !== url) { try { history.replaceState(history.state, '', url); } catch {} }
  updBack();
  for (const v of ['start', 'invite', 'join', 'live', 'fail']) $('view-' + v).hidden = v !== name;
  lastUrl = location.pathname;
  $('info').hidden = name !== 'start';
  window.scrollTo({ top: 0 });
}
function status(el, text, kind) {
  if (kind === 'err' && text && el.textContent !== text) sfx('error');
  el.textContent = text || ''; el.className = 'status' + (kind ? ' ' + kind : '');
}
function codeErr(e) { return e && e.key ? t('e.' + e.key, e.params) : String(e && e.message || e); }
function sesErr(err) { return err ? t('e.' + err.key, err.params) : ''; }

function resetAll() {
  if (history.state && history.state.peer) { history.back(); return; } // popstate sıfırlar
  doReset();
}
let lastUrl = location.pathname;
let leaving = false; // onaylandı: bir sonraki geri adımı sormadan başlangıca döner
window.addEventListener('popstate', () => {
  if (leaving) { leaving = false; doReset(); return; }
  if (view === 'start') { routePath(); return; } // ileri tuşu: /peer/send ya da /peer/receive yeniden açılır
  // yalnızca bağlantı hâlâ açıksa sorulur; kopmuş bir bağlantıdan çıkmak serbest
  if (view === 'live' && session && session.isLive) {
    try { history.pushState({ peer: 1 }, '', lastUrl); } catch {} // sayfada kal, önce sor
    ask({ title: t('closeConnQ'), text: t('closeConnText'), ok: t('closeConn') }).then((yes) => {
      if (!yes) return;
      // eklenen geçmiş adımından geri çıkılır; o geri adımı bir daha sormaz (eskiden aynı soru sonsuza kadar açılıyordu)
      leaving = true;
      try { history.back(); } catch { leaving = false; doReset(); }
    });
    return;
  }
  doReset();
});
// Ortak onay paneli (assets/jg-shell.js); yüklenemezse tarayıcının kutusu
const ask = (o) => (window.JG ? window.JG.ask(o) : Promise.resolve(window.confirm(o.title)));
function routePath(p = location.pathname) {
  const v = decodeURIComponent(p.slice(BASE.length)).replace(/\/$/, '');
  if (v === 'send') startInvite();
  else if (v === 'receive') goJoin('');
  else if (v) { try { history.replaceState(null, '', BASE + location.hash); } catch {} }
}
function doReset() {
  if (session) { const s = session; session = null; s.onended = null; s.onchange = null; s.close('userClosed'); svc.sessionEnded(s); }
  stopWatching(); clearTimeout(slowTimer); clearInterval(expiryTimer); lostInfo = null; joinShort = ''; joinAuto = false; inviteRun++;
  $('inv-out').value = ''; $('ans-in').value = ''; $('start-code').value = '';
  $('join-in').hidden = false; $('join-out-card').hidden = true; $('join-code').value = ''; $('join-out').value = '';
  $('join-pw').value = ''; $('join-pw-wrap').hidden = true; $('join-who').textContent = ''; $('join-count').textContent = '';
  $('go-send').disabled = false; $('join-go').disabled = false; $('ans-go').disabled = false;
  status($('inv-status'), ''); status($('join-status'), ''); 
  $('lost').hidden = true; $('send-card').hidden = false;
  for (const p of ['inv', 'join']) { shortOf[p] = ''; shortFor[p] = null; $(p + '-short').textContent = ''; $(p + '-shortnote').textContent = ''; $(p + '-shortwrap').hidden = false; $(p + '-long').open = false; }
  $('inv-manual').open = false; $('join-manual').open = false; $('inv-qrbox').hidden = true; $('inv-qrlongbox').hidden = true; lastShortTried = '';
  joinParsed = null; queue = []; renderQueue();
  showView('start');
}
document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', resetAll));
// Üstteki geri düğmesi ve marka: bir ekrandayken sayfa yenilenmeden başlangıca döner (bağlantı açıksa önce sorulur)
document.querySelectorAll('.top .jg-back, .top .product').forEach((a) => a.addEventListener('click', (e) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (view === 'start') { if (a.classList.contains('product')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); } return; }
  e.preventDefault();
  resetAll();
}));

/* ---------- code boxes (copy / share / qr / expiry) ---------- */
function linkFor(code) { return location.origin + BASE + '#' + code; }
/* ---------- kısa kod (short.js): varsayılan; uzun kod uygulamalar için katlanır bölümde ---------- */
const shortOf = { inv: '', join: '' };
const shortFor = { inv: null, join: null };
let lastShortTried = '';
const isCodeLike = (txt) => /JP1[IA]-/.test(txt) || !!findShort(txt);
async function showShort(p, kind, myCode) {
  shortOf[p] = ''; shortFor[p] = myCode;
  const box = $(p + '-short'), note = $(p + '-shortnote');
  $(p + '-shortwrap').hidden = false; $(p + '-long').open = false;
  box.textContent = '····-····-····'; box.classList.add('pending'); note.textContent = '';
  try {
    const c = await publishShort(kind, myCode.encoded, myCode.expiresAt);
    if (shortFor[p] !== myCode) return;
    shortOf[p] = c;
    box.textContent = prettyShort(c); box.classList.remove('pending');
    sfx('code');
    if (p === 'inv') {
      renderQr(linkFor(prettyShort(c)), 'inv-qr', 'inv-qrbox');
      stopWatching(); stopWatch = watchReply(c, onAutoReply);
    }
  } catch {
    if (shortFor[p] !== myCode) return;
    $(p + '-shortwrap').hidden = true; $(p + '-long').open = true;
    if (p === 'inv') $('inv-manual').open = true;
    toast(t('shortFail'), 'error');
  }
}
const bestCode = (p, longId) => (shortOf[p] ? prettyShort(shortOf[p]) : $(longId).value);
/** Kısa kod girildiyse uzun kodu rölelerden bulur; değilse metni olduğu gibi döndürür. Bulunamazsa null. */
async function resolveShort(raw, kind, out) {
  const sc = findShort(raw);
  if (!sc) return raw;
  status(out, t('shortLooking'), 'wait');
  const long = await fetchShort(kind, sc);
  if (!long) { status(out, t('shortNotFound'), 'err'); return null; }
  status(out, '');
  return long;
}
function fillCodeBox(outId, countId, code) {
  $(outId).value = code;
  $(countId).textContent = t('charCount', { n: code.length.toLocaleString(getLang() === 'tr' ? 'tr-TR' : 'en-US') });
}
function startExpiry(spanId, expiresAt) {
  clearInterval(expiryTimer);
  const tick = () => {
    const left = Math.round((expiresAt - Date.now()) / 1000);
    const el = $(spanId);
    if (left <= 0) { el.textContent = t('expired'); el.classList.add('low'); clearInterval(expiryTimer); return; }
    el.classList.toggle('low', left < 120);
    el.textContent = t('expiresIn', { t: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` });
  };
  tick(); expiryTimer = setInterval(tick, 1000);
}
document.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
  const ta = $(btn.dataset.copy);
  if (await copyText(ta.value, ta)) flashCopied(btn); else toast(t('copyFail'), 'error');
}));
$('inv-copylink').addEventListener('click', async (e) => {
  if (await copyText(linkFor(bestCode('inv', 'inv-out')))) flashCopied(e.currentTarget); else toast(t('copyFail'), 'error');
});
$('inv-copylonglink').addEventListener('click', async (e) => {
  if (await copyText(linkFor($('inv-out').value))) flashCopied(e.currentTarget); else toast(t('copyFail'), 'error');
});
$('inv-copyshort').addEventListener('click', async (e) => {
  if (await copyText(bestCode('inv', 'inv-out'))) flashCopied(e.currentTarget); else toast(t('copyFail'), 'error');
});
$('join-copyshort').addEventListener('click', async (e) => {
  if (await copyText(bestCode('join', 'join-out'))) flashCopied(e.currentTarget); else toast(t('copyFail'), 'error');
});
async function doShare(data) { try { await navigator.share(data); } catch { /* canceled */ } }
if (FEAT.share) {
  $('inv-share').hidden = false; $('join-share').hidden = false;
  $('inv-share').addEventListener('click', () => doShare({ title: t('sharedCodeTitle'), text: t('shareText'), url: linkFor(bestCode('inv', 'inv-out')) }));
  $('join-share').addEventListener('click', () => doShare({ title: t('sharedCodeTitle'), text: bestCode('join', 'join-out') }));
}
async function renderQr(code, imgId = 'inv-qr', boxId = 'inv-qrbox') {
  const box = $(boxId); box.hidden = true;
  if (code.length > 2300) return;
  try {
    const { qrcode } = await import('./vendor/qr.js');
    const q = qrcode(0, code.length < 200 ? 'M' : 'L'); q.addData(code, 'Byte'); q.make();
    $(imgId).src = q.createDataURL(4, 8); box.hidden = false;
  } catch { box.hidden = true; }
}

/* ---------- session wiring ---------- */
let stopWatch = null;   // davet edenin yanıt dinleyicisi
let slowTimer = 0;
let joinShort = '';     // katılınan davetin kısa kodu (yanıt oraya kendiliğinden gider)
let joinAuto = false;
let inviteRun = 0;
function stopWatching() { if (stopWatch) stopWatch(); stopWatch = null; }
async function onAutoReply(long) {
  const s = session;
  if (!s || s.role !== 'inviter' || s.state !== S.WAITING_ANSWER) return;
  try { await s.applyAnswer(await C.parseCode(long, { expect: 'answer' })); }
  catch (e) { console.warn('auto reply', e && e.key || e); } // geçersiz yanıt: dinlemeye devam
}
function sessionOpts(password) {
  return {
    identity, myName: C.sanitizeDisplayName(settings.name, 'Web'), iceServers: buildIceServers(settings.turn), password,
  };
}
function wire(s) {
  session = s;
  svc.attach(s);
  s.onchange = onSessionChange;
  s.onconnected = () => { goLive(); };
  s.onended = onSessionEnded;
}
function onSessionChange(s) {
  if (s !== session) return;
  if (view === 'live') renderPeer();
  paintWait();
}
/** Bekleme ekranlarındaki başlık ve durum satırı */
function paintWait() {
  const st = session && session.state;
  const busy = st === S.CONNECTING || st === S.SECURING;
  if (view === 'invite' && session) {
    $('inv-title').textContent = busy ? t('connectingTo', { name: session.peerName }) : t('invCodeTitle');
    $('inv-body').hidden = busy;
    status($('inv-wait'), busy ? t('keepOpen') : t('waitingAnswer'), 'wait');
  }
  if (view === 'join' && session) {
    $('join-title').textContent = joinAuto || busy ? t('connectingTo', { name: session.peerName }) : t('replyTitle');
    $('join-text').textContent = joinAuto || busy ? t('keepOpen') : t('replyHint');
    status($('join-wait'), t(joinAuto || busy ? 'connecting' : 'waitInviter'), 'wait');
    $('join-manual').hidden = busy;
    $('join-manual-sum').hidden = $('join-manual-hint').hidden = !joinAuto;
  }
}
function onSessionEnded(s) {
  if (s !== session) return;
  sfx('leave');
  svc.sessionEnded(s);
  const msg = sesErr(s.error) || t('e.lost');
  if (view === 'live') {
    lostInfo = msg; renderPeer();
  } else {
    const how = s.role === 'inviter' ? 'invite' : 'join';
    stopWatching(); clearTimeout(slowTimer); clearInterval(expiryTimer);
    showView('fail');
    $('fail-text').textContent = msg; $('fail-again').dataset.how = how;
    $('fail-again').textContent = t(how === 'invite' ? 'newCode' : 'enterAgain');
  }
}
$('fail-again').addEventListener('click', () => {
  const how = $('fail-again').dataset.how;
  doReset();
  if (how === 'invite') startInvite(); else { showView('join'); $('join-code').focus(); }
});
function goLive() {
  stopWatching(); clearTimeout(slowTimer); clearInterval(expiryTimer);
  showView('live');
  $('lost').hidden = true; lostInfo = null;
  renderPeer(); renderTransfers(); renderQueue();
  toast(t('connectedTo') + ': ' + session.peerName);
  sfx('connect');
}

/* ---------- inviter ---------- */
async function startInvite() {
  if (!supportedOrWarn()) return;
  if (session) doReset();
  const run = ++inviteRun;
  showView('invite');
  $('inv-title').textContent = t('creating'); $('inv-body').hidden = true;
  status($('inv-wait'), t('creatingD'), 'wait'); status($('inv-status'), '');
  const s = await PeerSession.createInvite(sessionOpts(''), (Number(settings.valid) || 60) * 60);
  if (run !== inviteRun || view !== 'invite') { s.close(); return; } // bu arada geri dönüldü
  if (s.state === S.FAILED) { session = s; onSessionEnded(s); return; }
  wire(s);
  fillCodeBox('inv-out', 'inv-count', s.myCode.encoded);
  startExpiry('inv-expiry', s.myCode.expiresAt);
  renderQr(s.myCode.encoded, 'inv-qrlong', 'inv-qrlongbox');
  showShort('inv', 'i', s.myCode);
  paintWait();
}
$('go-send').addEventListener('click', startInvite);

async function connectWithAnswer(raw) {
  const out = $('inv-status');
  if (findShort(raw)) {
    if (!session || session.role !== 'inviter') { status(out, t('e.notWaiting'), 'err'); return; }
    $('ans-go').disabled = true;
    raw = await resolveShort(raw, 'a', out).catch(() => null);
    $('ans-go').disabled = false;
    if (!raw) return;
  }
  const text = C.extractCode(raw);
  if (!text) { status(out, t('pasteCodeFirst'), 'err'); return; }
  if (C.sniffKind(text) === 'invite') {
    status(out, t('inviteInAnswer'), 'err'); return;
  }
  if (!session || session.role !== 'inviter') { status(out, t('e.notWaiting'), 'err'); return; }
  $('ans-go').disabled = true;
  try {
    const code = await C.parseCode(text, { expect: 'answer' });
    status(out, '');
    await session.applyAnswer(code);
  } catch (e) { status(out, codeErr(e), 'err'); }
  $('ans-go').disabled = false;
}
$('ans-go').addEventListener('click', () => connectWithAnswer($('ans-in').value));

/* Kısa kod yazılırken her 4 karakterde bir tire kendiliğinden konur (XXXX-XXXX-XXXX).
   Uzun kod (JP1…), bağlantı ve 12 karakterden uzun metin olduğu gibi bırakılır. */
function dashShort(el, e) {
  const raw = el.value.replace(/[ıİ]/g, 'I');
  if (!/^[0-9A-Za-z\s\-·•–—]*$/.test(raw) || /^\s*(JP1[IA]|HTTP)/i.test(raw)) return;
  const strip = (s) => s.replace(/[^0-9A-Za-z]/g, '').toUpperCase();
  const chars = strip(raw);
  if (chars.length > 12) return;
  const deleting = !!(e.inputType && e.inputType.startsWith('delete'));
  let out = chars.match(/.{1,4}/g)?.join('-') || '';
  if (!deleting && (chars.length === 4 || chars.length === 8)) out += '-';
  if (out === el.value) return;
  // imleç, önündeki karakter sayısı korunarak yerine konur
  const before = strip(el.value.slice(0, el.selectionStart)).length;
  let pos = before ? before + Math.floor((before - 1) / 4) : 0;
  if (!deleting && out[pos] === '-') pos++;
  el.value = out;
  el.setSelectionRange(pos, pos);
}
for (const id of ['start-code', 'join-code', 'ans-in']) $(id).addEventListener('input', (e) => dashShort($(id), e));
$('ans-in').addEventListener('paste', (e) => {
  const txt = (e.clipboardData && e.clipboardData.getData('text')) || '';
  if (isCodeLike(txt)) { e.preventDefault(); $('ans-in').value = findShort(txt) ? prettyShort(findShort(txt)) : C.extractCode(txt); connectWithAnswer(txt); }
});
$('ans-paste').addEventListener('click', async () => {
  const txt = await readClip();
  if (txt === null) { $('ans-in').focus(); toast(t('pasteFail')); return; }
  $('ans-in').value = findShort(txt) ? prettyShort(findShort(txt)) : C.extractCode(txt); connectWithAnswer(txt);
});

/* ---------- joiner ---------- */
let joinParsed = null;
function goJoin(text) {
  showView('join'); $('join-in').hidden = false; $('join-out-card').hidden = true;
  $('join-code').value = text ? (findShort(text) ? prettyShort(findShort(text)) : C.extractCode(text)) : '';
  if (text) handleJoinText(text, true); else $('join-code').focus();
}
$('start-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('start-code').value.trim();
  if (!v) { $('start-code').focus(); return; }
  goJoin(v);
  if (!isCodeLike(v)) status($('join-status'), t('e.notJp'), 'err');
});
$('start-code').addEventListener('input', () => { const v = $('start-code').value; if (isCodeLike(v)) goJoin(v); });

async function handleJoinText(raw, auto) {
  const out = $('join-status');
  const sc = findShort(raw);
  if (sc) {
    joinParsed = null; $('join-who').textContent = ''; $('join-pw-wrap').hidden = true; joinShort = '';
    $('join-count').textContent = '';
    if (sc === lastShortTried) return;
    lastShortTried = sc;
    let long = await resolveShort(raw, 'i', out).catch(() => null);
    if (!long && session && session.role === 'inviter' && session.state === S.WAITING_ANSWER) {
      // davet edenin ekranı yerine buraya yazılmış bir yanıt kodu olabilir
      long = await fetchShort('a', sc).catch(() => null);
    }
    if (findShort($('join-code').value) !== sc) return; // bu arada başka bir şey yazıldı
    if (!long) { lastShortTried = ''; return; }
    raw = long;
  }
  const text = C.extractCode(raw);
  if (!sc) $('join-count').textContent = text ? t('charCount', { n: text.length }) : '';
  joinParsed = null; joinShort = sc || ''; $('join-who').textContent = ''; $('join-pw-wrap').hidden = true;
  if (!text) { status(out, ''); return; }
  const kind = C.sniffKind(text);
  if (kind === 'answer') {
    if (session && session.role === 'inviter' && session.state === S.WAITING_ANSWER) {
      // an answer pasted on the wrong screen: route it to the open invite
      showView('invite'); paintWait();
      $('ans-in').value = text; connectWithAnswer(text); return;
    }
    status(out, t('answerNotHere'), 'err'); return;
  }
  if (kind !== 'invite') { status(out, auto ? '' : t('e.notJp'), auto ? '' : 'err'); return; }
  try {
    joinParsed = await C.parseCode(text, { expect: 'invite' });
    status(out, '');
    $('join-who').textContent = t('joinerDetected', { name: joinParsed.name });
    $('join-pw-wrap').hidden = !joinParsed.passwordRequired;
    if (joinParsed.passwordRequired) $('join-pw').focus();
    else if (auto) doJoin();
  } catch (e) { status(out, codeErr(e), 'err'); }
}
$('join-code').addEventListener('input', () => handleJoinText($('join-code').value, !!findShort($('join-code').value)));
$('join-code').addEventListener('paste', (e) => {
  const txt = (e.clipboardData && e.clipboardData.getData('text')) || '';
  if (isCodeLike(txt)) { e.preventDefault(); $('join-code').value = findShort(txt) ? prettyShort(findShort(txt)) : C.extractCode(txt); handleJoinText(txt, true); }
});
$('join-paste').addEventListener('click', async () => {
  const txt = await readClip();
  if (txt === null) { $('join-code').focus(); toast(t('pasteFail')); return; }
  $('join-code').value = findShort(txt) ? prettyShort(findShort(txt)) : C.extractCode(txt); handleJoinText(txt, true);
});
async function doJoin() {
  if (!supportedOrWarn()) return;
  const out = $('join-status');
  if (!joinParsed) { lastShortTried = ''; await handleJoinText($('join-code').value, false); if (!joinParsed) { if (!$('join-code').value.trim()) status(out, t('pasteCodeFirst'), 'err'); return; } }
  const pw = $('join-pw').value;
  if (joinParsed.passwordRequired && !pw) { status(out, t('needPw'), 'err'); $('join-pw').focus(); return; }
  if (session) {
    if (session.isLive) return;
    // önceki (bitmiş ya da yarım kalmış) oturum: yeni davet için kapat, eski yanıt kodu ekranda kalmasın
    const old = session; session = null; old.onended = null; old.onchange = null; old.close('userClosed'); svc.sessionEnded(old);
  }
  $('join-go').disabled = true; status(out, t('creating'), 'wait');
  const s = await PeerSession.acceptInvite(sessionOpts(joinParsed.passwordRequired ? pw : ''), joinParsed);
  $('join-go').disabled = false;
  if (s.state === S.FAILED) { status(out, sesErr(s.error), 'err'); return; }
  wire(s);
  status(out, '');
  $('join-in').hidden = true; $('join-out-card').hidden = false;
  fillCodeBox('join-out', 'join-out-count', s.myCode.encoded);
  startExpiry('join-out-expiry', s.myCode.expiresAt);
  $('join-manual').open = false;
  joinAuto = !!joinShort;
  paintWait();
  if (joinAuto) {
    try { await sendReply(joinShort, s.myCode.encoded, s.myCode.expiresAt); }
    catch { joinAuto = false; }
    if (session !== s || s.isOver) return;
    // gecikirse (eski bir sayfa, engelli ağ) elle taşınacak yanıt kodu gösterilir
    clearTimeout(slowTimer);
    if (joinAuto) slowTimer = setTimeout(() => { if (session === s && s.state === S.WAITING_PEER) $('join-manual').open = true; }, 20000);
  }
  if (!joinAuto) $('join-manual').open = true;
  paintWait();
}
$('join-manual').addEventListener('toggle', () => {
  if ($('join-manual').open && session && session.role === 'joiner' && shortFor.join !== session.myCode) showShort('join', 'a', session.myCode);
});
$('join-go').addEventListener('click', doJoin);
$('join-pw').addEventListener('keydown', (e) => { if (e.key === 'Enter') doJoin(); });

/* ---------- global paste / share link ---------- */
document.addEventListener('paste', (e) => {
  const tag = (document.activeElement && document.activeElement.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  const txt = (e.clipboardData && e.clipboardData.getData('text')) || '';
  if (!isCodeLike(txt)) return;
  e.preventDefault();
  if (view === 'start' || (view === 'join' && !$('join-in').hidden)) goJoin(txt);
  else if (view === 'invite' && session) { $('inv-manual').open = true; $('ans-in').value = findShort(txt) ? prettyShort(findShort(txt)) : C.extractCode(txt); connectWithAnswer(txt); }
});
async function consumeHash() {
  const m = /^#?(JP1[IA]-[A-Za-z0-9_\-]+)/.exec(location.hash || '');
  const sc = m ? '' : findShort(location.hash || '');
  if (!m && !sc) return;
  history.replaceState(history.state, '', location.pathname + location.search); // fragment never leaves the browser; drop it from the bar
  if (session && session.isLive && !(await ask({ title: t('newInviteQ'), text: t('newInviteText'), ok: t('openInvite') }))) return;
  if (session || view !== 'start') doReset(); // aynı sekmede ikinci bağlantı: eski oturumun yanıt kodu kalmasın
  goJoin(m ? m[1] : prettyShort(sc));
}

/* ---------- live: peer + verification ---------- */
function renderPeer() {
  if (!session) return;
  $('peer-name').textContent = session.peerName;
  const bits = [];
  if (session.route) bits.push(t('route_' + session.route));
  if (session.rttMs !== null) bits.push(t('rtt', { n: session.rttMs }));
  $('peer-meta').textContent = bits.join(' · ');
  $('peer-fp').textContent = session.peerFingerprint;
  $('vcode').textContent = session.verificationCode;
  const lost = !session.isLive;
  $('peer-card').classList.toggle('off', lost);
  $('lost').hidden = !lost; $('verify').hidden = lost;
  $('send-card').hidden = lost;
  $('disconnect').hidden = lost;
  if (lost) { $('lost-title').textContent = t('lostTitle'); $('lost-text').textContent = (lostInfo || '') + ' ' + t('lostHint'); }
}
$('disconnect').addEventListener('click', () => { resetAll(); });
$('lost-new').addEventListener('click', async () => {
  const hasBlobs = svc.batches.some((b) => b.tasks.some((x) => x.blob));
  if (hasBlobs && !(await ask({ title: t('memoryQ'), text: t('memoryNote'), ok: t('goOn') }))) return;
  svc.batches.slice().forEach((b) => { b.tasks.forEach((x) => { x.blob = null; }); });
  svc.clearFinished(); resetAll();
});

/* ---------- send queue ---------- */
function addToQueue(items) {
  for (const it of items) queue.push(it);
  if (queue.length > 10000) { queue.length = 10000; toast(t('tooManyFiles'), 'error'); }
  renderQueue();
}
function renderQueue() {
  const ul = $('queue'); ul.textContent = '';
  queue.slice(0, 300).forEach((it, i) => {
    ul.append(h('li', {},
      h('span', { class: 'nm', text: it.relDir ? `${it.relDir}/${it.name}` : it.name }),
      h('span', { class: 'sz', text: fmtB(it.size) }),
      h('button', { class: 'rm', type: 'button', 'aria-label': t('removeItem'), title: t('removeItem'), text: '×', onclick: () => { queue.splice(i, 1); renderQueue(); } })));
  });
  if (queue.length > 300) ul.append(h('li', {}, h('span', { class: 'nm', text: `… +${queue.length - 300}` })));
  $('queue-actions').hidden = queue.length === 0;
  $('queue-total').textContent = t('queueTotal', { n: queue.length, size: fmtB(queue.reduce((a, x) => a + x.size, 0)) });
}
function fromFileList(list) {
  return Array.from(list).map((f) => {
    const rel = f.webkitRelativePath || '';
    const i = rel.lastIndexOf('/');
    return { name: f.name, size: f.size, relDir: i > 0 ? rel.slice(0, i) : '', file: f };
  });
}
$('add-files').addEventListener('click', () => $('pick-files').click());
$('add-folder').addEventListener('click', () => $('pick-folder').click());
$('drop').addEventListener('click', () => $('pick-files').click());
$('drop').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('pick-files').click(); } });
$('pick-files').addEventListener('change', (e) => { addToQueue(fromFileList(e.target.files)); e.target.value = ''; });
$('pick-folder').addEventListener('change', (e) => {
  const items = fromFileList(e.target.files); e.target.value = '';
  if (!items.length) toast(t('emptyFolder')); else addToQueue(items);
});
$('queue-clear').addEventListener('click', () => { queue = []; renderQueue(); });
$('queue-send').addEventListener('click', async () => {
  if (!session || !session.isLive) { toast(t('noConn'), 'error'); return; }
  const items = queue; queue = []; renderQueue();
  await svc.offer(session, items);
  $('xfer-card').hidden = false; renderTransfers();
});

function entryFile(entry) { return new Promise((res, rej) => entry.file(res, rej)); }
function readAll(reader) {
  return new Promise((res, rej) => {
    const all = [];
    const next = () => reader.readEntries((batch) => { if (!batch.length) res(all); else { all.push(...batch); next(); } }, rej);
    next();
  });
}
async function walk(entry, out) {
  if (out.length >= 10000) return;
  if (entry.isFile) {
    const f = await entryFile(entry);
    const full = entry.fullPath || '/' + f.name;
    const i = full.lastIndexOf('/');
    out.push({ name: f.name, size: f.size, relDir: full.slice(0, i).replace(/^\/+/, ''), file: f });
  } else if (entry.isDirectory) {
    for (const child of await readAll(entry.createReader())) await walk(child, out);
  }
}
const dropEl = $('drop');
['dragenter', 'dragover'].forEach((ev) => document.addEventListener(ev, (e) => {
  if (view !== 'live' || !session || !session.isLive || !e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
  e.preventDefault(); dropEl.classList.add('over');
}));
['dragleave', 'drop'].forEach((ev) => document.addEventListener(ev, (e) => { if (ev === 'drop' || e.target === document.documentElement || e.target === dropEl) dropEl.classList.remove('over'); }));
document.addEventListener('drop', async (e) => {
  if (view !== 'live' || !session || !session.isLive || !e.dataTransfer) return;
  e.preventDefault(); dropEl.classList.remove('over');
  const dt = e.dataTransfer;
  const out = [];
  try {
    if (dt.items && dt.items.length && FEAT.dirDrop) {
      const entries = Array.from(dt.items).filter((i) => i.kind === 'file').map((i) => i.webkitGetAsEntry()); // must be sync
      for (const en of entries) if (en) await walk(en, out);
    } else out.push(...fromFileList(dt.files));
  } catch { toast(t('folderReadFail'), 'error'); }
  if (out.length) addToQueue(out); else toast(t('emptyFolder'));
});

/* ---------- transfers ---------- */
const views = new Map();
function batchTitle(b) {
  if (b.tasks.length === 1) return b.tasks[0].name;
  const folders = new Set(b.tasks.map((x) => x.relDir.split('/')[0]));
  if (folders.size === 1 && [...folders][0]) return t('titleFolder', { f: [...folders][0], n: b.tasks.length });
  return t('titleMore', { a: b.tasks[0].name, n: b.tasks.length - 1 });
}
async function chooseFolder() {
  if (fsaRoot) {
    try { if ((await fsaRoot.queryPermission({ mode: 'readwrite' })) === 'granted' || (await fsaRoot.requestPermission({ mode: 'readwrite' })) === 'granted') return fsaRoot; } catch { /* pick again */ }
  }
  try {
    fsaRoot = await window.showDirectoryPicker({ id: 'jinjapeer', mode: 'readwrite' });
    return fsaRoot;
  } catch (e) {
    toast(e && e.name === 'AbortError' ? t('folderPickCanceled') : t('folderPickFail'), 'error');
    return null;
  }
}
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: name, rel: 'noopener' });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function makeBatchView(b) {
  const el = h('div', { class: 'batch' });
  const title = h('b'); const badge = h('span', { class: 'badge' });
  const sub = h('p', { class: 'hint' });
  const head = h('div', { class: 'bt' }, title, badge);
  const warn = h('p', { class: 'warnline' });
  const pendActions = h('div', { class: 'actions' });
  const bar = h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('i'));
  const stats = h('div', { class: 'stats' });
  const bActions = h('div', { class: 'actions' });
  const note = h('p', { class: 'warnline' });
  const reason = h('p', { class: 'errline' });
  const list = h('ul', { class: 'files' });
  const small = b.tasks.length <= 300;
  const details = h('details', { open: b.tasks.length <= 5 }, h('summary', { class: 'hint', text: t('fileCount', { n: b.tasks.length }) }), list);

  const rows = small ? b.tasks.map((task) => {
    const nm = h('span', { class: 'fn' }); const st = h('span', { class: 'fs' });
    const pb = h('div', { class: 'bar sm' }, h('i'));
    const btns = h('span', { class: 'fb' });
    const li = h('li', {}, nm, btns, st, pb);
    nm.textContent = task.path;
    list.append(li);
    return { task, st, pb, btns, dlBtn: null, cancelBtn: null };
  }) : [];

  const pause = h('button', { class: 'btn sm', type: 'button', onclick: () => svc.setPaused(b, !b.paused) });
  const cancel = h('button', { class: 'btn g sm', type: 'button', text: t('cancel2'), onclick: () => svc.cancelBatch(b) });
  const zipBtn = h('button', { class: 'btn sm', type: 'button', text: t('downloadAll'), onclick: () => {
    const done = b.tasks.filter((x) => x.blob);
    if (done.reduce((a, x) => a + x.size, 0) > 4e9) { toast(t('zipLimit'), 'error'); return; }
    downloadBlob(makeZip(done.map((x) => ({ path: x.path, blob: x.blob, size: x.size, crc: x.crc }))), 'JinjaPeer.zip');
  } });
  bActions.append(pause, cancel, zipBtn);

  const acc = (mode) => async () => {
    let dest = { mode: 'memory' };
    if (mode === 'fsa') { const hnd = await chooseFolder(); if (!hnd) return; dest = { mode: 'fsa', handle: hnd, label: hnd.name }; }
    else if (b.totalSize > MEMORY_LIMIT) { toast(t('memTooBig', { size: fmtB(MEMORY_LIMIT) }), 'error'); return; } // a tab that holds it all in RAM would crash
    await svc.accept(b, dest); renderTransfers();
  };
  const rejBtn = h('button', { class: 'btn g', type: 'button', text: t('reject'), onclick: () => svc.reject(b) });

  el.append(head, sub, warn, pendActions, bar, stats, bActions, note, reason, details);
  if (b.direction === 'receive') {
    const risky = b.tasks.some((x) => x.risky);
    if (risky) warn.textContent = '⚠ ' + t('riskyWarn');
    if (FEAT.fsa) pendActions.append(h('button', { class: 'btn p', type: 'button', text: fsaRoot ? `${t('accept')} · ${fsaRoot.name}` : t('acceptFolder'), onclick: acc('fsa') }),
      h('button', { class: 'btn', type: 'button', text: t('acceptMemory'), onclick: acc('memory') }), rejBtn);
    else pendActions.append(h('button', { class: 'btn p', type: 'button', text: t('accept'), onclick: acc('memory') }), rejBtn);
  }

  function update() {
    const total = b.totalSize, done = b.transferred;
    const pct = total === 0 ? (b.status === 'done' ? 100 : 0) : Math.min(100, (done / total) * 100);
    const pending = b.status === 'pending';
    el.classList.toggle('pending', pending && b.direction === 'receive');
    title.textContent = batchTitle(b);
    const st = b.paused && b.status === 'accepted' ? 'paused' : null;
    badge.textContent = st ? t('st_paused') : t('bs_' + b.status);
    badge.className = 'badge ' + (b.status === 'accepted' ? 'active' : b.status);
    sub.textContent = `${b.direction === 'send' ? t('dirSend') : t('dirRecv')} · ${b.peerName} · ${t('fileCount', { n: b.tasks.length })} · ${fmtB(total)}`;
    pendActions.hidden = !(pending && b.direction === 'receive');
    warn.hidden = !(b.direction === 'receive' && b.tasks.some((x) => x.risky) && pending);
    const showProg = b.status === 'accepted' || b.status === 'done';
    bar.hidden = !showProg; stats.hidden = !showProg;
    bar.firstChild.style.width = pct.toFixed(1) + '%'; bar.setAttribute('aria-valuenow', Math.round(pct));
    const sp = b.speed, rem = total - done;
    stats.textContent = '';
    stats.append(h('span', { text: `${fmtB(done)} / ${fmtB(total)} (${Math.floor(pct)}%)` }),
      h('span', { text: t('filesOf', { a: b.doneCount, b: b.tasks.length }) }));
    if (b.status === 'accepted') stats.append(h('span', { text: `${t('speed')}: ${sp > 0 ? fmtB(sp) + '/s' : '-'}` }),
      h('span', { text: `${t('eta')}: ${sp > 1 ? fmtD(rem / sp) : t('calc')}` }));
    if (pending && b.direction === 'send') { sub.textContent += ' · ' + t('waitAccept'); }
    if (b.pausedByPeer && b.paused) stats.append(h('span', { text: t('pausedByPeer') }));
    bActions.hidden = !(b.status === 'accepted' || (b.direction === 'send' && pending) || b.tasks.some((x) => x.blob));
    pause.hidden = b.status !== 'accepted';
    pause.textContent = b.paused ? t('resume') : t('pause');
    cancel.hidden = b.isFinished;
    const blobs = b.tasks.filter((x) => x.blob);
    zipBtn.hidden = blobs.length < 2 || !b.isFinished && b.doneCount < b.tasks.length;
    note.hidden = true;
    if (b.direction === 'receive' && b.dest && b.dest.mode === 'memory') {
      note.hidden = false; note.textContent = t('memoryNote') + (FEAT.touch && !FEAT.fsa ? ' ' + t('mobileNote') : '');
    } else if (b.direction === 'receive' && pending && !FEAT.fsa && total > 1.5e9) { note.hidden = false; note.textContent = t('bigWarn', { size: fmtB(total) }); }
    else if (b.direction === 'receive' && b.dest && b.dest.mode === 'fsa') { note.hidden = false; note.textContent = t('savedTo', { where: b.dest.label }); }
    reason.textContent = b.reason && b.isFinished ? t(b.reason.startsWith('r_') ? b.reason : b.reason) : '';
    for (const r of rows) {
      const task = r.task;
      const p = task.size === 0 ? (task.status === 'done' ? 100 : 0) : Math.min(100, (task.transferred / task.size) * 100);
      r.st.textContent = `${fmtB(task.size)} · ${t('st_' + task.status)}${task.error ? ' · ' + t(task.error) : ''}${task.risky ? ' ⚠' : ''}`;
      r.pb.firstChild.style.width = (task.status === 'done' ? 100 : p).toFixed(1) + '%';
      const canCancel = !isFinal(task.status) && (b.status === 'accepted' || (b.status === 'pending' && b.direction === 'send'));
      if (canCancel && !r.cancelBtn) { r.cancelBtn = h('button', { class: 'rm', type: 'button', text: '×', title: t('cancelFile'), 'aria-label': t('cancelFile') + ': ' + task.name, onclick: () => svc.cancelTask(task) }); r.btns.append(r.cancelBtn); }
      if (!canCancel && r.cancelBtn) { r.cancelBtn.remove(); r.cancelBtn = null; }
      if (task.blob && !r.dlBtn) { r.dlBtn = h('button', { class: 'btn sm', type: 'button', text: t('download'), onclick: () => downloadBlob(task.blob, task.name) }); r.btns.append(r.dlBtn); }
      if (task.savedAs && !r.saved) { r.saved = true; r.st.textContent += ' · ' + task.savedAs; }
    }
    if (b.direction === 'receive' && rows.length) for (const r of rows) if (r.task.savedAs) r.st.textContent = `${fmtB(r.task.size)} · ${t('st_' + r.task.status)} · ${r.task.savedAs}`;
  }
  return { b, el, update };
}

// aktarım sesleri: yeni gelen dosya teklifi, biten ve başarısız olan aktarım
const seenStatus = new WeakMap();
function transferSounds() {
  for (const b of svc.batches) {
    const was = seenStatus.get(b), now = b.status;
    if (was === now) continue;
    seenStatus.set(b, now);
    if (b.direction === 'receive' && now === 'pending' && was === undefined) sfx('incoming');
    else if (now === 'done' && was !== undefined) sfx('done');
    else if ((now === 'failed' || now === 'rejected') && was !== undefined) sfx('error');
  }
}
function renderTransfers() {
  transferSounds();
  const live = new Set(svc.batches);
  for (const [b, v] of views) if (!live.has(b)) { v.el.remove(); views.delete(b); }
  const inc = $('incoming'), xf = $('xfers');
  let any = false;
  for (const b of svc.batches) {
    let v = views.get(b);
    if (!v) { v = makeBatchView(b); views.set(b, v); }
    const incoming = b.direction === 'receive' && b.status === 'pending';
    const target = incoming ? inc : xf;
    if (v.el.parentNode !== target) target.prepend(v.el);
    if (!incoming) any = true;
    v.update();
  }
  $('xfer-card').hidden = !any;
  renderHistory();
  if (view === 'live') document.title = (svc.batches.some((b) => b.status === 'accepted') ? '↕ ' : '') + (getLang() === 'tr' ? 'JinjaPeer' : 'JinjaPeer');
}
$('xfer-clear').addEventListener('click', () => svc.clearFinished());

let lastHist = -1;
function renderHistory() {
  const n = svc.history.length;
  if (n === lastHist) return; lastHist = n;
  const ul = $('hist'); ul.textContent = '';
  $('hist-card').hidden = !n;
  if (!n) return;
  for (const x of svc.history.slice(0, 100)) {
    ul.append(h('li', {}, h('span', { text: `${x.direction === 'send' ? '↑' : '↓'} ${x.name}` }),
      h('span', { class: 'hm', text: `${fmtB(x.size)} · ${t('st_' + x.status)} · ${x.peer} · ${new Date(x.at).toLocaleTimeString(getLang() === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' })}` })));
  }
}

/* ---------- support list ---------- */
function renderSupport() {
  const ul = $('support'); ul.textContent = '';
  const add = (ok, key) => ul.append(h('li', { class: ok ? 'yes' : 'no' }, h('span', { class: 'mk', 'aria-hidden': 'true', text: ok ? '✓' : '!' }), h('span', { text: t(key) })));
  add(FEAT.fsa, FEAT.fsa ? 'sup_fsa_y' : 'sup_fsa_n');
  add(FEAT.dirInput, FEAT.dirInput ? 'sup_dir_y' : 'sup_dir_n');
  add(FEAT.dirDrop, FEAT.dirDrop ? 'sup_drag_y' : 'sup_drag_n');
  add(FEAT.share, FEAT.share ? 'sup_share_y' : 'sup_share_n');
  add(FEAT.clipRead, FEAT.clipRead ? 'sup_clip_y' : 'sup_clip_n');
  if (!FEAT.webrtc) add(false, 'sup_webrtc_n');
  if (!FEAT.gzip || !FEAT.rand) add(false, 'sup_crypto_n');
}
function supportedOrWarn() {
  const miss = [];
  if (!FEAT.webrtc) miss.push('WebRTC');
  if (!FEAT.gzip) miss.push('CompressionStream');
  if (!FEAT.rand) miss.push('crypto');
  if (!miss.length) return true;
  const el = $('unsupported'); el.hidden = false; el.textContent = t('unsupported', { what: miss.join(', ') });
  return false;
}
function renderAll() {
  if (view === 'live') { renderPeer(); }
  for (const [, v] of views) v.el.remove(); views.clear();
  renderTransfers(); renderQueue(); lastHist = -1; renderHistory();
  paintWait();
  if (session && session.myCode && view === 'invite') fillCodeBox('inv-out', 'inv-count', session.myCode.encoded);
}

/* ---------- settings dialog ---------- */
const dlg = $('settings');
$('btn-settings').addEventListener('click', () => {
  $('set-name').value = settings.name; $('set-turn-url').value = settings.turn.url || '';
  $('set-turn-user').value = settings.turn.user || ''; $('set-turn-pass').value = settings.turn.pass || '';
  $('set-valid').value = String(settings.valid || 60);
  $('set-fp').textContent = identity.fingerprint;
  document.querySelectorAll('#set-theme button').forEach((b) => b.classList.toggle('on', b.dataset.themeSet === root.getAttribute('data-theme')));
  document.querySelectorAll('#set-lang button').forEach((b) => b.classList.toggle('on', b.dataset.langSet === getLang()));
  dlg.showModal();
});
dlg.addEventListener('close', () => {
  if (dlg.returnValue === 'save') {
    settings.name = C.sanitizeDisplayName($('set-name').value, settings.name);
    settings.valid = Number($('set-valid').value) || 60;
    settings.turn = { url: $('set-turn-url').value.trim(), user: $('set-turn-user').value, pass: $('set-turn-pass').value };
    saveSettings();
  }
  dlg.returnValue = '';
});
$('set-close').addEventListener('click', () => dlg.close());
document.querySelectorAll('[data-theme-set]').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.themeSet)));
document.querySelectorAll('[data-lang-set]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.langSet)));
$('btn-lang').addEventListener('click', () => setLang(getLang() === 'tr' ? 'en' : 'tr'));
$('btn-theme').addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
root.dataset.sfx = sfxOn() ? '1' : '0';
$('btn-sfx').addEventListener('click', () => { const v = !sfxOn(); setSfxOn(v); root.dataset.sfx = v ? '1' : '0'; if (v) sfx('done'); });

window.addEventListener('beforeunload', (e) => {
  if (session && session.isLive && (svc.batches.some((b) => b.status === 'accepted') || svc.batches.some((b) => b.tasks.some((x) => x.blob)))) { e.preventDefault(); e.returnValue = ''; }
});

/* ---------- boot ---------- */
setLang(root.getAttribute('data-lang') === 'tr' ? 'tr' : 'en');
setTheme(root.getAttribute('data-theme') || 'light');
if (!FEAT.webrtc || !FEAT.gzip || !FEAT.rand) supportedOrWarn();
{ // 404.html, /peer/send adresini /peer/?v=send olarak gönderir
  const q = new URLSearchParams(location.search), v = q.get('v');
  if (v !== null) { q.delete('v'); const rest = q.toString(); try { history.replaceState(null, '', BASE + (/^(send|receive)$/.test(v) ? v : '') + (rest ? '?' + rest : '') + location.hash); } catch {} }
}
const startPath = location.pathname;
showView('start');
if (!location.hash) routePath(startPath);
consumeHash();
window.addEventListener('hashchange', consumeHash);
window.__jp = { svc, get session() { return session; }, C }; // handy for debugging in the console
