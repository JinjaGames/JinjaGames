// Özel soru ekranları: Sayı Quizi (lobide), sıralama sorusu (sürükle-bırak) ve anime opening sorusu (YouTube oynatıcısı).
import { RANK_PTS } from "./engine.js?v=7fe207de";
import { NUMCATS, fmtNum } from "./numdata.js?v=3b722d65";
import { confetti } from "./results.js?v=5cc132d0";
import { sfx } from "./sfx.js?v=6879311b";
import { flagUrl } from "./trivia.js?v=407248e6";
import { $, esc, ic, num, toast } from "./ui.js?v=417ddc09";
import { hostNow, screen, view } from "./main.js?v=08faf711";
import { act } from "./tracking.js?v=65cb4762";
import { playerMap, vchip } from "./cards.js?v=bacbe7e7";
import { gainOf, volume } from "./audio.js?v=0e2b4afd";

// ---------- Sayı Quizi sorusu (lobide): iki taraf, büyük olanı seç ----------
export function numStage(v, q, reveal, cdHtml, set) {
  const pm = playerMap();
  const meP = pm.get(v.me);
  const out = meP?.out != null;
  const pair = q.pair || [];
  const win = reveal ? (num(pair[0]?.v) >= num(pair[1]?.v) ? 0 : 1) : -1;
  const hue0 = num(NUMCATS.find((c) => c.id === set.numcat)?.hue);
  const side = (x, i) => {
    const voters = Object.entries(q.votes || {}).filter(([, a]) => a === x.n).map(([p]) => pm.get(p)).filter(Boolean);
    const picked = q.mine?.answer === x.n;
    return `<button class="nqSide s${i} ${reveal ? (i === win ? "win" : "lose") : ""} ${picked ? "picked" : ""}" data-ans="${i}" ${reveal || q.mine || out ? "disabled" : ""} style="--h:${(hue0 + i * 40) % 360}">
      ${x.f ? `<img class="nqBg" src="${esc(flagUrl(x.f))}" alt="">` : `<span class="nqEmo">${esc(x.e || "❓")}</span>`}
      <span class="nqName">${esc(x.n)}</span>
      <span class="nqVal ${reveal ? "on" : ""}">${reveal ? esc(fmtNum(num(x.v), q.fmt)) : "?"}</span>
      ${voters.length ? `<span class="voters">${voters.slice(0, 6).map((p) => vchip(p, q, reveal, v.me)).join("")}${voters.length > 6 ? `<span class="vmore">+${voters.length - 6}</span>` : ""}</span>` : ""}
    </button>`;
  };
  const r = reveal ? q.reveal.results[v.me] : null;
  const verdict = !reveal || out && !r ? "" : r?.correct ? `<span class="verdict good">${ic("check")} +${num(r.points)}</span>` : r ? `<span class="verdict bad">${ic("x")} Elendin</span>` : `<span class="verdict">${ic("timer")} Süre doldu · elendin</span>`;
  return `<div class="tq nqm ${reveal ? "done" : ""}">${cdHtml}
    <h2 class="tqText">${esc(q.text)}</h2>
    ${out && !(reveal && r) ? `<p class="nqOutNote">${ic("eye")}${meP.out === 0 ? "Bu tura sonradan katıldın; bitince sen de oynarsın." : `Elendin · serin <b>${num(meP.hits)}</b>. Oyunu izliyorsun.`}</p>` : ""}
    <div class="nqBoard">${pair[0] ? side(pair[0], 0) : ""}<span class="nqVs">VS</span>${pair[1] ? side(pair[1], 1) : ""}</div>
    ${verdict ? `<div class="nqVerdict">${verdict}</div>` : ""}
  </div>`;
}

// ---------- Sıralama sorusu ----------
// 57M, 840K, 1B gibi küsuratsız kısa sayı
const shortNum = (n) => (n >= 1e9 ? `${Math.round(n / 1e9)}B` : n >= 1e6 ? `${Math.round(n / 1e6)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(Math.round(n)));
// Sıralar sabit yerlidir (boşluk kalabilir). Tıklayınca şarkı, en son konulan yerden sonraki ilk boşluğa
// (yoksa baştaki ilk boşluğa) gider; ilk şarkı 1. sıraya. Sürükle-bırak ile istenen sıraya da konur.
export const rk = { qid: "", picks: [], last: -1 };
export function rkPicks(q) {
  if (rk.qid !== q.id) Object.assign(rk, { qid: q.id, picks: Array(num(q.slots) || 5).fill(null), last: -1 });
  return rk.picks;
}
export const rkFilled = (q) => rkPicks(q).filter(Boolean).length;
export function rkPlace(q, song, at) {
  const p = rkPicks(q);
  const from = p.indexOf(song);
  if (at == null) {
    if (from >= 0) return;
    const n = p.length;
    for (let k = 1; k <= n; k++) { const i = (rk.last + k + n) % n; if (!p[i]) { at = i; break; } }
    if (at == null) return false;
  }
  // hedefte şarkı varsa: sürüklenen bir sıradan geliyorsa yer değiştirir, havuzdan geliyorsa havuza döner
  const prev = p[at];
  if (from >= 0) p[from] = prev && from !== at ? prev : null;
  p[at] = song;
  rk.last = at;
  return true;
}
export function rkRemove(q, i) {
  const p = rkPicks(q);
  if (!p[i]) return;
  p[i] = null;
}
export function rankStage(v, q, reveal, cdHtml) {
  const pic = q.picture ? `<img class="rkPic" src="${esc(q.picture)}" alt="" referrerpolicy="no-referrer">` : `<span class="rkPic noart">${ic("mic-vocal")}</span>`;
  return `<div class="rk ${reveal ? "done" : ""}">
    ${reveal ? "" : cdHtml}
    <div class="rkHead">${pic}<div><h2>${esc(q.artist || "")}</h2><p>${esc(q.text || "")}</p></div></div>
    <div id="rkBody">${rankBody(v, q, reveal)}</div>
  </div>`;
}
function rankBody(v, q, reveal) {
  const n = num(q.slots) || 5;
  if (reveal) {
    const r = q.reveal.results[v.me];
    const order = q.reveal.order || [];
    const mineA = Array.isArray(r?.answer) ? r.answer : [];
    // Her sıra için: senin koyduğun şarkı | işaret | o sıradaki doğru şarkı. Yakın olanlarda gerçek yeri de yazılır.
    const cnt = { ok: 0, near: 0, miss: 0 };
    const rows = order.map((t, i) => {
      const said = mineA[i];
      const m = r?.marks?.[i];
      const cls = m === 2 ? "ok" : m === 1 ? "near" : "miss";
      cnt[cls]++;
      const real = said ? order.indexOf(said) : -1;
      const pc = num(q.reveal.plays?.[i]);
      const mark = m === 2 ? ic("check") : m === 1 ? "~" : ic("x");
      const pts = m === 2 ? `+${RANK_PTS.exact}` : m === 1 ? `+${RANK_PTS.near}` : "0";
      const why = !said ? "Boş kaldı" : m === 2 ? "Doğru yerde" : m === 1 ? `İlk 5'te, aslında ${real + 1}. sırada` : "İlk 5'te değil";
      return `<li class="rkCmp ${cls}" style="--i:${i}">
        <b class="rkN">${i + 1}</b>
        <div class="rkMine"><small>Senin</small><span>${said ? esc(said) : "—"}</span><em>${why}</em></div>
        <i class="rkMark" aria-label="${why}">${mark}<small>${pts}</small></i>
        <div class="rkTrue"><small>Doğru</small><span>${esc(t)}</span>${pc ? `<em>${ic("headphones")}${shortNum(pc)} dinlenme</em>` : ""}</div>
      </li>`;
    }).join("");
    const legend = `<div class="rkLegend"><span class="ok">${ic("check")} ${cnt.ok} doğru yerde</span><span class="near">~ ${cnt.near} ilk 5'te ama yeri yanlış</span><span class="miss">${ic("x")} ${cnt.miss} kaçtı</span></div>`;
    const perfect = r?.correct;
    const verdict = !r ? `<span class="verdict">${ic("timer")} Süre doldu</span>` : perfect ? `<span class="verdict good big">${ic("trophy")} Tam isabet! +${num(r.points)}</span>` : num(r.points) > 0 ? `<span class="verdict mid">+${num(r.points)}</span>` : `<span class="verdict bad">${ic("x")} Hiçbiri tutmadı</span>`;
    return `<div class="rkVerdict">${verdict}</div>${r ? legend : ""}<ol class="rkList reveal cmp">${rows}</ol>${perfect ? confetti() : ""}`;
  }
  const mineA = Array.isArray(q.mine?.answer) ? q.mine.answer : null;
  const picks = mineA || rkPicks(q);
  let next = -1;
  if (!mineA) for (let k = 1; k <= n; k++) { const i = (rk.last + k + n) % n; if (!picks[i]) { next = i; break; } }
  const slots = Array.from({ length: n }, (_, i) => {
    const t = picks[i];
    return t
      ? `<li><button class="rkSlot full" data-rs="${i}" data-slot="${i}" ${mineA ? "disabled" : ""} aria-label="${i + 1}. sıradan çıkar"><b class="rkN">${i + 1}</b><span class="rkT">${esc(t)}</span>${mineA ? "" : `<i class="rkGrip" aria-hidden="true">⋮⋮</i><i class="rkX">${ic("x")}</i>`}</button></li>`
      : `<li><div class="rkSlot ${i === next ? "next" : ""}" data-slot="${i}"><b class="rkN">${i + 1}</b><span class="rkT">${i === next ? "Aşağıdan bir şarkı seç" : ""}</span></div></li>`;
  }).join("");
  const pool = mineA ? "" : `<div class="rkPool">${(q.options || []).map((o, i) => {
    const at = picks.indexOf(o);
    return `<button class="rkOpt ${at >= 0 ? "used" : ""}" data-rk="${i}" ${at >= 0 ? `aria-pressed="true"` : ""}>${at >= 0 ? `<b>${at + 1}</b>` : ""}${esc(o)}</button>`;
  }).join("")}</div>`;
  // Sıralar solda (telefonda üstte), şıklar sağda düzenli bir ızgarada; seçilen şık yerinde soluk kalır, numarasıyla.
  return `<div class="rkPlay"><ol class="rkList">${slots}</ol>${pool}</div>`;
}
export function rankAnswers(v, q, reveal) {
  if (reveal || q.mine) return q.mine && !reveal ? `<div class="locked">${ic("check")} Sıralaman kilitlendi</div>` : "";
  const n = num(q.slots) || 5, f = rkFilled(q), full = f >= n;
  return `<div class="rkDock"><button class="btn ghost" data-do="rkclear" ${f ? "" : "disabled"} aria-label="Temizle">${ic("rotate-ccw")}<span>Temizle</span></button><button class="btn primary lg" data-do="rkgo" id="rkGo" ${full ? "" : "disabled"}>${ic("check")}${full ? "Sıralamayı kilitle" : `${f}/${n} seçildi`}</button></div>`;
}
export function rankRedraw() {
  const q = view?.question;
  if (!q || q.kind !== "rank") return;
  const b = $("#rkBody");
  if (b) b.innerHTML = rankBody(view, q, false);
  const d = $(".rkDock");
  if (d) d.outerHTML = rankAnswers(view, q, false);
}

const drag = { el: null, song: "", from: -1, x: 0, y: 0, ghost: null, moved: false, over: null };
function rkCanDrag() {
  const q = view?.question;
  return screen === "room" && q?.kind === "rank" && view.phase === "question" && !q.mine && hostNow() >= q.start;
}
document.addEventListener("pointerdown", (e) => {
  if (e.button > 0 || !rkCanDrag()) return;
  const el = e.target.closest(".rkOpt, .rkSlot.full");
  if (!el) return;
  const q = view.question;
  const song = el.dataset.rk !== undefined ? q.options[Number(el.dataset.rk)] : rkPicks(q)[Number(el.dataset.rs)];
  if (!song) return;
  Object.assign(drag, { el, song, from: el.dataset.rs !== undefined ? Number(el.dataset.rs) : -1, x: e.clientX, y: e.clientY, moved: false, over: null, touch: e.pointerType === "touch", armed: e.pointerType !== "touch" });
  // dokunmatikte sayfa kaydırılabilsin diye sürükleme kısa basılı tutunca başlar
  clearTimeout(drag.hold);
  if (drag.touch) drag.hold = setTimeout(() => { if (drag.el === el) { drag.armed = true; el.classList.add("armed"); navigator.vibrate?.(15); } }, 220);
});
document.addEventListener("touchmove", (e) => { if (drag.el && drag.armed) e.preventDefault(); }, { passive: false });
document.addEventListener("pointermove", (e) => {
  if (!drag.el) return;
  if (!drag.moved) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (!drag.armed) { clearTimeout(drag.hold); drag.el = null; return; } // kaydırma
    drag.moved = true;
    drag.ghost = document.createElement("div");
    drag.ghost.className = "rkGhost";
    drag.ghost.textContent = drag.song;
    document.body.append(drag.ghost);
    drag.el.classList.add("dragging");
    document.body.classList.add("rkDragging");
  }
  e.preventDefault();
  drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%)`;
  const t = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-slot]");
  if (t !== drag.over) { drag.over?.classList.remove("over"); t?.classList.add("over"); drag.over = t; }
}, { passive: false });
function endDrag(e, cancel) {
  clearTimeout(drag.hold);
  if (!drag.el) return;
  const { moved, over, song, from } = drag;
  drag.ghost?.remove();
  drag.el.classList.remove("dragging", "armed");
  drag.over?.classList.remove("over");
  document.body.classList.remove("rkDragging");
  Object.assign(drag, { el: null, ghost: null, over: null });
  if (!moved || cancel || !rkCanDrag()) return;
  // sürükleme bitti: ardından gelen tıklama yok sayılsın
  drag.skipClick = performance.now();
  const q = view.question;
  if (over) { rkPlace(q, song, Number(over.dataset.slot)); sfx("pick"); }
  else if (from >= 0) { rkRemove(q, from); sfx("unpick"); }
  rankRedraw();
}
document.addEventListener("pointerup", (e) => endDrag(e, false));
document.addEventListener("pointercancel", (e) => endDrag(e, true));
document.addEventListener("click", (e) => {
  if (drag.skipClick && performance.now() - drag.skipClick < 400) { drag.skipClick = 0; e.stopPropagation(); e.preventDefault(); }
}, true);

// ---------- Anime opening sorusu (YouTube) ----------
const op = { qid: "", a: null, s: null };
export function opPicks(q) {
  if (op.qid !== q.id) Object.assign(op, { qid: q.id, a: null, s: null });
  return op;
}
export function opStage(v, q, reveal, cdHtml) {
  return `<div class="opq ${reveal ? "done" : ""}">
    ${reveal ? "" : cdHtml}
    <span class="tqNo">${ic("tv")} Opening ${num(v.index) + 1}</span>
    <div class="opScreen" id="ytSlot"></div>
    ${reveal ? `<div class="tqAns"><span class="tqAnsText"><small>Doğru cevap</small><b>${esc(q.reveal.title)}</b><small>${ic("music")} ${esc(q.reveal.song || "")}</small>${opVerdict(q.reveal.results[v.me])}</span></div>${ytToggleBtn()}` : q.mine ? `<p class="muted opPaused">${ic("pause")} Cevabın kilitlendi, şarkı durduruldu</p>` : `<button class="btn soft sm opTap" data-do="ytplay">${ic("volume-2")}Ses gelmiyor mu? Dokun</button>`}
  </div>`;
}
function opVerdict(r) {
  if (!r) return `<span class="verdict">${ic("timer")} Süre doldu</span>`;
  if (r.correct) return `<span class="verdict good">${ic("sparkles")} İkisi de doğru! +${num(r.points)}</span>`;
  if (r.partial) return `<span class="verdict mid">${r.hit?.anime ? "Anime doğru" : "Şarkı doğru"} · +${num(r.points)}</span>`;
  return `<span class="verdict bad">${ic("x")} Yanlış</span>`;
}
export function opAnswers(v, q, reveal) {
  const p = opPicks(q);
  const mineA = q.mine?.answer && typeof q.mine.answer === "object" ? q.mine.answer : null;
  const row = (opts, key, title, icon, right, picked) => `<div class="opRow"><h3>${title}</h3><div class="answers ${v.solo ? "" : "multi"}">${(opts || [])
    .map((o, i) => {
      const isRight = reveal && o === right;
      const isPicked = picked === o;
      const cls = isRight ? "right" : reveal && isPicked ? "wrong" : isPicked ? "picked" : "";
      return `<button class="ans ${cls}" data-${key}="${i}" ${reveal || mineA ? "disabled" : ""}><kbd>${key === "oa" ? "ABCD"[i] : "1234"[i]}</kbd><span class="ansText">${esc(o)}</span></button>`;
    })
    .join("")}</div></div>`;
  const myA = reveal ? q.reveal.results[v.me]?.answer : mineA;
  return `<div class="opAns">${row(q.options, "oa", "Anime", "tv", reveal ? q.reveal.title : null, myA?.anime ?? p.a)}${row(q.options2, "os", "Şarkı", "music", reveal ? q.reveal.song : null, myA?.song ?? p.s)}</div>`;
}
// YouTube oynatıcı: yeniden çizimlerde kesilmesin diye #app dışında, sabit konumda durur ve soru alanının üstüne hizalanır.
const YT_ORIGIN = "https://www.youtube-nocookie.com";
export const yt = { host: null, frame: null, qid: "", ready: false, live: false, playing: false, want: false, state: -1, paused: false, failed: false, hs: 0, chk: 0 };
function ytCmd(func, args = []) {
  try { yt.frame?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), YT_ORIGIN); } catch {}
}
function ytToggleBtn() {
  const on = yt.state === 1 && !yt.paused;
  return `<button class="btn soft sm opTap" data-do="yttoggle" id="ytTog">${on ? `${ic("pause")}Durdur` : `${ic("play")}Dinlemeye devam et`}</button>`;
}
// Oynatıcıyla el sıkışma: YouTube oynatıcısı hazır olduğunu bildirene kadar "dinliyorum" mesajı tekrarlanır;
// komutlar ancak bundan sonra gönderilir (önceden gönderilenler yutuluyordu: ses gelmiyor, ses ayarı etki etmiyordu).
addEventListener("message", (e) => {
  if (e.origin !== YT_ORIGIN || !yt.frame || e.source !== yt.frame.contentWindow) return;
  let d;
  try { d = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
  if (!d || typeof d !== "object") return;
  if (!yt.live) {
    // oynatıcı ilk kez cevap verdi: olayları dinlemeye kaydol, bekleyen oynatma isteğini (ses ayarıyla) yeniden gönder
    yt.live = yt.ready = true;
    clearInterval(yt.hs);
    for (const ev of ["onStateChange", "onError"]) ytCmd("addEventListener", [ev]);
    if (yt.want && !yt.paused) ytPlay();
  }
  const st = d.event === "onStateChange" ? d.info : d.event === "infoDelivery" ? d.info?.playerState : undefined;
  if (typeof st === "number" && st !== yt.state) ytState(st);
  if (d.event === "onError") ytFail();
});
export function ytState(s) {
  yt.state = s;
  yt.host?.classList.toggle("blocked", false);
  const b = $("#ytTog");
  if (b) b.outerHTML = ytToggleBtn();
}
// Video bu ülkede/gömülü oynatıcıda açılmıyorsa: tek başına oynarken soru geçilir, lobide uyarı gösterilir.
function ytFail() {
  if (yt.failed) return;
  yt.failed = true;
  yt.host?.classList.add("failed", "covered");
  const qid = yt.qid;
  if (view?.solo && view.phase === "question" && view.question?.id === qid)
    setTimeout(() => { if (view?.phase === "question" && view.question?.id === qid) { toast("Bu opening'in videosu açılamadı, sıradakine geçiliyor."); act({ type: "skip" }); } }, 1500);
}
function ytEnsure(q) {
  if (!yt.host) {
    yt.host = document.createElement("div");
    yt.host.className = "ytHost";
    yt.host.innerHTML = `<div class="ytCover"><span class="eq"><i></i><i></i><i></i><i></i><i></i></span><b class="ok">Dinle</b><small class="ok">Görüntü kapalı</small><b class="bad">Video açılamadı</b><small class="bad">Bu opening şu an oynatılamıyor</small></div>`;
    document.body.append(yt.host);
  }
  if (yt.qid === q.id) return;
  yt.frame?.remove();
  clearInterval(yt.hs);
  clearTimeout(yt.chk);
  Object.assign(yt, { qid: q.id, ready: false, live: false, playing: false, want: false, state: -1, paused: false, failed: false, autoPaused: false });
  yt.host.classList.remove("failed", "blocked");
  const f = document.createElement("iframe");
  f.title = "Anime opening";
  f.allow = "autoplay; encrypted-media";
  f.referrerPolicy = "strict-origin-when-cross-origin";
  f.src = `https://www.youtube-nocookie.com/embed/${q.yt}?enablejsapi=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&playsinline=1&rel=0&cc_load_policy=0&start=${num(q.ys)}&origin=${encodeURIComponent(location.origin)}`;
  f.addEventListener("load", () => {
    let n = 0;
    const hello = () => { try { f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), YT_ORIGIN); } catch {} };
    hello();
    clearInterval(yt.hs);
    yt.hs = setInterval(() => {
      if (yt.frame !== f || yt.live) return clearInterval(yt.hs);
      hello();
      // oynatıcı geç açılıyorsa komutları yine de dene; el sıkışma cevap gelene kadar sürer (gelince oynatma yeniden gönderilir)
      if (++n === 16 && !yt.ready) { yt.ready = true; if (yt.want) ytPlay(); }
      if (n > 240) clearInterval(yt.hs);
    }, 250);
  });
  yt.frame = f;
  yt.host.prepend(f);
}
export function ytVolume() {
  const g = gainOf(volume());
  // önce sesi aç, sonra seviyeyi ver: unMute eski seviyeyi geri yüklüyordu
  if (g === 0) ytCmd("mute");
  else { ytCmd("unMute"); ytCmd("setVolume", [Math.round(g * 100)]); }
}
export function ytPlay() {
  yt.want = true;
  yt.paused = false;
  if (!yt.ready) return;
  ytVolume();
  ytCmd("playVideo");
  yt.playing = true;
  // tarayıcı sesli otomatik oynatmayı engellediyse "dokun" düğmesi öne çıkar
  clearTimeout(yt.chk);
  const qid = yt.qid;
  yt.chk = setTimeout(() => { if (yt.qid === qid && yt.state !== 1 && !yt.failed && !yt.paused) yt.host?.classList.add("blocked"), $(".opTap")?.classList.add("pulse"); }, 2500);
}
export function ytPause() {
  yt.paused = true;
  clearTimeout(yt.chk);
  ytCmd("pauseVideo");
}
function ytStop() {
  if (!yt.host) return;
  yt.frame?.remove();
  clearInterval(yt.hs);
  clearTimeout(yt.chk);
  Object.assign(yt, { frame: null, qid: "", ready: false, live: false, playing: false, want: false, state: -1, paused: false, failed: false, autoPaused: false });
  yt.host.hidden = true;
}
export function ytPaint() {
  const q = view?.question;
  const slot = screen === "room" && q?.kind === "op" && ["question", "reveal"].includes(view.phase) ? $("#ytSlot") : null;
  if (!slot) return yt.qid && ytStop();
  ytEnsure(q);
  const r = slot.getBoundingClientRect();
  Object.assign(yt.host.style, { top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px` });
  yt.host.hidden = false;
  const pre = view.phase === "question" && hostNow() < q.start;
  yt.host.classList.toggle("covered", yt.failed || (view.phase === "question" && (!q.video || pre)));
  yt.host.classList.toggle("pre", pre);
  // soru sırasında başlık ve "diğer videolar" şeridi hep örtülü (cevabı ele vermesin)
  yt.host.classList.toggle("q", view.phase === "question");
  if (!pre && !yt.want) ytPlay();
  // cevap kilitlenince şarkı durur; çözümde istenirse devam ettirilir
  // (tek kişide cevap verince doğrudan çözüme geçilir: orada da bir kez durdurulur)
  const answered = view.phase === "question" ? !!q.mine : view.phase === "reveal" && !!q.reveal?.results?.[view.me]?.answer;
  if (answered && !yt.autoPaused) { yt.autoPaused = true; ytPause(); }
}
