// Lobi içinde quiz seçme, oyun ekranı (soru, şıklar, sonuç) ve canlı sıralama.
import { ansCountText, isHost, miniHtml, playerMap, resultsHtml, spinner, subsFor, vchip } from "./cards.js?v=dc8cff35";
import { ITEM_KINDS, fillTracks, kindName, modeChoice, optsHtml, pick, pickBodyHtml, pickTabs, pickTabsHtml } from "./detail.js?v=f6f60997";
import { fold } from "./music.js?v=9d038163";
import { sfxEnabled } from "./sfx.js?v=6879311b";
import { openSheet, setSheetCtx, sheetCtx } from "./sheets.js?v=21883eae";
import { numStage, opStage, rankAnswers, rankStage } from "./stages.js?v=fb4ac9e9";
import { flagUrl, shapeUrl } from "./trivia.js?v=407248e6";
import { readyHtml } from "./results.js?v=cfaefa96";
import { $, $$, esc, ic, lvl, num } from "./ui.js?v=246b23b9";
import { avatar, hostNow, mode, render, screen, setLastSig, view } from "./main.js?v=42bb0a09";
import { cover } from "./home.js?v=50f66bbb";

// ---------- lobide quiz seçme: ayrı pencere yok, lobinin içinde ----------
// Türler sekmeli; bir quize dokununca ayarları (soru sayısı, cevap türü…) seçim kutusunun hemen üstünde açılır.
export let lobSel = false;
export function setLobSel(v) { return (lobSel = v); }
export const inLobbyPick = () => screen === "room" && !!mode && mode.role !== "solo" && isHost() && view?.phase === "lobby";
export function lobPickHtml() {
  const tabs = pickTabs();
  if (!tabs.some((t) => t[0] === pick.tab)) Object.assign(pick, { tab: "Hepsi", cat: "" });
  const subs = subsFor(pick.tab);
  const music = pick.tab === "Müzik" || pick.tab === "Hepsi";
  const guest = mode?.role === "guest";
  return `<div class="block lobPick" id="lobPick">
    <div class="blockHead"><h2>${guest ? "Quiz öner" : "Quiz ekle"}</h2></div>
    ${guest ? `<p class="muted small pickHint">${ic("thumbs-up")}<span>Oynamak istediğin quize dokun; kurucuya ve herkese istek olarak gider. Başkasının isteğine dokunursan oy vermiş olursun.</span></p>` : ""}
    ${lobSelHtml()}
    <nav class="pickTabs" role="tablist" aria-label="Quiz türleri">${pickTabsHtml(tabs)}</nav>
    ${subs ? `<div class="seg chips subChips">${["", ...subs].map((c) => `<button data-psub="${esc(c)}" aria-pressed="${pick.cat === c}">${esc(c || "Hepsi")}</button>`).join("")}</div>` : ""}
    <form class="search" id="pickSearch" role="search" autocomplete="off">${ic("search")}<input id="pickQ" type="search" value="${esc(pick.q)}" placeholder="${pick.tab === "Hepsi" ? "Tüm quizlerde ara ya da sanatçı bul…" : music ? "Quiz ara ya da sanatçı bul…" : `${esc(pick.tab)} quizlerinde ara…`}" aria-label="Quiz ara">${music ? `<button class="btn soft" type="submit" title="Deezer'da sanatçı ara">Sanatçı bul</button>` : ""}</form>
    <div id="pickResults">${music ? resultsHtml() : ""}</div>
    <div id="pickBody">${pickBodyHtml()}</div>
  </div>`;
}
function lobSelHtml() {
  const l = sheetCtx?.kind === "inline" && lobSel ? sheetCtx.list : null;
  if (!l) return "";
  const ik = ITEM_KINDS.includes(l.kind);
  const n = ik ? num(l.items?.length) : num(sheetCtx.tracks?.length);
  return `<div class="lobSel" id="lobSel" data-g="${esc(sheetCtx.gmode || "normal")}">
    <div class="lobSelHead">${cover(l, "sImg")}<div><small class="kicker">${l.kind === "trivia" ? `Trivia · ${esc(l.cat || "")}` : ik ? kindName(l.kind) : esc(l.genre || "Şarkı quizi")}</small><b>${esc(l.name)}</b><small class="muted" id="trackCount">${ik ? (l.kind === "rank" ? "20 şık · 5 sıra" : `${n} ${l.kind === "op" ? "opening" : "soru"}`) : n ? `${n} şarkı` : `${spinner()} Şarkılar yükleniyor…`}</small></div><button class="icon sm" data-do="lobSelClose" aria-label="Vazgeç">${ic("x")}</button></div>
    ${modeChoice(l, true)}
    ${optsHtml(l)}
    <div class="lobSelFoot"><button class="btn ghost" data-do="lobSelClose">Vazgeç</button><button class="btn primary" data-do="enqueue" ${!ik && !n ? "disabled data-needtracks=1" : ""}>${ic("list-plus")}Sıraya ekle</button></div>
  </div>`;
}
// Quiz ayarlarını göster: lobideyken sayfanın içinde, değilse (kurucu ana sayfadan eklerken) pencerede.
export function showSetup(ctx) {
  if (!inLobbyPick()) return openSheet("setup", ctx);
  setSheetCtx({ ...ctx, kind: "inline" });
  lobSel = true;
  setLastSig("");
  render();
  $("#lobSel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const l = ctx.list;
  if (!ITEM_KINDS.includes(l.kind)) fillTracks(l, () => lobSel && sheetCtx?.list === l);
}
// Lobi yeniden çizilirken yazılmakta olan metin ve odak kaybolmasın
export function keepInputs(ids) {
  const keep = ids.map((id) => { const el = document.getElementById(id); return el && { id, v: el.value, f: document.activeElement === el, a: el.selectionStart, b: el.selectionEnd }; }).filter(Boolean);
  return () => {
    for (const k of keep) {
      const el = document.getElementById(k.id);
      if (!el) continue;
      el.value = k.v;
      if (k.f) { el.focus({ preventScroll: true }); try { el.setSelectionRange(k.a, k.b); } catch {} }
    }
  };
}

export function historyHtml(v, host) {
  if (v.solo || !v.history?.length) return "";
  const pm = playerMap();
  return `<div class="block history">
    <div class="blockHead"><h2>Oynanan quizler</h2>${host ? `<button class="btn ghost sm" data-do="reset">${ic("shuffle")}Puanları sıfırla</button>` : ""}</div>
    <ol class="hist">${[...v.history]
      .reverse()
      .map((h) => {
        const w = h.top?.[0];
        const wp = w && pm.get(w.pid);
        return `<li>${cover(h, "qImg")}<span class="qInfo"><b>${esc(h.name)}</b><small>${num(h.count)} soru${w ? ` · ${ic("crown")} <bdi data-noi18n>${esc(wp?.name || w.name)}</bdi> <em>${num(w.pts)}</em>` : ""}</small></span>
          ${host ? `<button class="btn soft sm" data-requeue="${esc(h.id)}">${ic("list-plus")}Tekrar ekle</button>` : ""}</li>`;
      })
      .join("")}</ol>
  </div>`;
}

// Trivia cevabını destekleyen görsel: bayrak, yüklenen görsel ya da büyük emoji
function tqVisual(r) {
  if (r.flag) return `<span class="tqVis flag"><img src="${esc(flagUrl(r.flag))}" alt=""></span>`;
  if (r.pic) return `<span class="tqVis pic"><img src="${esc(r.pic)}" alt=""></span>`;
  if (r.emo) return `<span class="tqVis emo">${esc(r.emo)}</span>`;
  return "";
}
// Yüklenemeyen cevap görseli (ör. bayrak servisi erişilemezse) boş kutu bırakmasın.
document.addEventListener("error", (e) => e.target?.closest?.(".tqVis")?.remove(), true);
export function gameHtml(v) {
  const q = v.question;
  const set = v.queue[v.set];
  const host = isHost();
  const pm = playerMap();
  const reveal = v.phase === "reveal";
  const meP = pm.get(v.me);
  const myRes = reveal ? q?.reveal?.results?.[v.me] : null;
  const myPts = meP ? num(v.solo ? meP.score : meP.round) : 0;
  const head = `<div class="gameBar">
      <span class="gq">${cover(set, "gImg")}<span><b>${esc(set.name)}</b><small>${set.kind === "num" ? `Soru ${num(v.index) + 1} · ${v.players.filter((p) => p.out == null).length} kişi oyunda` : `Soru ${num(v.index) + 1}/${num(set.count)}`} · ${set.kind === "rank" || set.kind === "op" || set.kind === "num" ? kindName(set.kind) : set.kind === "trivia" ? "Trivia" : `${set.reverse ? "Tersten · " : ""}${lvl(set.clip, set.reverse)} ${num(set.clip)} sn`}</small></span></span>
      <span class="gEnd">
        <span class="myScore ${myRes?.correct ? "up" : ""}" title="Bu quizdeki puanın"><b>${myPts}</b><small>puan</small>${myRes ? `<i class="plus ${myRes.correct ? "" : "zero"}">+${num(myRes.points)}</i>` : ""}</span>
        <button class="icon sm sfxBtn" data-do="sfx" aria-pressed="${sfxEnabled()}" aria-label="Ses efektleri ${sfxEnabled() ? "açık" : "kapalı"}" title="Ses efektleri">${ic(sfxEnabled() ? "volume-2" : "volume-x")}</button>
        <span class="mini">${miniHtml(v)}</span>
        <span class="timer ${reveal ? "gone" : ""}" ${reveal ? 'aria-hidden="true"' : 'id="timer"'}><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/><circle ${reveal ? "" : 'id="timerArc"'} cx="18" cy="18" r="16" pathLength="100"/></svg><b ${reveal ? "" : 'id="timerNum"'}></b></span>
      </span>
    </div>
    <div class="progress"><span style="width:${Math.min(100, ((num(v.index) + (reveal ? 1 : 0)) / Math.max(1, num(set.count))) * 100)}%"></span></div>`;
  if (v.phase === "preparing")
    return `<section class="game">${head}<div class="stage"><div class="pulse">${ic("headphones")}</div><h2>Sıradaki şarkı hazırlanıyor…</h2></div></section>`;

  const mine = q.mine;
  const trivia = q.kind === "trivia";
  // Geri sayım ilk çizimden itibaren açık olsun: şıklar bir an bile okunmasın.
  const pre0 = !reveal && q.start && hostNow() < q.start;
  const cdHtml = `<div class="countdown ${pre0 ? "on" : ""}" id="countdown" aria-hidden="true"><div class="cdRing"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/><circle class="cdArc" id="cdArc" cx="50" cy="50" r="46" pathLength="100"/></svg><b id="cdNum"></b><small>Başlıyor</small></div></div>`;
  const intro = num(v.index) === 0 && !reveal ? `<div class="introCard" aria-hidden="true"><div class="inArt">${cover(set, "inImg", true)}</div><span class="kicker">${kindName(set.kind)}${set.survival ? " · Hayatta Kalma" : ""}</span><h2>${esc(set.name)}</h2><p>${set.kind === "num" ? (v.players.filter((p) => p.out == null).length > 1 ? "Yanlış bilen elenir · son kalan kazanır" : "İlk yanlışta oyun biter · seriyi uzat") : set.kind === "rank" ? "İlk 5'i doğru sırala · tam isabete +300" : `${num(set.count)} ${set.kind === "trivia" ? "soru" : set.kind === "op" ? "opening" : "şarkı"} · ${set.survival ? "ilk yanlışta oyun biter" : "hızlı olan kazanır"}`}</p><b class="inNum" id="inNum"></b></div>` : "";
  let stage;
  if (q.kind === "num") stage = numStage(v, q, reveal, cdHtml, set);
  else if (q.kind === "rank") stage = rankStage(v, q, reveal, cdHtml);
  else if (q.kind === "op") stage = opStage(v, q, reveal, cdHtml);
  else if (trivia) {
    const r = reveal ? q.reveal.results[v.me] : null;
    const verdict = !reveal ? "" : r?.correct ? `<span class="verdict good">${ic("check")} +${num(r.points)}</span>` : r ? `<span class="verdict bad">${ic("x")} Yanlış</span>` : `<span class="verdict">${ic("timer")} Süre doldu</span>`;
    stage = `<div class="tq ${reveal ? "done" : ""}">
      <div class="countdown ${pre0 ? "on" : ""}" id="countdown" aria-hidden="true"><div class="cdRing"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/><circle class="cdArc" id="cdArc" cx="50" cy="50" r="46" pathLength="100"/></svg><b id="cdNum"></b><small>Başlıyor</small></div></div>
      <span class="tqNo">${ic("circle-help")} Soru ${num(v.index) + 1}</span>
      ${q.pic ? `<img class="tqPic${/^https:/.test(q.pic) ? " big" : ""}${/\/banner\//.test(q.pic) ? " wide" : ""}" src="${esc(q.pic)}" alt="" referrerpolicy="no-referrer">` : ""}
      ${q.qflag ? `<img class="tqPic qflag" src="${esc(flagUrl(q.qflag))}" alt="Bayrak" referrerpolicy="no-referrer">` : ""}
      ${q.qshape ? `<span class="tqShape"><img src="${esc(shapeUrl(q.qshape))}" alt="Ülkenin haritadaki şekli" referrerpolicy="no-referrer"></span>` : ""}
      <h2 class="tqText">${esc(q.text)}</h2>
      ${reveal ? `<div class="tqAns ${tqVisual(q.reveal) ? "hasVis" : ""}">${tqVisual(q.reveal)}<span class="tqAnsText"><small>Doğru cevap</small><b>${esc(q.reveal.title)}</b>${verdict}</span></div>` : `<div class="tqAns slot" aria-hidden="true"></div>`}
    </div>`;
  } else if (reveal) {
    const r = q.reveal.results[v.me];
    const verdict = r?.correct ? `<span class="verdict good">${ic("check")} +${num(r.points)}</span>` : r ? `<span class="verdict bad">${ic("x")} Yanlış</span>` : `<span class="verdict">${ic("timer")} Süre doldu</span>`;
    stage = `<div class="reveal">
      ${q.reveal.cover ? `<img class="art" src="${esc(q.reveal.cover)}" alt="">` : `<span class="art noart">${ic("disc-3")}</span>`}
      <div class="revealText">
        <small>Doğru cevap</small>
        <h2>${esc(q.reveal.title)}</h2>
        <p>${esc(q.reveal.artist)}${q.reveal.album && fold(q.reveal.album) !== fold(q.reveal.title) ? ` · ${esc(q.reveal.album)}` : ""}</p>
        <div class="revealActs">${verdict}<a class="btn yt sm" href="https://www.youtube.com/results?search_query=${encodeURIComponent(`${q.reveal.artist} ${q.reveal.title}`)}" target="_blank" rel="noopener noreferrer">${ic("circle-play")}YouTube'da aç</a></div>
      </div>
    </div>`;
  } else {
    stage = `<div class="stage">
      <div class="countdown ${pre0 ? "on" : ""}" id="countdown" aria-hidden="true"><div class="cdRing"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/><circle class="cdArc" id="cdArc" cx="50" cy="50" r="46" pathLength="100"/></svg><b id="cdNum"></b><small>Başlıyor</small></div></div>
      <button class="disc" data-do="listen" id="disc" aria-label="Kesiti dinle">
        <svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" pathLength="100"/><circle id="clipArc" cx="50" cy="50" r="47" pathLength="100"/></svg>
        <span class="eq"><i></i><i></i><i></i><i></i><i></i></span>
        <span class="discIcon">${ic("play")}</span>
      </button>
      <div class="listenInfo"><b id="listenLabel">Kesiti dinle</b><span class="plays" id="plays"></span></div>
    </div>`;
  }

  let answers = "";
  // Sıralama butonları (Temizle / Kilitle) ekranın altındaki sabit çubukta durur: telefonda kaydırmadan basılır.
  let rkDock = "";
  if (q.kind === "rank") { const a = rankAnswers(v, q, reveal); if (!reveal && !q.mine) rkDock = a; else answers = a; }
  else if (q.kind === "num") answers = "";
  else if (q.mode === "choice" || q.kind === "op") {
    answers = `<div class="answers ${v.solo ? "" : "multi"}">${q.options
      .map((o, i) => {
        const right = reveal && o === q.reveal.title;
        const picked = mine?.answer === o;
        const cls = right ? "right" : reveal && picked ? "wrong" : picked ? "picked" : "";
        const voters = Object.entries(q.votes)
          .filter(([, a]) => a === o)
          .map(([p]) => pm.get(p))
          .filter(Boolean);
        return `<button class="ans ${cls}" data-ans="${i}" ${reveal || mine ? "disabled" : ""}>
          <kbd>${"ABCD"[i] || i + 1}</kbd><span class="ansText">${esc(o)}</span>
          ${voters.length ? `<span class="voters">${voters.slice(0, 6).map((p) => vchip(p, q, reveal, v.me)).join("")}${voters.length > 6 ? `<span class="vmore">+${voters.length - 6}</span>` : ""}</span>` : ""}
        </button>`;
      })
      .join("")}</div>`;
  } else if (!reveal) {
    answers = mine
      ? `<div class="locked">${ic("check")} Cevabın: <b>${esc(mine.answer)}</b></div>`
      : `<form class="guess" id="guessForm" autocomplete="off"><input id="guess" maxlength="120" placeholder="Şarkının adını yaz…" aria-label="Şarkı adı" enterkeyhint="send"><button class="btn primary" type="submit">Gönder</button></form>`;
  } else {
    answers = `<div class="typed">${v.players
      .map((p) => {
        const r = q.reveal.results[p.pid];
        return r ? `<span class="${r.correct ? "right" : "wrong"}">${avatar(p, "xs")}<b data-noi18n>${esc(p.name)}</b><span class="said">${esc(r.answer)}</span><em>+${num(r.points)}</em></span>` : "";
      })
      .join("")}</div>`;
  }

  const foot = v.solo ? "" : liveBoardHtml(v, q, reveal);
  const answeredCount = q.answered.length;
  const online = v.players.filter((p) => p.online).length;
  const dock = reveal
    ? host && v.solo
      ? `<button class="btn primary lg wide" data-do="next" id="nextBtn">${v.index + 1 >= set.count ? "Sonuçları gör" : "Sonraki soru"} ${ic("chevron-right")}</button>`
      : v.solo ? `<p class="waiting" id="autoInfo">${spinner()} Sıradaki soru birazdan</p>` : readyHtml(v)
    : `<p class="waiting">${mine ? `${ic("check")} Cevabın kilitlendi · ` : ""}<span id="ansCount">${v.solo ? "" : ansCountText(v)}</span></p>`;
  return `${mode.lost ? `<div class="banner">${spinner()} Kurucunun bağlantısı koptu, bekleniyor…</div>` : ""}
    <section class="game ${reveal ? "isReveal" : ""}"${q.text ? ` data-qtr="${esc(q.text)}"` : ""}>${head}${stage}${answers}${foot}${intro}</section>
    <div class="dock split">${rkDock || dock}</div>`;
}

// ---------- canlı sıralama: soru sırasında da görünür, sonuçta yer değiştirme animasyonu ----------
// Soru sürerken sıra önceki toplamlara göredir (kim cevapladı işaretlenir); sonuç açılınca yeni toplamlara göre
// dizilir, satırlar eski yerlerinden kayarak yeni yerlerine gider, yükselen / düşen ok ile gösterilir.
// Sayı Quizi'nde kalanlar üstte, elenenler (en son elenen önde) altta ve soluk görünür.
const boardRank = { qid: "", qOrder: [], rq: "", moves: new Map() };
export function liveBoardHtml(v, q, reveal) {
  const set = v.queue[v.set];
  const nq = set?.kind === "num";
  const prev = boardRank.qid === q.id ? boardRank.qOrder : [];
  const pos = (p) => { const i = prev.indexOf(p.pid); return i < 0 ? 999 : i; };
  const state = (p) => (!nq || p.out == null ? 0 : p.out === 0 ? 2 : 1); // 0 oyunda, 1 elendi, 2 izliyor
  const rows = [...v.players].sort((a, b) => state(a) - state(b) || (nq && state(a) === 1 ? num(b.out) - num(a.out) : 0) || num(b.round) - num(a.round) || pos(a) - pos(b));
  const order = rows.map((p) => p.pid);
  if (!reveal) Object.assign(boardRank, { qid: q.id, qOrder: order });
  else if (boardRank.rq !== q.id) {
    boardRank.rq = q.id;
    boardRank.moves = new Map(order.map((pid, i) => { const o = boardRank.qid === q.id ? boardRank.qOrder.indexOf(pid) : -1; return [pid, o < 0 ? 0 : o - i]; }));
  }
  const top = Math.max(1, ...v.players.map((p) => num(p.round)));
  const alive = v.players.filter((p) => state(p) === 0).length, outN = v.players.filter((p) => state(p) === 1).length;
  const res = reveal ? q.reveal?.results || {} : {};
  return `<div class="block board live" id="liveBoard"><div class="blockHead"><h2>Sıralama</h2><small class="muted">${nq ? `${alive} kişi oyunda${outN ? ` · ${outN} elendi` : ""}` : reveal ? "Bu soru · Toplam" : `${num(q.answered?.length)}/${v.players.filter((p) => p.online).length} cevapladı`}</small></div>${rows
    .map((p, i) => {
      const r = res[p.pid];
      const gained = reveal ? num(r?.points) : 0;
      const before = num(p.round) - gained;
      const st = state(p);
      const mv = reveal ? boardRank.moves.get(p.pid) || 0 : 0;
      const pts = st === 2 ? `<span class="pts muted">İzliyor</span>`
        : reveal
          ? `<span class="pts ${gained > 0 ? "good" : ""}">${gained > 0 ? "+" + gained : r ? "0" : "—"}${gained > 0 ? `<small>${(num(r.ms) / 1000).toFixed(1)} sn</small>` : ""}</span>`
          : st === 1 ? `<span class="pts out">Elendi</span>`
          : q.answered?.includes(p.pid) ? `<span class="pts done" title="Cevapladı">${ic("check")}</span>` : `<span class="pts wait" title="Düşünüyor">${spinner()}</span>`;
      return `<div class="row liveRow ${p.pid === v.me ? "me" : ""}${st === 1 ? " out" : ""}${st === 2 ? " watch" : ""}${p.online ? "" : " off"}" data-pid="${esc(p.pid)}">
        <span class="lrN">${i + 1}</span>${avatar(p, "sm")}<span class="rowName"><b data-noi18n>${esc(p.name)}</b>
        <span class="meter"><span style="width:${Math.max(2, (before / top) * 100)}%"></span>${gained > 0 ? `<span class="gain" style="left:${(before / top) * 100}%;width:${(gained / top) * 100}%"></span>` : ""}</span></span>
        ${pts}<b class="tot"${gained > 0 ? ` data-count="${num(p.round)}" data-from="${before}"` : ""}>${gained > 0 ? before : num(p.round)}</b>
        ${mv ? `<span class="mv ${mv > 0 ? "up" : "down"}" title="${mv > 0 ? `${mv} sıra yükseldi` : `${-mv} sıra düştü`}">${ic("chevron-down")}${Math.abs(mv)}</span>` : ""}
      </div>`;
    })
    .join("")}</div>`;
}
// Satırları eski yerlerinden yeni yerlerine kaydır (FLIP)
// (konumlar tablonun kendi üstüne göre ölçülür: soru → sonuç geçişinde üstteki alan büyüyüp küçülse de yalnızca sırası değişen satır kayar)
const boardTop = () => $("#liveBoard")?.getBoundingClientRect().top || 0;
export const boardPos = () => { const t = boardTop(); return new Map($$("#liveBoard .liveRow").map((r) => [r.dataset.pid, r.getBoundingClientRect().top - t])); };
export function boardFlip(before) {
  if (!before.size || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = boardTop();
  for (const r of $$("#liveBoard .liveRow")) {
    const o = before.get(r.dataset.pid);
    if (o == null) continue;
    const dy = o - (r.getBoundingClientRect().top - t);
    if (Math.abs(dy) < 12) continue; // yalnızca sırası değişen satır (satır boyu ~50 px)
    r.classList.add("moving");
    r.animate([{ transform: `translateY(${dy}px)` }, { transform: `translateY(${dy}px)`, offset: 0.35 }, { transform: "none" }], { duration: 1300, easing: "cubic-bezier(.2,.8,.2,1)" }).finished.then(() => r.classList.remove("moving"), () => {});
  }
}

