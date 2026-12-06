// Ana sayfa sekmeleri, raflar ve quiz kartları (Sayı Quizi kartları dahil), arama sonuçları, lobi ekranı.
import { ANIME_QUIZZES } from "./anime.js?v=fbea8bda";
import { prime, stopClip } from "./audio.js?v=19509ff3";
import { maskName } from "./badwords.js?v=6a18ca32";
import { drawTracks, kindName, pick } from "./detail.js?v=be00eea2";
import { MAX_PLAYERS } from "./engine.js?v=98b84e63";
import { isFav } from "./favs.js?v=b3c9dccd";
import { paint } from "./live.js?v=3b86f68a";
import { MIXES, customLists, realPic } from "./music.js?v=9d038163";
import { NUMCATS } from "./numdata.js?v=3b722d65";
import { PERSONAS } from "./persona-data.js?v=a4ca7e91";
import { RANK_CATS, RANK_QUIZZES } from "./rank.js?v=21c8d514";
import { animateCounts, rankingHtml, readyHtml } from "./results.js?v=45909f8b";
import { TART, TCATS, TRIVIA } from "./trivia.js?v=407248e6";
import { $, app, esc, ic, lvl, num, skCards, skRows, store, ui } from "./ui.js?v=e99683d4";
import { avatar, lastCore, lastSig, mode, setLastCore, setLastSig, view } from "./main.js?v=2c166c28";
import { suggHtml } from "./session.js?v=536d8e05";
import { playsTag } from "./tracking.js?v=58175a83";
import { NUM_LISTS, allLists, cover, favBtn, hue } from "./home.js?v=b62ceff2";
import { boardFlip, boardPos, gameHtml, historyHtml, keepInputs, liveBoardHtml, lobPickHtml, lobSel } from "./game.js?v=edb2347c";
import { sheetCtx } from "./sheets.js?v=932ebefe";

// ---------- Sayı Quizi kartları ----------
export const numBest = (id) => num(store.get("jqNumBest", {})[id]);
export function numRail() {
  return `<div class="hm-rail num">
    <div class="hm-railHead"><h3>Sayı Quizi</h3><button class="hm-more" data-tab="Sayı">Tümünü gör ${ic("chevron-right")}</button></div>
    <div class="hm-track">${NUM_LISTS.map((l, k) => qcard(l, k)).join("")}</div>
  </div>`;
}
// Seçili sekme/alt kategori yatay kaydırmalı şeritte görünür kalsın
export function keepVisible(sel, root = app) {
  const b = root.querySelector(sel);
  const bar = b?.parentElement;
  if (!bar || bar.scrollWidth <= bar.clientWidth) return;
  const r = b.getBoundingClientRect(), br = bar.getBoundingClientRect();
  bar.scrollLeft += r.left - br.left - (br.width - r.width) / 2;
}
// Katalog sekmeleri: [ad, simge, başlık]
// [ad, simge, başlık, kısa açıklama, renk]
export const TABS = [
  ["Keşfet", "compass", "Ne oynamak istersin?", "Her türden seçmeler", "#ff5b3a"],
  ["Müzik", "music", "Ne dinlemek istersin?", "Kesitten şarkıyı bil", "#ff8a3d"],
  ["Trivia", "circle-help", "Ne kadar biliyorsun?", "Bilgi yarışması", "#3dc7ff"],
  ["Kişilik", "smile-plus", "Kişilik testleri", "Her cevap sonucu değiştirir", "#ff9ad5"],
  ["Tersten", "rewind", "Tersten dinle, şarkıyı bil", "Şarkı tersten çalar", "#c46bff"],
  ["Sıralama", "list-ordered", "En çok dinlenenleri doğru sırala", "İlk 5'i doğru diz", "#ffc23d"],
  ["Sayı", "hash", "Hangisi daha büyük?", "Hangisi büyük, seriyi bozma", "#2fd3a6"],
  ["Anime", "tv", "Anime'yi ne kadar biliyorsun?", "Karakter, kapak, opening", "#ff4f8b"],
  ["Topluluk", "users", "Topluluğun quizleri", "Oyuncuların yaptıkları", "#8aa4ff"],
  ["Favoriler", "heart", "Favorilerin", "Kalplediğin quizler", "#ff4f6d"],
  ["Senin", "bookmark", "Senin quizlerin", "Kaydettiklerin", "#b8b3c4"],
];
const SUBS = { Müzik: ["Rap", "Pop", "Rock"], Sıralama: RANK_CATS, Tersten: ["Pop", "Rap", "Rock"], Trivia: TCATS };
// Topluluk: türler (Müzik, Tersten, Sıralama, Anime, Trivia) ve trivia kategorileri; yalnızca quizi olanlar görünür
const COMM_KINDS = ["Müzik", "Tersten", "Sıralama", "Anime", "Trivia"];
// (trivia'nın "Müzik" kategorisi, şarkı quizleriyle karışmasın diye "Müzik bilgisi" adıyla görünür)
const COMM_TCATS = TCATS.map((c) => (c === "Müzik" ? "Müzik bilgisi" : c));
const commIn = (l, c) => c === "Müzik" ? !l.kind && !l.rev : c === "Tersten" ? !!l.rev : c === "Sıralama" ? l.kind === "rank" : c === "Anime" ? l.kind === "op" : c === "Trivia" ? l.kind === "trivia" : l.kind === "trivia" && l.cat === (c === "Müzik bilgisi" ? "Müzik" : c);
export function subsFor(tab) {
  if (tab !== "Topluluk") return SUBS[tab];
  const comm = ui.community || [];
  const subs = [...COMM_KINDS, ...COMM_TCATS].filter((c) => comm.some((l) => commIn(l, c)));
  return subs.length ? subs : null;
}
export function inTab(l, g = ui.genre, c = ui.cat) {
  const trivia = l.kind === "trivia";
  switch (g) {
    case "Müzik": return (!l.kind || l.kind === "song") && (!c || l.genre === c);
    case "Sıralama": return l.kind === "rank" && (!c || l.rcat === c);
    case "Tersten": return (!!l.mix || !!l.rev) && (!c || l.genre === c || (l.rev && !l.mix));
    case "Anime": return !!l.anime || l.kind === "op";
    case "Sayı": return l.kind === "num";
    case "Kişilik": return false; // kişilik testleri quiz listesinde değil (persona.js)
    case "Trivia": return trivia && !l.anime && (!c || l.cat === c);
    case "Topluluk": return l.genre === "Topluluk" && (!c || commIn(l, c));
    case "Senin": return l.genre === "Senin";
    case "Favoriler": return isFav(l.id) && !l.daily;
    default: return true;
  }
}
export function tabCount(name, mine) {
  if (name === "Trivia") return TRIVIA.length + (ui.community || []).filter((l) => l.kind === "trivia").length;
  if (name === "Sayı") return NUMCATS.length;
  if (name === "Kişilik") return PERSONAS.length;
  if (name === "Tersten") return MIXES.length + (ui.community || []).filter((l) => l.rev).length + customLists().filter((l) => l.rev).length;
  if (name === "Anime") return ANIME_QUIZZES.length + (ui.community || []).filter((l) => l.kind === "op").length;
  if (name === "Sıralama") return RANK_QUIZZES.length + (ui.community || []).filter((l) => l.kind === "rank").length;
  if (name === "Topluluk") return ui.community?.length || 0;
  if (name === "Senin") return mine.length;
  if (name === "Favoriler") return allLists().filter((l) => !l.daily && isFav(l.id)).length;
  return 0;
}
// Rafta her kategoriden sırayla birer quiz göster (hepsi Genel Kültür'le başlamasın)
function mixCats(list) {
  const groups = TCATS.map((c) => list.filter((t) => t.cat === c));
  const out = [];
  const most = Math.max(0, ...groups.map((g) => g.length));
  for (let i = 0; i < most; i++) for (const g of groups) if (g[i]) out.push(g[i]);
  return out;
}
export function triviaRail(comm) {
  const cats = TCATS.filter((c) => TRIVIA.some((t) => t.cat === c) || comm.some((t) => t.cat === c));
  return `<div class="hm-rail trivia">
    <div class="hm-railHead"><h3>Trivia</h3><button class="hm-more" data-tab="Trivia">Tümünü gör ${ic("chevron-right")}</button></div>
    <div class="catTiles">${cats
      .map((c) => {
        const n = TRIVIA.filter((t) => t.cat === c).length + comm.filter((t) => t.cat === c).length;
        const e = TRIVIA.find((t) => t.cat === c)?.emoji || "🧠";
        return `<button class="catTile" data-tab="Trivia" data-cat="${esc(c)}" style="--h:${TART[c]?.[0] ?? hue(c)}"><span>${e}</span><b>${esc(c)}</b><small>${n} quiz</small></button>`;
      })
      .join("")}</div>
    <div class="hm-track">${[...comm.slice(0, 4), ...mixCats(TRIVIA).slice(0, 24)].map((l, k) => qcard(l, k)).join("")}</div>
  </div>`;
}
export function rail(title, icon, inner, more, cls = "") {
  return `<div class="hm-rail ${cls}">
    <div class="hm-railHead"><h3>${esc(title)}</h3>${more ? `<button class="hm-more" data-tab="${esc(more)}">Tümünü gör ${ic("chevron-right")}</button>` : ""}</div>
    <div class="hm-track">${inner}</div>
  </div>`;
}
export function communityState() {
  if (ui.community === null) return `<div class="hm-track skTrack" aria-busy="true" aria-label="Topluluk quizleri yükleniyor">${skCards(5)}</div>`;
  if (ui.communityErr) return `<p class="hm-empty">Topluluk quizlerine şu an ulaşılamadı. Biraz sonra tekrar dene.</p>`;
  if (!ui.community.length) return `<a class="hm-empty cta" href="create/">${ic("plus")}<span><b>Henüz topluluk quizi yok.</b> İlkini sen oluştur!</span></a>`;
  return "";
}
export function qcard(l, k = 0) {
  // Bütün kartlar aynı düzende (müzik kartları gibi): kalp sol üstte, düzenle/gizle sağ üstte, oynanma kapağın altında,
  // ad kapağın altında. Trivia, anime, sıralama ve Sayı kartlarında kapak köşeli, şarkı kartlarında yuvarlaktır.
  const song = !l.kind && !l.anime && realPic(l.picture);
  return `<div class="qcard${l.genre === "Topluluk" ? " community" : ""}${song ? " song" : ""}${l.genre === "Topluluk" || l.genre === "Senin" ? " tools" : ""}" style="--i:${Math.min(k, 20)}">
    <button class="qcardBtn" data-list="${esc(l.id)}" aria-label="${esc(l.name)} quizini aç">
      <span class="qcardArt">${cover(l, "qcardImg", true)}${playsTag(l, "plays qcardPlays")}</span>
      <span class="qcardInfo"><b>${esc(l.name)}</b>${cardBy(l)}</span>
    </button>
    ${cardTools(l)}
    ${favBtn(l)}
  </div>`;
}
export function acard(l, k = 0, rev = false) {
  return `<button class="acard" data-list="${esc(l.id)}"${rev ? ' data-rev="1"' : ""} style="--i:${Math.min(k, 20)}" aria-label="${esc(l.name)} quizini aç">
    <span class="acardArt">${cover(l, "acardImg")}${playsTag(l, "plays acardPlays")}</span>
    <b>${esc(l.name)}</b>${cardBy(l)}
  </button>`;
}
// Şarkı quizleri (sanatçılar, karma listeler, topluluk ve kendi listelerin) her yerde yuvarlak, plak gibi dönen kartla;
// trivia, sıralama ve anime quizleri kare kartla gösterilir.
const isSong = (l) => !l.kind && !l.anime;
const scard = (l, k = 0) => `<div class="acardW">${acard(l, k)}${cardTools(l)}${favBtn(l)}</div>`;
export const card = (l, k = 0) => (isSong(l) ? scard(l, k) : qcard(l, k));
// Kartlar sade: yalnızca ad (soru sayısı, tür, rekor detay sayfasında). Topluluk quizlerinde yapanın adı kalır.
const cardBy = (l) => (l.genre === "Topluluk" && l.author ? `<small class="cardBy">${ic("user")}<bdi data-noi18n>${esc(l.author)}</bdi></small>` : "");
export function cardSub(l) {
  if (l.anime) return l.items?.length || l.n ? `Anime · ${num(l.items?.length || l.n)} soru` : "Anime trivia";
  if (l.kind === "num") return `Sayı · ${num(l.n)} öğe${numBest(l.numcat) ? ` · rekorun ${numBest(l.numcat)}` : ""}`;
  if (l.kind === "rank") return l.genre === "Topluluk" ? `${ic("user")}${esc(l.author)} · Sıralama` : `${esc(l.rcat || "Sıralama")} · ilk 5 şarkı`;
  if (l.kind === "op") return `${l.genre === "Topluluk" ? `${ic("user")}${esc(l.author)} · ` : ""}${l.items?.length || l.n ? `Anime opening · ${num(l.items?.length || l.n)}` : "Anime opening"}`;
  if (l.mix) return `${esc(l.genre)} · ${num(l.artists?.length)} sanatçı`;
  if (l.rev) return `${l.genre === "Topluluk" ? `${ic("user")}${esc(l.author)} · ` : ""}${ic("rewind")}Tersten · ${num(l.tracks?.length || l.n)} şarkı`;
  const n = l.kind === "trivia" ? `${num(l.items?.length || l.n)} soru` : `${num(l.tracks?.length || l.n)} şarkı`;
  if (l.genre === "Topluluk") return `${ic("user")}${esc(l.author)} · ${l.kind === "trivia" ? esc(l.cat) + " · " : ""}${n}`;
  if (l.kind === "trivia") return `Trivia · ${n}`;
  if (l.tracks?.length) return `${esc(l.genre)} · ${l.tracks.length} şarkı`;
  return esc(l.genre);
}
function cardTools(l) {
  const btn = (attr, icon, label) => `<button class="icon sm" ${attr}="${esc(l.id)}" aria-label="${esc(label)}" title="${esc(label)}">${ic(icon)}</button>`;
  if (l.genre === "Topluluk")
    return `<span class="cardTools">${l.mine ? btn("data-edit", "sliders-horizontal", "Düzenle (yayından kaldırma da orada)") : btn("data-hidequiz", "x", "Bu quizi gizle")}</span>`;
  if (l.genre === "Senin")
    return `<span class="cardTools">${l.tracks?.length || l.items?.length ? btn("data-edit", "sliders-horizontal", "Düzenle") : ""}${btn("data-unsave", "x", "Listeden kaldır")}</span>`;
  return "";
}
export function resultsHtml() {
  if (ui.searching) return `<div class="results">${skRows(3)}</div>`;
  if (!ui.results) return "";
  if (!ui.results.length) return `<div class="results"><p class="muted">Sonuç yok. Yazımı kontrol et.</p></div>`;
  return `<div class="results"><p class="muted">Doğru sanatçıyı seç:</p><div class="hits">${ui.results
    .map(
      (a, i) =>
        `<button class="hit" data-hit="${i}">${a.picture ? `<img src="${esc(a.picture)}" alt="" loading="lazy">` : `<span class="noart">${ic("mic-vocal")}</span>`}<b>${esc(a.name)}</b><small>${num(a.fans).toLocaleString("tr")} hayran</small></button>`,
    )
    .join("")}</div></div>`;
}
export const spinner = () => `<span class="spin" aria-hidden="true"></span>`;

// ---- oda ekranları ----
export function renderRoom() {
  if (mode.connecting || !view) {
    const long = Date.now() - mode.since > 15000;
    app.innerHTML = `<section class="center">
      <div class="pulse">${ic(mode.moving ? "crown" : "radio")}</div>
      <h1>${mode.moving ? "Kurucu değişiyor" : "Lobiye bağlanılıyor"}</h1>
      <p class="muted">Kod <b class="mono">${esc(mode.code)}</b> · ${mode.moving ? "Yeni kurucuya bağlanılıyor…" : "Kurucu aranıyor…"}</p>
      ${long ? `<p class="hint">Uzun sürüyorsa kodu kontrol et ve kurucunun sayfası açık mı sor. Bazı okul/iş ağları doğrudan bağlantıyı engelleyebilir.</p>` : ""}
      <button class="btn ghost" data-do="leave">Vazgeç</button>
    </section>`;
    setLastSig("");
    return;
  }
  const v = view;
  const sig = JSON.stringify({ ...v, now: 0, lost: mode.lost, vis: mode.vis, sel: lobSel && sheetCtx?.list?.id, pick });
  if (sig === lastSig) return paint();
  // Soru sürerken başkası cevaplayınca yalnızca küçük parçaları güncelle; düğmeleri baştan çizme
  // (aksi halde o an basılan şık kaybolabiliyor).
  const core = JSON.stringify({ ...v, now: 0, ready: 0, readyNeed: 0, lost: mode.lost, players: v.players.map((p) => ({ ...p, online: 0 })), question: v.question ? { ...v.question, answered: 0, votes: 0 } : null });
  // Sonuç / quiz arası ekranında yalnızca "Hazırım" diyenler değiştiyse: sayfayı (ve animasyonları) baştan çizme
  if (core === lastCore && (v.phase === "reveal" || v.phase === "ranking") && $("#readyBox")) {
    setLastSig(sig);
    $("#readyBox").outerHTML = readyHtml(v);
    return paint();
  }
  if (core === lastCore && v.phase === "question" && !v.question?.mine && $("#liveBoard")) {
    setLastSig(sig);
    $(".gEnd .mini").innerHTML = miniHtml(v);
    const lb = $("#liveBoard");
    if (lb && v.question) lb.outerHTML = liveBoardHtml(v, v.question, false);
    return paint();
  }
  setLastCore(core);
  // Yazılı cevap kutusundaki metni ve odağı koru.
  const typed = $("#guess")?.value || "";
  const focused = document.activeElement?.id === "guess";
  setLastSig(sig);
  const prevQ = app.dataset.q;
  // Oyun ekranı yeniden çizilirken sayfa kaymasın (soru → sonuç geçişi).
  const keepY = GAME.has(v.phase) && GAME.has(app.dataset.phase || "") ? scrollY : null;
  app.dataset.phase = v.phase;
  if (v.phase === "lobby") {
    const restore = keepInputs(["pickQ", "lobPw"]);
    const pbY = $("#pickBody")?.scrollTop || 0;
    app.innerHTML = lobbyHtml(v);
    restore();
    if (pbY && $("#pickBody")) $("#pickBody").scrollTop = pbY;
    if (lobSel && sheetCtx?.kind === "inline" && sheetCtx.tracks && $("#trackList")) drawTracks();
    keepVisible('.pickTabs [aria-selected="true"]');
  }
  else if (["preparing", "question", "reveal"].includes(v.phase)) { const before = boardPos(); app.innerHTML = gameHtml(v); boardFlip(before); }
  else app.innerHTML = rankingHtml(v);
  app.dataset.q = v.question?.id || "";
  if (keepY != null && Math.abs(scrollY - keepY) > 1) scrollTo(0, keepY);
  animateCounts();
  if (v.question?.url) prime(v.question.url);
  if (v.phase !== "question" || v.question?.mine) stopClip();
  if ($("#guess")) {
    $("#guess").value = prevQ === app.dataset.q ? typed : "";
    if (focused || (window.matchMedia("(pointer:fine)").matches && v.phase === "question")) $("#guess").focus();
  }
  paint();
}

const GAME = new Set(["preparing", "question", "reveal"]);
export const isHost = () => view && view.host === view.me;
export const playerMap = () => new Map(view.players.map((p) => [p.pid, p]));

export function miniHtml(v) {
  if (v.solo) return "";
  const q = v.question;
  const on = v.players.filter((p) => p.online);
  const MAX = 4;
  return on
    .slice(0, MAX)
    .map((p) => `<span class="dotAv ${q?.answered?.includes(p.pid) ? "done" : ""}" title="${esc(p.name)}">${avatar(p, "xs")}</span>`)
    .join("") + (on.length > MAX ? `<span class="dotMore">+${on.length - MAX}</span>` : "");
}

export function vchip(p, q, reveal, me) {
  const r = reveal ? q.reveal?.results?.[p.pid] : null;
  return `<span class="vchip ${p.pid === me ? "me" : ""}${r ? (r.correct ? " ok" : " no") : ""}" title="${esc(maskName(p.name))}${r ? ` · +${num(r.points)}` : ""}" aria-label="${esc(maskName(p.name))}">${avatar(p, "sm")}</span>`;
}

function lobbyHtml(v) {
  const host = isHost();
  const solo = v.solo;
  const vis = mode.vis || "private";
  const VIS = {
    private: [ic("lock"), "Özel", "Yalnızca bağlantıyı ya da kodu bilenler katılabilir."],
    public: [ic("globe"), "Herkese açık", "Ana sayfadaki “Açık lobiler” listesinde görünür; oyun başlayınca listeden düşer."],
    locked: [ic("lock"), "Şifreli", "Listede kilitli görünür; yalnızca şifreyi girenler katılabilir. Davet bağlantısı şifreyi de içerir."],
  };
  return `
  ${mode.lost ? `<div class="banner">${spinner()} Kurucunun bağlantısı koptu, geri dönmesi bekleniyor…</div>` : ""}
  <section class="lobby${solo ? " solo" : ""}">
    <div class="roomHead">
      <div>
        <span class="kicker">${solo ? "Solo oyun" : "Lobi"}</span>
        <h1>${solo ? "Hazır mısın?" : host ? "Arkadaşlarını çağır" : "Kurucu hazırlanıyor"}</h1>
      </div>
      <button class="btn ghost sm" data-do="leaveask">${ic("door-open")}Ayrıl</button>
    </div>
    ${
      solo
        ? ""
        : `<div class="invite">
      <div class="codeBox"><small>Lobi kodu</small><b class="mono">${esc(v.code)}</b></div>
      <div class="inviteBtns">
        <button class="btn primary" data-do="link">${ic("copy")}Davet bağlantısı</button>
        <button class="btn soft" data-do="code">Kodu kopyala</button>
      </div>
      ${host ? `<div class="pubRow">
        <div class="seg visSeg" role="radiogroup" aria-label="Lobi görünürlüğü">${Object.entries(VIS).map(([k, [icon, t]]) => `<button data-vis="${k}" aria-pressed="${vis === k}">${icon}${t}</button>`).join("")}</div>
        ${vis === "locked" ? `<form class="pwRow" id="pwSet" autocomplete="off">${ic("lock")}<input id="lobPw" maxlength="20" value="${esc(mode.pw || "")}" placeholder="Lobi şifresi" aria-label="Lobi şifresi"><button class="btn soft sm" type="submit">Kaydet</button></form>` : ""}
        <small class="muted">${VIS[vis][2]}</small></div>` : vis === "locked" ? "" : ""}
    </div>`
    }
    ${
      solo
        ? ""
        : `<aside class="players block">
      <div class="blockHead"><h2>Oyuncular</h2><span class="count">${num(v.players.length)}/${MAX_PLAYERS}</span></div>
      ${v.history?.length ? `<p class="standHead">Genel sıralama · ${v.history.length} quiz</p>` : ""}
      <ul class="${v.history?.length ? "standings" : ""}">${(v.history?.length ? [...v.players].sort((a, b) => num(b.score) - num(a.score)) : v.players)
        .map(
          (p, i) => `<li class="${p.online ? "" : "off"} ${p.pid === v.me ? "me" : ""}" style="--i:${i}"><span class="pAv">${avatar(p)}${v.history?.length ? `<span class="rank r${i + 1}">${i + 1}</span>` : ""}</span><span class="pInfo"><b title="${esc(p.name)}"><bdi data-noi18n>${esc(p.name)}</bdi>${p.pid === v.me ? " <small>(sen)</small>" : ""}</b>
          ${v.history?.length ? `<span class="pscore" data-count="${num(p.score)}">${num(p.score)}</span>` : ""}</span>
          ${p.pid === v.host ? `<span class="crown" title="Kurucu">${ic("crown")}</span>` : host ? `<span class="pBtns">${p.online ? `<button class="icon sm" data-promote="${esc(p.pid)}" aria-label="${esc(p.name)} kurucu olsun" title="Kurucu yap">${ic("crown")}</button>` : ""}<button class="icon sm" data-kick="${esc(p.pid)}" aria-label="${esc(p.name)} lobiden çıkar" title="Lobiden çıkar">${ic("x")}</button></span>` : ""}</li>`,
        )
        .join("")}</ul>
      ${v.players.length < 2 ? `<p class="hint">Bağlantıyı gönder; açan herkes buraya düşer.</p>` : ""}
    </aside>`
    }
    <div class="block queueBlock">
      <div class="blockHead"><h2>Quiz sırası${v.queue.length ? ` <small class="count">${v.queue.length}</small>` : ""}</h2></div>
      ${
        v.queue.length
          ? `<ol class="queue">${v.queue
              .map(
                (s, i) => `<li>
            ${cover(s, "qImg")}
            <span class="qInfo"><b>${esc(s.name)}</b><small>${s.kind === "num" ? `Sayı Quizi · en çok ${num(s.count)} soru · yanlış bilen elenir` : `${num(s.count)} soru · `}${s.kind === "num" ? "" : s.kind === "rank" || s.kind === "op" ? kindName(s.kind) : s.kind === "trivia" ? "Trivia" : `${s.reverse ? "Tersten · " : ""}${s.mode === "text" ? "Yazarak" : "Şıklı"} · ${lvl(s.clip, s.reverse)} (${num(s.clip)} sn)`}</small></span>
            ${
              host
                ? `<span class="qBtns">
              <button class="icon" data-move="${esc(s.id)}" data-dir="-1" ${i ? "" : "disabled"} aria-label="Yukarı">${ic("chevron-down", "up")}</button>
              <button class="icon" data-move="${esc(s.id)}" data-dir="1" ${i < v.queue.length - 1 ? "" : "disabled"} aria-label="Aşağı">${ic("chevron-down")}</button>
              <button class="icon" data-remove="${esc(s.id)}" aria-label="Kaldır">${ic("trash-2")}</button>
            </span>`
                : ""
            }
          </li>`,
              )
              .join("")}</ol>`
          : `<p class="emptyQueue">${ic("list-plus")}<span>${host ? "Aşağıdan bir quiz seç; sıraya eklenir." : "Kurucu henüz quiz eklemedi. Aşağıdan istediğin quizi öner."}</span></p>`
      }
    </div>
    ${solo ? "" : suggHtml(v, host)}
    ${host || (!solo && mode.role === "guest") ? lobPickHtml() : ""}
    ${historyHtml(v, host)}
    <div class="block settings">
      <div class="setRow"><span>Cevap süresi</span>
        <div class="seg" ${host ? "" : "aria-disabled=true"}>${[10, 15, 20, 30, 45]
          .map((n) => `<button data-secs="${n}" aria-pressed="${v.seconds === n}" ${host ? "" : "disabled"}>${n} sn</button>`)
          .join("")}</div>
      </div>
    </div>
  </section>
  <div class="dock">
    ${
      host
        ? `<button class="btn primary lg wide" data-do="start" ${v.queue.length ? "" : "disabled"}>${ic("play")}${v.queue.length ? "Oyunu başlat" : "Önce quiz ekle"}</button>`
        : `<p class="waiting">${spinner()} Kurucunun oyunu başlatması bekleniyor</p>`
    }
  </div>`;
}

