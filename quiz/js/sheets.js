// Alt pencereler (sheet): ayarlar, onaylar, quiz düzenleme/kaldırma, lobiden ayrılma, ilk açılıştaki ad penceresi.
import { isHost, numBest } from "./cards.js?v=2a8a443d";
import { fetchCommunity, hiddenList, hideQuiz, loadFull, removeQuiz } from "./community.js?v=e3e2da7c";
import { dailyLabel, dailyResult } from "./daily.js?v=f077d9fe";
import { drawPick, pickerSheet, setupSheet } from "./detail.js?v=890d171f";
import { inGame } from "./live.js?v=b9c5f60b";
import { cdn, removeCustom } from "./music.js?v=9d038163";
import { randomName } from "./names.js?v=cd76f969";
import { nq } from "./numquiz.js?v=285a0a4a";
import { profileSheet } from "./profile.js?v=5ca7dac8";
import { lobbyElsewhere } from "./tabs.js?v=cf76c530";
import { cleanItems } from "./trivia.js?v=407248e6";
import { $, AVATAR_ICONS, COLORS, esc, fail, ic, num, sheet, sheetBody, store, toast, ui } from "./ui.js?v=246b23b9";
import { BASE, avatar, mode, profile, render, screen, setLastSig, setProfile, topbar, view } from "./main.js?v=490afe12";
import { lobbyAnnounce, persist, startGuest, startHost, transferHost } from "./session.js?v=98fb951e";
import { act, hostAlone } from "./tracking.js?v=1185640c";
import { allLists, bgRender, cover, daily, renderHome } from "./home.js?v=fd39cedd";

// ---------- alt sayfalar (sheet) ----------
export let sheetCtx = {};
export function setSheetCtx(v) { return (sheetCtx = v); }
// Quiz sayfasının durumu (seçilen quiz, şarkılar, mod) de sheetCtx'te durur. Sayfanın üstüne bir pencere açılınca
// saklanır, pencere kapanınca geri gelir; yoksa sayfa yarım kalırdı (ör. şarkı listesi hiç yüklenmez, BAŞLA kapalı kalır).
let detailCtx = null;
export function openSheet(kind, ctx = {}) {
  if (screen === "detail" && sheetCtx?.list && !sheetCtx.kind) detailCtx = sheetCtx;
  sheetCtx = { kind, ...ctx };
  sheet.dataset.kind = kind;
  if (kind === "profile") profileSheet();
  if (kind === "picker") pickerSheet();
  if (kind === "setup") setupSheet();
  if (kind === "rmConfirm") rmSheet();
  if (kind === "hidden") {
    const list = hiddenList();
    sheetBody.innerHTML = `<div class="sheetHead"><h2>Gizlenen quizler</h2><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">Bunlar yalnızca sana gösterilmiyor. Yanlışlıkla gizlediysen geri açabilirsin.</p>
      ${list.length ? `<ol class="hidList">${list.map((x) => `<li>${ic("eye-off")}<span><b>${esc(x.name || "Adsız quiz")}</b>${x.author ? `<small>${esc(x.author)}</small>` : ""}</span><button class="btn soft sm" data-unhide="${esc(x.id)}">${ic("eye")}Geri göster</button></li>`).join("")}</ol>` : `<p class="muted">Gizlenen quiz yok.</p>`}`;
  }
  if (kind === "switch") {
    const host = mode?.role === "host";
    const others = host && !hostAlone();
    sheetBody.innerHTML = `<div class="sheetHead"><h2>Lobiden ayrılsın mı?</h2><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">${host ? (others ? "Şu an bir lobinin kurucususun. Devam edersen lobi herkes için kapanır." : "Şu an açık bir lobin var. Devam edersen lobi kapanır.") : "Şu an bir lobidesin. Devam edersen lobiden ayrılırsın; puanın lobide kalır."}</p>
      <div class="sheetFoot"><button class="btn ghost" data-close autofocus>Vazgeç</button><button class="btn danger" data-do="switchGo">${ic("door-open")}Ayrıl ve devam et</button></div>`;
  }
  if (kind === "dailyAns") {
    // Günün quizinin cevap anahtarı: yalnızca o gün quizi bitirenlere (yarın yeni sorular gelir)
    const d = daily();
    const res = dailyResult(d.daily);
    if (!res) return closeSheet();
    const qa = Array.isArray(res.qa) && res.qa.some(Boolean) ? res.qa : null;
    const rows = qa ? qa.filter(Boolean) : d.items.map((it) => ({ q: it.q, a: it.a[0], m: "", ok: null }));
    sheetBody.innerHTML = `<div class="sheetHead"><div><small class="kicker">Günün quizi · ${esc(dailyLabel(d.daily))}</small><h2>Bugünün cevapları</h2></div><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">${qa ? `${num(res.hits)}/${rows.length} doğru · ${num(res.pts)} puan` : "Doğru cevaplar (bu oyundaki kendi cevapların kaydedilmemiş)."}</p>
      <ol class="dlyAns">${rows.map((r, i) => `<li class="${r.ok === true ? "ok" : r.ok === false ? "no" : ""}"><span class="dlyAnsN">${i + 1}</span><div><p>${esc(r.q)}</p><b>${ic("check")}${esc(r.a)}</b>${r.ok === false ? `<small>Senin cevabın: ${r.m ? esc(r.m) : "cevap vermedin"}</small>` : ""}</div></li>`).join("")}</ol>`;
  }
  if (kind === "visAsk") {
    sheetBody.innerHTML = `<div class="sheetHead"><h2>Lobi herkese açılsın mı?</h2><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">Lobin ana sayfadaki “Açık lobiler” listesinde görünür; kodu bilmeyen herkes de katılabilir. Oyun başlayınca listeden düşer, istediğin zaman yeniden özel yapabilirsin.</p>
      <div class="sheetFoot"><button class="btn ghost" data-close autofocus>Vazgeç</button><button class="btn primary" data-do="visGo">${ic("globe")}Herkese aç</button></div>`;
  }
  if (kind === "resetAsk") {
    sheetBody.innerHTML = `<div class="sheetHead"><h2>Puanlar sıfırlansın mı?</h2><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">Herkesin genel puanı ve oynanan quizler listesi temizlenir. Bu işlem geri alınamaz.</p>
      <div class="sheetFoot"><button class="btn ghost" data-close autofocus>Vazgeç</button><button class="btn danger" data-do="resetGo">${ic("shuffle")}Sıfırla</button></div>`;
  }
  if (kind === "elsewhere") {
    // Aynı tarayıcının başka bir sekmesinde lobi açık: ikinci lobi yok; istenirse lobi bu sekmeye taşınır
    const o = lobbyElsewhere();
    if (!o) { closeSheet(); return sheetCtx.code ? startGuest(sheetCtx.code, { pw: sheetCtx.pw || "" }) : startHost(); }
    const same = sheetCtx.code && sheetCtx.code === o.code;
    sheetBody.innerHTML = `<div class="sheetHead"><h2>Başka bir sekmede lobidesin</h2><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">Bu tarayıcıda açık başka bir sekmede <b class="code" data-noi18n>${esc(o.code)}</b> lobisinde ${o.role === "host" ? "kurucusun" : "oyuncusun"}. ${same ? "Aynı lobiye ikinci kez katılamazsın;" : "Aynı anda iki lobide olamazsın;"} lobiyi bu sekmeye taşıyabilirsin. Öbür sekme lobiden çıkar, puanın ve sıran korunur.</p>
      <div class="sheetFoot"><button class="btn ghost" data-close autofocus>Vazgeç</button><button class="btn primary" data-do="takeTab">${ic("log-in")}Lobiyi bu sekmeye al</button></div>`;
  }
  if (kind === "numLeave") {
    const n = num(nq?.streak);
    sheetBody.innerHTML = `<div class="sheetHead"><h2>Sayı Quizinden çıkılsın mı?</h2><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">${n ? `${n} soruluk serin burada biter.` : "Bu oyun burada biter."}${numBest(nq?.cat?.id) ? ` Rekorun ${numBest(nq.cat.id)}.` : ""}</p>
      <div class="sheetFoot"><button class="btn ghost" data-close autofocus>Vazgeç</button><button class="btn danger" data-do="numLeave">${ic("door-open")}Çık</button></div>`;
  }
  if (kind === "leave") {
    const solo = mode?.role === "solo" || view?.solo;
    const playing = inGame();
    const text = solo
      ? "Bu oyundaki ilerlemen kaybolur."
      : isHost()
      ? hostAlone() ? "Lobide başka kimse yok; ayrılırsan lobi kapanır." : "Kurucu sensin; ayrılırsan lobi herkes için kapanır."
      : playing ? "Bu oyundaki ilerlemen kaybolur. Puanın lobide kalır, kodla geri dönebilirsin." : "Puanın bu lobide kalır, kodla geri dönebilirsin.";
    sheetBody.innerHTML = `<div class="sheetHead"><h2>${solo ? "Quizden çıkılsın mı?" : "Lobiden ayrılsın mı?"}</h2><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">${text}</p>
      <div class="sheetFoot"><button class="btn ghost" data-close autofocus>Vazgeç</button><button class="btn danger" data-do="leave">${ic("door-open")}${solo ? "Çık" : "Ayrıl"}</button></div>`;
  }
  if (!sheet.open) sheet.showModal();
}
// Düzenle: topluluk quizinin içeriği oluşturma sayfasına buradan verilir; sayfa rölelerden yeniden toplamayı
// beklemeden (eskiden ~6 sn boş "ne oluşturmak istersin" ekranı görünüyordu) hemen quizle açılır.
export async function editQuiz(id) {
  id = String(id || "");
  if (!id) return;
  const l = allLists().find((x) => String(x.id) === id);
  if (l?.genre === "Topluluk" && l.mine) {
    if (l.full === false) {
      document.body.classList.add("loadingQuiz");
      try { await loadFull(l); } catch (e) { return fail(e); } finally { document.body.classList.remove("loadingQuiz"); }
    }
    const { id: qid, d, pubkey, at, kind, name, desc, author, tracks, items, rev, cat, emoji, artist, artistId, picture } = l;
    try { sessionStorage.setItem("jqEdit", JSON.stringify({ id: qid, d, pubkey, at, kind, name, desc, author, tracks, items, rev, cat, emoji, artist, artistId, picture })); } catch {}
  }
  location.href = BASE + "create/?edit=" + encodeURIComponent(id);
}
export function setVis(v) {
  if (mode?.role !== "host") return;
  mode.vis = ["public", "locked"].includes(v) ? v : "private";
  if (mode.vis === "locked" && !mode.pw) mode.pw = String(Math.floor(1000 + Math.random() * 9000));
  persist();
  setLastSig("");
  if (mode.vis === "public") toast("Lobin artık ana sayfadaki “Açık lobiler”de görünüyor.");
  if (mode.vis === "locked") toast(`Lobin listede kilitli görünüyor. Şifre: ${mode.pw} (değiştirebilirsin)`);
  if (mode.vis === "private") toast("Lobin artık özel: yalnızca kodu ya da bağlantıyı bilenler katılabilir.");
  lobbyAnnounce(true);
  render();
}
// Onay paneli: quiz gizleme, listeden kaldırma, yayından kaldırma
function rmSheet() {
  const { act, id } = sheetCtx;
  if (act === "promote") {
    const p = view?.players?.find((x) => x.pid === id);
    if (!p) return closeSheet();
    sheetBody.innerHTML = `<div class="sheetHead rmHead">${avatar(p, "lg")}<div><small class="kicker" data-noi18n>${esc(p.name)}</small><h2>Kurucu yapılsın mı?</h2></div><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">Lobiyi artık o yönetir: quiz ekler, oyunu başlatır. Sen oyuncu olarak lobide kalırsın; quiz sırası, puanlar ve sohbet olduğu gibi sürer.</p>
      <div class="sheetFoot"><button class="btn ghost" data-close autofocus>Vazgeç</button><button class="btn primary" data-do="rmConfirm">${ic("crown")}Kurucu yap</button></div>`;
    return;
  }
  if (act === "kick") {
    const p = view?.players?.find((x) => x.pid === id);
    if (!p) return closeSheet();
    sheetBody.innerHTML = `<div class="sheetHead rmHead">${avatar(p, "lg")}<div><small class="kicker" data-noi18n>${esc(p.name)}</small><h2>Lobiden çıkarılsın mı?</h2></div><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
      <p class="muted">Bu oyuncu lobiden çıkarılır. İstersen davet bağlantısıyla yeniden katılabilir.</p>
      <div class="sheetFoot"><button class="btn ghost" data-close autofocus>Vazgeç</button><button class="btn danger" data-do="rmConfirm">${ic("x")}Çıkar</button></div>`;
    return;
  }
  const l = allLists().find((x) => String(x.id) === String(id)) || { name: "Bu quiz" };
  const own = String(id).startsWith("my");
  const [title, text, icon, label] = {
    hide: ["Bu quiz gizlensin mi?", "Yalnızca senden gizlenir; başkaları görmeye devam eder. Profilinin yanındaki göz simgesinden istediğin zaman geri açabilirsin.", "eye-off", "Gizle"],
    unsave: ["Listenden kaldırılsın mı?", own ? "Bu quiz yalnızca bu tarayıcıda kayıtlı. Kaldırırsan geri getirilemez." : "Listenden kalkar. İstersen sonra sanatçıyı yeniden arayıp ekleyebilirsin.", "trash-2", "Kaldır"],
    unpublish: ["Yayından kaldırılsın mı?", "Topluluktan kalkar; artık kimse göremez ve oynayamaz. Bu işlem geri alınamaz.", "trash-2", "Yayından kaldır"],
  }[act] || [];
  sheetBody.innerHTML = `<div class="sheetHead rmHead">${cover(l, "sImg")}<div><small class="kicker" data-noi18n>${esc(l.name)}</small><h2>${title}</h2></div><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
    <p class="muted">${text}</p>
    <div class="sheetFoot"><button class="btn ghost" data-close autofocus>Vazgeç</button><button class="btn danger" data-do="rmConfirm">${ic(icon)}${label}</button></div>`;
}
export async function rmConfirm() {
  const { act: what, id } = sheetCtx;
  closeSheet();
  if (what === "hide") {
    const q = (ui.community || []).find((x) => x.id === id);
    hideQuiz(q || id);
    ui.community = (ui.community || []).filter((x) => x.id !== id);
    topbar();
    toast("Gizlendi. Profilinin yanındaki göz simgesinden geri açabilirsin.");
  } else if (what === "unsave") {
    removeCustom(id);
    toast("Listenden kaldırıldı.");
  } else if (what === "kick") {
    if (mode?.role !== "host" || !view?.players?.some((x) => x.pid === id)) return;
    mode.net.kick(id);
    return act({ type: "kick", pid: id });
  } else if (what === "promote") {
    return transferHost(id);
  } else if (what === "unpublish") {
    const l = ui.community?.find((x) => x.id === id && x.mine);
    if (!l) return;
    await removeQuiz(l);
    ui.community = ui.community.filter((x) => x !== l);
    toast("Quiz yayından kaldırıldı.");
  }
  if (screen === "home") renderHome();
  else render();
}
// Lobideyken (kurucu ya da oyuncu) seni lobiden çıkaracak bir şey yapılırsa önce sorulur;
// kurucuysan lobi herkes için kapanacağı söylenir. Onaylanınca iş devam eder.
export const inParty = () => !!mode && mode.role !== "solo";
export function guardLeave(then) {
  if (!inParty()) return then();
  openSheet("switch", { then });
}
export function closeSheet() {
  if (sheet.open) sheet.close();
}
// Profil seçmeden geçen oyuncuya rastgele ad, simge ve renk ver; bekleyen işi (lobi, oyun) sürdür
export function autoProfile() {
  if (profile) return closeSheet();
  const ed = sheetCtx?.ed || {};
  const rnd = (l) => l[Math.floor(Math.random() * l.length)];
  setProfile({ name: ($("#pName")?.value || "").trim() || ed.suggest || randomName(), avatar: ed.avatar || rnd(AVATAR_ICONS), color: ed.color || rnd(COLORS), photo: ed.photo || "" });
  store.set("jqProfile", profile);
  const then = sheetCtx?.then;
  sheetCtx = {};
  closeSheet();
  topbar();
  toast(`Adın: ${profile.name}. Sağ üstten istediğin zaman değiştirebilirsin.`);
  then?.();
}
sheet.addEventListener("close", () => {
  const d = detailCtx;
  detailCtx = null;
  if (d && screen === "detail" && sheetCtx !== d && !(sheetCtx?.list && !sheetCtx.kind)) { sheetCtx = d; render(); }
});
sheet.addEventListener("cancel", (e) => { if (sheetCtx?.kind === "profile" && !profile) { e.preventDefault(); autoProfile(); } });
sheet.addEventListener("click", (e) => {
  if (e.target !== sheet) return;
  if (sheetCtx?.kind === "profile" && !profile) return autoProfile();
  closeSheet();
});

function justPublished() {
  try {
    return normPublished(JSON.parse(sessionStorage.getItem("jqJustPublished")));
  } catch {
    return null;
  }
}
export function normPublished(q) {
  try {
    if (q && q.id && q.kind === "trivia") return { ...q, items: cleanItems(q.items), mine: true, genre: "Topluluk" };
    if (q && q.id && (q.kind === "rank" || q.kind === "op")) return { ...q, items: Array.isArray(q.items) ? q.items.slice(0, 100) : [], picture: cdn(q.picture), mine: true, genre: "Topluluk" };
    return q && q.id && Array.isArray(q.tracks) ? { ...q, tracks: cleanTracksLite(q.tracks), mine: true, genre: "Topluluk" } : null;
  } catch {
    return null;
  }
}
const cleanTracksLite = (arr) => arr.filter((t) => t && Number.isSafeInteger(t.id) && typeof t.title === "string").map((t) => ({ id: t.id, title: t.title.slice(0, 120), artist: String(t.artist || "").slice(0, 80), cover: cdn(t.cover) }));
export async function loadCommunity() {
  const jp = justPublished();
  if (jp && !ui.community) ui.community = [jp];
  try {
    const list = await fetchCommunity();
    ui.community = jp && !list.some((x) => x.id === jp.id) ? [jp, ...list] : list;
    ui.communityErr = false;
  } catch {
    ui.community = [];
    ui.communityErr = true;
  }
  if (screen === "home" && !mode && !sheet.open) bgRender();
  drawPick();
}

