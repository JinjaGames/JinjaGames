// Oyun sırasında canlı boyama (geri sayım, dinleme halkası, otomatik geçiş sayacı) ve oyundan yanlışlıkla çıkmayı önleme.
import { listen, player, playsUsed, prime, reversedClip } from "./audio.js?v=19509ff3";
import { cdn } from "./music.js?v=9d038163";
import { nq } from "./numquiz.js?v=95ae4ebb";
import { openPlayer, openProfilePage } from "./profile.js?v=6ea8de54";
import { sfx } from "./sfx.js?v=6879311b";
import { ytPaint } from "./stages.js?v=c802ecb2";
import { $, $$, sheet, store } from "./ui.js?v=e99683d4";
import { hostNow, mode, openList, render, screen, setHomeY, showHomeFromHistory, view } from "./main.js?v=2c166c28";
import { startPersona } from "./persona.js?v=4d8861e5";
import { openSheet, sheetCtx } from "./sheets.js?v=932ebefe";
import { spinner } from "./cards.js?v=378c42de";

// ---------- canlı boyama (zamanlayıcılar, dinleme halkası) ----------
export let autoPlayedFor = null;
export function paint() {
  // Quiz arası: sıradaki quize geri sayım (çok oyunculu)
  if (screen === "room" && view?.phase === "ranking" && view.rankAt) {
    const t = `${Math.max(0, Math.ceil((view.rankAt - hostNow()) / 1000))} sn`;
    for (const id of ["rankLeft", "rankLeft2", "rankLeft3"]) {
      const el = document.getElementById(id);
      if (el) el.textContent = t;
    }
    return;
  }
  if (screen !== "room" || !view?.question) return;
  const q = view.question;
  const now = hostNow();
  if (view.phase === "question") {
    const left = Math.max(0, q.end - now);
    const pre = now < q.start;
    const num = $("#timerNum");
    if (num) {
      num.textContent = pre ? "" : Math.ceil(left / 1000);
      $("#timerArc").style.strokeDashoffset = pre ? 0 : 100 - (left / (q.end - q.start)) * 100;
      $("#timer").classList.toggle("hurry", !pre && left < 5000);
    }
    const cd = $("#countdown");
    if (cd) {
      // ilk soruda önce quiz kartı görünür; sayı yalnızca son 3 saniyede çıkar
      // soru, geri sayım bitene kadar hiç görünmez; sayı yalnızca son 3 saniyede çıkar
      const cdOn = pre && q.start - now <= 3000;
      const s = cdOn ? String(Math.ceil((q.start - now) / 1000)) : "";
      cd.classList.toggle("on", pre);
      const n = $("#cdNum");
      const inN = $("#inNum");
      // giriş kartında sayı en baştan görünür (5, 4, 3…), boş halka beklenmez
      const sIn = pre ? String(Math.ceil((q.start - now) / 1000)) : "";
      if (inN && inN.textContent !== sIn) inN.textContent = sIn;
      if (n && n.textContent !== s) {
        if (s) sfx("tick");
        else if (n.textContent && !pre) sfx("go");
        n.textContent = s;
        cd.dataset.s = s;
        // Her yeni saniyede sayı ve dalga animasyonunu yeniden başlat
        cd.classList.remove("beat");
        void cd.offsetWidth;
        cd.classList.add("beat");
      }
      const arc = $("#cdArc");
      if (arc && pre) arc.style.strokeDashoffset = 100 - (((q.start - now) % 1000) / 1000) * 100;
    }
    if (pre && q.url && !q.mine && !player.playing && !player.loading) {
      if (q.reverse) { try { reversedClip(cdn(q.url), q.offset, q.clip).catch(() => {}); } catch {} }
      else prime(q.url);
    }
    const used = playsUsed(q.id);
    const disc = $("#disc");
    if (disc) {
      const can = !pre && left > 0 && used < 3 && !q.mine && !player.playing && !player.loading;
      disc.disabled = !can && !player.playing;
      disc.classList.toggle("on", player.playing && player.qid === q.id);
      disc.classList.toggle("tap", !!player.needTap && can && !used);
      $("#listenLabel").textContent = player.loading
        ? "Yükleniyor…"
        : player.playing
        ? "Çalıyor…"
        : q.mine
          ? "Cevap verildi"
          : pre
            ? "Hazırlan"
            : player.needTap && !used
            ? "Dinlemek için dokun"
            : used >= 3
              ? "Dinleme hakkın bitti"
              : used
                ? "Tekrar dinle"
                : "Kesiti dinle";
      $("#plays").innerHTML = [0, 1, 2].map((i) => `<i class="${i < 3 - used ? "on" : ""}"></i>`).join("");
      const arc = $("#clipArc");
      if (arc)
        arc.style.strokeDashoffset = player.playing
          ? 100 - Math.min(100, ((performance.now() - player.startedAt) / player.clip) * 100)
          : 100;
    }
    const outNow = q.kind === "num" && view.players.find((p) => p.pid === view.me)?.out != null;
    $$("[data-ans], #guessForm button, #guess").forEach((b) => (b.disabled = !!q.mine || pre || left <= 0 || outNow));
    // Soru açılır açılmaz ilk dinlemeyi otomatik başlat (tarayıcı izin verirse).
    if (!pre && autoPlayedFor !== q.id && !q.mine && store.get("jqAutoplay", true)) {
      autoPlayedFor = q.id;
      if (playsUsed(q.id) === 0) listen(true);
    }
  } else if (view.phase === "reveal") {
    const al = $("#autoLeft");
    if (al && q.autoAt) { const t = `${Math.max(0, Math.ceil((q.autoAt - now) / 1000))} sn`; if (al.textContent !== t) al.textContent = t; }
    const n = $("#nextBtn") || $("#autoInfo");
    if (n && q.autoAt) {
      const s = Math.max(0, Math.ceil((q.autoAt - now) / 1000));
      const label = n.id === "nextBtn" ? n.firstChild : null;
      if (label) label.textContent = `${view.index + 1 >= view.queue[view.set].count ? "Sonuçları gör" : "Sonraki soru"} · ${s} `;
      else n.innerHTML = `${spinner()} Sıradaki soru ${s} sn içinde`;
    }
  }
}
// telefonda sekme şeridi sona kaydırılınca sağdaki soluklaşma kalksın
document.addEventListener("scroll", (e) => {
  const t = e.target;
  if (t?.classList?.contains("hm-tabs") || t?.classList?.contains("subChips")) t.classList.toggle("atEnd", t.scrollLeft + t.clientWidth >= t.scrollWidth - 4);
}, true);
// ---------- oyundan yanlışlıkla çıkmayı önle ----------
const LEAVE_Q = "Quizden çıkmak istediğine emin misin? Bu oyundaki ilerlemen kaybolur.";
export function inGame() {
  if (screen === "number") return !!nq && nq.phase !== "over" && nq.streak > 0;
  return screen === "room" && !!view && ["preparing", "question", "reveal", "ranking"].includes(view.phase);
}
// Tarayıcının geri tuşu: oyun başlarken geçmişe bir adım eklenir; geri basılınca önce sorulur.
// Lobi ekranında da (oyun başlamadan) geri tuşu önce sorar; yoksa lobi sessizce kapanırdı.
const inLobby = () => screen === "room" && !!mode && mode.role !== "solo" && !inGame();
setInterval(() => {
  if ((inGame() || inLobby()) && !history.state?.jqGame) history.pushState({ jqGame: 1 }, "");
}, 500);
addEventListener("popstate", () => {
  if (screen === "number" && inGame()) {
    // geri tuşu: sayfada kal, onay panelini aç
    history.pushState({ jqGame: 1 }, "");
    if (!sheet.open) openSheet("numLeave");
    return;
  }
  if (inGame() || inLobby()) {
    // geri tuşu: sayfada kal, onay panelini aç
    history.pushState({ jqGame: 1 }, "");
    if (!sheet.open) openSheet("leave");
    return;
  }
  const st = history.state;
  if (st?.jqScreen === "detail" && st.id) {
    if (screen !== "detail" || String(sheetCtx.list?.id) !== st.id) {
      if (screen === "home") setHomeY(scrollY);
      openList(st.id, true, !!st.rev);
    }
    return;
  }
  if (st?.jqScreen === "profile") { if (screen !== "profile") openProfilePage(true); return; }
  if (st?.jqScreen === "player" && /^[0-9a-f]{64}$/.test(st.pk || "")) return openPlayer(st.pk, null, true);
  // ileri tuşu ana sayfadan bir kişilik testine dönerse o testin girişi açılır; test ekranındaysa olduğu yerde kalır
  if (st?.jqScreen === "persona" && st.id && screen !== "persona") return startPersona(st.id, true);
  if (st?.jqScreen === "number" || st?.jqScreen === "persona") return; // ileri tuşu: sayı quizi yeniden başlamasın, olduğu yerde kal
  if (screen !== "home" && !(screen === "room" && mode)) showHomeFromHistory();
});

// Boyama döngüsü main.js açılırken başlatılır (bu modül yüklenirken değil: oyun durumu henüz hazır olmaz)
export function startPaint() {
  (function loop() {
    paint();
    ytPaint();
    requestAnimationFrame(loop);
  })();
}
setInterval(() => {
  if (mode?.connecting && Date.now() - mode.since > 15000 && !$(".hint")) render();
}, 1000);

