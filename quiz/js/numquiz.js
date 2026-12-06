// Sayı Quizi (tek başına): "hangisi daha büyük?" serisi, rekorlar ve ekranı.
import { myBest, submitScore } from "./board.js?v=2eec0163";
import { NUMCATS, fmtNum, numChain } from "./numdata.js?v=3b722d65";
import { countPlay } from "./plays.js?v=1cb9ce5a";
import { animateCounts, confetti, fillBoards } from "./results.js?v=57314580";
import { sfx } from "./sfx.js?v=6879311b";
import { bump as statBump } from "./stats.js?v=07f89cd5";
import { flagUrl } from "./trivia.js?v=407248e6";
import { $$, app, esc, ic, num, store } from "./ui.js?v=e99683d4";
import { mode, profile, pushScreen, render, screen, setScreen } from "./main.js?v=11d11735";
import { addRecent, leaveRoom } from "./tracking.js?v=2110f90f";
import { guardLeave, inParty } from "./sheets.js?v=9b68ae06";
import { numBest } from "./cards.js?v=645617b6";

// ---------- Sayı Quizi: "hangisi daha büyük?" (solo, seri) ----------
// Bütün eşleşmeler oyun başında kurulur (numdata.js, numChain): aynı öğe iki kez gelmez, kazanan kalır. Öğeler
// bitince oyun kazanılır; zincirin uzunluğu o oyunun en uzun serisidir.
export let nq = null;
export function setNq(v) { return (nq = v); }
// Rekor: bu tarayıcıda saklanır ve "En uzun seriler" sıralamasına (board.js, nq-<kategori>) gönderilir.
export function numRecord(id, streak, who = profile) {
  const all = store.get("jqNumBest", {});
  const prev = num(all[id]);
  if (streak > prev) (all[id] = streak), store.set("jqNumBest", all);
  const key = "nq-" + id;
  if (streak > 0 && streak > myBest(key) && who)
    submitScore({ key, score: streak, correct: 0, name: who.name, avatar: who.avatar, color: who.color, photo: profile?.photo || who.photo || "" }).then(() => fillBoards(key)).catch(() => {});
  return streak > prev;
}
export function startNumber(id, ok = false) {
  const cat = NUMCATS.find((c) => c.id === id);
  if (!cat) return;
  if (inParty() && !ok) return guardLeave(() => startNumber(id, true));
  if (mode) leaveRoom(true);
  countPlay("num-" + cat.id);
  const chain = numChain(cat);
  nq = { cat, chain, at: 0, streak: 0, phase: "pick", pair: chain[0], pick: -1 };
  if (screen !== "number") pushScreen({ jqScreen: "number" });
  setScreen("number");
  render();
  scrollTo({ top: 0 });
}
function numSide(x, i) {
  const shown = nq.phase !== "pick" && (nq.phase !== "half" || i === nq.pick);
  const win = nq.phase === "done" || nq.phase === "over" || nq.phase === "won" ? (nq.pair[i].v >= nq.pair[1 - i].v ? "win" : "lose") : "";
  return `<button class="nqSide s${i} ${win} ${nq.pick === i ? "picked" : ""}" data-npick="${i}" ${nq.phase === "pick" ? "" : "disabled"} style="--h:${(nq.cat.hue + i * 40) % 360}">
    ${x.f ? `<img class="nqBg" src="${esc(flagUrl(x.f))}" alt="">` : `<span class="nqEmo">${x.e || nq.cat.emoji}</span>`}
    <span class="nqName">${esc(x.n)}</span>
    <span class="nqVal ${shown ? "on" : ""}" ${shown ? `data-val="${x.v}"` : ""}>${shown ? esc(fmtNum(x.v, nq.cat.fmt)) : "?"}</span>
    ${nq.phase === "pick" ? `<span class="nqTap">Seçmek için dokun</span>` : ""}
  </button>`;
}
export function renderNumber() {
  if (!nq) return (setScreen("home")), render();
  const best = numBest(nq.cat.id);
  const mid = nq.phase === "done" || nq.phase === "won" ? `<span class="nqVs ok">${nq.streak}</span>` : nq.phase === "over" ? `<span class="nqVs bad">${ic("x")}</span>` : `<span class="nqVs">VS</span>`;
  const end = nq.phase === "over" || nq.phase === "won";
  app.innerHTML = `<section class="nq">
    <div class="nqTop"><button class="icon" data-do="numExit" aria-label="Çık">${ic("x")}</button><span class="nqAsk"><small>${nq.cat.emoji} ${esc(nq.cat.name)}</small><b>${esc(nq.cat.ask)}</b></span><span class="nqStreak">Seri <b>${nq.streak}</b><small>${best ? `Rekor ${best} · ` : ""}en çok ${nq.chain.length}</small></span></div>
    <div class="nqBoard">${numSide(nq.pair[0], 0)}${mid}${numSide(nq.pair[1], 1)}</div>
    ${end ? `<div class="nqOver ${nq.phase}"><div><span class="kicker">${nq.phase === "won" ? "Hepsini bildin!" : "Oyun bitti"}</span><h2>Seri: ${nq.streak}</h2><p>${nq.phase === "won" ? "Bu kategoride çıkabilecek bütün öğeleri bitirdin; daha uzun seri yok. " : ""}${nq.newBest ? "Yeni rekor!" : best ? `Rekorun ${best}` : ""}</p><div class="nqBtns"><button class="btn primary lg" data-do="numAgain">${ic("rotate-ccw")}Tekrar oyna</button><button class="btn soft lg" data-do="numBoard">${ic("trophy")}Sıralama</button><button class="btn ghost lg" data-do="numExit">Kategoriler</button></div></div></div>` : ""}
  </section>`;
  animateCounts();
  $$(".nqVal.on").forEach((el) => countUp(el));
}
// Açılan değeri sıfırdan sayarak göster
function countUp(el) {
  if (el.dataset.done) return;
  el.dataset.done = 1;
  const v = Number(el.dataset.val), fmt = nq.cat.fmt, t0 = performance.now(), dur = fmt === "year" ? 500 : 700;
  if (fmt === "year") return;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = fmtNum(v * (1 - Math.pow(1 - k, 3)), fmt);
    if (k < 1 && el.isConnected) requestAnimationFrame(step);
    else el.textContent = fmtNum(v, fmt);
  };
  requestAnimationFrame(step);
}
export function numPick(i) {
  if (!nq || nq.phase !== "pick") return;
  nq.pick = i;
  nq.phase = "half";
  renderNumber();
  setTimeout(() => {
    if (!nq || nq.phase !== "half") return;
    const ok = nq.pair[i].v >= nq.pair[1 - i].v;
    if (ok) nq.streak++;
    const last = ok && nq.at + 1 >= nq.chain.length;
    nq.phase = !ok ? "over" : last ? "won" : "done";
    if (nq.phase !== "done") {
      nq.newBest = numRecord(nq.cat.id, nq.streak);
      statBump({ played: 1, numGames: 1, answered: nq.streak + (ok ? 0 : 1), correct: nq.streak });
      addRecent("num-" + nq.cat.id, nq.cat.name);
      if (last) { sfx("perfect"); confetti(); }
    }
    renderNumber();
    if (nq.phase === "done")
      setTimeout(() => {
        if (!nq || nq.phase !== "done") return;
        // kazanan tarafta kalır; yanına daha önce çıkmamış bir rakip gelir (zincirde hazır)
        nq.pair = nq.chain[++nq.at];
        nq.pick = -1;
        nq.phase = "pick";
        renderNumber();
      }, 1500);
  }, 850);
}

