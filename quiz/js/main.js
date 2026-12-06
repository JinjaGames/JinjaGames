import { PRESETS, MIXES, customLists, loadPresetPictures } from "./music.js?v=9d038163";
import { sfx } from "./sfx.js?v=6879311b";

import { loadFull, hiddenList } from "./community.js?v=6a3b6e91";

import { slugTable } from "./slug.js?v=52460850";

import { AVATARS, isLetterAvatar } from "./avatars.js?v=7a799e4a";
import { RANK_QUIZZES, fromYouTube } from "./rank.js?v=21c8d514";
import { TRIVIA } from "./trivia.js?v=407248e6";
import { ANIME_QUIZZES, animeOps, animeCounts } from "./anime.js?v=fbea8bda";

import { validCode } from "./net.js?v=89a4c749";

import { loadPlays } from "./plays.js?v=1cb9ce5a";
import { dailyResult } from "./daily.js?v=a404e1c6";
import { initI18n, LANG } from "./i18n.js?v=0e18053e";
import { initTabs, pidTaken } from "./tabs.js?v=cf76c530";
import { loadFavs } from "./favs.js?v=b3c9dccd";
import { linkSoon } from "./identity.js?v=62bf7d0b";
import { profileSource, profileDirty } from "./pubprofile.js?v=ddd08e47";
import { seedStats } from "./stats.js?v=07f89cd5";
import { initAccount, onAccount } from "./account.js?v=f148791d";
import { $, COLORS, PHOTO, app, esc, fail, ic, num, sheet, store, toast, uid, ui } from "./ui.js?v=e99683d4";
import { lbOf } from "./results.js?v=45909f8b";

import { chat, chatVis } from "./chat.js?v=62f3652e";
import { volume } from "./audio.js?v=19509ff3";
import { renderNumber, setNq } from "./numquiz.js?v=95ae4ebb";
import { renderPersona, startPersona } from "./persona.js?v=4d8861e5";
import { personaBySlug } from "./persona-data.js?v=a4ca7e91";
import { onPf, openPlayer, openProfilePage, profileSheet, pubContent, renderPlayer, renderProfile, setPfEd } from "./profile.js?v=6ea8de54";
import { loadAnime, loadRank, lobbyNew, optsHtml, pick, renderDetail } from "./detail.js?v=be00eea2";
import { isHost, renderRoom } from "./cards.js?v=378c42de";
import { loadCommunity, openSheet, setSheetCtx, sheetCtx } from "./sheets.js?v=932ebefe";
import { inLobbyPick, showSetup } from "./game.js?v=edb2347c";
import { allLists, bgRender, daily, drawLobbies, refreshLobbies, renderHome } from "./home.js?v=b62ceff2";
import { giveLobby, startGuest, startHost, unseal } from "./session.js?v=536d8e05";

import { startPaint } from "./live.js?v=3b86f68a";
// olay dinleyicileri en sonda kaydedilir (diğer modüllerin dinleyicilerinden sonra)
import "./events.js?v=969eeb1d";
initI18n();

export let profile = store.get("jqProfile", null);
export function setProfile(v) { return (profile = v); }
const hadPid = !!store.get("jqPid", null, sessionStorage);
export let pid = store.get("jqPid", null, sessionStorage) || uid();
export function setPid(v) { return (pid = v); }
store.set("jqPid", pid, sessionStorage);

export let mode = null;
export function setMode(v) { return (mode = v); } // { role: "host"|"guest"|"solo", game?, net?, code }
export let view = null;
export function setView(v) { return (view = v); } // oyuncuya özel oyun durumu
export let lastSig = "";
export function setLastSig(v) { return (lastSig = v); }
export let lastCore = "";
export function setLastCore(v) { return (lastCore = v); }

// ---------- profil ----------
export function avatar(p, size = "") {
  const color = COLORS.includes(p.color) ? p.color : "coral";
  const av = AVATARS.includes(p.avatar) ? p.avatar : "headphones";
  return `<span class="av ${color} ${esc(size)}">${PHOTO.test(p.photo || "") ? `<img src="${esc(p.photo)}" alt="">` : isLetterAvatar(av) ? `<span class="avL" aria-hidden="true">${av}</span>` : ic(av)}</span>`;
}
// Açık / koyu tema: tercih hatırlanır; sayfa açılırken js/theme.js uygular (yanıp sönme olmasın).
export const isLight = () => document.documentElement.dataset.theme === "light";
export function setTheme(t) {
  const light = t === "light";
  if (light) document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  store.set("jqTheme", light ? "light" : "dark");
  $('meta[name="theme-color"]')?.setAttribute("content", light ? "#f6f3ee" : "#0d0d10");
}
let barHtml = "";
export function setBarHtml(v) { return (barHtml = v); }
export function topbar() {
  const inRoom = mode && mode.role !== "solo" && screen !== "room"; // solo oyunda "Lobiye dön" yok
  // quiz başladıktan sonra profil düğmesi gizli: oyun sırasında ad / görünüm değiştirilemez
  const playing = !!mode && screen === "room" && !!view && view.phase !== "lobby";
  document.body.classList.toggle("inPlay", playing);
  const html = `
    ${screen === "home" ? `<a class="jg-back" href="/" title="JinjaGames ana sayfasına dön" aria-label="JinjaGames ana sayfasına dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg><img src="/favicon-j-shuriken-32.png" width="20" height="20" alt=""></a>` : `<button class="jg-back" data-go="home" title="JinjaQuiz ana sayfasına dön" aria-label="JinjaQuiz ana sayfasına dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg><img src="/favicon-j-shuriken-32.png" width="20" height="20" alt=""></button>`}
    <button class="brand" data-go="home" aria-label="JinjaQuiz ana sayfa"><span class="mark"><svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="jqG" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse"><stop stop-color="#ff3b2f"/><stop offset=".6" stop-color="#e3171f"/><stop offset="1" stop-color="#ff6a3d"/></linearGradient></defs><path d="M36.4 9.6A19.5 19.5 0 1 0 43.3 30" fill="none" stroke="url(#jqG)" stroke-width="3.6" stroke-linecap="round"/><path d="M12.2 13.1A16 16 0 0 0 20 39.5" fill="none" stroke="#ff3b2f" stroke-width="1.1" stroke-linecap="round" opacity=".45"/><g class="eq" stroke="#ff8a5c" stroke-width="2.4" stroke-linecap="round"><path d="M40.2 12.6v3.4"/><path d="M43.6 15.2v5.2"/><path d="M46.6 18.6v2.6"/></g><path d="M19.4 10L38 7.4l-3.3 6-6.7.6-1.8 14.6c-.7 5.6-4.6 8.4-9.2 8-3.9-.4-5.9-3.2-5.4-6.9l5.8-.6c-.1 2 .8 2.9 2.1 2.8 1.3-.1 2-1.2 2.2-3.2l1.7-14-5.4.6z" fill="url(#jqG)" stroke="#1a0606" stroke-width=".8" stroke-linejoin="round"/><path d="M25.2 14.6l-1.6 13.2M21.2 11l11.6-1.6" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".92"/><g transform="rotate(14 32.5 32)"><path d="M32.5 22.5l2.3 7.2 7.2 2.3-7.2 2.3-2.3 7.2-2.3-7.2-7.2-2.3 7.2-2.3z" fill="#18161b" stroke="#f6f1ef" stroke-width="1.2" stroke-linejoin="round"/><path d="M32.5 22.5l2.3 7.2-2.3 2.3zM42 32l-7.2 2.3-2.3-2.3zM32.5 41.5l-2.3-7.2 2.3-2.3zM23 32l7.2-2.3 2.3 2.3z" fill="#3a3640"/></g><circle cx="32.5" cy="32" r="2.1" fill="#f6f1ef"/><circle cx="32.5" cy="32" r=".9" fill="#18161b"/></svg></span><b lang="en">JINJA</b><span lang="en">QUIZ</span></button>
    ${screen === "home" && !mode ? `<nav class="barNav" aria-label="Bölümler">
      <button data-nav="daily">Günün quizi</button>
      <button data-nav="lobbies">Açık lobiler</button>
      <button data-nav="catalog">Kategoriler</button>
      <a href="create/">Quiz oluştur</a>
    </nav>` : ""}
    <div class="barEnd">
      ${screen === "home" && !mode ? `<button class="btn primary sm barCta" data-do="create">${ic("users")}Lobi kur</button>` : ""}
      ${inRoom ? `<button class="pill live" data-go="room">${ic("users")}<span>Lobiye dön</span></button>` : ""}
      ${mode && mode.role !== "solo" && screen === "room" && chat.min ? `<button class="icon chatBtn emoBtn" data-emobtn title="Emoji gönder" aria-label="Emoji gönder">${ic("smile-plus")}</button>` : ""}
      ${mode && mode.role !== "solo" && screen === "room" && chat.min ? `<button class="icon chatBtn" data-chatopen title="Sohbeti aç" aria-label="Sohbeti aç${chat.unread ? ` (${chat.unread} yeni mesaj)` : ""}">${ic("message-circle")}${chat.unread ? `<small>${chat.unread}</small>` : ""}</button>` : ""}
      ${screen === "room" && mode ? `<label class="vol" title="Ses düzeyi">${ic("volume-2")}<input type="range" id="vol" min="0" max="100" step="1" value="${Math.round(volume() * 100)}" aria-label="Ses düzeyi"></label>` : ""}
      ${screen !== "room" && hiddenList().length ? `<button class="icon hidBtn" data-sheet="hidden" title="Gizlenen quizler (${hiddenList().length})" aria-label="Gizlenen quizler">${ic("eye-off")}<small>${hiddenList().length}</small></button>` : ""}
      <button class="langBtn themeBtn" data-theme-to="${isLight() ? "dark" : "light"}" title="${isLight() ? "Koyu tema" : "Açık tema"}" aria-label="${isLight() ? "Koyu temaya geç" : "Açık temaya geç"}">${ic(isLight() ? "moon" : "sun")}</button>
      <button class="langBtn" data-lang="${LANG === "en" ? "tr" : "en"}" title="${LANG === "en" ? "Türkçe" : "English"}" aria-label="${LANG === "en" ? "Türkçe arayüz" : "English interface"}" data-noi18n>${LANG === "en" ? "TR" : "EN"}</button>
      ${playing ? "" : `<button class="meBtn" ${profile ?'data-do="profilePage"' : 'data-sheet="profile"'} aria-label="Profilin">${avatar(profile || {})}<span data-noi18n>${esc(profile?.name || "Profil")}</span></button>`}
    </div>`;
  // Yalnızca değiştiğinde yeniden çiz: ses sürgüsü sürüklenirken ya da düğmeye basılırken kaybolmasın.
  if (html !== barHtml) {
    barHtml = html;
    $("#bar").innerHTML = html;
  }
}

// ---------- saat ----------
export const hostNow = () => Date.now() + (mode?.role === "guest" ? mode.net.offset : 0);

// ---------- şifreli lobiye katılma: şifre sayfası ----------
export let pwAsk = null;
export function setPwAsk(v) { return (pwAsk = v); }
export function askPw(code, err = "") {
  pwAsk = { code, err };
  screen = "pw";
  render();
  setTimeout(() => $("#pwIn")?.focus(), 50);
}
function renderPw() {
  app.innerHTML = `<section class="center pwPage">
    <div class="pulse">${ic("lock")}</div>
    <h1>Şifreli lobi</h1>
    <p class="muted">Kod <b class="mono">${esc(pwAsk.code)}</b> · Katılmak için kurucunun verdiği şifreyi yaz.</p>
    <form class="pwForm" id="pwForm" autocomplete="off"><input id="pwIn" maxlength="20" placeholder="Şifre" aria-label="Lobi şifresi" autocomplete="off"><button class="btn primary" type="submit">${ic("log-in")}Katıl</button></form>
    ${pwAsk.err ? `<p class="pwErr">${esc(pwAsk.err)}</p>` : ""}
    <button class="btn ghost" data-do="pwCancel">Vazgeç</button>
  </section>`;
}
export async function copy(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(msg);
  } catch {
    prompt("Kopyala:", text);
  }
}

// ---------- ekranlar ----------
export let screen = "home";
export function setScreen(v) { return (screen = v); }
// ses efektleri: oyun durumundaki değişikliklere göre (quiz açılışı, soru geçişi, doğru/yanlış, bitiş)
const snd = { q: null, phase: null, done: false };
function sfxTrack() {
  const v = view;
  if (!v) return;
  const q = v.question;
  if (v.phase === "question" && q && q.id !== snd.q) {
    snd.q = q.id;
    snd.done = false;
    sfx(num(v.index) === 0 ? "open" : "whoosh");
  }
  if (v.phase === "reveal" && q && snd.phase !== "reveal:" + q.id) {
    snd.phase = "reveal:" + q.id;
    const r = q.reveal?.results?.[v.me];
    sfx(r?.correct ? (q.kind === "rank" ? "perfect" : "good") : r?.partial ? "partial" : "bad");
  }
  if ((v.phase === "done" || v.phase === "ranking") && !snd.done) { snd.done = true; sfx("end"); }
}
export function render() {
  topbar();
  chatVis();
  document.body.dataset.phase = screen === "room" && mode && view ? view.phase : "";
  if (screen !== "detail" && screen !== "profile" && screen !== "player" && screen !== "persona" && location.pathname !== BASE) history.replaceState(history.state, "", BASE + location.search + location.hash);
  if (screen === "pw" && pwAsk && !mode) return renderPw();
  if (screen === "room" && mode) { const out = renderRoom(); sfxTrack(); return out; }
  if (screen === "detail" && sheetCtx?.list) return renderDetail();
  if (screen === "number") return renderNumber();
  if (screen === "persona") return renderPersona();
  if (screen === "profile") return renderProfile();
  if (screen === "player") return renderPlayer();
  screen = "home";
  lastSig = "";
  renderHome();
}

// ---------- tarayıcı geçmişi: geri tuşu (fare 4/5 dahil) siteden çıkmak yerine bir önceki ekrana döner ----------
// Detay ve Sayı Quizi ekranları geçmişe bir adım ekler; geri basılınca ana ekrana (kaldığın yere) dönülür.
let homeY = 0;
export function setHomeY(v) { return (homeY = v); }
let afterBack = null;
export function pushScreen(state, url) {
  if (screen === "home") homeY = scrollY;
  if (history.state?.jqScreen) history.replaceState(state, "", url);
  else history.pushState(state, "", url);
}
// ---------- quiz bağlantıları: jinjagames.com/quiz/<quizin-adı> ----------
// (adresi js/slug.js üretir; site statik olduğu için bu adres 404.html üzerinden /quiz/?q=<ad> olarak gelir)
export const BASE = new URL("./", location.href).pathname; // sitenin /quiz/ klasörü
let slugMemo = { sig: "", t: null };
function slugs() {
  const comm = [...(ui.community || [])].sort((a, b) => (a.at || 0) - (b.at || 0) || String(a.id).localeCompare(String(b.id)));
  const lists = [daily(), ...PRESETS, ...MIXES, ...RANK_QUIZZES, ...ANIME_QUIZZES, ...TRIVIA, ...comm];
  const sig = `${lists.length}|${lists[0].id}|${comm.length ? comm[comm.length - 1].id : ""}`;
  if (slugMemo.sig !== sig) slugMemo = { sig, t: slugTable(lists) };
  return slugMemo.t;
}
export const slugOf = (l) => (l ? slugs().byId.get(String(l.id)) || "" : "");
export const quizUrl = (l) => (slugOf(l) ? new URL(BASE + slugOf(l), location.origin).href : "");
async function openSlug(s, fresh = false) {
  s = String(s || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 80);
  if (!s) return;
  const p = personaBySlug(s); // kişilik testi: jinjagames.com/quiz/which-coffee-are-you
  if (p) { if (screen === "home" && !mode) startPersona(p.id); return; }
  let l = slugs().bySlug.get(s);
  if (!l) { await communityP; l = slugs().bySlug.get(s); }
  if (screen !== "home" || mode) return;
  if (!l) return toast("Bu bağlantıdaki quiz bulunamadı; adı değişmiş ya da kaldırılmış olabilir.", "bad");
  await openList(l.id);
  if (fresh) toast("Quizin yayında! Bağlantısını kopyalayıp paylaşabilirsin.");
}
// Uygulama içindeki "geri" düğmeleri de tarayıcı geçmişiyle aynı yolu izler (çift geri basma olmasın).
export function backHome(after) {
  if (history.state?.jqScreen && !mode) {
    afterBack = after || null;
    return history.back();
  }
  if (screen === "number") setNq(null);
  screen = "home";
  lastSig = "";
  render();
  after?.();
}
export function showHomeFromHistory() {
  if (screen === "number") setNq(null);
  screen = "home";
  lastSig = "";
  render();
  const after = afterBack;
  afterBack = null;
  if (after) after();
  else requestAnimationFrame(() => scrollTo({ top: homeY }));
}
// Topluluk quizlerinin içeriği (şarkılar / sorular) ana sayfada indirilmez; quiz açılınca arşivdeki kendi dosyasından gelir.
export async function openList(id, fromHistory = false, revHint = false) {
  const l = allLists().find((x) => String(x.id) === String(id));
  if (l?.full === false) {
    document.body.classList.add("loadingQuiz");
    try { await loadFull(l); } catch (e) { return fail(e); } finally { document.body.classList.remove("loadingQuiz"); }
  }
  return openListNow(id, fromHistory, revHint);
}
function openListNow(id, fromHistory = false, revHint = false) {
  const l = allLists().find((x) => String(x.id) === String(id));
  if (!l) return;
  if (l.anime && !l.items) loadAnime(l, l.era || "pop");
  if (l.kind === "rank" && !l.items?.length) loadRank(l);
  // Topluluk sıralama quizi: sıra her zaman sanatçının YouTube'daki gerçek izlenmelerinden gelir. Oluşturulduğu günkü
  // (Deezer) sıra gerçek ilk 5'i göstermeyebildiği için kullanılmaz; YouTube verisi hazır değilse quiz "hazırlanıyor" olur.
  if (l.kind === "rank" && l.genre === "Topluluk" && l.artistId && !l.ytTried) {
    l.ytTried = true;
    l.items = null;
    fromYouTube(l.artistId, l.artist || l.name, l.picture).then((y) => {
      l.items = y || [];
      l.rkWait = !y;
      if (sheetCtx?.list === l) { const o = $(".opts"); if (o) o.outerHTML = optsHtml(l); }
    });
  }
  if (l.opsrc && !l.items?.length) animeOps().then((items) => { l.items = items; if (sheetCtx?.list === l) { sheetCtx.count = Math.min(10, items.length || 10); const o = $(".opts"); if (o) o.outerHTML = optsHtml(l); } });
  const last = store.get("jqSetup", {});
  // Tersten mi normal mi: quizin kendisinden ya da açıldığı kategoriden (Tersten sekmesi / rafı) gelir; ayrıca sorulmaz.
  const tab = inLobbyPick() || (sheet.open && sheetCtx?.kind === "picker") ? pick.tab : ui.genre;
  const rev = l.rev || (l.mix && (revHint || tab === "Tersten")) ? 1 : 0;
  // Cevap türü her zaman "Şıklı" başlar; isteyen "Yazarak"a çevirir.
  const ctx = { list: l, count: last.count || 10, mode: "choice", clip: rev ? 5 : last.clip || 3, rev, play: "solo", gmode: lbOf(l) && !(l.daily && dailyResult(l.daily)) ? "ranked" : "normal" };
  // Lobide kurucu quiz eklerken pencere; ana sayfada tam detay sayfası
  if (mode && mode.role !== "solo" && isHost()) return showSetup(ctx);
  if (!fromHistory) pushScreen({ jqScreen: "detail", id: String(l.id), rev }, slugOf(l) ? BASE + slugOf(l) : BASE);
  setSheetCtx(ctx);
  screen = "detail";
  render();
  scrollTo({ top: 0 });
}

// ---------- açılış ----------
let communityP = null;
async function boot() {
  // "Sekmeyi çoğalt" ile açılan kopya, öbür sekmenin oyuncu kimliğini ve lobisini taşır: kendine yeni kimlik alır
  if (hadPid && (await pidTaken(pid))) {
    pid = uid();
    store.set("jqPid", pid, sessionStorage);
    store.del("jqSession", sessionStorage);
    store.del("jqChat", sessionStorage);
  }
  const tab = new URLSearchParams(location.search).get("tab");
  if (tab === "topluluk") ui.genre = "Topluluk";
  if (tab === "muzik") ui.genre = "Müzik";
  if (tab === "trivia") ui.genre = "Trivia";
  if (tab === "senin" && customLists().length) ui.genre = "Senin";
  if (tab) history.replaceState(null, "", location.pathname);
  const qSlug = new URLSearchParams(location.search).get("q");
  const qNew = new URLSearchParams(location.search).has("yeni");
  if (qSlug) history.replaceState(null, "", BASE);
  seedStats();
  initAccount();
  linkSoon();
  profileSource(pubContent);
  profileDirty(8000);
  communityP = loadCommunity();
  animeCounts().then((ok) => { if (ok && screen === "home" && !mode) bgRender(); });
  // opening quizinin kartında da sayı görünsün (küçük dosya)
  animeOps().then((items) => {
    const ls = ANIME_QUIZZES.filter((x) => x.opsrc && !x.items?.length);
    for (const l of ls) l.items = items;
    if (ls.length && items.length && screen === "home" && !mode) bgRender();
  });
  loadFavs();
  loadPlays();
  refreshLobbies();
  loadPresetPictures().then((changed) => {
    if (changed && screen === "home" && !mode) bgRender();
  });
  const saved = store.get("jqSession", null, sessionStorage);
  const invite = ((new URLSearchParams(location.search).get("room") || new URLSearchParams(location.search).get("oda")) || "").toUpperCase();
  if (saved?.role === "host" && saved.game) {
    try {
      startHost({ restore: typeof saved.game === "string" ? unseal(saved.game) : saved.game, vis: saved.vis || (saved.pub ? "public" : "private"), pw: saved.pw || "", adopted: !!saved.ad });
      // oluşturma sayfası aynı sekmede açıldıysa: kaydedilen quiz lobiye dönünce açılır
      const back = store.get("jqLobbyBack", null, sessionStorage);
      store.del("jqLobbyBack", sessionStorage);
      if (back) setTimeout(() => lobbyNew(back), 300);
      return;
    } catch {
      store.del("jqSession", sessionStorage);
    }
  }
  if (saved?.role === "guest" && validCode(saved.code) && profile) return startGuest(saved.code, { pw: saved.pw || "", own: true });
  render();
  if (/^oyuncu-[0-9a-f]{64}$/.test(qSlug || "") && !validCode(invite)) openPlayer(qSlug.slice(7), null, true, true);
  else if (qSlug === "profile" && !validCode(invite)) { history.replaceState({ jqScreen: "profile" }, "", BASE + "profile"); if (profile) openProfilePage(true); }
  // ilk kez gelen oyuncu: önce adını seçer, sonra bağlantıdaki quiz açılır (ad penceresi quiz sayfasının üstünü örtmesin)
  else if (qSlug && !validCode(invite) && !profile) return openSheet("profile", { then: () => openSlug(qSlug, qNew) });
  else if (qSlug && !validCode(invite)) openSlug(qSlug, qNew);
  if (validCode(invite)) {
    // şifreli lobinin davet bağlantısı şifreyi de taşır (s=); adres çubuğunda kalmasın
    const ipw = (new URLSearchParams(location.search).get("s") || "").slice(0, 20);
    if (ipw) history.replaceState(null, "", `${location.pathname}?room=${invite}`);
    if (profile) startGuest(invite, { pw: ipw });
    else openSheet("profile", { then: () => startGuest(invite, { pw: ipw }) });
  } else if (!profile) openSheet("profile");
}
// hesap durumu değişti: profil penceresi açıksa yenile, üst çubuktaki profil hesabınkiyle güncellensin
let wasSignedIn = null;
onAccount((u) => {
  if (wasSignedIn === false && u) toast("Giriş yapıldı. Hesabınla eşitleniyor…");
  wasSignedIn = !!u;
  profileDirty(3000); // herkese açık profildeki "Google ile giriş yaptı" bilgisi güncellensin
  const p = store.get("jqProfile", null);
  if (p?.name) profile = p;
  topbar();
  if (sheet.open && sheetCtx?.kind === "profile") { sheetCtx.ed = null; profileSheet(); }
  if (onPf()) { setPfEd(null); renderProfile(); }
});
initTabs(() => ({ pid, role: mode && mode.role !== "solo" ? mode.role : "", code: mode && mode.role !== "solo" ? mode.code : "" }), {
  change() { if (screen === "home" && !mode) drawLobbies(); },
  give: giveLobby,
});
startPaint();
boot();
