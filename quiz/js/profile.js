// Profil: düzenleyici (ilk açılıştaki ad penceresi ve /quiz/profile), Google hesabı kartı, kendi profil sayfan ve
// başka oyuncunun profili (/quiz/oyuncu-<anahtar>), herkese açık profilin içeriği.
import { account, accountReady, googleButton, googlePrompt } from "./account.js?v=f148791d";
import { ICON_AVATARS, LETTER_AVATARS } from "./avatars.js?v=7a799e4a";
import { maskName } from "./badwords.js?v=6a18ca32";
import { isMine, playerScores } from "./board.js?v=2eec0163";
import { dailyStreak } from "./daily.js?v=f077d9fe";
import { favList } from "./favs.js?v=b3c9dccd";
import { randomName } from "./names.js?v=cd76f969";
import { loadProfile } from "./pubprofile.js?v=ddd08e47";
import { isStreakKey, lbOf } from "./results.js?v=a8639bcb";
import { totals as statTotals } from "./stats.js?v=07f89cd5";
import { $, COLORS, app, esc, ic, num, sheetBody, skRows, store, toast, ui } from "./ui.js?v=e99683d4";
import { BASE, avatar, isLight, profile, pushScreen, render, screen, setScreen } from "./main.js?v=2cb20434";
import { allLists, cover, hue } from "./home.js?v=50cbe9d3";
import { openSheet, sheetCtx } from "./sheets.js?v=9b78c817";

// ---------- profil düzenleme: /quiz/profile sayfası ve ilk açılıştaki ad penceresi aynı düzenleyiciyi kullanır ----------
let pfEd = null;
export function setPfEd(v) { return (pfEd = v); }
export const onPf = () => screen === "profile";
const freshEd = () => ({ name: "", avatar: "headphones", color: "coral", photo: "", tab: "", ...(profile || {}) });
export const profEd = () => (onPf() ? (pfEd ??= freshEd()) : (sheetCtx.ed ??= freshEd()));
export const profRedraw = () => (onPf() ? renderProfile() : profileSheet());
export const edName = () => { const ed = profEd(); const i = $("#pName"); if (i) ed.name = i.value; return ed; };
function profileEditorHtml(ed) {
  ed.tab ||= LETTER_AVATARS.includes(ed.avatar) ? "letters" : "icons";
  const choice = (a) => `<button data-pav="${a}" aria-pressed="${!ed.photo && ed.avatar === a}" aria-label="${LETTER_AVATARS.includes(a) ? a + " harfi" : "Simge"}">${avatar({ ...ed, avatar: a, photo: "" })}</button>`;
  return `<div class="profTop">
      <div class="profAv">${avatar(ed, "xl")}<label class="profCam" title="Fotoğraf yükle" aria-label="Fotoğraf yükle">${ic("image")}<input type="file" id="pPhoto" accept="image/*" hidden></label></div>
      <div class="profMain">
        <label class="profLbl" for="pName">Oyuncu adı</label>
        <span class="nameRow"><input id="pName" maxlength="20" value="${esc(ed.name)}" placeholder="${esc(ed.suggest ??= randomName())}" autocomplete="nickname"><button type="button" class="icon soft" data-do="rollName" aria-label="Rastgele ad" title="Rastgele ad">${ic("dices")}</button></span>
        <div class="pick colors" aria-label="Renk">${COLORS.map((c) => `<button data-pcol="${c}" class="sw ${c}" aria-pressed="${ed.color === c}" aria-label="${c}"></button>`).join("")}</div>
      </div>
    </div>
    ${ed.photo ? (ed.rmAsk
      ? `<div class="profRmAsk">${ic("image")}<span>Fotoğraf kaldırılsın mı? Yerine seçili simge görünür.</span><div class="profRmBtns"><button class="btn ghost sm" data-do="rmPhotoNo">Vazgeç</button><button class="btn danger sm" data-do="rmPhotoYes">${ic("x")}Kaldır</button></div></div>`
      : `<button class="profRm" data-do="rmPhoto">${ic("x")}Fotoğrafı kaldır</button>`) : ""}
    <div class="profTabs seg" role="tablist" aria-label="Simge türü"><button role="tab" data-ptabp="icons" aria-pressed="${ed.tab === "icons"}">${ic("headphones")}Simgeler</button><button role="tab" data-ptabp="letters" aria-pressed="${ed.tab === "letters"}"><b class="profA">A</b>Harfler</button></div>
    <div class="profGrid ${ed.tab}">${(ed.tab === "letters" ? LETTER_AVATARS : ICON_AVATARS).map((a) => choice(a)).join("")}</div>`;
}
// Google hesabı kartı: giriş yapılmamışsa sitenin kendi düğmesi (basınca Google'ın penceresi açılır)
function acctBox() {
  if (!accountReady()) return "";
  const u = account();
  if (u) {
    const pic = /^https:\/\/lh\d\.googleusercontent\.com\//.test(u.photo) ? `<img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : `<span>${esc((u.name || u.email || "?").slice(0, 1).toUpperCase())}</span>`;
    return `<div class="acct on"><span class="acctPic">${pic}</span><span class="acctTxt"><b data-noi18n>${esc(u.name || "Google hesabı")}</b><small data-noi18n>${esc(u.email)}</small></span><button class="acctOut" data-do="signOut">Çıkış</button>
      <span class="acctSync">${ic("refresh-cw")}Profilin, listelerin, favorilerin, rekorların ve istatistiklerin bütün cihazlarında aynı</span></div>`;
  }
  return `<div class="acct off"><div class="acctCopy"><b>Hesabını bağla</b><small>İlerlemen kaybolmasın: başka cihazda aynı hesapla devam et. İsteğe bağlı.</small></div>
    <div class="gWrap"><button class="gBtn" data-do="googleSignIn">${G_MARK}<span>Google ile devam et</span></button><div id="gBtn" class="gOver"></div></div></div>`;
}
const G_MARK = `<svg class="gLogo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>`;
const gFail = () => toast("Google ile giriş yapılamadı. Biraz sonra yeniden dene.", "bad");
// Google'ın düğmesi sitenin düğmesinin üstüne görünmez olarak konur (yüklenemezse sitenin düğmesi istemi açar)
function mountGoogle() {
  const host = $("#gBtn");
  if (host) googleButton(host, { light: isLight(), fail: gFail }).then(() => host.closest(".gWrap")?.classList.add("ready")).catch(() => {});
}
export async function googleSignIn(btn) {
  btn?.classList.add("busy");
  try {
    await googlePrompt(gFail);
  } catch {
    toast("Google penceresi açılamadı. Biraz sonra yeniden dene.", "bad");
  } finally {
    btn?.classList.remove("busy");
  }
}
// ---------- profil sayfaları: kendi profilin (/quiz/profile) ve başka oyuncunun profili (/quiz/oyuncu-<anahtar>) ----------
const nf = (x) => Number(x || 0).toLocaleString("tr-TR");
let listIdx = { n: -1, m: null };
function listById(id) {
  const all = allLists();
  if (listIdx.n !== all.length) listIdx = { n: all.length, m: new Map(all.map((l) => [l.id, l])) };
  return listIdx.m.get(id) || null;
}
const recentName = (id) => store.get("jqRecent", []).find((r) => r.id === id)?.n || "";
const myTop = () => Object.entries(store.get("jqPlays", {})).filter(([, n]) => num(n) > 0).sort((x, y) => y[1] - x[1]).slice(0, 12)
  .map(([id, n]) => [id, listById(id)?.name || recentName(id), num(n)]).filter((x) => x[1]).slice(0, 8);
// Herkese açık profil kaydının içeriği (pubprofile.js yayınlar; değişmediyse gönderilmez)
export function pubContent() {
  if (!profile) return null;
  const base = { v: 1, n: profile.name, a: profile.avatar, k: profile.color, p: profile.photo || "", g: !!account() };
  if (profile.pub === false) return { ...base, pub: false };
  return {
    ...base, pub: true, st: statTotals(),
    top: myTop(),
    fav: favList().map((id) => [id, listById(id)?.name || recentName(id)]).filter((x) => x[1]).slice(0, 12),
    rec: store.get("jqRecent", []).slice(0, 10).map((r) => [r.id, r.n || listById(r.id)?.name || "", Math.floor(num(r.at) / 1000)]).filter((x) => x[1]),
    nb: Object.values(store.get("jqNumBest", {})).reduce((m, v) => Math.max(m, num(v)), 0),
    days: Object.keys(store.get("jqDaily", {}) || {}).length,
    made: (ui.community || []).filter((l) => l.mine).length,
  };
}
const ago = (sec) => {
  const d = Math.max(0, Date.now() / 1000 - sec);
  return d < 3600 ? `${Math.max(1, Math.round(d / 60))} dk önce` : d < 86400 ? `${Math.round(d / 3600)} sa önce` : d < 86400 * 30 ? `${Math.round(d / 86400)} gün önce` : new Date(sec * 1000).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
};
// quiz şeridi: [id, ad, sayı/zaman]; sitede bulunan quiz tıklanınca açılır
function pfStrip(title, icon, items, meta, empty) {
  const row = ([id, name, x]) => {
    const l = listById(id);
    const inner = `${l ? cover(l, "pfQc") : `<span class="pfQc noart mono emo" style="--h:${hue(name)}">${esc((name || "?").slice(0, 1))}</span>`}<span class="pfQt"><b data-noi18n>${esc(l?.name || name)}</b>${meta ? `<small>${meta(x, l)}</small>` : ""}</span>`;
    return l ? `<button class="pfQ" data-list="${esc(id)}">${inner}</button>` : `<div class="pfQ off">${inner}</div>`;
  };
  return `<section class="pfCard pfList"><header class="pfCardHead"><h2>${ic(icon)}${esc(title)}</h2></header>
    ${items.length ? `<div class="pfQs">${items.map(row).join("")}</div>` : `<p class="pfEmpty">${esc(empty)}</p>`}</section>`;
}
function pfStats(t, { nb = 0, days = 0, made = 0, streak = null, favs = 0 } = {}) {
  const rate = t.answered ? Math.round((t.correct / t.answered) * 100) : 0;
  const tile = (icon, v, label, sub = "") => `<div class="stat">${ic(icon)}<b>${esc(String(v))}</b><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
  return `<div class="pfKpis">
      <div class="kpi"><span class="kpiIc">${ic("play")}</span><b>${nf(t.played)}</b><span>Oynanan quiz</span><small>${nf(t.lobby)} tanesi lobide</small></div>
      <div class="kpi gold"><span class="kpiIc">${ic("crown")}</span><b>${nf(t.wins)}</b><span>Lobide birincilik</span><small>${t.lobby ? `lobi oyunlarının %${Math.round((t.wins / t.lobby) * 100)} kadarı` : "henüz lobi oyunu yok"}</small></div>
      <div class="kpi kpiR" style="--p:${rate}"><span class="kpiRing" aria-hidden="true"></span><b>%${rate}</b><span>Doğru oranı</span><small>${nf(t.correct)} / ${nf(t.answered)} soru</small></div>
    </div>
    <div class="stats">
      ${tile("circle-help", nf(t.answered), "Cevaplanan soru")}
      ${tile("sparkles", nf(t.points), "Toplam puan")}
      ${tile("hash", nf(nb), "Sayı Quizi rekoru", `${nf(t.numGames)} oyun`)}
      ${tile("timer", nf(days), "Günün quizi", streak != null ? `seri ${streak} gün` : "")}
      ${tile("heart", nf(favs), "Favori quiz")}
      ${tile("plus", nf(made), "Yaptığı quiz")}
    </div>`;
}
function pfHero(p, { own = false, pub = true, kicker = "Oyuncu", sub = "", extra = "" } = {}) {
  const color = COLORS.includes(p.color) ? p.color : "coral";
  const u = own ? account() : null;
  const chips = own
    ? `<span class="pfChip ${u ? "ok" : ""}">${ic(u ? "check" : "user")}${u ? "Google hesabı bağlı" : "Misafir · bu tarayıcıda"}</span><span class="pfChip">${ic(pub ? "eye" : "eye-off")}${pub ? "Profil herkese açık" : "Profil gizli"}</span>`
    : `${extra}${sub ? `<span class="pfChip">${sub}</span>` : ""}`;
  return `<header class="pfHero ${color}">
    <div class="pfHeroAv">${avatar(p, "xl")}</div>
    <div class="pfHeroTxt"><span class="kicker">${esc(kicker)}</span><h1 data-noi18n>${esc(maskName(p.name || "Oyuncu"))}</h1><div class="pfChips">${chips}</div></div>
    ${own ? `<div class="pfHeroAct">
      <div class="seg pfVis" role="group" aria-label="Profil görünürlüğü"><button data-do="pubOn" aria-pressed="${pub}">${ic("eye")}Herkese açık</button><button data-do="pubOff" aria-pressed="${!pub}">${ic("eye-off")}Gizli</button></div>
      <div class="pfHeroBtns"><button class="btn soft sm" data-do="editProfile">${ic("sliders-horizontal")}Düzenle</button>${pub ? `<button class="btn ghost sm" data-do="viewPublic">${ic("users")}Başkaları nasıl görüyor</button>` : ""}</div>
    </div>` : ""}
  </header>`;
}
export function openProfilePage(fromHistory = false) {
  if (!profile) return openSheet("profile");
  pfEd = null;
  if (!fromHistory) pushScreen({ jqScreen: "profile" }, BASE + "profile");
  setScreen("profile");
  render();
  scrollTo({ top: 0 });
}
export function renderProfile() {
  const ed = profEd();
  const pub = profile?.pub !== false;
  const c = pubContent() || {};
  app.innerHTML = `<section class="pf">
    <button class="dtBack" data-go="home">${ic("arrow-left")}Ana sayfa</button>
    ${pfHero({ name: profile?.name, avatar: profile?.avatar, color: profile?.color, photo: profile?.photo }, { own: true, pub, kicker: "Profilin" })}
    <div class="pfGrid">
      <div class="pfCol">
        <section class="pfCard"><header class="pfCardHead"><h2>${ic("trophy")}İstatistiklerin</h2><small class="muted">${account() ? "Bütün cihazlarının toplamı" : "Bu tarayıcıda · Google ile girersen cihazların toplanır"}</small></header>
          ${pfStats(statTotals(), { nb: c.nb, days: c.days, made: c.made, streak: dailyStreak(), favs: favList().length })}</section>
        ${pfStrip("En çok oynadıkların", "flame", myTop(), (n) => `${nf(n)} kez`, "Bitirdiğin quizler burada görünür.")}
        ${pfStrip("Favorilerin", "heart", favList().slice(0, 12).map((id) => [id, listById(id)?.name || ""]).filter((x) => x[1]), null, "Kalbe bastığın quizler burada görünür.")}
        ${pfStrip("Son oynadıkların", "rotate-ccw", store.get("jqRecent", []).slice(0, 10).map((r) => [r.id, r.n, Math.floor(num(r.at) / 1000)]), (t) => ago(t), "Henüz bir quiz bitirmedin.")}
      </div>
      <div class="pfCol pfSide">
        <section class="pfCard prof" id="pfEdit"><header class="pfCardHead"><h2>${ic("sliders-horizontal")}Profili düzenle</h2></header>${profileEditorHtml(ed)}
          <button class="btn primary wide" data-do="saveProfile">${ic("check")}Kaydet</button>
        </section>
        <section class="pfCard">${acctBox()}</section>
        <p class="pfNote">${ic(pub ? "eye" : "eye-off")}<span>${pub ? "Sıralamada adına tıklayan herkes istatistiklerini, en çok oynadıklarını, favorilerini ve son oynadıklarını görür. İstersen gizleyebilirsin." : "Profilin gizli: sıralamada adına tıklayan yalnızca adını ve simgeni görür."}</span></p>
      </div>
    </div>
  </section>`;
  mountGoogle();
}
// başka bir oyuncunun profili
let pv = null; // { pk, seed, data, scores, self }
export function openPlayer(pk, seed, fromHistory = false, boot = false, self = false) {
  if (!self && !boot && isMine({ pk })) return openProfilePage(fromHistory);
  pv = { pk, seed, data: undefined, scores: null, self };
  if (boot) history.replaceState({ jqScreen: "player", pk }, "", BASE + "oyuncu-" + pk);
  else if (!fromHistory) pushScreen({ jqScreen: "player", pk }, BASE + "oyuncu-" + pk);
  setScreen("player");
  render();
  scrollTo({ top: 0 });
  const want = pv;
  Promise.all([loadProfile(pk).catch(() => null), playerScores(pk).catch(() => [])]).then(([data, scores]) => {
    if (pv !== want) return;
    pv.data = data;
    pv.scores = scores;
    if (screen === "player") renderPlayer();
  });
}
export function renderPlayer() {
  if (!pv) return;
  const d = pv.data, s = pv.seed || {};
  const p = d ? { name: d.n, avatar: d.a, color: d.k, photo: d.p } : { name: s.n || "Oyuncu", avatar: s.a, color: s.k, photo: s.p };
  const loading = d === undefined;
  const byKey = new Map(allLists().map((l) => [lbOf(l), l]).filter(([k]) => k));
  const scores = (pv.scores || []).map((r) => ({ ...r, l: byKey.get(r.q) })).filter((r) => r.l).slice(0, 12);
  const sub = loading ? "Profil yükleniyor…" : !d ? "Profil paylaşılmamış" : !d.pub ? `${ic("eye-off")}Profil gizli` : d.at ? `${ic("timer")}Son güncelleme ${ago(d.at)}` : "";
  let body = "";
  if (loading) body = `<div class="pfGrid one"><section class="pfCard">${skRows(4)}</section></div>`;
  else if (d && !d.pub) body = `<div class="pfLock">${ic("lock")}<b>Bu oyuncu profilini gizli tutuyor</b><span>Yalnızca adı ve simgesi görünür.</span></div>`;
  else {
    const scoreHtml = `<section class="pfCard pfList"><header class="pfCardHead"><h2>${ic("trophy")}Rekorları</h2><small class="muted">sıralamaya giren en iyi puanları</small></header>
      ${scores.length ? `<div class="pfQs">${scores.map((r) => `<button class="pfQ" data-list="${esc(r.l.id)}">${cover(r.l, "pfQc")}<span class="pfQt"><b data-noi18n>${esc(r.l.name)}</b><small>${ago(r.at)}</small></span><em class="pfPts">${nf(r.s)}${isStreakKey(r.q) ? " seri" : ""}</em></button>`).join("")}</div>` : `<p class="pfEmpty">Sıralamaya giren bir puanı yok.</p>`}</section>`;
    body = d
      ? `<div class="pfGrid">
          <div class="pfCol"><section class="pfCard"><header class="pfCardHead"><h2>${ic("trophy")}İstatistikleri</h2></header>${pfStats(d.st, { nb: d.nb, days: d.days, made: d.made, favs: d.fav.length })}</section>
            ${pfStrip("En çok oynadıkları", "flame", d.top, (n) => `${nf(n)} kez`, "Henüz yok.")}
            ${pfStrip("Son oynadıkları", "rotate-ccw", d.rec, (t) => ago(t), "Henüz yok.")}</div>
          <div class="pfCol pfSide">${scoreHtml}${pfStrip("Favorileri", "heart", d.fav, null, "Henüz favorisi yok.")}</div>
        </div>`
      : `<div class="pfLock soft">${ic("user")}<b>Bu oyuncu henüz profil paylaşmamış</b><span>Oyuncu siteyi yeniden açtığında profili kendiliğinden paylaşılır (gizlemediyse).</span></div><div class="pfGrid one">${scoreHtml}</div>`;
  }
  // Google ile giriş: oyuncunun kendi yayınladığı kayıttan (eski kayıtlarda bu bilgi yok; o zaman hiç gösterilmez)
  const gChip = d && d.g != null ? `<span class="pfChip ${d.g ? "ok" : ""}">${ic(d.g ? "check" : "user")}${d.g ? "Google ile giriş yaptı" : "Misafir · Google ile girmemiş"}</span>` : "";
  app.innerHTML = `<section class="pf">
    <button class="dtBack" data-go="home">${ic("arrow-left")}Ana sayfa</button>
    ${pfHero(p, { kicker: pv.self ? "Profilin · başkalarının gördüğü" : "Oyuncu", sub, extra: gChip })}
    ${body}
  </section>`;
}
export function profileSheet() {
  const ed = profEd();
  sheetBody.innerHTML = `<div class="prof">
    <div class="sheetHead"><h2>${profile ? "Profilin" : "Adını seç"}</h2>${profile ? `<button class="icon" data-close aria-label="Kapat">${ic("x")}</button>` : `<button class="icon" data-do="skipProfile" aria-label="Geç, rastgele bir ad ver" title="Geç (rastgele ad)">${ic("x")}</button>`}</div>
    ${profileEditorHtml(ed)}
    ${profile ? "" : `<p class="muted small">Boş bırakırsan ya da geçersen sana rastgele bir ad verilir; sonra profil sayfandan istediğin zaman değiştirebilirsin.</p>`}
    <div class="sheetFoot"><button class="btn primary wide" data-do="saveProfile">${ic("check")}Kaydet</button></div>
  </div>`;
  setTimeout(() => !profile && $("#pName")?.focus(), 50);
}
// Google hesabı: profil, listeler, favoriler ve rekorlar bütün cihazlarda aynı olsun
export async function resizePhoto(file) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const s = Math.min(img.width, img.height);
    c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 96, 96);
    return c.toDataURL("image/jpeg", 0.75);
  } finally {
    URL.revokeObjectURL(url);
  }
}

