// Ana sayfa: açık lobiler, sıralama ölçütü, favoriler, günün quizi, kapaklar ve dönen plak.
import { ANIME_QUIZZES } from "./anime.js?v=fbea8bda";
import { maskName, maskText } from "./badwords.js?v=6a18ca32";
import { TABS, acard, card, communityState, inTab, keepVisible, numRail, qcard, rail, resultsHtml, subsFor, tabCount, triviaRail } from "./cards.js?v=218c8359";
import { mixPics } from "./community.js?v=6a3b6e91";
import { dailyDate, dailyLabel, dailyLeft, dailyQuiz, dailyResult, dailyStreak, saveDaily } from "./daily.js?v=f077d9fe";
import { favCount, favKey, favList, isFav, loadFavs, onFavs } from "./favs.js?v=b3c9dccd";
import { listLobbies } from "./lobbies.js?v=fb05e312";
import { MIXES, PRESETS, customLists, fold, realPic } from "./music.js?v=9d038163";
import { NUMCATS } from "./numdata.js?v=3b722d65";
import { PERSONAS } from "./persona-data.js?v=d282dd1d";
import { personaCard, personaGrid } from "./persona.js?v=492cf216";
import { loadPlays, players, plays, playsLoaded } from "./plays.js?v=1cb9ce5a";
import { RANK_QUIZZES } from "./rank.js?v=21c8d514";
import { lobbyElsewhere } from "./tabs.js?v=cf76c530";
import { EMOJIS, TART, TRIVIA, flagUrl } from "./trivia.js?v=407248e6";
import { $, $$, app, esc, ic, num, sheet, store, toast, ui } from "./ui.js?v=16ba48e1";
import { avatar, mode, screen } from "./main.js?v=7a313133";
import { playNum } from "./tracking.js?v=663e08b0";

// ---------- ana sayfa: açık lobiler ----------
ui.lobbies = null; // null: yükleniyor
let lobbiesAt = 0, lobbiesBusy = false;
export async function refreshLobbies(force = false) {
  if (lobbiesBusy || (!force && Date.now() - lobbiesAt < 20000)) return;
  lobbiesBusy = true;
  if (force) { ui.lobbies = null; drawLobbies(); }
  try { ui.lobbies = await listLobbies(); } catch { ui.lobbies = []; }
  lobbiesBusy = false;
  lobbiesAt = Date.now();
  drawLobbies();
}
// oynanma sayıları: ana sayfa açıkken en çok 10 dakikada bir yeniden toplanır (arada önbellekten)
setInterval(() => { if (screen === "home" && !mode && !document.hidden) { loadPlays({ fresh: true }); loadFavs({ fresh: true }); } }, 60000);
// kalp sayıları geldi ya da başka sekmede kalbe basıldı
onFavs(() => { if (screen === "home" && !mode) bgRender(); else if (screen === "detail") for (const el of $$("[data-fav]")) favPaint(el.dataset.fav); });
// ana sayfa açıkken yarım dakikada bir tazele
setInterval(() => { if (screen === "home" && !mode && !document.hidden) refreshLobbies(); }, 30000);
export function drawLobbies() {
  const el = $("#lobbies");
  if (el) el.outerHTML = lobbiesHtml();
}
// Ana sayfada ilk birkaç lobi görünür; fazlası "Tüm lobileri gör" ile açılır.
const LOBBY_SHOW = 4;
function lobbiesHtml() {
  const ls = ui.lobbies;
  const card = (l) => `<button class="lbyCard" data-joinlobby="${esc(l.code)}" aria-label="${esc(l.host.name)} lobisine katıl">
      <span class="lbyTop">${avatar(l.host, "lg")}<span class="lbyWho"><b data-noi18n>${esc(maskName(l.host.name))}</b><small>${l.lock ? `${ic("lock")}Şifreli lobi` : `${ic("globe")}Herkese açık`}</small></span><span class="lbyGo">${l.lock ? "Şifreyle katıl" : "Katıl"}${ic("chevron-right")}</span></span>
      <span class="lbyQuiz">${l.quizzes.length ? l.quizzes.map((q) => `<i data-noi18n>${esc(maskText(q))}</i>`).join("") + (l.more ? `<i>+${l.more}</i>` : "") : `<i class="muted">Quiz seçiliyor</i>`}</span>
      <span class="lbyBar"><span class="lbyFill" style="width:${Math.round((num(l.players) / Math.max(1, num(l.max))) * 100)}%"></span></span>
      <span class="lbyFoot">${ic("users")}${num(l.players)}/${num(l.max)} oyuncu</span>
    </button>`;
  const body = ls === null
    ? `<div class="lbyRow" aria-busy="true">${Array.from({ length: 2 }, () => `<div class="lbyCard sk"></div>`).join("")}</div>`
    : ls.length
    ? `<div class="lbyRow${ui.lobAll ? " all" : ""}">${(ui.lobAll ? ls : ls.slice(0, LOBBY_SHOW)).map(card).join("")}</div>
      ${ls.length > LOBBY_SHOW ? `<button class="btn soft wide lbyMore" data-do="lobAll">${ui.lobAll ? `${ic("chevron-down", "up")}Daha az göster` : `${ic("chevron-down")}Tüm lobileri gör (${ls.length})`}</button>` : ""}`
    : `<div class="lbyEmpty"><span class="lbySeats" aria-hidden="true"><i class="seat you">${ic("plus")}</i><i class="seat">${ic("user")}</i><i class="seat">${ic("user")}</i><i class="seat">${ic("user")}</i></span><div class="lbyEmptyTxt"><b>Şu an açık lobi yok</b><p class="muted">Bir lobi kur ve herkese aç; burada görünür, isteyen tek dokunuşla katılır.</p>
        <div class="lbyBtns"><button class="btn primary sm" data-do="create">${ic("users")}Lobi kur</button><button class="btn soft sm" data-do="focusJoin">${ic("log-in")}Kodla katıl</button></div></div></div>`;
  const o = !mode && lobbyElsewhere();
  return `<section class="hm-lobbies" id="lobbies" aria-label="Açık lobiler">
    <div class="lbyHead"><div><h2>Açık lobiler${ls?.length ? ` <em class="newTag">${ls.length}</em>` : ""}</h2></div><button class="btn ghost sm" data-do="lobRefresh" aria-label="Listeyi yenile">${ic("refresh-cw")}Yenile</button></div>
    ${o ? `<div class="lbyElse">${ic("users")}<span>Başka bir sekmede <b class="code" data-noi18n>${esc(o.code)}</b> lobisinde${o.role === "host" ? " kurucusun" : "sin"}.</span><button class="btn soft sm" data-do="takeAsk">${ic("log-in")}Bu sekmeye al</button></div>` : ""}
    ${body}
  </section>`;
}
// Ana sayfada öne çıkan "kendi quizini oluştur" kartı
function createCardHtml() {
  return `<section class="hm-create" id="create" aria-label="Quiz oluştur">
    <span class="kicker">Kendi quizin</span>
    <h2>Kendi quizini yap, herkes oynasın.</h2>
    <p class="muted">Türünü seç, birkaç dakikada kur. Herkese açık yayınlarsan Topluluk'ta herkes görür.</p>
    <a class="btn primary wide" href="create/">${ic("plus")}Quiz oluştur</a>
  </section>`;
}
// ---------- sıralama: önerilen / en çok oynanan / en yeni ----------
ui.sort = ["plays", "new"].includes(store.get("jqSort", "")) ? store.get("jqSort", "") : "";
function sortLists(lists) {
  // Favoriler: önerilen sırada en son kalplenen önde
  if (ui.genre === "Favoriler" && !ui.sort) { const f = favList(); return [...lists].sort((a, b) => f.indexOf(favKey(a.id)) - f.indexOf(favKey(b.id))); }
  if (ui.sort === "plays") return lists.map((l, i) => [l, plays(l.id), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map((x) => x[0]);
  if (ui.sort === "new") return lists.map((l, i) => [l, num(l.at), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map((x) => x[0]);
  return lists;
}
const sortBar = () => `<div class="sortBar" role="group" aria-label="Sırala">${[["", "Önerilen"], ["plays", "En çok oynanan"], ["new", "En yeni"]].map(([v, t]) => `<button data-sort="${v}" aria-pressed="${ui.sort === v}">${t}</button>`).join("")}</div>`;
// ---------- favoriler: kalp ----------
export function favBtn(l, cls = "") {
  if (!l || l.daily || !favKey(l.id) || l.genre === "Senin") return "";
  const on = isFav(l.id), n = favCount(l.id);
  return `<button class="favBtn ${cls}${on ? " on" : ""}" data-fav="${esc(favKey(l.id))}" aria-pressed="${on}" aria-label="${on ? "Favorilerden çıkar" : "Favorilere ekle"}" title="${on ? "Favorilerden çıkar" : "Favorilere ekle"}">${ic(on ? "heart-fill" : "heart")}<b>${n ? playNum(n) : ""}</b></button>`;
}
// Kalbe basıldı: sayfa yeniden çizilmeden bütün kalpler (kart, detay) güncellenir
export function favPaint(id) {
  for (const el of $$(`[data-fav="${CSS.escape(id)}"]`)) {
    const on = isFav(id), n = favCount(id);
    el.classList.toggle("on", on);
    el.setAttribute("aria-pressed", on);
    el.setAttribute("aria-label", on ? "Favorilerden çıkar" : "Favorilere ekle");
    el.title = on ? "Favorilerden çıkar" : "Favorilere ekle";
    const i = el.querySelector(".ic");
    if (i) i.style.setProperty("--i", `url(assets/icons/${on ? "heart-fill" : "heart"}.svg?v=2)`);
    const b = el.querySelector("b");
    if (b) b.textContent = el.classList.contains("dtFav") ? (n ? playNum(n) : "") : n ? playNum(n) : "";
    const t = el.querySelector(".favTxt");
    if (t) t.textContent = on ? "Favorilerinde" : "Favorilere ekle";
    if (on) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  }
}
function favRail() {
  const f = favList();
  const ls = allLists().filter((l) => !l.daily && isFav(l.id)).sort((a, b) => f.indexOf(favKey(a.id)) - f.indexOf(favKey(b.id))).slice(0, 16);
  return ls.length ? rail("Favorilerin", "heart", ls.map((l, k) => card(l, k)).join(""), "Favoriler") : "";
}
function topPlayedRail() {
  const top = allLists().filter((l) => l.genre !== "Senin" && plays(l.id) > 0).sort((a, b) => plays(b.id) - plays(a.id)).slice(0, 16);
  return top.length >= 3 ? rail("En çok oynananlar", "flame", top.map((l, k) => card(l, k)).join(""), "") : "";
}
// Ana sayfadaki kapaklar: sitenin kendi quizlerinden (topluluk hariç) her açılışta farklı bir karışım
const HERO_SEED = Math.random().toString(36).slice(2);
function heroPool() {
  const h = (x) => { let n = 0; for (const c of HERO_SEED + x) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; };
  return [...PRESETS, ...RANK_QUIZZES, ...MIXES].filter((p) => realPic(p.picture)).sort((a, b) => h(a.id) - h(b.id));
}
// ---------- günün quizi ----------
let DAILY = null;
export const daily = () => { const d = dailyDate(); if (DAILY?.daily !== d) DAILY = dailyQuiz(TRIVIA, d); return DAILY; };
const fmtLeft = () => { const s = Math.floor(dailyLeft() / 1000); return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, "0")).join(":"); };
setInterval(() => { const el = document.getElementById("dlyLeft"); if (el) el.textContent = fmtLeft(); if (screen === "home" && !mode && DAILY && DAILY.daily !== dailyDate() && !sheet.open) renderHome(); }, 1000);
function dailyHtml() {
  const d = daily();
  const res = dailyResult(d.daily);
  const streak = dailyStreak();
  const marks = (res?.marks || []).map((m) => (m ? "🟩" : "🟥")).join("");
  return `<section class="hm-daily${res ? " done" : ""}" id="daily">
    <div class="dlyMain">
      <span class="kicker">Günün quizi · ${esc(dailyLabel(d.daily))}</span>
      <h2>${res ? "Bugünün quizini çözdün!" : "Bugün herkes aynı 10 soruyu çözüyor"}</h2>
      ${res ? `<p class="dlyRes"><b>${num(res.hits)}/${d.items.length}</b> doğru · <b>${num(res.pts)}</b> puan${marks ? ` <span class="dlyMarks">${marks}</span>` : ""}</p>` : `<p class="muted">Her gün yeni 10 soru, her biri farklı bir kategoriden. İlk oyunun günün sıralamasına yazılır.</p>`}
      <div class="dlyBtns">${res
        ? `<button class="btn primary" data-do="dailyShare">${ic("copy")}Sonucu paylaş</button><button class="btn soft" data-do="dailyAnswers">${ic("check")}Cevapları gör</button><button class="btn soft" data-do="dailyBoard">${ic("trophy")}Günün sıralaması</button><button class="btn ghost" data-do="dailyGo" title="Puanın değişmez">${ic("rotate-ccw")}Tekrar oyna</button>`
        : `<button class="btn primary lg" data-do="dailyGo">${ic("play")}Hemen oyna</button><button class="btn ghost" data-do="dailyBoard">${ic("trophy")}Sıralama</button>`}</div>
    </div>
    <div class="dlySide">
      <div class="dlyStats"><div class="dlyStat"><b>${playsLoaded() ? num(players(d.id)).toLocaleString("tr") : "–"}</b><small>bugün oynayan</small></div><div class="dlyStat"><b>${streak}</b><small>günlük seri</small></div><div class="dlyStat"><b id="dlyLeft"></b><small>yeni quize kalan</small></div></div>
      <div class="dlyCats">${d.cats.map((c) => `<span style="--h:${TART[c]?.[0] ?? 0}">${esc(c)}</span>`).join("")}</div>
    </div>
  </section>`;
}
// Oyun içinde: günün quizindeki her sorunun doğru/yanlışı (paylaşım için), bitince sonuç kaydedilir.
const dailyRun = { qid: "", marks: [], qa: [] };
export function trackDaily(v) {
  const set = v?.queue?.[v.set];
  if (!set?.qid?.startsWith("daily-")) return;
  if (dailyRun.qid !== set.qid + v.code) { dailyRun.qid = set.qid + v.code; dailyRun.marks = []; dailyRun.qa = []; }
  if (v.phase === "reveal" && v.question?.reveal) {
    const r = v.question.reveal.results?.[v.me];
    dailyRun.marks[num(v.index)] = !!r?.correct;
    // cevap anahtarı için: soru, doğru cevap ve senin cevabın (yalnızca bu tarayıcıda saklanır)
    dailyRun.qa[num(v.index)] = { q: String(v.question.text || "").slice(0, 200), a: String(v.question.reveal.title || "").slice(0, 80), m: r?.answer == null ? "" : String(r.answer).slice(0, 80), ok: !!r?.correct };
  }
}
export function finishDaily(h, v) {
  const date = `${h.qid.slice(6, 10)}-${h.qid.slice(10, 12)}-${h.qid.slice(12, 14)}`;
  if (dailyResult(date)) return;
  const me = h.top?.find((t) => t.pid === v.me);
  const marks = Array.from({ length: num(h.count) }, (_, i) => !!dailyRun.marks[i]);
  saveDaily(date, { pts: num(me?.pts), hits: marks.filter(Boolean).length, marks, qa: Array.from({ length: num(h.count) }, (_, i) => dailyRun.qa[i] || null) });
  toast("Günün quizi kaydedildi. Yarın yeni sorular!");
}
export function dailyShareText() {
  const d = daily();
  const r = dailyResult(d.daily);
  if (!r) return "";
  return `JinjaQuiz · Günün Quizi (${dailyLabel(d.daily)})\n${(r.marks || []).map((m) => (m ? "🟩" : "🟥")).join("")}\n${r.hits}/${d.items.length} doğru · ${r.pts} puan · ${dailyStreak()} günlük seri\nhttps://jinjagames.com/quiz/`;
}
// Sayı Quizi kategorileri de birer quiz gibi açılır (detay sayfası: solo / arkadaşlarla, en uzun seriler tablosu)
export const NUM_LISTS = NUMCATS.map((c) => ({ id: "num-" + c.id, kind: "num", numcat: c.id, name: c.name, emoji: c.emoji, genre: "Sayı", n: c.items.length,
  desc: `${c.ask} Doğru bildikçe serin uzar, ilk yanlışta oyun biter; aynı öğe iki kez gelmez. Arkadaşlarla oynarken yanlış bilen elenir, son kalan kazanır.` }));
export function allLists() {
  return [daily(), ...PRESETS, ...MIXES, ...RANK_QUIZZES, ...ANIME_QUIZZES, ...TRIVIA, ...NUM_LISTS, ...(ui.community || []), ...customLists().map((l) => ({ ...l, genre: "Senin" }))];
}
export const hue = (name) => {
  let h = 0;
  for (const c of String(name || "?")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 360;
};
export function cover(l, cls = "", big = false) {
  if (l?.kind === "num") {
    const c = NUMCATS.find((x) => x.id === l.numcat);
    const fl = c ? c.items.filter((x) => x.f).slice(0, 3) : [];
    return `<span class="${esc(cls)} noart numCov${big ? " big" : ""}" style="--h:${num(c?.hue)}">${fl.length ? fl.map((x, i) => `<img src="${esc(flagUrl(x.f))}" alt="" style="--j:${i}">`).join("") : `<i>${esc(l.emoji || "🔢")}</i>`}</span>`;
  }
  // birden çok sanatçılı liste: sanatçılardan kolaj kapak
  const pics = Array.isArray(l?.pics) && l.pics.length > 1 ? l.pics : l?.genre === "Senin" && l.tracks?.length ? mixPics(l.tracks) : [];
  if (!l?.kind && pics.length > 1) return `<span class="${esc(cls)} collage n${Math.min(4, pics.length)}">${pics.slice(0, 4).map((u) => `<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">`).join("")}</span>`;
  if (EMOJIS.includes(l?.emoji)) {
    const [h, d1, d2] = TART[l.cat] || [hue(l.name), "✨", "❓"];
    const hh = TART[l.cat] ? (h + (hue(l.name) % 36) - 18 + 360) % 360 : h;
    if (!big) return `<span class="${esc(cls)} noart mono emo" style="--h:${hh}">${l.emoji}</span>`;
    return `<span class="${esc(cls)} noart art" style="--h:${hh}"><i class="artGhost">${l.emoji}</i><i class="artDeco d1">${d1}</i><i class="artDeco d2">${d2}</i><i class="artMain">${l.emoji}</i></span>`;
  }
  if (realPic(l?.picture)) return `<img class="${esc(cls)}" src="${esc(l.picture)}" alt="" loading="lazy" referrerpolicy="no-referrer">`;
  // Görsel yoksa addan türeyen renkli harf rozeti
  const name = String(l?.name || "?");
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toLocaleUpperCase("tr") || "♪";
  return `<span class="${esc(cls)} noart mono" style="--h:${h % 360}">${esc(initials)}</span>`;
}
// Ana ekran arka planda (topluluk quizleri, görseller yüklenince) yeniden çizilebilir:
// yazılmakta olan lobi kodunu, imleci ve odağı koru.
// Arka planda gelen veriler (topluluk quizleri, oynanma sayıları, sanatçı resimleri) ana sayfayı tek seferde
// ve animasyonsuz günceller; görünen bir şey değişmediyse hiç yeniden çizilmez. (Yoksa sayfa açıldıktan 1-2 sn
// sonra kartlar "yeniden yükleniyor" gibi baştan beliriyordu.)
let homeHtml = "";
/** Dil değişince ana sayfa aynı HTML olsa da yeniden çizilsin (ekrandaki metin eski dilde kalmasın). */
export const forgetHome = () => { homeHtml = ""; };
let calmNext = false;
let bgT = 0;
export function bgRender() {
  clearTimeout(bgT);
  bgT = setTimeout(() => {
    if (screen === "home" && !mode && !sheet.open) { calmNext = true; renderHome(); }
  }, 300);
}
export function renderHome() {
  const keep = ["joinCode", "search"].map((id) => { const el = document.getElementById(id); return el && { id, v: el.value, f: document.activeElement === el, a: el.selectionStart, b: el.selectionEnd }; }).filter(Boolean);
  drawHome();
  for (const k of keep) {
    const el = document.getElementById(k.id);
    if (!el) continue;
    el.value = k.v;
    if (k.f) { el.focus({ preventScroll: true }); try { el.setSelectionRange(k.a, k.b); } catch {} }
  }
}
function drawHome() {
  const q = fold(ui.query);
  const mine = customLists().map((l) => ({ ...l, genre: "Senin" }));
  if (ui.genre === "Senin" && !mine.length) ui.genre = "Keşfet";
  const browsing = ui.genre !== "Keşfet" || q;
  const lists = sortLists(allLists().filter(
    (l) => inTab(l) && (!q || fold(l.name).includes(q) || fold(l.author || "").includes(q) || fold(l.cat || "").includes(q)),
  ));
  const commTrivia = (ui.community || []).filter((l) => l.kind === "trivia");
  const comm = ui.community || [];
  const tab = TABS.find((t) => t[0] === ui.genre) || TABS[0];
  const hero = heroPool();
  const pics = hero.map((p) => p.picture);
  const inviteCode = esc((new URLSearchParams(location.search).get("room") || new URLSearchParams(location.search).get("oda")) || "");
  const html = `
  <section class="hm-hero">
    <div class="hm-bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i>
      <span class="hm-eq">${Array.from({ length: 48 }, (_, k) => `<i style="--k:${k}"></i>`).join("")}</span></div>
    <div class="hm-copy">
      <h1>Şarkıyı<br><em>ilk sen</em> bil.</h1>
      <p>Şarkı, trivia, anime, sıralama ve sayı quizleri tek yerde. İster tek başına oyna, ister lobi kur; bağlantıyı gönder, arkadaşların tek tıkla katılsın, en hızlı bilen kazansın.</p>
      <div class="hm-actions">
        <button class="btn primary lg" data-do="create">${ic("users")}Lobi kur</button>
        <a class="btn light lg" href="create/">${ic("plus")}Quiz oluştur</a>
        <button class="btn ghost lg" data-do="toCatalog">${ic("play")}Solo oyna</button>
      </div>
      <form class="hm-join" id="joinForm" autocomplete="off">
        <span>${ic("log-in")}<b>Kodun mu var?</b></span>
        <input id="joinCode" maxlength="5" spellcheck="false" placeholder="K7QXM" aria-label="Lobi kodu" value="${inviteCode}">
        <button class="btn primary" type="submit">Katıl ${ic("chevron-right")}</button>
      </form>
    </div>
    <div class="hm-stage" id="hmStage">
      <div class="hm-ring" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle class="arc" cx="50" cy="50" r="46" pathLength="100"/></svg></div>
      <div class="hm-vinyl" id="hmVinyl" aria-hidden="true"><span class="hm-grooves"></span><span class="hm-shine"></span></div>
      <button class="hm-label" id="hmLabel" data-do="randomQuiz" title="Rastgele bir quiz aç" aria-label="Rastgele bir quiz aç">${pics[0] ? `<img src="${esc(pics[0])}" alt="">` : ic("audio-lines")}<span class="hm-dice">${ic("dices")}</span></button>
      <div class="hm-arm" aria-hidden="true"><i></i></div>
      <div class="hm-notes" aria-hidden="true">${["music", "music-2", "music", "audio-lines"].map((n, k) => `<i style="--k:${k}">${ic(n)}</i>`).join("")}</div>
      ${hero.slice(1, 4).map((p, k) => `<button class="hm-cov c${k}" data-list="${esc(p.id)}" title="${esc(p.name)}" aria-label="${esc(p.name)} quizini aç"><img src="${esc(p.picture)}" alt=""></button>`).join("")}
      <span class="hm-hint">${ic("rotate-ccw")}Plağı çevir · ortasına dokun, rastgele quiz</span>
    </div>
  </section>

  ${dailyHtml()}

  <div class="hm-duo">
    ${lobbiesHtml()}
    ${createCardHtml()}
  </div>

  <section class="catalog hm-cat" id="catalog">
    <div class="hm-catHead">
      <div><span class="kicker">${esc(tab[0])}</span><h2>${esc(tab[2])}</h2></div>
      <form class="search hm-search" id="searchForm" role="search">
        ${ic("search")}
        <input id="search" type="search" placeholder="Quiz, kategori ya da sanatçı ara…" value="${esc(ui.query)}" aria-label="Quiz, kategori ya da sanatçı ara">
        <button class="btn soft" type="submit" title="Deezer'da sanatçı ara">Sanatçı bul</button>
      </form>
    </div>
    <nav class="catNav" role="tablist" aria-label="Quiz türleri">
      ${TABS.filter((t) => t[0] !== "Senin" || mine.length)
        .map(([name, icon, , desc, hueV]) => `<button role="tab" class="catTab" style="--c:${hueV}" aria-selected="${ui.genre === name}" data-tab="${esc(name)}"><span class="catIc">${ic(icon)}</span><span class="catTxt"><b>${esc(name === "Keşfet" ? "Hepsi" : name)}</b><small>${esc(desc)}</small></span>${tabCount(name, mine) ? `<em class="catN">${tabCount(name, mine)}</em>` : ""}</button>`)
        .join("")}
    </nav>
    ${subsFor(ui.genre) ? `<div class="seg chips subChips">${["", ...subsFor(ui.genre)].map((c) => `<button data-sub="${esc(c)}" aria-pressed="${ui.cat === c}">${esc(c || "Hepsi")}</button>`).join("")}</div>` : ""}
    ${browsing && ui.genre !== "Kişilik" ? sortBar() : ""}
    <div id="results">${resultsHtml()}</div>
    ${
      ui.genre === "Kişilik"
        ? personaGrid()
        : ui.genre === "Sayı"
        ? `<div class="hm-grid">${sortLists(NUM_LISTS.slice()).map((l, k) => qcard(l, k)).join("")}</div>`
        : browsing
        ? `${lists.length ? `<div class="hm-grid">${lists.map((l, k) => card(l, k)).join("")}</div>` : ""}
          ${ui.genre === "Topluluk" ? communityState() : ""}
          ${!lists.length && !ui.results && ui.genre === "Favoriler" && !q ? `<p class="hm-empty fav">${ic("heart")}<span>Henüz favorin yok. Beğendiğin quizin kartındaki kalbe bas; hepsi burada toplanır.</span></p>` : ""}
          ${!lists.length && !ui.results && ui.genre !== "Favoriler" && (ui.genre !== "Topluluk" || ui.community?.length) ? `<p class="hm-empty">${ic("search")}<span>Burada bir şey yok.${ui.genre === "Keşfet" || ui.genre === "Müzik" ? ' "Sanatçı bul" ile Deezer\'da ara; binlerce sanatçı var.' : ""}</span></p>` : ""}`
        : `${favRail()}
          ${topPlayedRail()}
          ${rail("Popüler sanatçılar", "mic-vocal", PRESETS.map((l, k) => acard(l, k)).join(""), "Müzik")}
          ${rail("Sıralama quizleri", "list-ordered", RANK_QUIZZES.slice(0, 24).map((l, k) => acard(l, k)).join(""), "Sıralama")}
          ${rail("Tersten şarkı quizi", "rewind", MIXES.map((l, k) => acard(l, k, true)).join(""), "Tersten")}
          ${rail("Anime quizleri", "tv", ANIME_QUIZZES.map((l, k) => qcard(l, k)).join(""), "Anime")}
          ${triviaRail(commTrivia)}
          ${numRail()}
          ${rail("Kişilik testleri", "smile-plus", PERSONAS.map(personaCard).join(""), "Kişilik", "pz")}
          ${rail("Topluluk quizleri", "users", comm.slice(0, 12).map((l, k) => card(l, k)).join("") || communityState(), comm.length ? "Topluluk" : "")}
          ${mine.length ? rail("Senin quizlerin", "bookmark", mine.map((l, k) => card(l, k)).join(""), "Senin") : ""}`
    }
  </section>

  <footer><a href="/">JinjaGames</a> · <a href="/apps/">Diğer web uygulamaları</a> · <a href="/privacy/">Gizlilik</a></footer>`;
  const calm = calmNext;
  calmNext = false;
  if (html === homeHtml && app.firstElementChild?.classList.contains("hm-hero")) return; // değişen bir şey yok
  app.classList.toggle("calm", calm);
  app.innerHTML = html;
  homeHtml = html;
  const left = document.getElementById("dlyLeft");
  if (left) left.textContent = fmtLeft();
  keepVisible('.subChips [aria-pressed="true"]');
  keepVisible('.catNav [aria-selected="true"]');
  initVinyl();
}

// ---------- ana sayfa plağı: sürükleyip çevir, bırakınca ivmeyle döner ----------
let vinylRAF = 0, vinylAngle = 0;
function initVinyl() {
  cancelAnimationFrame(vinylRAF);
  const stage = $("#hmStage"), disc = $("#hmVinyl"), label = $("#hmLabel");
  if (!stage || !disc) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let angle = vinylAngle, speed = still ? 0 : 0.9, base = still ? 0 : 0.9, drag = null, moved = 0;
  const center = () => { const r = disc.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const at = (e) => { const [cx, cy] = center(); return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI; };
  const onDown = (e) => {
    if (e.button !== 0) return;
    drag = { a: at(e), t: performance.now() };
    moved = 0;
    stage.classList.add("grab");
    stage.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    const r = stage.getBoundingClientRect();
    stage.style.setProperty("--tx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    stage.style.setProperty("--ty", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    if (!drag) return;
    const a = at(e);
    let d = a - drag.a;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    const now = performance.now();
    angle += d;
    moved += Math.abs(d);
    speed = Math.max(-30, Math.min(30, (d / Math.max(8, now - drag.t)) * 16));
    drag = { a, t: now };
  };
  const onUp = () => {
    if (!drag) return;
    drag = null;
    stage.classList.remove("grab");
    stage.classList.toggle("scratched", moved > 8);
  };
  stage.addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) onDown(e); });
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onUp);
  stage.addEventListener("pointerleave", () => { stage.style.setProperty("--tx", 0); stage.style.setProperty("--ty", 0); });
  const tick = () => {
    if (!disc.isConnected) return;
    if (!drag) speed += (base - speed) * 0.02;
    angle += speed;
    vinylAngle = angle % 360;
    disc.style.transform = `rotate(${angle}deg)`;
    if (label) label.style.setProperty("--r", `${angle}deg`);
    vinylRAF = requestAnimationFrame(tick);
  };
  disc.style.transform = `rotate(${angle}deg)`;
  if (label) label.style.setProperty("--r", `${angle}deg`);
  vinylRAF = requestAnimationFrame(tick);
}

