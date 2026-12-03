// Açgözlü Zar: sırası gelen zar atar; attığı sayılar turun kumbarasında birikir. İstediği an "Yeter" deyip kumbarayı
// puanına ekler. 1 gelirse kumbara yanar ve sıra geçer. 50 puana ilk ulaşan kazanır. 2-4 kişi.
// Zarlar oyunun tohumundan ve atış sırasından çıkar: bütün tarayıcılar aynı zarı görür.
import { h, clone, bad, rng } from "./util.js";

const GOAL = 50;
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const roll = (s) => 1 + Math.floor(rng((s.seed * 2654435761 + s.k * 40503 + 17) >>> 0)() * 6);

function die(d, cls = "") {
  const e = h("span.die" + (cls ? "." + cls : ""), { "aria-label": String(d) });
  for (let k = 0; k < 9; k++) e.append(h("i" + (PIPS[d]?.includes(k) ? ".on" : "")));
  return e;
}

export default {
  id: "pig",
  accent: "#E0567A",
  players: [2, 4],
  name: { tr: "Açgözlü Zar", en: "Greedy Dice" },
  tag: { tr: "At, biriktir, 1 gelmeden dur", en: "Roll, bank it, stop before a 1" },
  rules: {
    tr: [
      "Sıran gelince zar at. Gelen sayı turun kumbarasına eklenir; istediğin kadar atmaya devam edebilirsin.",
      "\"Yeter\" dersen kumbaradaki puanlar hanene yazılır ve sıra geçer.",
      "1 gelirse o turun kumbarası yanar, sıra geçer. 50 puana ilk ulaşan kazanır.",
    ],
    en: [
      "On your turn, roll the die. The number goes into this turn's pot; keep rolling as long as you dare.",
      "Say \"Bank\" to add the pot to your score and pass the turn.",
      "Roll a 1 and the pot is lost and the turn passes. First to 50 points wins.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><rect x="5" y="9" width="17" height="17" rx="4" fill="currentColor" opacity=".18" transform="rotate(-12 13 17)"/><rect x="12" y="5" width="16" height="16" rx="4" fill="var(--p0)"/><g fill="#fff"><circle cx="16.5" cy="9.5" r="1.7"/><circle cx="20" cy="13" r="1.7"/><circle cx="23.5" cy="16.5" r="1.7"/></g></svg>',

  init(seed, first, n = 2) {
    return { n, seed: seed >>> 0, k: 0, score: Array(n).fill(0), pot: 0, rolls: [], turn: first, over: null, last: null };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    if (m?.t === "roll") {
      const d = roll(s);
      s.k++;
      if (d === 1) {
        s.last = { p, t: "bust", d, lost: s.pot, rolls: [...s.rolls, d] };
        s.pot = 0; s.rolls = [];
        s.turn = (p + 1) % s.n;
      } else {
        s.pot += d;
        s.rolls.push(d);
        s.last = { p, t: "roll", d };
      }
    } else if (m?.t === "hold") {
      if (!s.pot) bad();
      s.score[p] += s.pot;
      s.last = { p, t: "hold", got: s.pot, rolls: s.rolls };
      s.pot = 0; s.rolls = [];
      if (s.score[p] >= GOAL) s.over = { w: p };
      else s.turn = (p + 1) % s.n;
    } else bad();
    return s;
  },
  moves(s) { return s.over ? [] : s.pot >= 12 ? [{ t: "hold" }] : [{ t: "roll" }, ...(s.pot ? [{ t: "hold" }] : [])]; },
  info(s) { return s.score; },
  note(s, ui) {
    const l = s.last;
    if (!l || s.over) return "";
    if (l.t === "bust") return ui.L({ tr: `${ui.names[l.p]} 1 attı${l.lost ? `, ${l.lost} puan yandı` : ""}!`, en: `${ui.names[l.p]} rolled a 1${l.lost ? ` and lost ${l.lost} points` : ""}!` });
    if (l.t === "hold") return ui.L({ tr: `${ui.names[l.p]} ${l.got} puanı kasaya koydu.`, en: `${ui.names[l.p]} banked ${l.got} points.` });
    return "";
  },
  render(root, s, ui) {
    const l = s.last;
    const bd = h("div.bd.pig");
    // skor çizgileri: 50'ye doğru ilerleyen yollar
    const lanes = h("div.plane");
    s.score.forEach((v, q) => {
      const cur = q === s.turn && !s.over;
      const w = Math.min(100, (v / GOAL) * 100), pw = cur ? Math.min(100 - w, (s.pot / GOAL) * 100) : 0;
      lanes.append(h("div.lane.p" + q + (cur ? ".on" : "") + (s.over?.w === q ? ".won" : ""), null,
        h("span.lnm", { text: ui.names[q] }),
        h("span.ltr", null, h("i.lfill", { style: `width:${w}%` }), pw ? h("i.lpot", { style: `left:${w}%;width:${pw}%` }) : null),
        h("b.lsc", { text: String(v) })));
    });
    bd.append(lanes);
    // zar ve kumbara
    const shown = l && l.t !== "hold" ? l.d : null;
    const stage = h("div.pstage" + (l?.t === "bust" ? ".bust" : ""));
    stage.append(shown ? die(shown, ui.fresh && l.t !== "hold" ? "rolled" : "") : die(6, "idle"));
    stage.append(h("div.ppot", null, h("small", { text: ui.L({ tr: "Kumbara", en: "Pot" }) }), h("b", { text: String(s.pot) })));
    bd.append(stage);
    const hist = s.rolls.length ? s.rolls : l?.t === "bust" ? l.rolls : [];
    if (hist.length) bd.append(h("div.prolls", null, ...hist.map((d) => die(d, "mini" + (d === 1 ? ".one" : "")))));
    root.append(bd);
    if (ui.can) {
      root.append(h("div.bar", null,
        h("button.btn.p", { type: "button", onclick: () => ui.act({ t: "roll" }) }, ui.L({ tr: "Zar at", en: "Roll" })),
        h("button.btn", { type: "button", disabled: !s.pot, onclick: () => ui.act({ t: "hold" }) },
          s.pot ? ui.L({ tr: `Yeter, +${s.pot} kasaya`, en: `Bank +${s.pot}` }) : ui.L({ tr: "Yeter", en: "Bank" }))));
    }
  },
};
