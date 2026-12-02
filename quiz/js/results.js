// Puan sıralaması tabloları (quiz detayında ve oyun sonunda), quiz sonu sıralama ekranı, rekor kaydı ve kutlama.
import { maskName } from "./badwords.js?v=6a18ca32";
import { LB_QUESTIONS, LB_TOP, claimMine, isMine, lbKey, loadBoard, myBest, peekBoard, submitScore, syncMine } from "./board.js?v=2eec0163";
import { $$, app, esc, ic, num, skRows, store } from "./ui.js?v=16ba48e1";
import { avatar, mode, pid, profile } from "./main.js?v=7a313133";
import { allLists, cover } from "./home.js?v=fa7628a2";
import { isHost, numBest, spinner } from "./cards.js?v=218c8359";
import { bests, kindName } from "./detail.js?v=45cf5566";
import { numRecord } from "./numquiz.js?v=9bb296aa";

// ---------- puan sıralaması: her quizde ilk 10 + (ilk 10'da değilse) kendi satırın ----------
export const TEN = "";
// Sıralaması olan quizler: hazır ve topluluk quizleri (kişisel listeler ve sanatçı sıralama quizleri hariç)
export const lbOf = (l) => (l?.kind === "num" ? lbKey("nq-" + l.numcat) : l && l.kind !== "rank" && l.genre !== "Senin" ? lbKey(l.id) : "");
// Sayı Quizi anahtarı "nq-<kategori>"; topluluk quizlerinin kimliği de "nq-<16 hane>-…" ile başlar, onlar seri değildir
export const isStreakKey = (key) => /^nq-(?![0-9a-f]{16}-)/.test(String(key));
// İlk 20 gösterilir. Oyuncu ilk 20'de değilse sırası "–" olarak, bu cihazdaki en iyi puanıyla en altta görünür.
function boardRows(rows, key) {
  const meAt = rows.findIndex(isMine);
  const best = myBest(key);
  const mine = meAt >= LB_TOP ? rows[meAt] : meAt < 0 && best > 0 ? { s: best, n: profile?.name || "Sen", a: profile?.avatar, k: profile?.color, p: profile?.photo, me: 1 } : null;
  if (!rows.length && !mine) return `<p class="lbEmpty">${ic("trophy")}<span>${isStreakKey(key) ? "Henüz kimse yok. Bir seri yap, ilk sen ol!" : "Henüz kimse yok. Puanlı modda bir oyun bitir, ilk sen ol!"}</span></p>`;
  const row = (r, i) =>
    `<li class="${r.me || isMine(r) ? "me" : ""}${i >= 0 && i < 3 ? ` t${i + 1}` : ""}" data-player="${esc(r.me ? "me" : r.pk)}" tabindex="0" role="link" aria-label="${esc(maskName(r.n))} profilini aç"><span class="lbN">${i >= 0 ? i + 1 : "–"}</span>${avatar({ avatar: r.a, color: r.k, photo: r.p }, "xs")}<b data-noi18n>${esc(maskName(r.n))}</b>${r.me || isMine(r) ? `<em>Sen</em>` : ""}<span class="lbS">${num(r.s)}${isStreakKey(key) ? "<small> seri</small>" : ""}</span></li>`;
  return `<ol class="lbList">${rows.slice(0, LB_TOP).map(row).join("")}${mine ? `<li class="lbGap" aria-hidden="true"><i></i><i></i><i></i></li>${row(mine, -1)}` : ""}</ol>`;
}
// note: güvenli HTML olmalı (yalnızca sayılar ve sabit metin)
export function boardHtml(key, { title = "Puan sıralaması", note = "" } = {}) {
  if (!key) return "";
  if (isStreakKey(key) && title === "Puan sıralaması") title = "En uzun seriler";
  const rows = peekBoard(key);
  loadBoard(key).then(() => {
    fillBoards(key);
    // sıralamadaki kendi satırım eski profilimle (ör. fotoğrafsız) kalmışsa güncelle
    if (profile) syncMine(key, profile).then((ch) => ch && fillBoards(key)).catch(() => {});
    // bu cihazdaki rekor sıralamada görünmüyorsa (ör. hesaba bağlanmadan önceki kimlikle yapılmışsa) şimdiki kimlikle yazılır
    if (profile) claimMine(key, profile).then((ch) => ch && fillBoards(key)).catch(() => {});
  }, () => fillBoards(key, true));
  return `<section class="lb" data-lb="${esc(key)}">
    <header class="lbHead"><h3>${ic("trophy")}<span>${esc(title)}</span></h3><small>İlk ${LB_TOP}</small></header>
    ${note ? `<p class="lbNote">${note}</p>` : ""}
    <div class="lbBody" aria-live="polite">${rows ? boardRows(rows, key) : skRows(5)}</div>
    <p class="lbRule">${isStreakKey(key) ? "Seri: hiç yanlış yapmadan art arda bilinen soru sayısı. Solo ve arkadaşlarla oynanan oyunların hepsi sayılır; herkesin en uzun serisi görünür." : "Yalnızca <b>Puanlı</b> modda oynanan oyunlar sıralamaya girer: 10 soru (quizde daha azı varsa hepsi), şarkı seçimi yok. Puan, cevap süresi ayarından bağımsız hesaplanır."}</p>
  </section>`;
}
export function fillBoards(key, failed = false) {
  const rows = peekBoard(key);
  for (const el of $$(".lb")) {
    if (el.dataset.lb !== key) continue;
    const body = el.querySelector(".lbBody");
    const html = rows ? boardRows(rows, key) : failed ? `<p class="lbEmpty">Sıralama şu an yüklenemedi.</p>` : null;
    if (html != null && body.innerHTML !== html) body.innerHTML = html;
  }
}
// Quiz bitince: 10 soruluk oyunsa sonucu (rekorsa) gönder, sıralamayı göster.
let lbDone = { sig: "", prev: 0 };
function lbResult(v, set) {
  const key = lbKey(set?.lid);
  if (!key || set.kind === "rank" || set.survival) return "";
  const me = v.players.find((p) => p.pid === v.me);
  if (set.kind === "num") {
    if (!me) return boardHtml(key);
    const sc = num(me.hits);
    const sig = v.code + ":" + set.id + ":" + me.pid;
    if (lbDone.sig !== sig) { lbDone = { sig, prev: Math.max(myBest(key), numBest(set.numcat)) }; numRecord(set.numcat, sc, me); }
    const prev = lbDone.prev;
    return boardHtml(key, { note: sc > prev ? `${ic("sparkles")}<span>${prev ? `Yeni rekor! Serin <b>${sc}</b> (önceki ${prev})` : `Serin <b>${sc}</b>`}</span>` : `<span>Serin <b>${sc}</b>${prev ? ` · rekorun <b>${prev}</b>` : ""}</span>` });
  }
  let note = "";
  const need = Math.min(LB_QUESTIONS, num(set.pool) || LB_QUESTIONS);
  if (!set.ranked) note = `<span>Serbest oyunlar sıralamaya girmez. Puan için quiz sayfasında <b>Puanlı</b> modu seç.</span>`;
  else if (num(set.count) !== need) note = `<span>Bazı şarkılar açılamadığı için bu oyun sıralamaya girmedi.</span>`;
  else if (me) {
    const sig = v.code + ":" + set.id + ":" + me.pid;
    const sc = num(me.lbr);
    if (lbDone.sig !== sig) {
      lbDone = { sig, prev: myBest(key) };
      if (sc > lbDone.prev) submitScore({ key, score: sc, correct: num(me.hits), name: me.name, avatar: me.avatar, color: me.color, photo: me.pid === pid ? profile?.photo || me.photo : me.photo }).then(() => fillBoards(key)).catch(() => {});
    }
    const prev = lbDone.prev;
    note = sc > prev
      ? `${ic("sparkles")}<span>${prev ? `Yeni rekor! Sıralama puanın <b>${sc}</b> (önceki ${prev})` : `Sıralama puanın <b>${sc}</b>`}</span>`
      : !sc && !prev
        ? `<span>Bu oyunda doğru cevap olmadığı için sıralamaya puan gitmedi. Bir tur daha?</span>`
        : `<span>Sıralama puanın <b>${sc}</b> · rekorun <b>${prev}</b></span>`;
  }
  return boardHtml(key, { title: "Quiz sıralaması", note });
}

// "Hazırım" düğmesi (çok oyunculu): sonuç ekranında herkes hazırsa sıradaki soru, quiz arasında
// bağlı oyuncuların yarısından fazlası hazırsa sıradaki quiz beklemeden başlar.
export function readyHtml(v) {
  const on = (v.ready || []).includes(v.me);
  const online = new Set(v.players.filter((p) => p.online).map((p) => p.pid));
  const ps = v.players.filter((p) => (v.ready || []).includes(p.pid) && online.has(p.pid));
  const need = num(v.readyNeed) || online.size;
  const quiz = v.phase === "ranking";
  const hostNext = quiz && isHost();
  const label = on ? "Hazırsın" : quiz ? "Hazırım" : "Hazırım, geçelim";
  const left = `<span class="rdLeft" id="${quiz ? "rankLeft3" : "autoLeft"}"></span>`;
  return `<div class="readyBox${hostNext ? " withNext" : ""}" id="readyBox">
    <button class="btn ${hostNext ? "soft" : "primary"} lg readyBtn${on ? " on" : ""}" data-do="ready" aria-pressed="${on}">${ic(on ? "check" : "zap")}<span>${label}</span>${hostNext ? "" : left}</button>
    <span class="rdInfo" title="${quiz ? "Yarıdan fazlası hazır olunca sıradaki quiz başlar" : "Herkes hazır olunca sıradaki soruya geçilir"}">${ps.length ? `<span class="rdAvs">${ps.slice(0, 5).map((p) => avatar(p, "xs")).join("")}</span>` : ""}<b>${num(ps.length)}/${need}</b><small>hazır</small></span>
  </div>`;
}

export function rankingHtml(v) {
  const final = v.phase === "done";
  const host = isHost();
  const set = v.queue[v.set];
  if (v.solo) {
    const ps = v.players;
    const maxQ = v.queue.slice(0, v.set + 1).reduce((s, x) => s + num(x.count), 0) * 100;
    const sc = num(ps[0]?.score);
    const rec = final ? saveBest(set, sc) : {};
    if (set?.survival) {
      const st = num(set.streak);
      return `<section class="ranking">
      <span class="kicker">${esc(set.name)} · Hayatta Kalma</span>
      <h1><span data-count="${st}">${st}</span> <small>soruluk seri</small></h1>
      <p class="muted">${rec.newStreak ? "Yeni rekor!" : rec.streak ? `Rekorun: ${num(rec.streak)}` : ""} ${st >= num(set.count) ? "Hepsini bildin, inanılmaz!" : st >= 10 ? "Çok iyi gidiyordun!" : "Bir daha dene, seriyi uzat."}</p>
      ${rec.newStreak && st > 2 ? confetti() : ""}
    </section>
    <div class="dock split"><button class="btn primary lg" data-do="again">${ic("rotate-ccw")}Tekrar dene</button><button class="btn ghost lg" data-do="leave">Ana sayfa</button></div>`;
    }
    return `<section class="ranking">
      <span class="kicker">${final ? "Oyun bitti" : esc(set?.name || "") + " bitti"}</span>
      <h1><span data-count="${sc}">${sc}</span> <small>/ ${num(maxQ)} puan</small></h1>
      ${rec.newScore ? `<p class="recNew">${ic("trophy")} Yeni rekor!</p>` : ""}
      <p class="muted">${sc >= maxQ * 0.7 ? (set?.kind === "trivia" ? "Bilgin sağlam!" : "Kulağın keskin!") : sc >= maxQ * 0.4 ? "Fena değil, bir tur daha?" : "Isınma turuydu sayalım."}</p>
      ${sc >= maxQ * 0.7 ? confetti() : ""}
      ${lbResult(v, set)}
    </section>
    <div class="dock split">${
      final
        ? `<button class="btn primary lg" data-do="again">${ic("shuffle")}Tekrar oyna</button><button class="btn ghost lg" data-do="leave">Ana sayfa</button>`
        : `<button class="btn primary lg wide" data-do="next">Sıradaki quiz: ${esc(v.queue[v.set + 1]?.name || "")} ${ic("chevron-right")}</button>`
    }</div>`;
  }
  // Bu quizin sıralaması: yalnızca bu quizde toplanan puan (round).
  const ps = [...v.players].sort((a, b) => num(b.round) - num(a.round));
  const podium = [ps[1], ps[0], ps[2]];
  const total = [...v.players].sort((a, b) => num(b.score) - num(a.score));
  const showTotal = (v.history?.length || 0) > 1;
  const next = final ? null : v.queue[v.set + 1];
  return `<section class="ranking">
    ${confetti()}
    <span class="kicker">${esc(set?.name || "Quiz")} bitti</span>
    <h1>Quiz sıralaması</h1>
    <div class="podium">${podium
      .map((p, i) =>
        p
          ? `<div class="pod p${[2, 1, 3][i]} ${p.pid === v.me ? "me" : ""}">${[2, 1, 3][i] === 1 ? `<span class="crownTop">${ic("crown")}</span>` : ""}${avatar(p, "lg")}<b data-noi18n>${esc(p.name)}</b><span data-count="${num(p.round)}">${num(p.round)}</span><div class="step">${[2, 1, 3][i]}</div></div>`
          : `<div class="pod empty"></div>`,
      )
      .join("")}</div>
    ${ps.length > 3 ? `<ol class="list">${ps.slice(3).map((p, i) => `<li class="${p.pid === v.me ? "me" : ""}" style="--i:${i}">${i + 4}. ${avatar(p, "sm")}<b data-noi18n>${esc(p.name)}</b><span>${num(p.round)}</span></li>`).join("")}</ol>` : ""}
    ${
      showTotal
        ? `<div class="totals"><h2>${ic("trophy")} Genel sıralama <small>${num(v.history.length)} quiz</small></h2><ol class="list">${total
            .map((p, i) => `<li class="${p.pid === v.me ? "me" : ""}" style="--i:${i}"><span class="rank r${i + 1}">${i + 1}</span>${avatar(p, "sm")}<b data-noi18n>${esc(p.name)}</b><span data-count="${num(p.score)}">${num(p.score)}</span></li>`)
            .join("")}</ol></div>`
        : ""
    }
    ${lbResult(v, set)}
    ${next ? `<div class="nextCard">${cover(next, "qImg")}<span class="qInfo"><small>Sıradaki quiz</small><b>${esc(next.name)}</b><small>${next.kind === "num" ? "Sayı Quizi" : `${num(next.count)} soru · ${next.kind === "trivia" ? "Trivia" : next.kind === "rank" || next.kind === "op" ? kindName(next.kind) : "Şarkı"}`}</small></span><span class="rankLeft" id="rankLeft2"></span></div>` : ""}
  </section>
  <div class="dock split">
    ${
      host
        ? final
          ? `<button class="btn primary lg" data-do="tolobby">${ic("users")}Herkesi lobiye döndür</button><button class="btn ghost lg" data-do="leaveask">${ic("door-open")}Lobiyi kapat</button>`
          : `${readyHtml(v)}<button class="btn primary lg wide nextQuiz" data-do="next"><span>Sıradaki quiz: ${esc(v.queue[v.set + 1]?.name || "")}</span><span class="rankLeft" id="rankLeft"></span>${ic("chevron-right")}</button>`
        : final
          ? `<p class="waiting">${spinner()} Kurucu lobiye dönünce yeni quizlerle devam edebilirsiniz</p><button class="btn ghost" data-do="leaveask">Ayrıl</button>`
          : readyHtml(v)
    }
  </div>`;
}

// Solo rekorlar (bu tarayıcıda): quiz adına göre en iyi puan ve en uzun hayatta kalma serisi
let savedFor = "";
function saveBest(set, score) {
  const l = allLists().find((x) => x.name === set?.name && (x.kind === "trivia") === (set?.kind === "trivia"));
  if (!l) return {};
  const all = bests();
  const b = { ...(all[l.id] || {}) };
  const key = mode?.code + ":" + set.id + ":" + (set.survival ? set.streak : score);
  if (savedFor === key) return { ...b, newScore: b.lastNew === "s", newStreak: b.lastNew === "k" };
  savedFor = key;
  b.lastNew = "";
  if (set.survival) {
    if (num(set.streak) > num(b.streak)) (b.streak = num(set.streak)), (b.lastNew = "k");
  } else if (score > num(b.score)) (b.score = score), (b.lastNew = "s");
  all[l.id] = b;
  store.set("jqBest", all);
  return { ...b, newScore: b.lastNew === "s", newStreak: b.lastNew === "k" };
}

export function confetti() {
  const colors = ["#ff5b3a", "#ffc23d", "#34d67f", "#5aa0ff", "#c78bff", "#ff8a5c"];
  let out = "";
  for (let i = 0; i < 46; i++)
    out += `<i style="--x:${(Math.random() * 100).toFixed(1)}%;--d:${(Math.random() * 1.6).toFixed(2)}s;--t:${(2.2 + Math.random() * 1.8).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--c:${colors[i % colors.length]}"></i>`;
  return `<div class="confetti" aria-hidden="true">${out}</div>`;
}

// Puanlar ekrana gelirken sıfırdan sayarak yükselir.
export function animateCounts(root = app) {
  if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.querySelectorAll("[data-count]").forEach((el) => {
    const to = num(el.dataset.count);
    if (!to || el.dataset.done) return;
    el.dataset.done = 1;
    const from = num(el.dataset.from);
    const t0 = performance.now() + (el.dataset.from ? 350 : 0), dur = 900;
    const step = (t) => {
      const k = Math.max(0, Math.min(1, (t - t0) / dur));
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

