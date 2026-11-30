// Kişilik testleri ekranı (tek kişilik; lobide oynanmaz, sıralaması yok). Veriler ve puanlama: persona-data.js.
// İçerik iki dilli yazıldığı için seçili dilde doğrudan çizilir ([data-noi18n]); arayüz metinleri i18n sözlüğünden.
import { AXES, PERSONAS, personaResult } from "./persona-data.js?v=eb406d2b";
import { LANG } from "./i18n.js?v=164398d0";
import { sfx } from "./sfx.js?v=6879311b";
import { app, esc, ic, store, toast } from "./ui.js?v=16ba48e1";
import { pushScreen, render, screen, setScreen } from "./main.js?v=6ec6cf2c";

export let pz = null; // { t, at, ans, phase: "intro" | "q" | "done" }
export const setPz = (v) => (pz = v);
const L = (pair) => (LANG === "en" ? pair[1] || pair[0] : pair[0]);
const N = (s) => `<span data-noi18n>${esc(s)}</span>`;
const pct = (v) => (Number.isInteger(v) ? v : v.toFixed(1)).toString().replace(".", LANG === "en" ? "." : ",");

/** Bu tarayıcıda en son çıkan sonuç (kartta "Sonucun: …" olarak görünür). */
export const lastPersona = (id) => {
  const r = store.get("jqPersona", {})[id];
  const t = PERSONAS.find((x) => x.id === id);
  return r && t?.r[r.i] ? t.r[r.i] : null;
};

export function personaCard(t, k = 0) {
  const last = lastPersona(t.id);
  return `<button class="pzCard" data-persona="${esc(t.id)}" style="--i:${Math.min(k, 20)};--h:${t.hue}">
    <span class="pzCardArt"><span class="pzEmo">${t.emoji}</span></span>
    <span class="pzCardTxt"><b data-noi18n>${esc(L(t.name))}</b><small>${last ? `${ic("check")}Sonucun: ${N(`${last.e} ${L(last.n)}`)}` : "10 soru · tek kişilik"}</small></span>
  </button>`;
}
export const personaGrid = () => `<div class="pzGrid">${PERSONAS.map(personaCard).join("")}</div>`;

export function startPersona(id) {
  const t = PERSONAS.find((x) => x.id === id);
  if (!t) return;
  pz = { t, at: 0, ans: [], phase: "intro" };
  if (screen !== "persona") pushScreen({ jqScreen: "persona" });
  setScreen("persona");
  render();
  scrollTo({ top: 0 });
}

export function personaAct(a, v) {
  if (!pz) return;
  if (a === "begin") { pz.phase = "q"; pz.at = 0; pz.ans = []; }
  else if (a === "ans") {
    pz.ans[pz.at] = Number(v);
    sfx("tick");
    if (pz.at < pz.t.q.length - 1) pz.at++;
    else {
      pz.phase = "done";
      const res = personaResult(pz.t, pz.ans);
      const all = store.get("jqPersona", {});
      all[pz.t.id] = { i: res.ranked[0].i, at: Date.now() };
      store.set("jqPersona", all);
      sfx("go");
    }
  } else if (a === "back") { if (pz.at > 0) pz.at--; else pz.phase = "intro"; }
  else if (a === "again") { pz.phase = "q"; pz.at = 0; pz.ans = []; }
  else if (a === "share") return share();
  render();
  scrollTo({ top: 0 });
}

function share() {
  const res = personaResult(pz.t, pz.ans);
  const top = res.ranked[0];
  const txt = LANG === "en"
    ? `${L(pz.t.name)} → ${top.r.e} ${L(top.r.n)} (${pct(top.match)}% match) · jinjagames.com/quiz`
    : `${L(pz.t.name)} → ${top.r.e} ${L(top.r.n)} (%${pct(top.match)} eşleşme) · jinjagames.com/quiz`;
  navigator.clipboard?.writeText(txt).then(() => toast("Sonucun kopyalandı."), () => toast(txt));
}

const pctTxt = (v) => (LANG === "en" ? `${pct(v)}%` : `%${pct(v)}`);

export function renderPersona() {
  if (!pz) return setScreen("home"), render();
  const t = pz.t;
  const head = `<div class="pzTop"><button class="icon" data-go="home" aria-label="Ana sayfa">${ic("x")}</button><span class="pzTitle">${t.emoji} ${N(L(t.name))}</span>${pz.phase === "q" ? `<span class="pzStep"><b>${pz.at + 1}</b>/${t.q.length}</span>` : "<span></span>"}</div>`;
  let body = "";
  if (pz.phase === "intro") {
    body = `<div class="pzIntro">
      <span class="pzBig">${t.emoji}</span>
      <h1 data-noi18n>${esc(L(t.name))}</h1>
      <p data-noi18n>${esc(L(t.intro))}</p>
      <ul class="pzRules">
        <li>${ic("circle-help")}<span>10 soru, her soruda 4 şık</span></li>
        <li>${ic("sliders-horizontal")}<span>Her cevap sonucu değiştirir: tek bir şık bile farklıysa eksenlerin ve eşleşme oranların değişir</span></li>
        <li>${ic("lock")}<span>Tek kişilik; sonucun yalnızca bu tarayıcıda saklanır</span></li>
      </ul>
      <button class="btn primary lg" data-pz="begin">${ic("play")}Teste başla</button>
    </div>`;
  } else if (pz.phase === "q") {
    const q = t.q[pz.at];
    body = `<div class="pzQ">
      <div class="pzBar" role="progressbar" aria-valuemin="0" aria-valuemax="${t.q.length}" aria-valuenow="${pz.at}"><i style="width:${(pz.at / t.q.length) * 100}%"></i></div>
      <h2 data-noi18n>${esc(L(q))}</h2>
      <div class="pzOpts">${q[2].map((o, i) => `<button class="pzOpt${pz.ans[pz.at] === i ? " on" : ""}" data-pz="ans" data-v="${i}"><span class="pzKey">${"ABCD"[i]}</span><span data-noi18n>${esc(L(o))}</span></button>`).join("")}</div>
      <button class="btn ghost sm pzBack" data-pz="back">${ic("arrow-left")}${pz.at ? "Önceki soru" : "Başa dön"}</button>
    </div>`;
  } else {
    const res = personaResult(t, pz.ans);
    const [top, ...rest] = res.ranked;
    body = `<div class="pzRes">
      <div class="pzHero" style="--h:${t.hue}">
        <span class="kicker">Sonucun</span>
        <span class="pzBig">${top.r.e}</span>
        <h1 data-noi18n>${esc(L(top.r.n))}</h1>
        <span class="pzMatch"><span data-noi18n>${pctTxt(top.match)}</span> <span>eşleşme</span></span>
        <p data-noi18n>${esc(L(top.r.d))}</p>
      </div>
      <section class="pzCardBox"><h3>${ic("sliders-horizontal")}Profilin</h3>
        ${AXES.map((a, k) => `<div class="pzAxis"><span class="lo${res.axes[k] < 50 ? " on" : ""}">${N(L(a.lo))}</span><span class="pzTrack"><i style="left:${res.axes[k]}%"></i></span><span class="hi${res.axes[k] >= 50 ? " on" : ""}">${N(L(a.hi))}</span><em>${pctTxt(res.axes[k] >= 50 ? res.axes[k] : Math.round((100 - res.axes[k]) * 10) / 10)}</em></div>`).join("")}
      </section>
      <section class="pzCardBox"><h3>${ic("layers")}Diğer sonuçlara yakınlığın</h3>
        ${rest.map((x) => `<div class="pzNear"><span>${x.r.e} ${N(L(x.r.n))}</span><span class="pzNearBar"><i style="width:${x.match}%"></i></span><em>${pctTxt(x.match)}</em></div>`).join("")}
      </section>
      <div class="pzBtns"><button class="btn primary lg" data-pz="again">${ic("rotate-ccw")}Tekrar çöz</button><button class="btn soft lg" data-pz="share">${ic("copy")}Sonucu kopyala</button><button class="btn ghost lg" data-do="personaHome">Diğer testler</button></div>
    </div>`;
  }
  app.innerHTML = `<section class="pz" style="--h:${t.hue}">${head}${body}</section>`;
}
