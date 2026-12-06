// Kişilik testleri ekranı (tek kişilik; lobide oynanmaz, sıralaması yok). Veriler ve puanlama: persona-data.js.
// İçerik iki dilli yazıldığı için seçili dilde doğrudan çizilir ([data-noi18n]); arayüz metinleri i18n sözlüğünden.
// Görseller: Google Noto hareketli emojileri (fonts.gstatic.com, CC BY 4.0); yüklenemezse düz emoji kalır.
// Soru ekranında hiçbir şey yer değiştirmez: görsel, soru ve şık kutularının ölçüleri sabittir.
import { AXES, PERSONAS, personaResult, personaSlug } from "./persona-data.js?v=a4ca7e91";
import { LANG } from "./i18n.js?v=0e18053e";
import { sfx } from "./sfx.js?v=6879311b";
import { app, esc, ic, sheet, sheetBody, store, toast } from "./ui.js?v=e99683d4";
import { BASE, copy, pushScreen, render, screen, setScreen } from "./main.js?v=2c166c28";
import { allLists, cover } from "./home.js?v=b62ceff2";
import { countPlay, onPlays, players, plays, playsLoaded } from "./plays.js?v=1cb9ce5a";
import { confetti } from "./results.js?v=45909f8b";
import { openShare, setShareDeps, setShareLang } from "./persona-share.js?v=aff5d11f";

export let pz = null; // { t, at, ans, phase: "intro" | "q" | "done", fresh }
export const setPz = (v) => (pz = v);
const L = (pair) => (LANG === "en" ? pair[1] || pair[0] : pair[0]);
const N = (s) => `<span data-noi18n>${esc(s)}</span>`;
const pct = (v) => (Number.isInteger(v) ? v : v.toFixed(1)).toString().replace(".", LANG === "en" ? "." : ",");
const pctTxt = (v) => (LANG === "en" ? `${pct(v)}%` : `%${pct(v)}`);

// ---------- hareketli emoji ----------
const code = (e) => [...e].map((c) => c.codePointAt(0).toString(16)).filter((h) => h !== "fe0f").join("_");
/** Hareketli emoji (sabit boyutlu kutu; resim gelmezse aynı yerde düz emoji görünür). */
export const anim = (e, size = 96, cls = "") =>
  `<span class="pzA ${cls}" style="--s:${size}px" aria-hidden="true"><img src="https://fonts.gstatic.com/s/e/notoemoji/latest/${code(e)}/512.webp" alt="" width="${size}" height="${size}" decoding="async" data-e="${esc(e)}"></span>`;
document.addEventListener("error", (ev) => {
  const img = ev.target;
  if (img?.tagName === "IMG" && img.parentElement?.classList.contains("pzA")) img.replaceWith(Object.assign(document.createElement("b"), { textContent: img.dataset.e || "" }));
}, true);

// ---------- kaç kişi çözdü ----------
// Bitirilen her test, quizlerle aynı sunucusuz sayaca "pz-<test>" anahtarıyla yazılır (plays.js);
// gösterilen sayı testi bitiren farklı kişi sayısıdır.
const pzKey = (id) => "pz-" + id;
// hangi sonucun çıktığı da aynı sayaca, sonuç başına ayrı anahtarla yazılır ("pz-<test>-r<sıra>").
// Yalnızca toplamlar gösterilir: kimin ne çıktığı hiçbir yerde görünmez.
const resKey = (id, i) => `pz-${id}-r${i}`;
/** "N kişi çözdü" satırı (sayılar henüz gelmediyse boş). */
export const solvedHtml = (t, cls = "pzSolved") => {
  if (!playsLoaded()) return "";
  const n = players(pzKey(t.id));
  return `<span class="${cls}">${ic("users")}<span>${n ? `${n.toLocaleString("tr")} kişi çözdü` : "İlk çözen sen ol"}</span></span>`;
};
// sayılar gelince açık giriş ve sonuç ekranı güncellensin (soru ekranı yeniden çizilmez)
onPlays(() => { if (screen === "persona" && pz && pz.phase !== "q") render(); });

/** Testin bütün olası sonuçları ve herkesin sonuçlarının dağılımı (isim yok, yalnızca oranlar). */
function outcomesHtml(t, title, mine = -1, cls = "") {
  const ns = t.r.map((_, i) => (playsLoaded() ? plays(resKey(t.id, i)) : 0));
  const sum = ns.reduce((a, b) => a + b, 0);
  const order = t.r.map((_, i) => i);
  if (sum) order.sort((a, b) => ns[b] - ns[a] || a - b);
  const rows = order.map((i) => {
    const r = t.r[i];
    const p = sum ? Math.round((ns[i] / sum) * 1000) / 10 : 0;
    return `<div class="pzOut${i === mine ? " mine" : ""}">
      ${anim(r.e, 28)}
      <span class="pzOutN"><b data-noi18n>${esc(L(r.n))}</b>${i === mine ? `<small>Senin sonucun</small>` : ""}${sum ? `<span class="pzNearBar"><i style="width:${p}%"></i></span>` : ""}</span>
      ${sum ? `<em data-noi18n>${pctTxt(p)}</em>` : ""}
    </div>`;
  }).join("");
  const note = sum
    ? `<p class="pzOutNote">${ic("lock")}<span>Kimin ne çıktığı gösterilmez; yalnızca toplamlar.</span></p>`
    : `<p class="pzOutNote">${ic("sparkles")}<span>Henüz kimse çözmedi. İlk sonuç seninki olacak.</span></p>`;
  return `<section class="pzCardBox pzOuts${cls}"><h3>${ic("users")}<span>${title}</span>${sum ? `<small class="pzOutSum">${sum.toLocaleString("tr")} kez çözüldü</small>` : ""}</h3>${rows}${note}</section>`;
}

/** Bu tarayıcıda en son çıkan sonuç (kartta "Sonucun: …" olarak görünür). */
export const lastPersona = (id) => {
  const r = store.get("jqPersona", {})[id];
  const t = PERSONAS.find((x) => x.id === id);
  return r && t?.r[r.i] ? t.r[r.i] : null;
};

export function personaCard(t, k = 0) {
  const last = lastPersona(t.id);
  return `<button class="pzCard" data-persona="${esc(t.id)}" style="--i:${Math.min(k, 20)};--h:${t.hue}">
    <span class="pzCardArt">${anim(t.emoji, 40)}</span>
    <span class="pzCardTxt"><b data-noi18n>${esc(L(t.name))}</b><small>${last ? `${ic("check")}Sonucun: ${N(`${last.e} ${L(last.n)}`)}` : "15 soru · tek kişilik"}</small>${solvedHtml(t, "pzCardSolved")}</span>
  </button>`;
}
export const personaGrid = () => `<div class="pzGrid">${PERSONAS.map(personaCard).join("")}</div>`;

/** Testin herkese gönderilebilen adresi: jinjagames.com/quiz/<İngilizce adı> */
export const personaUrl = (t) => new URL(BASE + personaSlug(t), location.origin).href;

export function startPersona(id, fromHistory = false) {
  const t = PERSONAS.find((x) => x.id === id);
  if (!t) return;
  pz = { t, at: 0, ans: [], phase: "intro" };
  // başka bir testten geçince geçmişe yeni adım eklenmez, yalnızca adres değişir (pushScreen bunu kendisi seçer)
  if (!fromHistory) pushScreen({ jqScreen: "persona", id: t.id }, BASE + personaSlug(t));
  setScreen("persona");
  render();
  scrollTo({ top: 0 });
}

let busy = false; // seçilen şık kısa bir an işaretli görünsün, çift dokunuş iki soruyu atlamasın
export function personaAct(a, v) {
  if (!pz || busy) return;
  const phase = pz.phase;
  if (a === "begin") { pz.phase = "q"; pz.at = 0; pz.ans = []; }
  else if (a === "ans") {
    pz.ans[pz.at] = Number(v);
    sfx("tick");
    busy = true;
    document.querySelectorAll(".pzOpt").forEach((b, i) => b.classList.toggle("on", i === Number(v)));
    setTimeout(() => {
      busy = false;
      if (!pz) return;
      if (pz.at < pz.t.q.length - 1) pz.at++;
      else {
        pz.phase = "done";
        pz.fresh = true;
        const res = personaResult(pz.t, pz.ans);
        const all = store.get("jqPersona", {});
        all[pz.t.id] = { i: res.ranked[0].i, at: Date.now() };
        store.set("jqPersona", all);
        countPlay(pzKey(pz.t.id));
        countPlay(resKey(pz.t.id, res.ranked[0].i));
        sfx("go");
        scrollTo({ top: 0 });
      }
      render();
    }, 240);
    return;
  } else if (a === "back") { if (pz.at > 0) pz.at--; else pz.phase = "intro"; }
  else if (a === "jump") { if (Number(v) <= pz.ans.length) pz.at = Number(v); }
  else if (a === "again") { pz.phase = "q"; pz.at = 0; pz.ans = []; }
  else if (a === "share") return share();
  else if (a === "link") return shareLink();
  render();
  if (pz.phase !== phase) scrollTo({ top: 0 });
}

function share() {
  setShareDeps({ AXES, esc, ic, sheet, sheetBody, toast });
  setShareLang(LANG);
  openShare(pz.t, personaResult(pz.t, pz.ans), personaUrl(pz.t));
}
// Testin bağlantısı: telefonda sistemin paylaşım menüsü, bilgisayarda panoya kopyalama
async function shareLink() {
  const t = pz.t, url = personaUrl(t);
  if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ title: `${L(t.name)} · JinjaQuiz`, url }); return; } catch (e) { if (e?.name === "AbortError") return; } }
  copy(url, "Testin bağlantısı kopyalandı.");
}

// ---------- yan paneller (geniş ekranda: solda olası sonuçlar, sağda diğer testler) ----------
function pickQuizzes(t) {
  // tekrar çizimlerde aynı kalsın: en çok oynananlardan, teste göre sabit bir kaydırmayla
  const ls = allLists().filter((l) => !l.daily && l.genre !== "Senin" && l.genre !== "Topluluk").sort((a, b) => plays(b.id) - plays(a.id)).slice(0, 24);
  if (!ls.length) return [];
  const k = [...t.id].reduce((s, c) => s + c.charCodeAt(0), 0);
  return Array.from({ length: Math.min(4, ls.length) }, (_, i) => ls[(k + i * 5) % ls.length]);
}
function rightPanel(t) {
  const at = PERSONAS.findIndex((x) => x.id === t.id);
  const others = PERSONAS.map((_, i) => PERSONAS[(at + 1 + i) % PERSONAS.length]).filter((x) => x.id !== t.id).slice(0, 6);
  const qs = pickQuizzes(t);
  return `<aside class="pzSide pzRight">
    <div class="pzSideCard"><h3>${ic("smile-plus")}Diğer kişilik testleri</h3>
      ${others.map((x) => `<button class="pzMini" data-persona="${esc(x.id)}" style="--h:${x.hue}">${anim(x.emoji, 30)}<span data-noi18n>${esc(L(x.name))}</span></button>`).join("")}
    </div>
    ${qs.length ? `<div class="pzSideCard"><h3>${ic("sparkles")}Bunları da dene</h3>
      ${qs.map((l) => `<button class="pzMini quiz" data-list="${esc(l.id)}">${cover(l, "pzMiniImg")}<span data-noi18n>${esc(l.name)}</span></button>`).join("")}
    </div>` : ""}
  </aside>`;
}

export function renderPersona() {
  if (!pz) return setScreen("home"), render();
  const t = pz.t;
  const head = `<div class="pzTop"><button class="icon" data-go="home" aria-label="Ana sayfa">${ic("x")}</button><span class="pzTitle">${N(L(t.name))}</span><span class="pzStep">${pz.phase === "q" ? `<b>${pz.at + 1}</b>/${t.q.length}` : ""}</span></div>`;
  let body = "";
  if (pz.phase === "intro") {
    body = `<div class="pzIntro">
      ${anim(t.emoji, 120, "float")}
      <h1 data-noi18n>${esc(L(t.name))}</h1>
      <p data-noi18n>${esc(L(t.intro))}</p>
      ${solvedHtml(t)}
      <ul class="pzRules">
        <li>${ic("circle-help")}<span>15 soru, soruya göre 4 ile 6 şık</span></li>
        <li>${ic("layers")}<span>${t.r.length} farklı sonuç</span></li>
        <li>${ic("sliders-horizontal")}<span>Her cevap sonucu değiştirir: tek bir şık bile farklıysa eksenlerin ve eşleşme oranların değişir</span></li>
        <li>${ic("lock")}<span>Tek kişilik; sonucun yalnızca bu tarayıcıda saklanır</span></li>
      </ul>
      <div class="pzBtns"><button class="btn primary lg" data-pz="begin">${ic("play")}Teste başla</button><button class="btn soft lg" data-pz="link">${ic("copy")}Bağlantıyı kopyala</button></div>
    </div>
    ${outcomesHtml(t, "Bu testte neler çıkıyor?", store.get("jqPersona", {})[t.id]?.i ?? -1, " pzOutsMain")}`;
  } else if (pz.phase === "q") {
    const q = t.q[pz.at];
    body = `<div class="pzQ">
      <div class="pzBar" role="progressbar" aria-valuemin="0" aria-valuemax="${t.q.length}" aria-valuenow="${pz.at}"><i style="width:${((pz.at + 1) / t.q.length) * 100}%"></i></div>
      <div class="pzStage">
        <div class="pzVis">${anim(q[3] || t.emoji, 92, "pop")}</div>
        <h2 data-noi18n>${esc(L(q))}</h2>
      </div>
      <div class="pzOpts n${q[2].length}">${q[2].map((o, i) => `<button class="pzOpt${pz.ans[pz.at] === i ? " on" : ""}" data-pz="ans" data-v="${i}"><span class="pzKey">${"ABCDEF"[i]}</span><span class="pzOptT" data-noi18n>${esc(L(o))}</span></button>`).join("")}</div>
      <div class="pzNav"><button class="btn ghost sm" data-pz="back">${ic("arrow-left")}${pz.at ? "Önceki soru" : "Başa dön"}</button></div>
    </div>`;
  } else {
    const res = personaResult(t, pz.ans);
    const [top, ...rest] = res.ranked;
    const fresh = pz.fresh;
    pz.fresh = false;
    body = `<div class="pzRes">
      ${fresh ? confetti() : ""}
      <div class="pzHero">
        <span class="kicker">Sonucun</span>
        ${anim(top.r.e, 128, "float")}
        <h1 data-noi18n>${esc(L(top.r.n))}</h1>
        <span class="pzMatch"><span data-noi18n>${pctTxt(top.match)}</span> <span>eşleşme</span></span>
        <p data-noi18n>${esc(L(top.r.d))}</p>
      </div>
      <section class="pzCardBox"><h3>${ic("sliders-horizontal")}Profilin</h3>
        ${AXES.map((a, k) => `<div class="pzAxis"><span class="lo${res.axes[k] < 50 ? " on" : ""}">${N(L(a.lo))}</span><span class="pzTrack"><i style="left:${res.axes[k]}%"></i></span><span class="hi${res.axes[k] >= 50 ? " on" : ""}">${N(L(a.hi))}</span><em>${pctTxt(res.axes[k] >= 50 ? res.axes[k] : Math.round((100 - res.axes[k]) * 10) / 10)}</em></div>`).join("")}
      </section>
      <section class="pzCardBox"><h3>${ic("layers")}Diğer sonuçlara yakınlığın</h3>
        ${rest.slice(0, 5).map((x) => `<div class="pzNear"><span>${x.r.e} ${N(L(x.r.n))}</span><span class="pzNearBar"><i style="width:${x.match}%"></i></span><em>${pctTxt(x.match)}</em></div>`).join("")}
      </section>
      ${outcomesHtml(t, "Herkes ne çıktı?", top.i, " pzOutsMain")}
      <div class="pzBtns"><button class="btn primary lg" data-pz="again">${ic("rotate-ccw")}Tekrar çöz</button><button class="btn soft lg pzShareBtn" data-pz="share">${ic("send")}Sonucu paylaş</button><button class="btn ghost lg" data-do="personaHome">Diğer testler</button></div>
      <section class="pzMore"><h3>${ic("smile-plus")}Başka bir test çöz</h3><div class="pzGrid">${PERSONAS.filter((x) => x.id !== t.id).map(personaCard).join("")}</div></section>
    </div>`;
  }
  // geniş ekranda sonuç listesi solda durur (dar ekranda içerikte, giriş kartının ve sonucun altında)
  const mine = pz.phase === "done" ? personaResult(t, pz.ans).ranked[0].i : pz.phase === "intro" ? store.get("jqPersona", {})[t.id]?.i ?? -1 : -1;
  const left = `<aside class="pzSide pzLeft">${outcomesHtml(t, pz.phase === "done" ? "Herkes ne çıktı?" : "Bu testte neler çıkıyor?", mine)}</aside>`;
  app.innerHTML = `<section class="pzWrap" style="--h:${t.hue}">
    ${left}
    <section class="pz">${head}${body}</section>
    ${rightPanel(t)}
  </section>`;
}
