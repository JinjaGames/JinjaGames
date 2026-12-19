// Lobide quiz ekleme penceresi, oyun kurulumu (soru sayısı, zorluk, mod) ve quiz detay sayfası.
import { ERAS, animeItems } from "./anime.js?v=fbea8bda";
import { LB_QUESTIONS } from "./board.js?v=338e3249";
import { dailyResult } from "./daily.js?v=a404e1c6";
import { NUM_BONUS, RANK_PTS } from "./engine.js?v=d7d1c734";
import { favCount, favKey, isFav } from "./favs.js?v=b5cd9696";
import { customLists, fold, loadTracks } from "./music.js?v=9d038163";
import { rankItems } from "./rank.js?v=21c8d514";
import { TEN, boardHtml, lbOf } from "./results.js?v=49586ffb";
import { $, $$, app, esc, ic, lvl, num, sheet, sheetBody, skRows, store, toast, ui } from "./ui.js?v=a9e710cc";
import { BASE, mode, openList, render, screen, setProfile, setScreen, slugOf, topbar, view } from "./main.js?v=fd8b4b5b";
import { dtPlaysHtml, playNum, playsTag } from "./tracking.js?v=dafbb038";
import { allLists, cover, renderHome } from "./home.js?v=53836e84";
import { closeSheet, normPublished, sheetCtx } from "./sheets.js?v=50341f76";
import { TABS, cardSub, inTab, isHost, keepVisible, numBest, resultsHtml, spinner, subsFor } from "./cards.js?v=037fddff";
import { act } from "./tracking.js?v=dafbb038";
import { inGame } from "./live.js?v=e74aa25a";

// ---------- lobide "Quiz ekle" penceresi: ana sayfadaki türlere ayrılmış (Sayı Quizi hariç; o tek kişilik) ----------
export const pick = { tab: "Hepsi", cat: "", q: "" };
// "Hepsi": bütün türler alt alta (her türün ilk birkaç quizi; arama hepsinde). Oyuncular kendi kayıtlı listelerini
// öneremez (kurucuda yoklar), o yüzden "Senin" yalnızca kurucuya görünür.
export const pickTabs = () => [["Hepsi", "layers"], ...TABS.filter((t) => t[0] !== "Keşfet" && t[0] !== "Kişilik" && (t[0] !== "Senin" || (mode?.role !== "guest" && customLists().length)))];
const CREATE_TUR = { Müzik: ["sarki", "şarkı"], Sıralama: ["siralama", "sıralama"], Tersten: ["tersten", "tersten şarkı"], Anime: ["opening", "anime opening"], Trivia: ["trivia", "trivia"] };
function pickLists(tab = pick.tab, cat = pick.cat, q = fold(pick.q)) {
  const tabs = tab === "Hepsi" ? pickTabs().slice(1).map((t) => t[0]) : [tab];
  const c = tab === "Hepsi" ? "" : cat;
  return allLists().filter((l) => tabs.some((t) => inTab(l, t, c)) && (!q || fold(l.name).includes(q) || fold(l.author || "").includes(q) || fold(l.cat || "").includes(q) || fold(l.rcat || "").includes(q)));
}
function pickItem(l) {
  const guest = mode?.role === "guest";
  const s = view?.sugg?.find((x) => x.id === String(l.id));
  return `<button class="pickItem${s?.by.includes(view.me) ? " voted" : ""}" ${guest ? "data-sugg" : "data-list"}="${esc(l.id)}"><span class="pArt">${cover(l, "pImg")}${playsTag(l, "plays pPlays")}${s ? `<span class="pVotes" title="${s.by.length} oy">${ic("thumbs-up")}${s.by.length}</span>` : ""}</span><b>${esc(l.name)}</b><small>${cardSub(l)}</small></button>`;
}
export function pickerSheet() {
  const tabs = pickTabs();
  if (!tabs.some((t) => t[0] === pick.tab)) Object.assign(pick, { tab: "Müzik", cat: "" });
  const subs = subsFor(pick.tab);
  const music = pick.tab === "Müzik";
  sheetBody.innerHTML = `<div class="pickTop">
      <div class="sheetHead"><h2>Quiz ekle</h2><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <nav class="pickTabs" role="tablist" aria-label="Quiz türleri">${pickTabsHtml(tabs)}</nav>
      ${subs ? `<div class="seg chips subChips">${["", ...subs].map((c) => `<button data-psub="${esc(c)}" aria-pressed="${pick.cat === c}">${esc(c || "Hepsi")}</button>`).join("")}</div>` : ""}
      <form class="search" id="pickSearch" role="search" autocomplete="off">${ic("search")}<input id="pickQ" type="search" value="${esc(pick.q)}" placeholder="${music ? "Quiz ara ya da sanatçı bul…" : `${esc(pick.tab)} quizlerinde ara…`}" aria-label="Quiz ara">${music ? `<button class="btn soft" type="submit" title="Deezer'da sanatçı ara">Sanatçı bul</button>` : ""}</form>
    </div>
    <div id="pickResults">${music ? resultsHtml() : ""}</div>
    <div id="pickBody">${pickBodyHtml()}</div>`;
  keepVisible('.pickTabs [aria-selected="true"]', sheetBody);
}
export function pickTabsHtml(tabs = pickTabs()) {
  return tabs.map(([name, icon]) => { const n = pickLists(name, "", "").length; return `<button role="tab" aria-selected="${pick.tab === name}" data-ptab="${esc(name)}">${ic(icon)}<span>${esc(name)}</span>${n ? `<small>${n}</small>` : ""}</button>`; }).join("");
}
export function pickBodyHtml() {
  const guest = mode?.role === "guest";
  if (pick.tab === "Hepsi") {
    const q = fold(pick.q);
    const lim = q ? 48 : 8;
    const secs = pickTabs().slice(1).map(([name, icon]) => {
      const ls = pickLists(name, "", q);
      if (!ls.length) return "";
      return `<section class="pickSec"><div class="pickSecHead"><h3>${ic(icon)}<span>${esc(name)}</span><small>${ls.length}</small></h3>${ls.length > lim ? `<button class="btn ghost sm" data-ptab="${esc(name)}">Tümünü gör</button>` : ""}</div><div class="pickGrid">${ls.slice(0, lim).map(pickItem).join("")}</div></section>`;
    }).join("");
    const make = `<button class="pickMakeRow" data-do="pickCreate"><span class="pmIc">${ic("plus")}</span><span><b>Yeni quiz oluştur</b><small>${guest ? "Lobiden çıkmadan; yayınlayınca kurucuya istek olarak gider" : "Lobiden çıkmadan; kaydedince sıraya eklemeye hazır açılır"}</small></span></button>`;
    return `${make}${secs || `<p class="muted pickNote">${q ? "Aramana uyan quiz yok." : "Quizler yükleniyor…"}</p>`}`;
  }
  const lists = pickLists();
  const t = CREATE_TUR[pick.tab];
  const make = `<button class="pickItem pickMake" data-do="pickCreate"><span class="pImg">${ic("plus")}</span><b>Yeni ${t ? `${t[1]} quizi` : "quiz"} oluştur</b><small>Lobiden çıkmadan oluştur</small></button>`;
  const wait = pick.tab === "Topluluk" && ui.community === null;
  const note = wait ? `<p class="muted pickNote">${spinner()} Topluluk quizleri yükleniyor…</p>`
    : lists.length ? ""
    : `<p class="muted pickNote">${pick.q ? "Aramana uyan quiz yok." : pick.tab === "Topluluk" && ui.communityErr ? "Topluluk quizlerine şu an ulaşılamadı." : "Bu türde henüz quiz yok; ilkini sen oluştur."}</p>`;
  return `<div class="pickGrid">${make}${lists.map(pickItem).join("")}</div>${note}`;
}
export function drawPick() {
  const b = $("#pickBody");
  if (!b) return;
  b.innerHTML = pickBodyHtml();
  const t = $(".pickTabs");
  if (t) { const x = t.scrollLeft; t.innerHTML = pickTabsHtml(); t.scrollLeft = x; }
}
// Lobideyken quiz oluşturma sayfası lobinin üstünde, aynı sayfada açılır: kurucu başka sekmeye geçmez, sayfası
// arka plana düşmez, lobi dağılmaz (eskiden yeni sekmede açılıyordu; tarayıcı arka plandaki lobiyi yavaşlatıyordu).
// Kaydedince pencere kapanır, quiz sıraya eklemeye hazır açılır.
const crDlg = document.createElement("dialog");
crDlg.className = "crDlg";
crDlg.setAttribute("aria-label", "Quiz oluştur");
document.body.append(crDlg);
export function pickCreate() {
  const t = CREATE_TUR[pick.tab];
  const guest = mode?.role === "guest";
  if (!guest && mode?.role !== "host") { location.href = `create/${t ? `?tur=${t[0]}` : ""}`; return; }
  crDlg.innerHTML = `<iframe src="create/?lobi=1&gomulu=1${guest ? "&misafir=1" : ""}${t ? `&tur=${t[0]}` : ""}" title="Quiz oluştur"></iframe>`;
  crDlg.showModal();
  document.body.classList.add("crOpen");
}
const closeCreator = () => crDlg.open && crDlg.close();
crDlg.addEventListener("close", () => { crDlg.innerHTML = ""; document.body.classList.remove("crOpen"); });
// Esc: sayfa içinde kaydedilmemiş bir şey varsa oluşturma sayfası önce sorar
crDlg.addEventListener("cancel", (e) => { e.preventDefault(); crDlg.querySelector("iframe")?.contentWindow?.postMessage({ jq: "askClose" }, location.origin); });
addEventListener("message", (e) => {
  const f = crDlg.querySelector("iframe");
  if (e.origin !== location.origin || !f || e.source !== f.contentWindow) return;
  const m = e.data || {};
  if (m.jq === "close") return closeCreator();
  if (m.jq === "saved" && m.q) { closeCreator(); lobbyNew({ at: Date.now(), q: m.q }); }
});
addEventListener("storage", (e) => {
  // profil başka sekmede değişti: bu sekmede de aynı ad ve simge görünsün
  if (e.key === "jqProfile") {
    const p = store.get("jqProfile", null);
    if (p?.name) { setProfile(p); topbar(); if (sheet.open && sheetCtx?.kind === "profile") closeSheet(); }
    return;
  }
  if (e.key !== "jqLobbyNew" || !e.newValue) return;
  try { lobbyNew(JSON.parse(e.newValue)); } catch {}
  try { localStorage.removeItem("jqLobbyNew"); } catch {}
});
export function lobbyNew(m) {
  const q = m?.q;
  if (!q?.id || Date.now() - num(m.at) > 600000) return;
  if (q.genre !== "Senin") {
    const jp = normPublished(q);
    if (jp) ui.community = [jp, ...(ui.community || []).filter((x) => x.id !== jp.id)];
  }
  // lobideki oyuncu: yayınladığı quiz kurucuya istek olarak gider
  if (mode?.role === "guest") {
    drawPick();
    return void act({ type: "suggest", id: q.id }).then((ok) => ok && toast(`"${q.name || "Quizin"}" kurucuya istek olarak gitti.`));
  }
  if (mode && mode.role !== "solo" && isHost() && !inGame()) {
    setScreen("room");
    render();
    toast(`"${q.name || "Quizin"}" hazır. Ayarlarını seçip sıraya ekle.`);
    return openList(q.id);
  }
  if (screen === "home" && !sheet.open) renderHome();
}

function setupFoot(enqueue, disabled = "") {
  return enqueue
    ? `<button class="btn primary wide" data-do="enqueue" ${disabled}>${ic("list-plus")}Sıraya ekle</button>`
    : `<button class="btn ghost" data-do="soloGo" ${disabled}>${ic("play")}Solo oyna</button><button class="btn primary" data-do="hostGo" ${disabled}>${ic("users")}Arkadaşlarla oyna</button>`;
}
// Quiz ayarları (soru sayısı, cevap türü, kesit, şarkı seçimi): hem lobideki pencerede hem detay sayfasında
export const ITEM_KINDS = ["trivia", "rank", "op", "num"];
// Opening quizinde ne sorulur: hazır quizlerde sabit (l.ask), topluluk quizlerinde oyuncu seçer
export const opAsk = (l) => (l?.ask === "song" || (!l?.ask && sheetCtx?.ask === "song") ? "song" : "anime");
export const kindName = (k) => ({ trivia: "Trivia", rank: "Sıralama quizi", op: "Anime opening quizi", num: "Sayı Quizi" })[k] || "Şarkı quizi";
export function optsHtml(l) {
  if (l.kind === "num")
    return `<div class="opts"><div class="rkRules">
      <span>${ic("flame")}<b>Seri</b> her doğru seriyi 1 uzatır, aynı öğe iki kez gelmez</span>
      <span>${ic("trophy")}<b>En uzun seri</b> sıralamaya girer (${num(l.n)} öğe)</span>
      <span>${ic("users")}<b>Arkadaşlarla</b> yanlış bilen elenir · son kalan +${NUM_BONUS}</span>
    </div></div>`;
  if ((l.anime || l.opsrc || l.kind === "rank") && !l.items) return `<div class="opts"><p class="muted skNote">${l.kind === "rank" ? "En çok dinlenen şarkılar getiriliyor…" : "Sorular hazırlanıyor…"}</p>${skRows(3)}</div>`;
  if (l.kind === "rank") {
    if (l.rkWait) return `<div class="opts"><p class="muted">${ic("timer")} ${esc(l.artist || "Bu sanatçı")} için YouTube'daki gerçek en çok izlenen şarkılar hazırlanıyor. Liste her gün güncellenir; en geç 1–2 gün içinde oynanabilir.</p></div>`;
    if (!l.items.length) return `<div class="opts"><p class="muted">Bu sanatçı için sıralama hazırlanamadı. Biraz sonra tekrar dene.</p></div>`;
    return `<div class="opts"><div class="rkRules">
      <span>${ic("check")}<b>+${RANK_PTS.exact}</b> doğru yerdeki her şarkı</span>
      <span>${ic("list-ordered")}<b>+${RANK_PTS.near}</b> ilk 5'te ama yeri yanlış</span>
      <span>${ic("trophy")}<b>+${RANK_PTS.perfect}</b> sıranın tamamı doğruysa</span>
      <span>${ic("timer")}<b>Hız</b> erken kilitleyen tam puan, son saniyede %60</span>
    </div></div>`;
  }
  if (l.kind === "op") {
    if (l.opsrc && l.items.length < 4) return `<div class="opts"><p class="muted">${ic("tv")} Openingler YouTube'dan her gün toplanıyor; bu quiz çok yakında hazır olacak.</p></div>`;
    const n = num(l.items?.length);
    const counts = [5, 10, 15, 20].filter((c) => c < n);
    if (!counts.includes(sheetCtx.count) && sheetCtx.count !== n) sheetCtx.count = Math.min(10, n);
    const ask = opAsk(l);
    return `<div class="opts">
        ${l.ask ? "" : `<div class="opt"><span>Soru</span><div class="seg" data-opt="ask"><button data-v="anime" aria-pressed="${ask === "anime"}">${ic("tv")}Animeyi bil</button><button data-v="song" aria-pressed="${ask === "song"}">${ic("music")}Şarkıyı bil</button></div></div>`}
        <div class="opt"><span>Görüntü</span><div class="seg" data-opt="video"><button data-v="0" aria-pressed="${!sheetCtx.video}">${ic("volume-2")}Sadece ses</button><button data-v="1" aria-pressed="${!!sheetCtx.video}">${ic("eye")}Video açık</button></div></div>
        <div class="opt optCount"><span>Soru sayısı</span><div class="seg" data-opt="count">${[...counts, n].map((c) => `<button data-v="${c}" aria-pressed="${sheetCtx.count === c}"${c === LB_QUESTIONS ? TEN : ""}>${c === n ? `Hepsi (${c})` : c}</button>`).join("")}</div></div>
      </div>`;
  }
  if (l.kind === "trivia") {
    const n = num(l.items?.length);
    const counts = [5, 10, 15, 20, 30].filter((c) => c < n);
    if (!counts.includes(sheetCtx.count) && sheetCtx.count !== n) sheetCtx.count = Math.min(10, n);
    return `<div class="opts">
        ${l.anime && ERAS.length ? `<div class="opt"><span>Dönem</span><div class="seg" data-opt="era">${ERAS.map(([v, t]) => `<button data-v="${v}" aria-pressed="${(l.era || "pop") === v}">${t}</button>`).join("")}</div></div>` : ""}
        <div class="opt optCount"><span>Soru sayısı</span><div class="seg" data-opt="count">${[...counts, n].map((c) => `<button data-v="${c}" aria-pressed="${sheetCtx.count === c}"${c === LB_QUESTIONS ? TEN : ""}>${c === n ? `Hepsi (${c})` : c}</button>`).join("")}</div></div>
      </div>`;
  }
  return `<div class="opts">
      <div class="opt optCount"><span>Soru sayısı</span><div class="seg" data-opt="count">${[5, 10, 15, 20, 30].map((n) => `<button data-v="${n}" aria-pressed="${sheetCtx.count === n}"${n === LB_QUESTIONS ? TEN : ""}>${n}</button>`).join("")}</div></div>
      <div class="opt"><span>Cevap</span><div class="seg" data-opt="mode"><button data-v="choice" aria-pressed="${sheetCtx.mode === "choice"}">Şıklı</button><button data-v="text" aria-pressed="${sheetCtx.mode === "text"}">Yazarak</button></div></div>
      <div class="opt"><span>Kesit uzunluğu</span>${clipSeg()}</div>
    </div>
    <details class="tracks" id="tracksBox"><summary>${ic("list-music")} Şarkıları seç <span id="selCount"></span></summary><div id="trackList">${skRows(4)}</div></details>`;
}
export function clipSeg() {
  const rev = !!sheetCtx.rev, opts = rev ? [10, 5, 3] : [5, 3, 1];
  if (!opts.includes(sheetCtx.clip)) sheetCtx.clip = rev ? 5 : 3;
  return `<div class="seg" data-opt="clip" id="clipSeg">${opts.map((n) => `<button data-v="${n}" aria-pressed="${sheetCtx.clip === n}">${lvl(n, rev)} · ${n} sn</button>`).join("")}</div>`;
}
// tanı: localStorage "jqDebug" = "1" iken şarkı listesinin neden ekrana gelmediği konsola yazılır
const dbg = (...a) => { try { if (localStorage.getItem("jqDebug") === "1") console.info("[jq]", ...a); } catch {} };
export async function fillTracks(l, ok) {
  try {
    dbg("şarkılar yükleniyor", l.id);
    const tracks = await loadTracks(l);
    // Aynı quiz mi: nesne değil kimlik karşılaştırılır (quiz bilgisi yeniden çizilince nesne değişebilir)
    if (String(sheetCtx.list?.id) !== String(l.id) || !ok()) return dbg("şarkılar geldi ama ekran değişmiş", l.id, sheetCtx.list?.id, ok());
    dbg("şarkılar geldi", l.id, tracks.length);
    sheetCtx.tracks = tracks;
    sheetCtx.ids ??= new Set(tracks.map((t) => t.id));
    if ($("#trackCount")) $("#trackCount").textContent = `${tracks.length} şarkı`;
    drawTracks();
    $$("[data-needtracks]").forEach((b) => (b.disabled = false));
  } catch (e) {
    dbg("şarkılar yüklenemedi", l.id, e?.message);
    if ($("#trackCount")) $("#trackCount").textContent = e.message;
    if ($("#trackList")) $("#trackList").innerHTML = `<p class="muted">${esc(e.message)}</p>`;
  }
}
export async function setupSheet() {
  const l = sheetCtx.list;
  const enqueue = mode && mode.role !== "solo" && isHost();
  if (ITEM_KINDS.includes(l.kind)) {
    const n = num(l.items?.length);
    if (sheetCtx.gmode === "survival") sheetCtx.gmode = lbOf(l) ? "ranked" : "normal";
    sheetBody.dataset.g = sheetCtx.gmode;
    sheetBody.innerHTML = `<div class="sheetHead setupHead">${cover(l, "sImg")}<div><small class="kicker">${l.kind === "trivia" ? `Trivia · ${esc(l.cat || "")}` : kindName(l.kind)}</small><h2>${esc(l.name)}</h2><small class="muted">${l.kind === "rank" ? "20 şık · 5 sıra" : `${n} ${l.kind === "op" ? "opening" : "soru"}`}${l.author ? ` · ${esc(l.author)}` : ""}</small></div><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      ${l.desc ? `<p class="muted">${esc(l.desc)}</p>` : ""}
      ${modeChoice(l, true)}
      ${optsHtml(l)}
      <p class="hint">${l.kind === "rank" ? "Şıklara dokunarak 1'den 5'e sırayla yerleştir, sonra kilitle." : l.kind === "op" ? (opAsk(l) === "song" ? "Opening çalarken şarkının adını dört şıktan seç; ne kadar hızlıysan o kadar puan." : "Opening çalarken hangi animenin olduğunu dört şıktan seç; ne kadar hızlıysan o kadar puan.") : "Süre bitmeden doğru şıkkı seç; ne kadar hızlıysan o kadar puan. Cevap süresini lobiden değiştirebilirsin."}</p>
      <div class="sheetFoot">${setupFoot(enqueue)}</div>`;
    return;
  }
  sheetBody.dataset.g = sheetCtx.gmode;
  sheetBody.innerHTML = `<div class="sheetHead setupHead">${cover(l, "sImg")}<div><small class="kicker">${esc(l.genre || "Quiz")}</small><h2>${esc(l.name)}</h2><small class="muted" id="trackCount">${spinner()} Şarkılar yükleniyor…</small></div><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
    ${modeChoice(l, true)}
    ${optsHtml(l)}
    <div class="sheetFoot">${setupFoot(enqueue, "disabled")}</div>`;
  $$(".sheetFoot .btn").forEach((b) => (b.dataset.needtracks = "1"));
  fillTracks(l, () => sheet.open);
}

// ---------- oyun modu: Puanlı (sıralamaya girer) / Serbest / Hayatta Kalma ----------
// Puanlı modda soru sayısı sabittir: 10, quizde daha az soru varsa hepsi. Şarkı seçilemez, sayı seçilemez.
const isRanked = (l) => !!lbOf(l) && sheetCtx.gmode === "ranked";
function lbNeed(l) {
  const n = ITEM_KINDS.includes(l.kind) ? num(l.items?.length) : num(sheetCtx.tracks?.length || l.tracks?.length);
  return n ? Math.min(LB_QUESTIONS, n) : LB_QUESTIONS;
}
export function modeChoice(l, inSheet = false) {
  if (l.kind === "num") return "";
  const trivia = l.kind === "trivia";
  const ranked = !!lbOf(l) && !(l.daily && dailyResult(l.daily));
  if (!ranked && !(trivia && !inSheet && !l.daily)) return "";
  const g = sheetCtx.gmode;
  const best = bests()[l.id] || {};
  const song = !ITEM_KINDS.includes(l.kind);
  const need = lbNeed(l);
  const b = (v, icon, title, sub, cls = "") => `<button data-v="${v}" aria-pressed="${g === v}"${cls ? ` class="${cls}"` : ""}>${ic(icon)}<span><b>${title}</b><small>${sub}</small></span></button>`;
  return `<div class="dtLabel">Oyun modu</div>
    <div class="dtChoice modes${trivia && !inSheet && ranked && !l.daily ? " three" : ""}" data-opt="gmode">
      ${ranked ? b("ranked", "trophy", "Puanlı", `${need} soru · sıralamaya girer`) : ""}
      ${b("normal", "shuffle", "Serbest", song ? "Soru sayısını ve şarkıları sen seç" : "Soru sayısını sen seç")}
      ${trivia && !inSheet && !l.daily ? b("survival", "heart", "Hayatta Kalma", `İlk yanlışta oyun biter${best.streak ? ` · rekorun ${num(best.streak)}` : ""}`, "onlySolo") : ""}
    </div>
    ${ranked ? `<p class="rankedNote">${ic("trophy")}<span><b>${need} soru</b>${song ? ", tüm şarkılardan karışık" : ""}. Sonucun bu quizin puan sıralamasına yazılır; rekor kırarsan eski puanının yerine geçer.</span></p>` : ""}`;
}

// ---------- quiz detay sayfası: kapak, bilgiler, oyun türü ve modu, BAŞLA ----------
export const bests = () => store.get("jqBest", {});
export function renderDetail() {
  const l = sheetCtx.list;
  const trivia = l.kind === "trivia";
  const ik = ITEM_KINDS.includes(l.kind);
  const b = bests()[l.id] || {};
  const n = l.kind === "num" ? num(l.n) : ik ? num(l.items?.length) : num(l.tracks?.length);
  if (l.kind === "num") b.streak = numBest(l.numcat);
  app.innerHTML = `<section class="dt${lbOf(l) ? " hasLb" : ""}" data-g="${esc(sheetCtx.gmode)}" data-play="${esc(sheetCtx.play)}">
    <button class="dtBack" data-go="home">${ic("arrow-left")}Tüm quizler</button>
    <div class="dtGrid">
      <aside class="dtCard">
        <div class="dtArt">${cover(l, "dtImg", true)}</div>
        <div class="dtShade"></div>
        <div class="dtCardInfo">
          <h1>${esc(l.name)}</h1>
          <div class="dtStats">
            <span>${ic(l.kind === "rank" ? "list-ordered" : l.kind === "op" ? "tv" : l.kind === "num" ? "hash" : trivia ? "circle-help" : "list-music")}<b id="trackCount">${l.kind === "rank" ? "İlk 5 · 20 şık" : l.kind === "op" ? `${n} opening` : l.kind === "num" ? `${n} öğe` : trivia ? `${n} soru` : n ? `${n} şarkı` : `${spinner()} şarkılar`}</b></span>
            <span>${ic("layers")}${esc(l.kind === "rank" ? l.rcat || "Sıralama" : l.kind === "op" ? "Anime" : l.kind === "num" ? "Sayı" : trivia ? l.cat || "Trivia" : l.genre || "Müzik")}</span>
            ${dtPlaysHtml(l)}
            ${b.score ? `<span>${ic("trophy")}${num(b.score)}</span>` : ""}
          </div>
          ${l.author ? `<div class="dtBy">${ic("user")}<span><small>Oluşturan</small><b>${esc(l.author)}</b></span></div>` : ""}
        </div>
      </aside>
      <div class="dtPanel">
        <span class="kicker">${kindName(l.kind)}</span>
        <h2>${esc(l.name)}</h2>
        ${l.desc ? `<p class="dtDesc">${esc(l.desc)}</p>` : `<p class="dtDesc">${l.kind === "rank" ? `${esc(l.name)} için en çok dinlenen 5 şarkıyı 20 şık arasından bul ve doğru sıraya diz.` : l.kind === "op" ? "Opening'i dinle; dört şıktan animeyi ya da şarkının adını bul." : trivia ? "Dört şıktan doğrusunu süre bitmeden bul; ne kadar hızlıysan o kadar puan." : "Kesiti dinle, şarkının adını herkesten önce bul."}</p>`}
        <div class="dtLabel">Nasıl oynamak istersin?</div>
        <div class="dtChoice" data-opt="play">
          <button data-v="solo" aria-pressed="${sheetCtx.play === "solo"}">${ic("user")}<span><b>Solo</b><small>Tek başına oyna</small></span></button>
          <button data-v="party" aria-pressed="${sheetCtx.play === "party"}">${ic("users")}<span><b>Arkadaşlarla</b><small>Lobi kur, bağlantıyı gönder</small></span></button>
        </div>
        ${modeChoice(l)}
        <div class="dtOpts">${optsHtml(l)}</div>
        ${favKey(l.id) && !l.daily && l.genre !== "Senin" ? `<button class="btn ghost wide dtFav favBtn${isFav(l.id) ? " on" : ""}" data-fav="${esc(favKey(l.id))}" aria-pressed="${isFav(l.id)}" aria-label="${isFav(l.id) ? "Favorilerden çıkar" : "Favorilere ekle"}">${ic(isFav(l.id) ? "heart-fill" : "heart")}<span class="favTxt">${isFav(l.id) ? "Favorilerinde" : "Favorilere ekle"}</span><b>${favCount(l.id) ? playNum(favCount(l.id)) : ""}</b></button>` : ""}
        <button class="btn primary xl wide dtStart" data-do="detailGo" ${ik ? "" : "disabled data-needtracks=1"}>${ic("sparkles")}Başla</button>
        ${slugOf(l) ? `<button class="btn ghost wide dtShare" data-do="shareQuiz">${ic("copy")}Quizin bağlantısını kopyala <small data-noi18n>${esc(location.host + BASE + slugOf(l))}</small></button>` : ""}
        ${(l.genre === "Topluluk" && l.mine) || (l.genre === "Senin" && (l.tracks?.length || l.items?.length) && !String(l.id).startsWith("dz")) ? `<button class="btn ghost wide dtEdit" data-do="editQuiz">${ic("sliders-horizontal")}Quizi düzenle <small>ad, yazar, sorular, tür</small></button>` : ""}
        ${b.score || b.streak ? `<div class="dtRec">${ic("trophy")}<span>Rekorların: ${b.score ? `<b>${num(b.score)}</b> puan` : ""}${b.score && b.streak ? " · " : ""}${b.streak ? `<b>${num(b.streak)}</b> ${l.kind === "num" ? "seri" : "soruluk seri"}` : ""}</span></div>` : ""}
      </div>
      ${lbOf(l) ? `<div class="dtBoard">${boardHtml(lbOf(l))}</div>` : ""}
    </div>
  </section>`;
  if (!ik) fillTracks(l, () => screen === "detail");
}
export function drawTracks() {
  const { tracks, ids } = sheetCtx;
  $("#selCount").textContent = `${ids.size}/${tracks.length}`;
  $("#trackList").innerHTML = `<div class="trackTools"><input type="search" id="trackQ" placeholder="Listede ara"><button class="btn soft sm" data-tracks="all">Tümü</button><button class="btn soft sm" data-tracks="none">Hiçbiri</button></div>
    <div class="trackRows">${tracks
      .map((t) => `<label data-t="${esc(fold(t.title))}"><input type="checkbox" data-tid="${num(t.id)}" ${ids.has(t.id) ? "checked" : ""}><span>${esc(t.title)}</span>${t.artist && fold(t.artist) !== fold(sheetCtx.list.name) ? `<small>${esc(t.artist)}</small>` : ""}</label>`)
      .join("")}</div>`;
}
export function setupPayload() {
  const { list, tracks, ids, count, mode: m, clip, rev } = sheetCtx;
  if (list.kind === "num") return { type: "add", kind: "num", numcat: list.numcat, list: { name: list.name, emoji: list.emoji }, qid: String(list.id || "") };
  if (list.kind === "rank" || list.kind === "op") {
    if (!list.items?.length) throw Error(list.items ? "Bu quiz için soru bulunamadı." : "Sorular hazırlanıyor, birazdan tekrar dene.");
    const ranked = list.kind === "op" && isRanked(list);
    return { type: "add", kind: list.kind, list: { name: list.name, emoji: list.emoji || "", picture: list.picture || "" }, items: list.items, count: list.kind === "rank" ? list.items.length : ranked ? Math.min(LB_QUESTIONS, list.items.length) : count, mode: list.kind, clip: 0, video: !!sheetCtx.video, ...(list.kind === "op" ? { ask: opAsk(list) } : {}), lid: lbOf(list), qid: String(list.id || ""), ranked };
  }
  if (list.kind === "trivia") {
    const survival = sheetCtx.gmode === "survival" && sheetCtx.play !== "party" && !(mode && mode.role !== "solo");
    const ranked = !survival && isRanked(list);
    return { type: "add", kind: "trivia", list: { name: list.name, emoji: list.emoji || "" }, items: list.items, count: survival ? list.items.length : ranked ? Math.min(LB_QUESTIONS, list.items.length) : count, mode: "choice", clip: 0, survival, lid: lbOf(list), qid: String(list.id || ""), ranked };
  }
  if (!tracks) throw Error("Şarkılar henüz yüklenmedi.");
  const ranked = isRanked(list);
  if (!ranked && !ids.size) throw Error("En az bir şarkı seç.");
  return {
    type: "add",
    list: { name: list.name, art: list.art || "", picture: list.picture || "" },
    tracks,
    ids: ranked || ids.size === tracks.length ? null : [...ids],
    count: ranked ? Math.min(LB_QUESTIONS, tracks.length) : count,
    mode: m,
    clip,
    reverse: !!rev,
    lid: lbOf(list),
    // tersten oynanan karma liste ayrı bir quiz sayılır
    qid: String(list.id || "") + (rev && list.mix ? "-r" : ""),
    ranked,
  };
}
export async function loadAnime(l, era) {
  l.era = era;
  l.items = null;
  try {
    l.items = await animeItems(l.anime, era);
    if (!l.items.length) throw Error("Bu dönem için soru bulunamadı.");
  } catch (e) {
    l.items = [];
    toast(e.message || "Anime verisine şu an ulaşılamadı.", "bad");
  }
  if (sheetCtx?.list === l) { sheetCtx.count = Math.min(10, l.items.length || 10); const o = $(".opts"); if (o) o.outerHTML = optsHtml(l); }
}
export async function loadRank(l) {
  l.items = null;
  try {
    l.items = await rankItems(l.artistId, l.name, l.picture);
  } catch (e) {
    l.items = [];
    toast(e.message || "Sıralama verisine şu an ulaşılamadı.", "bad");
  }
  if (sheetCtx?.list === l) { const o = $(".opts"); if (o) o.outerHTML = optsHtml(l); }
}
