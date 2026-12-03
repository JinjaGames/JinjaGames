// JinjaMiniGames: oyun seçimi, 2-4 kişilik lobiler (özel / herkese açık / şifreli), aynı cihazda oyun, hesap.
import { GAMES, byId } from "./games/index.js";
import { hostRoom, guestRoom, newCode, validCode, cleanCode, cleanName, cleanPhoto, cleanAv, cleanCol, myPid, PID } from "./net.js";
import { announceLobby, listLobbies } from "./lobbies.js";
import { initAccount, onAccount, account, googleButton, signOut, record, totals, localName, setName, photo, profile, saveProfile, ICON_AVATARS, LETTER_AVATARS, COLORS, PHOTO } from "./account.js";
import { t, L, getLang, setLangCode, applyI18n } from "./i18n.js";
import { h } from "./games/util.js";
import { art } from "./art.js";
import { SLIDES, frames } from "./demo.js";
import { ambient } from "./ambient.js";
import { sfx, sfxOn, setSfxOn } from "./sfx.js";

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const store = (st) => ({
  get(k) { try { return st.getItem(k); } catch { return null; } },
  set(k, v) { try { v == null ? st.removeItem(k) : st.setItem(k, v); } catch {} },
});
const ls = store(window.localStorage);
const ss = store(window.sessionStorage);
const rand32 = () => crypto.getRandomValues(new Uint32Array(1))[0];
const myName = () => localName() || "";

/* ---------- dil / tema ---------- */
function setLang(l) {
  setLangCode(l);
  root.setAttribute("data-lang", getLang());
  root.lang = getLang();
  ls.set("jg_lang", getLang());
  $("lang-cur").textContent = getLang() === "tr" ? "EN" : "TR"; // JinjaQuiz gibi: geçilecek dil
  applyI18n();
  renderHome();
  renderAcctBtn();
  if (pick) renderSetup();
  if (S) renderAll();
  if ($("acct").open) renderAcct();
  if (document.body.dataset.view) updBack();
}
const setTheme = (th) => { root.setAttribute("data-theme", th); ls.set("jg_theme", th); };
$("btn-lang").addEventListener("click", () => setLang(getLang() === "tr" ? "en" : "tr"));
// ses efektleri aç/kapat (JinjaPeer ile ortak ayar)
root.dataset.sfx = sfxOn() ? "1" : "0";
$("btn-sfx").addEventListener("click", () => { const v = !sfxOn(); setSfxOn(v); root.dataset.sfx = v ? "1" : "0"; if (v) sfx("confirm"); });
$("btn-theme").addEventListener("click", () => setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"));

/* ---------- yardımcılar ---------- */
function toast(msg) {
  const e = h("div.toast", { text: msg });
  $("toasts").append(e);
  setTimeout(() => e.classList.add("out"), 2800);
  setTimeout(() => e.remove(), 3300);
}
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = h("textarea", { style: "position:fixed;opacity:0" });
    ta.value = text;
    document.body.append(ta); ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
  }
  if (btn) { const o = btn.textContent; btn.textContent = t("copied"); setTimeout(() => (btn.textContent = o), 1500); }
}
const VIEWS = ["view-home", "view-setup", "view-lobby", "view-join", "view-play"];
function show(v) {
  const was = document.body.dataset.view;
  for (const id of VIEWS) $(id).hidden = id !== v;
  document.body.dataset.view = v;
  $("hero").hidden = v !== "view-home";
  $("marquee").hidden = v !== "view-home";
  $("info").hidden = v !== "view-home";
  if (was !== v) window.scrollTo({ top: 0 });
  if (v === "view-home") { if (was !== v) refreshLobbies(); } else clearInterval(lbTimer);
  updBack();
}
// Üstteki geri düğmesi (JinjaQuiz'deki gibi): ana sayfada JinjaGames'e, diğer ekranlarda JinjaMiniGames ana sayfasına döner
const BASE = new URL("./", location.href).pathname; // /minigames/
function updBack() {
  const home = document.body.dataset.view === "view-home";
  const b = $("jg-back");
  b.href = home ? "/" : BASE;
  b.title = t(home ? "backJG" : "backApp");
  b.setAttribute("aria-label", b.title);
}
// Oyunun küçük kapak karosu (çizimler art.js'teki sabit SVG'lerdir)
const iconEl = (G) => { const e = h("span.gic", { style: `--g:${G.accent}` }); e.innerHTML = art(G.id); return e; };
// Oyun kutusu kartı: renkli kapak + ad + kısa açıklama + kişi sayısı
/* ---------- kapaklar: gerçek tahtada kendi kendine oynanan kısa bir oyun ---------- */
const COVER_AUTO = { drop: 22, triad: 14, dama: 46, boxes: 36, flip: 44, pits: 24, five: 40, isle: 22, nim: 12, morris: 40, pig: 26 };
const coverCache = new Map();
function coverFrames(id) {
  if (coverCache.has(id)) return coverCache.get(id);
  let fr = [];
  try {
    if (id === "fleet") SLIDES.fleet.slice(1).forEach((sl) => fr.push(...frames("fleet", sl).slice(1)));
    else fr = frames(id, { auto: COVER_AUTO[id] || 20 }, 11 + id.length * 7);
  } catch { fr = []; }
  coverCache.set(id, fr);
  return fr;
}
/* Kapaklar sırayla oynar: aynı anda en fazla iki kart (telefonda bir) kendi küçük oyununu oynatır, sonra sıra
   bir sonraki görünür karta geçer. Ekranda olmayan kartlar, gizli sekme ve "az hareket" tercihi hiç oynatmaz.
   Fare üstüne gelen kart sırayı bekletmeden oynar. Bekleyen kart oyunun ortasından bir karede durur (tahta dolu görünür). */
const covers = new Set();
const coverIO = typeof IntersectionObserver === "function"
  ? new IntersectionObserver((es) => es.forEach((e) => { const cv = e.target._cv; if (!cv) return; cv.vis = e.isIntersecting; if (!cv.vis) coverStop(cv); }), { rootMargin: "0px" })
  : null;
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const COVER_STEP = 700;  // kareler arası (ms)
const COVER_TURN = 14;   // bir kartın sırası: en çok bu kadar kare, sonra sıradaki karta geçer
const COVER_HOLD = 3;    // oyunun son karesinde bu kadar adım durur (bitiş görünsün)
const slots = () => (innerWidth >= 900 ? 2 : 1);
let coverRR = 0, hoverCv = null;
function coverDraw(cv) {
  const G = byId(cv.id), f = cv.fr[cv.i];
  if (!G || !f) return;
  const tr = getLang() === "tr";
  const box = h("div.board.demo.cvb.g-" + G.id + ".n2" + (cv.play && cv.i > 0 ? ".fresh" : ""));
  try {
    G.render(box, f.s, { me: 0, n: 2, local: false, spectator: false, flip: false, can: false, act() {}, L, t, lang: getLang(),
      names: [tr ? "Sen" : "You", tr ? "Rakip" : "Rival"], mem: {}, redraw() {}, priv: f.priv || null, setPriv() {}, fresh: cv.play && cv.i > 0 });
  } catch { return; }
  cv.stage.replaceChildren(box);
  const cw = cv.el.clientWidth, ch = cv.el.clientHeight;
  const bw = box.offsetWidth, bh = box.offsetHeight;
  if (!bw || !bh || !cw) return;
  const k = Math.min((cw - 14) / bw, (ch - 12) / bh);
  cv.stage.style.transform = `translate(${(cw - bw * k) / 2}px, ${(ch - bh * k) / 2}px) scale(${k})`;
}
function coverStop(cv) {
  if (!cv.play) return;
  cv.play = false;
  cv.el.classList.remove("playing");
}
function coverStart(cv) {
  cv.play = true;
  cv.left = COVER_TURN;
  cv.hold = 0;
  cv.el.classList.add("playing");
}
function coverMount(cover, G) {
  const fr = coverFrames(G.id);
  if (!fr.length) { cover.innerHTML = art(G.id); return; }
  const stage = h("span.cvs");
  cover.append(stage);
  // bekleyen kart: oyunun ortasından bir kare (az hareket tercihinde son kare)
  const cv = { id: G.id, fr, i: reduceMotion() ? fr.length - 1 : Math.floor(fr.length * 0.55), el: cover, stage, vis: !coverIO, play: false, left: 0, hold: 0 };
  cover._cv = cv;
  covers.add(cv);
  coverIO?.observe(cover);
  const box = cover.closest(".gbox") || cover;
  box.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") hoverCv = cv; });
  box.addEventListener("pointerleave", () => { if (hoverCv === cv) hoverCv = null; });
  requestAnimationFrame(() => coverDraw(cv)); // ilk kare çizilene kadar ölçü yok; sonraki karede çiz
}
function coverTick() {
  for (const cv of covers) if (!cv.el.isConnected) { covers.delete(cv); coverIO?.unobserve(cv.el); }
  if (document.hidden || reduceMotion()) { covers.forEach(coverStop); return; }
  const live = [...covers].filter((cv) => cv.vis && cv.el.offsetParent !== null);
  covers.forEach((cv) => { if (cv.play && !live.includes(cv)) coverStop(cv); });
  // fareyle üstüne gelinen kart hemen oynar (yerini en eski oynayana verdirir)
  if (hoverCv && live.includes(hoverCv) && !hoverCv.play) {
    const playing = live.filter((cv) => cv.play);
    if (playing.length >= slots()) coverStop(playing[0]);
    coverStart(hoverCv);
  }
  // boş yer varsa sıradaki görünür kart başlar (sırayla, DOM sırasına göre)
  let free = slots() - live.filter((cv) => cv.play).length;
  for (let n = 0; free > 0 && n < live.length; n++) {
    const cv = live[(coverRR + n) % live.length];
    if (cv.play) continue;
    coverStart(cv);
    coverRR = (live.indexOf(cv) + 1) % live.length;
    free--;
    break; // aynı adımda en fazla bir yeni kart başlar: iki kart aynı anda adım atmaz
  }
  for (const cv of live) {
    if (!cv.play) continue;
    const last = cv.i >= cv.fr.length - 1;
    if (last && cv.hold < COVER_HOLD) { cv.hold++; continue; }
    cv.hold = 0;
    cv.i = last ? 0 : cv.i + 1;
    coverDraw(cv);
    if (--cv.left <= 0 && cv !== hoverCv) coverStop(cv); // sırası bitti; kart bu karede bekler
  }
}
setInterval(coverTick, COVER_STEP);

function gameBox(G, { tag = "button", onclick, cls = "" } = {}) {
  const cover = h("span.cover");
  coverMount(cover, G);
  return h(tag + ".gbox" + cls, { type: tag === "button" ? "button" : null, style: `--g:${G.accent}`, onclick },
    cover, h("span.np", { text: npText(G), title: t("capLabel") }),
    h("span.gbody", null, h("b", { text: L(G.name) }), h("small", { text: L(G.tag) })));
}
const npText = (G) => (G.players[0] === G.players[1] ? "2" : `${G.players[0]}-${G.players[1]}`);
// Oyuncu simgesi (JinjaQuiz profiliyle aynı): fotoğraf, harf ya da simge; profil rengiyle
function avatar(p, cls = "") {
  p = p || {};
  const col = COLORS.includes(p.color) ? p.color : "coral";
  const e = h("span.av." + col + cls);
  if (typeof p.photo === "string" && PHOTO.test(p.photo)) e.append(h("img", { src: p.photo, alt: "" }));
  else if (LETTER_AVATARS.includes(p.avatar)) e.append(h("span.avL", { text: p.avatar }));
  else if (ICON_AVATARS.includes(p.avatar)) e.append(h("i.ic", { style: `--i:url(/quiz/assets/icons/${p.avatar}.svg)` }));
  else if (!p.name) e.append(h("i.ic", { style: "--i:url(/quiz/assets/icons/user.svg)" }));
  else e.append(h("span.avL", { text: p.name.trim().charAt(0).toLocaleUpperCase("tr") }));
  return e;
}
const meProf = () => ({ ...(profile() || {}), name: myName() });
const memProf = (m) => ({ name: m.name, avatar: m.av, color: m.col, photo: m.photo });
function seg(el, values, cur, disabledFn, onPick) {
  el.replaceChildren(...values.map((v) => h("button" + (v === cur ? ".on" : ""), {
    type: "button", disabled: disabledFn?.(v) || false, "aria-pressed": String(v === cur), onclick: () => onPick(v),
  }, String(v))));
}

/* ---------- profil ve hesap ---------- */
function renderAcctBtn() {
  const av = avatar(meProf());
  av.id = "acct-av";
  $("acct-av").replaceWith(av);
  $("acct-lbl").textContent = myName() || t("profile");
  $("btn-acct").classList.toggle("in", true);
}
let pfTab = "";
function renderAcct() {
  const u = account();
  const pr = meProf();
  pfTab ||= LETTER_AVATARS.includes(pr.avatar) ? "letters" : "icons";
  const av = avatar(pr, ".xl");
  av.id = "pf-av";
  $("pf-av").replaceWith(av);
  if (document.activeElement !== $("acct-nm")) $("acct-nm").value = myName();
  $("pf-colors").replaceChildren(...COLORS.map((c) => h("button.sw." + c, { type: "button", "aria-pressed": String(pr.color === c), "aria-label": c, onclick: () => { saveProfile({ color: c }); afterProfile(); } })));
  $("pf-rmphoto").hidden = !pr.photo;
  document.querySelectorAll(".pf-tabs button").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.tab === pfTab)); });
  $("pf-grid").className = "pf-grid " + pfTab;
  $("pf-grid").replaceChildren(...(pfTab === "letters" ? LETTER_AVATARS : ICON_AVATARS).map((a) => {
    const b = h("button", { type: "button", "aria-pressed": String(!pr.photo && pr.avatar === a), "aria-label": a, onclick: () => { saveProfile({ avatar: a, photo: "" }); afterProfile(); } });
    b.append(avatar({ ...pr, avatar: a, photo: "" }));
    return b;
  }));
  $("acct-out").hidden = !!u;
  $("acct-in").hidden = !u;
  if (u) {
    $("acct-name").textContent = u.name || "Google";
    $("acct-mail").textContent = u.email || "";
  } else {
    $("acct-err").hidden = true;
    const fail = () => { $("acct-err").textContent = t("googleFail"); $("acct-err").hidden = false; };
    googleButton($("acct-google"), { light: root.getAttribute("data-theme") !== "dark", lang: getLang(), fail }).catch(fail);
  }
  const tot = totals();
  const sum = Object.values(tot).reduce((a, v) => ({ w: a.w + v.w, l: a.l + v.l, d: a.d + v.d }), { w: 0, l: 0, d: 0 });
  const played = sum.w + sum.l + sum.d;
  const rate = played ? Math.round((sum.w / played) * 100) : 0;
  const best = GAMES.map((G) => [G, tot[G.id]?.w || 0]).sort((x, y) => y[1] - x[1])[0];
  const kpi = (cls, v, label, sub) => h("div.kpi" + cls, null, h("b", { text: String(v) }), h("span", { text: label }), sub ? h("small", { text: sub }) : null);
  $("pf-kpis").replaceChildren(
    kpi("", played, t("kpiPlayed"), t("kpiOnline")),
    kpi(".gold", sum.w, t("kpiWins"), sum.d ? t("kpiDraws", { n: sum.d }) : ""),
    kpi(".rate", "%" + rate, t("kpiRate"), best && best[1] ? t("kpiBest", { g: L(best[0].name) }) : ""));
  const rows = GAMES.filter((G) => tot[G.id]).map((G) => h("tr", null,
    h("th", { scope: "row" }, iconEl(G), h("span", { text: L(G.name) })),
    h("td", { text: String(tot[G.id].w) }), h("td", { text: String(tot[G.id].l) }), h("td", { text: String(tot[G.id].d) })));
  $("acct-stats").replaceChildren(rows.length
    ? h("table", null, h("thead", null, h("tr", null, h("th", { scope: "col" }),
        h("th", { scope: "col", title: t("stWl"), text: t("stW") }), h("th", { scope: "col", title: t("stLl"), text: t("stL") }), h("th", { scope: "col", title: t("stDl"), text: t("stD") }))), h("tbody", null, rows))
    : h("p.hint", { text: t("statsNone") }));
}
function afterProfile() {
  renderAcctBtn();
  if ($("acct").open) renderAcct();
  announceName();
}
$("btn-acct").addEventListener("click", () => { renderAcct(); $("acct").showModal(); });
$("acct-close").addEventListener("click", () => $("acct").close());
$("acct-signout").addEventListener("click", () => signOut().then(() => { renderAcct(); renderAcctBtn(); }));
$("acct-nm").addEventListener("change", () => { setName($("acct-nm").value); afterProfile(); });
document.querySelectorAll(".pf-tabs button").forEach((b) => b.addEventListener("click", () => { pfTab = b.dataset.tab; renderAcct(); }));
$("pf-rmphoto").addEventListener("click", () => { saveProfile({ photo: "" }); afterProfile(); });
// Fotoğraf: kare kesilip 160 piksele küçültülür (JPEG); büyük dosya hiçbir yere gönderilmez
$("pf-photo").addEventListener("change", async (e) => {
  const f = e.target.files?.[0];
  e.target.value = "";
  if (!f || !/^image\//.test(f.type) || f.size > 15e6) return;
  try {
    const bmp = await createImageBitmap(f);
    const side = Math.min(bmp.width, bmp.height), size = 160;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    c.getContext("2d").drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
    let q = 0.82, url = c.toDataURL("image/jpeg", q);
    while (url.length > 15000 && q > 0.4) { q -= 0.12; url = c.toDataURL("image/jpeg", q); }
    if (!PHOTO.test(url)) return toast(t("photoFail"));
    saveProfile({ photo: url });
    afterProfile();
  } catch { toast(t("photoFail")); }
});
function announceName() {
  const pr = meProf();
  if (S?.mode === "guest") S.net?.send({ t: "req", k: "name", name: myName(), av: pr.avatar, col: pr.color, photo: photo() });
  if (S?.mode === "host") { const m = member(myPid); if (m) { m.name = myName() || m.name; m.av = cleanAv(pr.avatar); m.col = cleanCol(pr.color); m.photo = photo(); hostSync(); } }
}
onAccount(() => {
  renderAcctBtn();
  if ($("acct").open) renderAcct();
  if (pick) $("name1").value = myName();
});

/* ---------- ana sayfa ---------- */
let pick = null;
function renderHome() {
  $("games").replaceChildren(...GAMES.map((G, i) => {
    const b = gameBox(G, { onclick: () => openSetup(G.id) });
    b.style.animationDelay = i * 40 + "ms";
    return b;
  }));
  renderLobbyList();
  ambient();
}
let lbData = null, lbBusy = false, lbTimer = 0;
function renderLobbyList() {
  const el = $("lb-list");
  if (!lbData) { el.replaceChildren(h("p.hint", { text: t("lbLoading") })); return; }
  const rows = lbData.map((l) => {
    const G = byId(l.game);
    if (!G) return null;
    const full = l.players >= l.max;
    return h("div.lbrow" + (full ? ".full" : ""), { style: `--g:${G.accent}` },
      iconEl(G),
      h("span.gtx", null, h("b", { text: L(G.name) }), h("small", { text: t("lbHost", { n: l.host }) })),
      h("span.tags", null,
        l.lock ? h("span.tag", { text: t("lbLock") }) : null,
        l.phase === "game" ? h("span.tag", { text: t("lbInGame") }) : null,
        h("span.seats", { title: `${l.players}/${l.max}`, "aria-label": `${l.players}/${l.max}` }, Array.from({ length: l.max }, (_, i) => h("i" + (i < l.players ? ".on" : "")))),
        h("span.cnt.mono", { text: `${l.players}/${l.max}` })),
      full ? h("span.tag.full", { text: t("lbFull") })
        : h("button.btn.p.sm", { type: "button", onclick: () => { joinLock = l.lock; location.hash = l.code; } }, t("lbJoin")));
  }).filter(Boolean);
  el.replaceChildren(...(rows.length ? rows : [h("p.hint", { text: t("lbEmpty") })]));
}
function refreshLobbies() {
  clearInterval(lbTimer);
  lbTimer = setInterval(() => { if (!document.hidden && document.body.dataset.view === "view-home") loadLobbies(); }, 20000);
  loadLobbies();
}
async function loadLobbies() {
  if (lbBusy) return;
  lbBusy = true;
  $("lb-refresh").disabled = true;
  try { lbData = await listLobbies(); } catch { lbData = []; }
  lbBusy = false;
  $("lb-refresh").disabled = false;
  renderLobbyList();
}
$("lb-refresh").addEventListener("click", loadLobbies);
let joinLock = false;
$("join-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const c = cleanCode($("join-code").value);
  if (!validCode(c)) { $("join-err").textContent = t("badCode"); $("join-err").hidden = false; return; }
  joinLock = false;
  location.hash = c;
});
$("join-code").addEventListener("input", () => { $("join-err").hidden = true; });

/* ---------- kurulum ---------- */
let setupCap = 2;
// Her oyunun kendi adresi var: /minigames/<oyun> (ör. /minigames/fleet). Geri tuşu ana sayfaya döner.
function openSetup(id, fromRoute) {
  pick = byId(id);
  setupCap = Math.min(Math.max(setupCap, pick.players[0]), pick.players[1]);
  renderSetup();
  show("view-setup");
  if (!fromRoute && location.pathname !== BASE + id) history.pushState({ jmgView: "setup", g: id }, "", BASE + id);
}
function goHome() {
  pick = null;
  if (history.state?.jmgView === "setup") return history.back(); // popstate ana sayfayı açar
  if (location.pathname !== BASE || location.hash) history.pushState(null, "", BASE);
  show("view-home");
}
function renderSetup() {
  const G = pick;
  $("setup-head").replaceChildren(iconEl(G), h("div", null,
    h("h2", { text: L(G.name) }), h("p", { text: G.players[1] === 2 ? t("players2") : `${npText(G)} ${getLang() === "tr" ? "kişi" : "players"}` }), h("p.hint", { text: L(G.tag) })));
  $("setup-rules").replaceChildren(...L(G.rules).map((r) => h("li", { text: r })));
  $("name1").value = myName();
  const opts = [2, 3, 4].filter((v) => v <= G.players[1]);
  $("cap-seg").hidden = $("cap-seg").previousElementSibling.hidden = opts.length < 2;
  seg($("cap-seg"), opts, setupCap, null, (v) => { setupCap = v; renderSetup(); });
  $("cap-hint").textContent = opts.length < 2 ? (getLang() === "tr" ? "Bu oyun 2 kişiliktir." : "This game is for 2 players.") : t("capHintN", { a: G.players[0], b: G.players[1] });
}
$("name1").addEventListener("change", () => { setName($("name1").value); renderAcctBtn(); });
$("setup-back").addEventListener("click", goHome);
$("go-local").addEventListener("click", () => { setName($("name1").value); startLocal(pick.id, Math.min(setupCap, pick.players[1])); });
$("go-online").addEventListener("click", () => {
  setName($("name1").value);
  startHost({ g: pick.id, cap: Math.min(setupCap, pick.players[1]), pub: $("opt-pub").checked, pw: $("opt-pw").value.slice(0, 40) });
  $("opt-pw").value = "";
});

/* ---------- oturum ----------
   Çevrimiçi lobi (kurucuda yetkili kopya, misafirlerde kurucudan gelen görünüm):
   lob = { code, cap, pub, lock, host, members: [{ id, name, photo, on }], game, results: [{ g, w, seats }], want: [pid] }
   round = { g, seed, first, n, seats: [pid...], moves: [[hamle, koltuk], ...] }   (koltuk = oyundaki oyuncu sırası)
   Aynı cihazda: lob yok; round.seats = ["L0", "L1", ...], adlar S.names'te. */
let S = null;

const member = (id) => S?.lob?.members.find((m) => m.id === id) || null;
function seatNames() {
  if (!S?.round) return [];
  if (S.mode === "local") return S.names.slice(0, S.round.seats.length);
  return S.round.seats.map((id) => member(id)?.name || t("defName"));
}
function save() {
  if (!S) return ss.set("jmgSess", null);
  const keep = { mode: S.mode, code: S.code, lob: S.lob, round: S.round, names: S.names, results: S.results, priv: S.priv, privKey: S.privKey, recorded: S.recorded, lastN: S.lastN, prevSeats: S.prevSeats };
  if (S.mode === "host") Object.assign(keep, { pw: S.pw, keys: S.keys, kicked: S.kicked });
  ss.set("jmgSess", JSON.stringify(keep));
}
const loadSaved = () => { try { return JSON.parse(ss.get("jmgSess") || "null"); } catch { return null; } };

/** round'dan oyun durumunu kurar */
function rebuild() {
  if (!S.round) { S.G = null; S.s = null; S.seat = -1; return; }
  const G = byId(S.round.g);
  S.G = G;
  const n = S.round.seats.length;
  let s = G.init(S.round.seed, S.round.first, n);
  for (const [m, p] of S.round.moves) s = G.apply(s, m, p);
  S.s = s;
  S.seat = S.mode === "local" ? null : S.round.seats.indexOf(myPid);
  const key = S.code + ":" + S.round.g + ":" + S.round.n + ":" + S.round.seed;
  if (S.privKey !== key) {
    S.privKey = key;
    S.priv = Array(n).fill(null);
    if (G.privInit) for (const p of S.mode === "local" ? [...Array(n).keys()] : S.seat >= 0 ? [S.seat] : []) S.priv[p] = G.privInit();
    S.sent = new Map();
    S.mem = {};
    S.viewer = -1;
  }
  S.priv ||= Array(n).fill(null);
  if (!(S.sent instanceof Map)) S.sent = new Map();
  S.mem ||= {};
}

/* ---------- aynı cihaz ---------- */
function startLocal(g, n) {
  closeNet();
  const tr = getLang() === "tr";
  S = { mode: "local", code: null, lob: null, names: [myName() || t("p1"), t("p2"), tr ? "Oyuncu 3" : "Player 3", tr ? "Oyuncu 4" : "Player 4"], round: null, results: [] };
  localRound(g, n);
  show("view-play");
  history.pushState({ jmgView: "play" }, "", location.pathname); // geri tuşu önce oyunun kurulum sayfasına döner
}
function localRound(g, n) {
  const prev = S.round;
  if (prev && S.s?.over) S.results.push({ g: prev.g, w: S.s.over.w >= 0 ? "L" + S.s.over.w : null });
  const G = byId(g);
  n = Math.max(G.players[0], Math.min(G.players[1], n ?? prev?.seats.length ?? 2));
  const num = (prev?.n || 0) + 1;
  S.round = { g, seed: rand32(), first: (num - 1) % n, n: num, seats: Array.from({ length: n }, (_, i) => "L" + i), moves: [] };
  S.waiting = false;
  rebuild();
  save();
  renderAll();
  sfx("start");
}

/* ---------- kurucu ---------- */
const gone = new Map();
function startHost(opt, resume) {
  closeNet();
  if (resume) {
    S = { ...resume, mode: "host", kicked: resume.kicked || [], keys: resume.keys || {} };
    for (const m of S.lob.members) m.on = m.id === myPid;
  } else {
    const code = newCode();
    S = {
      mode: "host", code, pw: opt.pw || "", keys: {}, kicked: [], lastN: 0, prevSeats: null,
      lob: { code, cap: opt.cap, pub: !!opt.pub, lock: !!opt.pw, host: myPid, members: [{ id: myPid, name: myName() || t("defName"), photo: photo(), av: cleanAv(profile()?.avatar), col: cleanCol(profile()?.color), on: true }], game: opt.g, results: [], want: [] },
      round: null,
    };
  }
  rebuild();
  history.replaceState(null, "", "#" + S.code);
  S.net = hostRoom(S.code, {
    onHello(x) {
      if (S.kicked.includes(x.pid)) return { err: "kicked" };
      let m = member(x.pid);
      if (m) {
        if (S.keys[x.pid] && S.keys[x.pid] !== x.key) return { err: "taken" };
      } else {
        if (S.pw && x.pw !== S.pw) return { err: x.pw ? "badpw" : "pw" };
        if (S.lob.members.length >= S.lob.cap) return { err: "full" };
        m = { id: x.pid, name: x.name || t("guestName"), photo: "", av: x.av, col: x.col, on: true };
        S.lob.members.push(m);
        toast(t("joined", { n: m.name }));
        sfx("join");
      }
      S.keys[x.pid] = x.key;
      m.on = true;
      if (x.name) m.name = x.name;
      m.photo = x.photo;
      m.av = x.av;
      m.col = x.col;
      clearTimeout(gone.get(x.pid));
      return null;
    },
    onJoined() { hostSync(); runAuto(); },
    onMsg(pid, m) { hostMsg(pid, m); },
    onLeave(pid) {
      const m = member(pid);
      if (!m) return;
      m.on = false;
      hostSync();
      // uzun süre dönmeyen ve oyunda olmayan oyuncu lobiden düşer (yeri boşalır)
      clearTimeout(gone.get(pid));
      gone.set(pid, setTimeout(() => { const x = member(pid); if (S?.mode === "host" && x && !x.on && !seatedLive(pid)) removeMember(pid); }, 90000));
    },
    snapshot: () => ({ ...S.lob, round: S.round }), // şifre ve anahtarlar asla gitmez
  });
  save();
  announce(true);
  show(S.round ? "view-play" : "view-lobby");
  renderAll();
}
const seatedLive = (pid) => !!(S.round && S.s && !S.s.over && S.round.seats.includes(pid));
function hostSync() {
  save();
  S.net?.snapAll();
  renderAll();
  announceSoon();
}
let annT = 0;
function announceSoon() { clearTimeout(annT); annT = setTimeout(() => announce(), 2500); }
function announce(force) {
  if (!S || S.mode !== "host") return;
  if (!S.lob.pub && !S.annWas) return;
  if (!S.lob.pub) S.annWas = false; else S.annWas = true;
  void force;
  announceLobby(S.code, {
    open: S.lob.pub, lock: S.lob.lock, phase: S.round && S.s && !S.s.over ? "game" : "lobby", game: S.round?.g || S.lob.game,
    host: member(myPid)?.name, players: S.lob.members.length, max: S.lob.cap,
  });
}
setInterval(() => { if (S?.mode === "host" && S.lob.pub) announce(true); }, 60000);

function removeMember(pid) {
  const m = member(pid);
  if (!m || pid === myPid) return;
  S.lob.members = S.lob.members.filter((x) => x.id !== pid);
  S.lob.want = (S.lob.want || []).filter((x) => x !== pid);
  delete S.keys[pid];
  if (seatedLive(pid)) { toast(t("abandoned", { n: m.name })); endRound(); show("view-lobby"); }
  else toast(t("left", { n: m.name }));
  sfx("leave");
  hostSync();
}
function hostMsg(pid, m) {
  if (m.t === "mv") {
    if (!S.round || !S.s) return;
    const seat = S.round.seats.indexOf(pid);
    if (seat < 0) return S.net.send({ t: "err" }, pid);
    let ns;
    try { ns = S.G.apply(S.s, m.m, seat); } catch { return m.auto ? S.net.send({ t: "snap", s: { ...S.lob, round: S.round } }, pid) : S.net.send({ t: "err" }, pid); }
    commit(m.m, seat, ns);
  } else if (m.t === "req") {
    if (m.k === "rematch" && S.s?.over) {
      if (!(S.lob.want || []).includes(pid)) { toast(t("rematchWant", { n: member(pid)?.name || "" })); sfx("offer"); }
      S.lob.want = [...new Set([...(S.lob.want || []), pid])];
      if (!rematchReady()) hostSync();
    } else if (m.k === "name") {
      const x = member(pid), n = cleanName(m.name);
      if (x) { if (n) x.name = n; x.av = cleanAv(m.av); x.col = cleanCol(m.col); x.photo = cleanPhoto(m.photo); hostSync(); }
    } else if (m.k === "snap") S.net.snapAll();
  } else if (m.t === "leave") removeMember(pid);
}
// rövanş: oturan ve bağlı herkes kabul edince yeni el başlar (biri teklif eder, öbürü kabul eder)
function rematchReady() {
  if (S?.mode !== "host" || !S.s?.over) return false;
  const want = S.lob.want || [];
  const seated = S.round.seats.filter((id) => member(id)?.on);
  if (!seated.length || !seated.every((id) => want.includes(id))) return false;
  hostStart(S.round.g);
  return true;
}
// koltuk seçimi: kazanan kalır, bekleyenler girer, kalanlar sıraya geçer; bağlı olanlar önce
function pickSeats(G) {
  const ids = S.lob.members.map((m) => m.id);
  const k = Math.min(G.players[1], ids.length);
  let q = ids;
  if (S.prevSeats) {
    const last = S.lob.results.at(-1);
    const w = last && last.w && ids.includes(last.w) && S.prevSeats.includes(last.w) ? last.w : null;
    const waiting = ids.filter((id) => !S.prevSeats.includes(id));
    const seated = S.prevSeats.filter((id) => ids.includes(id) && id !== w);
    q = [...(w ? [w] : []), ...waiting, ...seated];
  }
  const on = (id) => member(id)?.on;
  q = [...q.filter(on), ...q.filter((id) => !on(id))];
  return q.slice(0, k);
}
function endRound() {
  if (!S.round) return;
  if (S.s?.over) S.lob.results = [...S.lob.results, { g: S.round.g, w: S.s.over.w >= 0 ? S.round.seats[S.s.over.w] : null, seats: S.round.seats }].slice(-80);
  S.prevSeats = S.round.seats;
  S.round = null;
  rebuild();
}
function hostStart(g) {
  const G = byId(g);
  if (S.lob.members.filter((m) => m.on).length < G.players[0]) { toast(t("needMore", { n: G.players[0] })); return; }
  endRound();
  const seats = pickSeats(G);
  S.lastN = (S.lastN || 0) + 1;
  S.round = { g, seed: rand32(), first: (S.lastN - 1) % seats.length, n: S.lastN, seats, moves: [] };
  S.lob.game = g;
  S.lob.want = [];
  S.waiting = false;
  rebuild();
  show("view-play");
  sfx("start");
  hostSync();
  runAuto();
}
function hostToLobby() {
  endRound();
  S.lob.want = [];
  show("view-lobby");
  hostSync();
}

/* ---------- misafir ---------- */
let joinCode = null;
function openJoin(code) {
  closeNet();
  S = null;
  joinCode = code;
  $("jn-code").textContent = code;
  $("jn-name").value = myName();
  $("jn-pw").value = "";
  $("jn-pw-wrap").hidden = !joinLock;
  $("jn-status").textContent = "";
  $("jn-status").className = "status";
  $("jn-go").disabled = false;
  show("view-join");
}
$("jn-form").addEventListener("submit", (e) => {
  e.preventDefault();
  setName($("jn-name").value);
  renderAcctBtn();
  const pw = $("jn-pw").value.slice(0, 40);
  if (S?.mode === "guest" && S.net && !S.lob) { S.net.retry({ name: myName() || t("guestName"), pw }); setJoinStatus(t("connecting"), true); return; }
  startGuest(joinCode, null, pw);
});
$("jn-cancel").addEventListener("click", () => leave());
function setJoinStatus(msg, wait) {
  $("jn-status").textContent = msg;
  $("jn-status").className = "status" + (wait ? " wait" : " err");
}

function startGuest(code, resume, pw = "") {
  closeNet();
  S = resume ? { ...resume, mode: "guest" } : { mode: "guest", code, lob: null, round: null };
  S.conn = false;
  S.waiting = false;
  if (S.lob) { rebuild(); show(S.round ? "view-play" : "view-lobby"); renderAll(); }
  else {
    show("view-join");
    setJoinStatus(t("connecting"), true);
    clearTimeout(S.slow);
    S.slow = setTimeout(() => { if (S && !S.lob && S.mode === "guest") setJoinStatus(t("slowConn"), true); }, 20000);
  }
  history.replaceState(null, "", "#" + code);
  S.net = guestRoom(code, { name: myName() || t("guestName"), photo: photo(), av: profile()?.avatar, col: profile()?.color, pw }, {
    onSnap(v) { guestSnap(v); },
    onMsg(m) {
      if (m.t === "mv") {
        if (!S.round || m.n !== S.round.n) return void S.net.send({ t: "req", k: "snap" });
        if (m.i < S.round.moves.length) return;
        if (m.i > S.round.moves.length) return void S.net.send({ t: "req", k: "snap" });
        let ns;
        try { ns = S.G.apply(S.s, m.m, m.p | 0); } catch { return void S.net.send({ t: "req", k: "snap" }); }
        S.waiting = false;
        commit(m.m, m.p | 0, ns);
      } else if (m.t === "err") { S.waiting = false; S.ghost = null; toast(t("illegal")); renderAll(); }
    },
    onDenied(r) {
      const key = "den_" + r;
      const msg = t(key) === key ? t("bye") : t(key);
      if (S.lob) { toast(msg); return leave(true); }
      clearTimeout(S.slow);
      setJoinStatus(msg, false);
      if (r === "pw" || r === "badpw") { $("jn-pw-wrap").hidden = false; $("jn-pw").focus(); }
    },
    onHostLost() { S.conn = false; renderAll(); },
    onBye() { toast(t("bye")); leave(true); },
  });
}
// kurucudan gelen lobi durumunu doğrulayıp alır
function guestSnap(v) {
  if (!v || typeof v !== "object" || v.code !== S.code || !Array.isArray(v.members)) return;
  const members = v.members.slice(0, 4).filter((m) => m && PID.test(m.id)).map((m) => ({ id: m.id, name: cleanName(m.name) || t("defName"), photo: cleanPhoto(m.photo), av: cleanAv(m.av), col: cleanCol(m.col), on: !!m.on }));
  if (!members.some((m) => m.id === myPid)) return;
  let round = null;
  const r = v.round, G = r && byId(r.g);
  if (G && Array.isArray(r.seats) && Array.isArray(r.moves) && r.seats.every((id) => PID.test(id)) && r.seats.length >= G.players[0] && r.seats.length <= G.players[1]) {
    round = { g: r.g, seed: r.seed >>> 0, first: Math.max(0, Math.min(r.seats.length - 1, r.first | 0)), n: r.n | 0, seats: r.seats, moves: r.moves.filter(Array.isArray).map(([m, p]) => [m, p | 0]) };
  }
  const prevN = S.round?.n;
  const prevWant = S.lob?.want || [];
  S.lob = {
    code: v.code, cap: Math.max(2, Math.min(4, v.cap | 0)), pub: !!v.pub, lock: !!v.lock, host: PID.test(v.host) ? v.host : "",
    members, game: byId(v.game) ? v.game : "triad",
    results: (Array.isArray(v.results) ? v.results : []).slice(-80).map((x) => ({ g: x?.g, w: PID.test(x?.w) ? x.w : null })),
    want: (Array.isArray(v.want) ? v.want : []).filter((x) => PID.test(x)),
  };
  S.round = round;
  try { rebuild(); } catch { S.round = null; rebuild(); }
  S.conn = true;
  S.waiting = false;
  S.ghost = null;
  clearTimeout(S.slow);
  save();
  const want = round ? "view-play" : "view-lobby";
  if (document.body.dataset.view !== want || (round && prevN !== round.n)) show(want);
  if (round && prevN != null && prevN !== round.n) sfx("start");
  else if (S.lob.want.some((id) => id !== myPid && !prevWant.includes(id))) sfx("offer");
  renderAll();
  runAuto();
}

function closeNet() {
  if (S?.net) { try { S.net.close({ quiet: true }); } catch {} }
  if (S) S.net = null;
}
function leave(quiet) {
  if (S?.mode === "host" && S.lob?.pub) announceLobby(S.code, { open: false, game: S.lob.game, players: 1, max: S.lob.cap });
  if (S?.net) { try { S.net.close({ quiet: !!quiet }); } catch {} S.net = null; }
  S = null;
  joinCode = null;
  save();
  history.replaceState(null, "", BASE);
  pick = null;
  show("view-home");
}

/* ---------- hamleler ---------- */
// Bu cihazda şu an kim oynuyor: aynı cihazda sırası gelen; çevrimiçi kendi koltuğum (izleyicide -1)
function viewer() {
  if (S.mode !== "local") return S.seat;
  const a = S.G.actor ? S.G.actor(S.s) : S.s.turn;
  return a ?? (S.viewer >= 0 ? S.viewer : 0);
}
function canAct() {
  const s = S.s;
  if (!s || s.over) return false;
  if (S.mode === "local") return !curtainUp();
  if (S.seat < 0 || S.waiting) return false;
  if (S.mode === "guest" && !S.conn) return false;
  return S.G.canAct ? S.G.canAct(s, S.seat) : s.turn === S.seat;
}
function act(m) {
  if (!S || !canAct()) return;
  const p = viewer();
  let ns;
  try { ns = S.G.apply(S.s, m, p); } catch { toast(t("illegal")); return; }
  if (S.mode === "guest") {
    if (!S.net.send({ t: "mv", m })) { toast(t("notConn")); return; }
    S.waiting = true;
    S.waitAt = Date.now();
    S.ghost = ns;
    moveSound(S.G.id, S.s, ns, m);
    S.sndAt = S.round.n + ":" + S.round.moves.length;
    renderPlay();
    return;
  }
  commit(m, p, ns);
}
/* ---------- sesler ---------- */
// Hamlenin sesi oyunun durumundan çıkarılır (önceki ve yeni durum).
function moveSound(id, a, b, m) {
  if (!b) return;
  switch (id) {
    case "triad": sfx("pop"); if (b.vanish >= 0) setTimeout(() => sfx("vanish"), 120); break;
    case "drop": sfx("drop"); break;
    case "five": sfx("stone"); break;
    case "dama": sfx(b.last?.x >= 0 ? "capture" : "slide"); if (b.last?.crowned) setTimeout(() => sfx("crown"), 220); break;
    case "boxes": sfx(b.got?.length ? "box" : "line"); break;
    case "flip": sfx("flip", b.flipped?.length || 1); break;
    case "pits": sfx("sow", b.path?.length || 3); if (b.cap) setTimeout(() => sfx("capture"), 90 * Math.min(12, b.path?.length || 3)); break;
    case "nim": sfx("take", b.last?.n || 1); break;
    case "isle": sfx("step"); break;
    case "morris": sfx(b.last?.x >= 0 ? "capture" : b.last?.f >= 0 ? "slide" : "stone"); if (b.rm) setTimeout(() => sfx("box"), 160); break;
    case "pig": if (b.last?.t === "hold") sfx("box"); else { sfx("take", 3); if (b.last?.t === "bust") setTimeout(() => sfx("vanish"), 260); } break;
    case "fleet":
      if (m?.t === "fire") sfx("fire");
      else if (m?.t === "ready") sfx("ready");
      else if (m?.t === "ans") {
        const sunk = (b.sunkShips?.[0]?.length || 0) + (b.sunkShips?.[1]?.length || 0) > (a?.sunkShips?.[0]?.length || 0) + (a?.sunkShips?.[1]?.length || 0);
        sfx(m.r === 1 ? (sunk ? "sink" : "boom") : "splash");
      }
      break;
    default: sfx("pop");
  }
}
const ui_sfx = (n, k) => sfx(n, k);
function commit(m, p, ns) {
  S.round.moves.push([m, p]);
  const prev = S.s;
  const idx = S.round.moves.length - 1;
  if (S.sndAt !== S.round.n + ":" + idx) moveSound(S.G.id, prev, ns, m);
  S.sndAt = null;
  // çevrimiçinde sıra bana geçtiyse kısa bir uyarı
  if (S.mode !== "local" && S.seat >= 0 && !ns.over && p !== S.seat && (S.G.canAct ? S.G.canAct(ns, S.seat) && !S.G.canAct(prev, S.seat) : ns.turn === S.seat && prev.turn !== S.seat)) setTimeout(() => sfx("turn"), 380);
  S.s = ns;
  S.ghost = null;
  S.mem = {};
  if (S.mode === "host") {
    S.net.send({ t: "mv", n: S.round.n, i: S.round.moves.length - 1, m, p });
    if (ns.over) announceSoon();
  }
  // istatistik: çevrimiçi oyunda oynayan için, tur başına bir kez
  if (ns.over && S.mode !== "local" && S.seat >= 0) {
    const key = S.code + ":" + S.round.n + ":" + S.round.seed;
    if (S.recorded !== key) { S.recorded = key; record(S.round.g, ns.over.w === -1 ? "d" : ns.over.w === S.seat ? "w" : "l"); }
  }
  save();
  renderPlay();
  runAuto();
}
// Oyuncunun cihazının kendiliğinden yaptığı hamleler (ör. Deniz Savaşı'nda atışa yanıt)
// Kaybolan mesajlara karşı: misafirin hamlesi 4 sn içinde onaylanmazsa lobi durumu yeniden istenir;
// sırası gelen otomatik yanıtlar (Amiral Battı'da atışa cevap) düzenli olarak yeniden denenir.
setInterval(() => {
  if (!S || S.mode !== "guest" || !S.net) return;
  if (S.waiting && Date.now() - (S.waitAt || 0) > 4000) { S.waitAt = Date.now(); S.net.send({ t: "req", k: "snap" }); }
  runAuto();
}, 2000);
function runAuto() {
  if (!S?.G?.auto || !S.s) return;
  const ps = S.mode === "local" ? [...Array(S.round.seats.length).keys()] : S.seat >= 0 ? [S.seat] : [];
  for (const p of ps) {
    const m = S.G.auto(S.s, S.priv[p], p);
    if (!m) continue;
    const key = S.round.n + ":" + S.round.moves.length + ":" + p;
    // misafir: yanıt kaybolursa (bağlantı anlık koptuysa) birkaç saniye sonra yeniden gönderilir
    if (S.sent.has(key) && (S.mode !== "guest" || Date.now() - S.sent.get(key) < 3500)) continue;
    S.sent.set(key, Date.now());
    if (S.mode === "guest") { if (!S.net.send({ t: "mv", m, auto: 1 })) S.sent.delete(key); return; }
    let ns;
    try { ns = S.G.apply(S.s, m, p); } catch { return; }
    commit(m, p, ns);
    return;
  }
}
function setPriv(v) {
  const p = viewer();
  if (p < 0 || (S.G.canAct && !S.G.canAct(S.s, p))) return;
  S.priv[p] = v;
  save();
  renderPlay();
}

/* ---------- ekranlar ---------- */
function renderAll() {
  if (!S) return;
  if (S.lob) renderLobby();
  if (S.round) renderPlay();
}
function wins(id) {
  const rs = S.mode === "local" ? S.results || [] : S.lob.results;
  let n = rs.filter((r) => r.w === id).length;
  if (S.s?.over && S.s.over.w >= 0 && S.round.seats[S.s.over.w] === id) n++;
  return n;
}

function renderLobby() {
  const lob = S.lob, host = S.mode === "host";
  const G = byId(lob.game);
  $("lb-game").replaceChildren(iconEl(G), h("div", null, h("h2", { text: L(G.name) }), h("p", { text: G.players[1] === 2 ? t("players2") : `${npText(G)} ${getLang() === "tr" ? "kişi" : "players"}` })));
  $("lb-pick").hidden = !host;
  $("lb-code").textContent = S.code;
  const link = location.origin + location.pathname + "#" + S.code;
  $("lb-copy").onclick = (e) => copy(S.code, e.currentTarget);
  $("lb-link").onclick = (e) => copy(link, e.currentTarget);
  $("lb-share").hidden = !navigator.share;
  $("lb-share").onclick = () => navigator.share({ title: "JinjaMiniGames", text: `${L(G.name)} · ${S.code}`, url: link }).catch(() => {});
  $("lb-tags").replaceChildren(...[h("span.tag", { text: lob.pub ? t("tagPublic") : t("tagPrivate") }), lob.lock ? h("span.tag", { text: t("tagLock") }) : null,
    S.mode === "guest" && !S.conn ? h("span.tag.warn", { text: t("hostLost") }) : null].filter(Boolean));
  $("lb-count").textContent = `${lob.members.length}/${lob.cap}`;
  const items = lob.members.map((m) => h("li.mem" + (m.on ? "" : ".off"), null,
    avatar(memProf(m)),
    h("span.nm", null, h("b", { text: m.name }),
      m.id === lob.host ? h("small.role", { text: t("host") }) : null,
      m.id === myPid ? h("small", { text: "(" + t("you") + ")" }) : null,
      !m.on ? h("small.offl", { text: t("offline") }) : null),
    h("span.sc", { title: t("score"), text: String(wins(m.id)) }),
    host && m.id !== myPid ? h("button.btn.g.sm", { type: "button", onclick: async () => {
      if (!(await ask(t("kickTitle"), t("kickConfirm", { n: m.name }), t("kick")))) return;
      S.kicked.push(m.id);
      S.net.drop(m.id, "kicked");
      removeMember(m.id);
    } }, t("kick")) : null));
  for (let i = lob.members.length; i < lob.cap; i++) items.push(h("li.mem.empty", null, h("span.av", { text: "+" }), h("span.nm", null, h("small", { text: t("slotEmpty") }))));
  $("lb-members").replaceChildren(...items);
  $("lb-host").hidden = !host;
  if (host) {
    const mx = G.players[1];
    if (lob.cap > mx) lob.cap = Math.max(mx, lob.members.length);
    $("lb-cap").parentElement.hidden = mx < 3;
    seg($("lb-cap"), [2, 3, 4].filter((v) => v <= mx), lob.cap, (v) => v < lob.members.length, (v) => { lob.cap = v; hostSync(); });
    $("lb-pub").checked = lob.pub;
  }
  const online = lob.members.filter((m) => m.on).length;
  const seated = host ? pickSeats(G) : lob.members.slice(0, G.players[1]).map((m) => m.id);
  const extra = lob.members.filter((m) => !seated.includes(m.id)).map((m) => m.name);
  $("lb-start").hidden = !host;
  $("lb-start").disabled = online < G.players[0];
  $("lb-leave").textContent = host ? t("leaveHost") : t("leave");
  $("lb-status").textContent = online < G.players[0] ? t("needMore", { n: G.players[0] })
    : host ? (extra.length ? t("willWatch", { n: extra.join(", ") }) : t("readyStart")) : t("waitHost");
  $("lb-status").className = "status" + (!host && online >= G.players[0] ? " wait" : "");
}
$("lb-pub").addEventListener("change", () => { if (S?.mode !== "host") return; S.lob.pub = $("lb-pub").checked; S.annWas = true; hostSync(); announce(true); });
$("lb-start").addEventListener("click", () => { if (S?.mode === "host") hostStart(S.lob.game); });
$("lb-leave").addEventListener("click", async () => { if (await askLeave()) leave(); });
$("lb-pick").addEventListener("click", () => openPicker(S.lob.game, (g) => {
  const G = byId(g);
  if (S.lob.members.length > G.players[1]) { toast(getLang() === "tr" ? `${L(G.name)} en fazla ${G.players[1]} kişiyle oynanır; önce fazla oyuncuları çıkar.` : `${L(G.name)} takes at most ${G.players[1]} players; remove extra players first.`); return; }
  S.lob.game = g;
  S.lob.cap = Math.min(S.lob.cap, G.players[1]);
  hostSync();
}));

function curtainUp() {
  return S.mode === "local" && S.G.hidden && !S.s.over && viewer() !== S.viewer;
}
$("curtain-go").addEventListener("click", () => { S.viewer = viewer(); renderPlay(); });

function statusText(s, ui) {
  const custom = S.G.status?.(s, ui);
  if (custom) return custom;
  const names = ui.names;
  if (s.over) {
    if (s.over.w === -1) return t("draw");
    if (S.mode === "local" || S.seat < 0) return t("wins", { n: names[s.over.w] });
    return s.over.w === S.seat ? t("win") : t("lose");
  }
  if (S.mode === "local") return t("turnOf", { n: names[viewer()] });
  if (S.waiting) return t("sending");
  if (S.seat >= 0 && (S.G.canAct ? S.G.canAct(s, S.seat) : s.turn === S.seat)) return t("yourTurn");
  return t("theirTurn", { n: names[s.turn] ?? "" });
}

function renderPlay() {
  if (!S?.round || !S.G) return;
  const G = S.G;
  const s = S.ghost && S.waiting ? S.ghost : S.s;
  const me = viewer();
  const names = seatNames();
  const n = S.round.seats.length;
  const online = S.mode !== "local";
  // yalnızca yeni bir hamleden sonraki çizim canlandırılır (aynı tahta yeniden çizilince animasyon tekrarlanmaz)
  const ak = S.round.n + ":" + S.round.seed;
  const fresh = S.animRound === ak && S.round.moves.length > (S.animLen ?? 0);
  S.animRound = ak;
  S.animLen = S.round.moves.length;
  const ui = {
    fresh,
    me: me < 0 ? 0 : me, n, local: !online, spectator: online && S.seat < 0,
    flip: online && n === 2 && S.seat === 1,
    can: canAct(), act, L, t, lang: getLang(), names, mem: S.mem, redraw: renderPlay, sfx: ui_sfx,
    priv: me >= 0 ? S.priv?.[me] || null : null, setPriv,
  };
  $("pl-game").replaceChildren(iconEl(G), h("div", null, h("h2", { text: L(G.name) }), h("p", { text: t("round", { n: S.round.n }) })));
  $("view-play").style.setProperty("--g", G.accent);
  const info = G.info ? G.info(s) : null;
  const able = G.canAct ? [...Array(n).keys()].filter((p) => G.canAct(s, p)) : [s.turn];
  const active = s.over ? -1 : !online ? me : able.length === 1 ? able[0] : -1;
  $("players").dataset.n = n;
  $("players").replaceChildren(...S.round.seats.map((id, p) => {
    const mm = online ? member(id) : null;
    return h("div.chip.p" + p + (active === p ? ".on" : "") + (s.over && s.over.w === p ? ".won" : "") + (s.out?.[p] ? ".out" : "") + (mm && !mm.on ? ".off" : ""), { "data-turn": t("turnBadge") },
      h("span.pc.p" + p),
      mm ? avatar(memProf(mm), ".sm") : null,
      h("span.nm", null, h("b", { text: names[p] }), online && id === myPid ? h("small", { text: " (" + t("you") + ")" }) : null),
      info ? h("span.cnt", { text: String(info[p]) }) : null,
      h("span.sc", { title: t("score"), text: String(wins(id)) }));
  }));
  const watchers = online ? S.lob.members.filter((m) => !S.round.seats.includes(m.id)).map((m) => m.name) : [];
  $("watchers").textContent = watchers.length ? t("watching", { n: watchers.join(", ") }) : "";
  const st = $("status");
  st.textContent = ui.spectator && !s.over ? t("spectating") + " · " + statusText(s, ui) : statusText(s, ui);
  st.className = "status" + (s.over ? (s.over.w === -1 ? " draw" : !online || S.seat < 0 || s.over.w === S.seat ? " win" : " lose") : ui.can ? " go" : "");
  const wantIds = online ? S.lob.want || [] : [];
  const want = wantIds.filter((id) => id !== myPid).map((id) => member(id)?.name).filter(Boolean);
  $("note").textContent = s.over && online && wantIds.includes(myPid) && !want.length ? t("rematchWaiting")
    : s.over && want.length ? t("rematchWant", { n: want.join(", ") }) : G.note ? G.note(s, ui) : "";

  const pill = $("conn");
  if (!online) pill.hidden = true;
  else {
    pill.hidden = false;
    const ok = S.mode === "host" || S.conn;
    const off = S.round.seats.map((id) => member(id)).filter((m) => m && !m.on).map((m) => m.name);
    pill.className = "conn " + (ok && !off.length ? "ok" : "bad");
    pill.textContent = !ok ? t("hostLost") : off.length ? `${off.join(", ")}: ${t("offline")}` : t("connOk") + " · " + S.code;
  }

  const board = $("board");
  board.replaceChildren();
  board.className = "board g-" + G.id + " n" + n + (fresh ? " fresh" : "");
  const cur = curtainUp();
  $("curtain").hidden = !cur;
  if (cur) {
    $("curtain-title").textContent = t("curtain", { n: names[me] });
    $("curtain-hint").textContent = t("curtainHint", { n: names[me] });
  } else {
    G.render(board, s, ui);
    if (!online && G.hidden) S.viewer = me;
  }
  const host = S.mode === "host", guest = S.mode === "guest";
  renderResult(s, names, online, guest);
  const endKey = S.code + ":" + S.round.n + ":" + S.round.seed;
  const rl = rematchLabel(online);
  $("btn-rematch").hidden = !s.over || (online && S.seat < 0) || !$("result").hidden || S.endShown !== endKey;
  $("btn-rematch").textContent = rl.text;
  $("btn-rematch").disabled = rl.off;
  const ending = !!s.over && S.endShown !== endKey && S.peek !== endKey;
  $("stage").classList.toggle("ending", ending);
  $("stage").dataset.end = ending ? statusText(s, ui) : "";
  $("btn-lobby").hidden = !host;
  $("btn-switch").hidden = online;
  $("btn-leave").textContent = !online ? t("leaveLocal") : host ? t("leaveHost") : t("leave");
  $("pl-rules").replaceChildren(...L(G.rules).map((r) => h("li", { text: r })));
}

// rövanş düğmesi: çevrimiçinde önce teklif edilir, karşı taraf kabul edince başlar
function rematchLabel(online) {
  if (!online) return { text: t("rematch"), off: false };
  const want = S.lob.want || [];
  if (want.includes(myPid)) return { text: t("rematchWaiting"), off: true };
  if (want.some((id) => id !== myPid && S.round.seats.includes(id))) return { text: t("rematchAccept"), off: false };
  return { text: t("rematchOffer"), off: false };
}
// Oyun sonu kartı: kazandın / kaybettin / berabere; kazanınca konfeti. Son hamleden sonra tahta önce
// birkaç saniye görünür (bitiren hamle, kazanan dizi), kart ondan sonra gelir.
const END_DELAY = 2600;
function renderResult(s, names, online, guest) {
  const box = $("result");
  const key = S.code + ":" + S.round.n + ":" + S.round.seed;
  if (!s.over || S.peek === key) { box.hidden = true; return; }
  if (S.endShown !== key) {
    box.hidden = true;
    if (S.endWait !== key) {
      S.endWait = key;
      const w = s.over.w;
      setTimeout(() => sfx(w === -1 ? "draw" : !online || S.seat < 0 || w === S.seat ? "win" : "lose"), 350);
      // oyun zaten bitmiş olarak açıldıysa (yeniden bağlanma, sayfa yenileme) bekletme
      const late = S.round.moves.length && S.animLen === S.round.moves.length && !$("board").classList.contains("fresh");
      setTimeout(() => { if (S && S.endWait === key) { S.endShown = key; renderPlay(); } }, late ? 0 : END_DELAY);
    }
    return;
  }
  const w = s.over.w;
  const mine = online && S.seat >= 0;
  const kind = w === -1 ? "draw" : !mine || w === S.seat ? "win" : "lose";
  box.className = "result " + kind;
  $("res-title").textContent = w === -1 ? t("draw") : mine ? (w === S.seat ? t("win") : t("lose")) : t("wins", { n: names[w] });
  $("res-sub").textContent = S.round.seats.map((id, p) => `${names[p]} ${wins(id)}`).join("  ·  ");
  const again = $("res-again");
  const rl = rematchLabel(online);
  again.hidden = online && S.seat < 0;
  again.textContent = rl.text;
  again.disabled = rl.off;
  const first = box.hidden || box.dataset.key !== key;
  box.dataset.key = key;
  box.hidden = false;
  if (first) {
    const c = $("confetti");
    c.replaceChildren();
    if (kind === "win" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const cols = ["#F04A2E", "#FF8A3D", "#3F7DF0", "#22A863", "#B77CF2", "#FFFFFF"];
      for (let i = 0; i < 34; i++) {
        c.append(h("i", { style: `--x:${Math.random() * 100}%;--c:${cols[i % cols.length]};--d:${1.4 + Math.random() * 1.4}s;--w:${Math.random() * .5}s;--r:${Math.round(Math.random() * 720 - 360)}deg` }));
      }
    }
  }
}
$("res-again").addEventListener("click", () => $("btn-rematch").click());
$("res-peek").addEventListener("click", () => { if (!S?.round) return; S.peek = S.code + ":" + S.round.n + ":" + S.round.seed; renderPlay(); });

$("btn-rematch").addEventListener("click", () => {
  if (!S) return;
  if (S.mode === "guest") { if (!S.net.send({ t: "req", k: "rematch" })) toast(t("notConn")); return; }
  if (S.mode === "host") {
    S.lob.want = [...new Set([...(S.lob.want || []), myPid])];
    if (!rematchReady()) hostSync();
    return;
  }
  localRound(S.round.g);
});
$("btn-lobby").addEventListener("click", async () => {
  if (S?.mode !== "host") return;
  if (S.s && !S.s.over && S.round.moves.length && !(await ask(t("toLobby"), t("toLobbyConfirm"), t("toLobby")))) return;
  hostToLobby();
});
$("btn-leave").addEventListener("click", async () => {
  if (!S) return;
  if (await askLeave()) leave();
});
function openPicker(cur, onPick) {
  $("pick-list").replaceChildren(...GAMES.map((G) => gameBox(G, { cls: G.id === cur ? ".cur" : "", onclick: () => { $("pick").close(); onPick(G.id); } })));
  $("pick").showModal();
}
$("btn-switch").addEventListener("click", () => openPicker(S.round.g, (g) => localRound(g, S.round.seats.length)));
$("pick-close").addEventListener("click", () => $("pick").close());

/* ---------- onay penceresi: JinjaGames uygulamalarının ortak paneli (assets/jg-shell.js) ---------- */
const ask = (title, text, yes) => window.JG ? window.JG.ask({ title, text, ok: yes, cancel: t("stay") }) : Promise.resolve(window.confirm(title));
// Oyundan ya da lobiden çıkmadan önce sorulur (oyun bittiyse ya da tek başına lobideysen sormadan çıkar)
function inRoom() {
  if (!S) return false;
  if (S.mode === "local") return !!(S.s && !S.s.over && S.round?.moves.length);
  return !!S.lob;
}
function askLeave() {
  if (!inRoom()) return Promise.resolve(true);
  if (S.mode === "host" && S.lob.members.length > 1) return ask(t("leaveHost"), t("closeConfirm"), t("leaveHost"));
  if (S.mode === "local") return ask(t("leaveLocal"), t("leaveConfirm"), t("leaveLocal"));
  if (S.s && !S.s.over && S.seat >= 0) return ask(t("leave"), t("leaveGameConfirm"), t("leave"));
  return ask(t("leave"), t("leaveLobbyConfirm"), t("leave"));
}
// Tarayıcının geri tuşu: oyun ya da lobi açıkken geçmişe bir adım eklenir; geri basılınca önce sorulur
setInterval(() => { if (inRoom() && !history.state?.jmg) history.pushState({ jmg: 1 }, ""); }, 500);
addEventListener("popstate", async () => {
  if (!inRoom()) {
    // oyun ya da lobi yoksa geri / ileri uygulamanın içinde gezer: oyun sayfası ↔ ana sayfa
    if (S && S.mode === "local") { S = null; save(); }
    if (!S && !location.hash) routePath();
    return;
  }
  history.pushState({ jmg: 1 }, "");
  if (await askLeave()) leave();
});
// Üstteki geri düğmesi ve marka: oyun ya da lobi içindeyken önce sorulur; uygulama içinde sayfa yenilenmeden döner
document.querySelectorAll(".top .jg-back, .top .product").forEach((a) => a.addEventListener("click", async (e) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const toSite = a.classList.contains("jg-back") && document.body.dataset.view === "view-home";
  if (toSite) return; // ana sayfada geri düğmesi JinjaGames'e gider
  e.preventDefault();
  if (document.body.dataset.view === "view-home") return window.scrollTo({ top: 0, behavior: "smooth" });
  if (inRoom() && !(await askLeave())) return;
  if (S) leave(); else goHome();
}));

/* ---------- nasıl oynanır ---------- */
let ht = null; // { id, k, frames, i, timer }
function openHowto(id) {
  const G = byId(id);
  if (!G || !SLIDES[id]) return;
  ht = { id, k: 0 };
  const ic = iconEl(G);
  ic.id = "ht-icon";
  $("ht-icon").replaceWith(ic);
  $("ht-title").textContent = L(G.name);
  $("howto").style.setProperty("--g", G.accent);
  showSlide(0);
  if (!$("howto").open) $("howto").showModal();
}
function showSlide(k) {
  if (!ht) return;
  const list = SLIDES[ht.id];
  ht.k = (k + list.length) % list.length;
  const sl = list[ht.k];
  clearTimeout(ht.timer);
  let fr;
  try { fr = frames(ht.id, sl); } catch { fr = []; }
  ht.frames = fr;
  ht.i = 0;
  $("ht-cap").textContent = L(sl);
  $("ht-step").textContent = t("stepOf", { n: ht.k + 1, m: list.length });
  $("ht-dots").replaceChildren(...list.map((_, j) => h("button" + (j === ht.k ? ".on" : ""), { type: "button", role: "tab", "aria-selected": String(j === ht.k), "aria-label": t("stepOf", { n: j + 1, m: list.length }), onclick: () => showSlide(j) })));
  const st = $("ht-stage");
  st.classList.remove("in");
  void st.offsetWidth;
  st.classList.add("in");
  drawFrame();
}
function drawFrame() {
  if (!ht || !$("howto").open && ht.i > 0) return;
  const G = byId(ht.id), sl = SLIDES[ht.id][ht.k], f = ht.frames[ht.i];
  const st = $("ht-stage");
  st.replaceChildren();
  if (!f) return;
  const n = f.s.n || 2;
  const tr = getLang() === "tr";
  const names = [tr ? "Sen" : "You", tr ? "Rakip" : "Rival", tr ? "Oyuncu 3" : "Player 3", tr ? "Oyuncu 4" : "Player 4"];
  const mem = {};
  if (sl.pick && ht.i === 0) mem.sel = { r: sl.pick.r, k: sl.pick.k, key: JSON.stringify(f.s.rows) };
  const box = h("div.board.demo.g-" + ht.id + " n" + n + (ht.i > 0 ? ".fresh" : ""));
  G.render(box, f.s, { me: 0, n, local: false, spectator: false, flip: false, can: ht.id !== "fleet" || !!sl.privFrames, act() {}, L, t, lang: getLang(), names, mem, redraw() {}, priv: f.priv || null, setPriv() {}, fresh: ht.i > 0 });
  st.append(box);
  const last = ht.i >= ht.frames.length - 1;
  ht.timer = setTimeout(() => { ht.i = last ? 0 : ht.i + 1; drawFrame(); }, last ? 2400 : ht.i === 0 ? 1100 : sl.fast ? 320 : 1250);
}
function closeHowto() { if (ht) clearTimeout(ht.timer); ht = null; }
$("ht-close").addEventListener("click", () => $("howto").close());
$("howto").addEventListener("close", closeHowto);
$("ht-prev").addEventListener("click", () => showSlide(ht.k - 1));
$("ht-next").addEventListener("click", () => showSlide(ht.k + 1));
$("howto").addEventListener("keydown", (e) => { if (e.key === "ArrowRight") showSlide(ht.k + 1); if (e.key === "ArrowLeft") showSlide(ht.k - 1); });
(() => { // kaydırma
  let x0 = null;
  const st = $("ht-stage").parentElement;
  st.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
  st.addEventListener("pointerup", (e) => { if (x0 == null || !ht) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) showSlide(ht.k + (dx < 0 ? 1 : -1)); });
})();
document.querySelectorAll("[data-howto]").forEach((b) => b.addEventListener("click", () => {
  const id = document.body.dataset.view === "view-setup" ? pick?.id : document.body.dataset.view === "view-lobby" ? S?.lob?.game : S?.round?.g;
  openHowto(id);
}));

/* ---------- açılış ---------- */
// 404.html, /minigames/<oyun> adresini /minigames/?g=<oyun> olarak gönderir; adres yeniden temizlenir
{
  const qg = new URLSearchParams(location.search).get("g");
  if (qg !== null) history.replaceState(null, "", BASE + (byId(qg) ? qg : "") + location.hash);
}
function routePath() {
  const g = decodeURIComponent(location.pathname.slice(BASE.length)).replace(/\/$/, "");
  if (g && byId(g)) return openSetup(g, true);
  if (g) history.replaceState(null, "", BASE);
  pick = null;
  show("view-home");
}
function route() {
  const c = cleanCode(decodeURIComponent(location.hash.slice(1)));
  if (location.hash.length > 1 && validCode(c)) {
    if (S && S.code === c) return;
    const saved = loadSaved();
    if (saved && saved.code === c && saved.mode === "host" && saved.lob) return startHost(null, saved);
    if (saved && saved.code === c && saved.mode === "guest" && saved.lob) return startGuest(c, saved);
    return openJoin(c);
  }
  if (S && S.mode !== "local") return;
  if (!S) {
    const saved = loadSaved();
    if (saved && saved.mode === "local" && saved.round && byId(saved.round.g)) {
      S = { ...saved, results: saved.results || [] };
      rebuild();
      show("view-play");
      return renderPlay();
    }
    routePath();
  }
}
window.addEventListener("hashchange", route);

initAccount();
setLang(root.getAttribute("data-lang") === "tr" ? "tr" : "en");
setTheme(root.getAttribute("data-theme") || "light");
route();
