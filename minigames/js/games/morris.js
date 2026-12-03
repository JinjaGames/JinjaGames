// Dokuz Taş (değirmen): iç içe üç kare, 24 nokta. Önce sırayla dokuz taşını yerleştir, sonra taşları komşu noktaya
// kaydır. Üç taşını bir çizgide dizen (değirmen) rakibin bir taşını alır. Üç taşı kalan uçabilir (her boş noktaya gider).
// Taşı ikiden aza inen ya da sırası geldiğinde oynayacak hamlesi olmayan kaybeder.
import { h, clone, bad, int } from "./util.js";

const P = 24;
// 7x7 ızgaradaki yerler: dış, orta, iç kare; her biri sol üstten saat yönünde 8 nokta
const XY = [
  [0, 0], [3, 0], [6, 0], [6, 3], [6, 6], [3, 6], [0, 6], [0, 3],
  [1, 1], [3, 1], [5, 1], [5, 3], [5, 5], [3, 5], [1, 5], [1, 3],
  [2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [2, 3],
];
const ADJ = Array.from({ length: P }, () => []);
const link = (a, b) => { ADJ[a].push(b); ADJ[b].push(a); };
for (let r = 0; r < 3; r++) for (let j = 0; j < 8; j++) link(r * 8 + j, r * 8 + ((j + 1) % 8));
for (const j of [1, 3, 5, 7]) { link(j, 8 + j); link(8 + j, 16 + j); }
const MILLS = [];
for (let r = 0; r < 3; r++) for (const j of [0, 2, 4, 6]) MILLS.push([r * 8 + j, r * 8 + j + 1, r * 8 + ((j + 2) % 8)]);
for (const j of [1, 3, 5, 7]) MILLS.push([j, 8 + j, 16 + j]);
const QUIET = 60; // taş alınmadan bu kadar hamle geçerse berabere

const millAt = (b, i) => MILLS.find((m) => m.includes(i) && m.every((k) => b[k] === b[i] && b[i] >= 0)) || null;
const count = (s, p) => s.b.filter((v) => v === p).length;
const alive = (s, p) => count(s, p) + s.hand[p];
const flying = (s, p) => !s.hand[p] && count(s, p) === 3;
/** Alınabilecek rakip taşlar: değirmende olmayanlar; hepsi değirmendeyse herhangi biri. */
function takeable(s, p) {
  const opp = 1 - p;
  const all = s.b.map((v, i) => (v === opp ? i : -1)).filter((i) => i >= 0);
  const free = all.filter((i) => !millAt(s.b, i));
  return free.length ? free : all;
}
function targets(s, p, f) {
  if (s.b[f] !== p) return [];
  if (flying(s, p)) return s.b.map((v, i) => (v < 0 ? i : -1)).filter((i) => i >= 0);
  return ADJ[f].filter((i) => s.b[i] < 0);
}
function canMove(s, p) {
  if (s.hand[p]) return s.b.includes(-1);
  return s.b.some((v, f) => v === p && targets(s, p, f).length);
}
const pct = (v) => 6 + v * (88 / 6);

export default {
  id: "morris",
  accent: "#C9853E",
  players: [2, 2],
  name: { tr: "Dokuz Taş", en: "Nine Men's Morris" },
  tag: { tr: "Üçünü diz, rakibin taşını al", en: "Line up three, take a stone" },
  rules: {
    tr: [
      "Önce sırayla dokuz taşını boş noktalara yerleştir. Taşlar bitince sırayla bir taşını çizgi boyunca komşu boş noktaya kaydır.",
      "Bir çizgide üç taşını dizersen (değirmen) rakibin bir taşını alırsın. Değirmendeki taşlar, başka taş kalmadıkça alınamaz.",
      "Üç taşı kalan oyuncu uçabilir: taşını istediği boş noktaya koyar. Taşı ikiye inen ya da oynayacak hamlesi kalmayan kaybeder.",
    ],
    en: [
      "First take turns placing your nine stones on empty points. Once they are all down, slide one stone along a line to a neighbouring empty point.",
      "Line up three of your stones (a mill) to take one of your opponent's stones. Stones in a mill are safe unless nothing else is left.",
      "With only three stones left you may fly to any empty point. Drop to two stones, or have no move on your turn, and you lose.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-width="1.6" opacity=".45"><rect x="4" y="4" width="24" height="24" rx="1"/><rect x="9" y="9" width="14" height="14" rx="1"/><path d="M16 4v5M16 23v5M4 16h5M23 16h5"/></g><g fill="var(--p0)"><circle cx="4" cy="4" r="3"/><circle cx="16" cy="4" r="3"/><circle cx="28" cy="4" r="3"/></g><circle cx="23" cy="23" r="3" fill="var(--p1)"/><circle cx="9" cy="16" r="3" fill="var(--p1)"/></svg>',

  init(seed, first) {
    return { n: 2, b: Array(P).fill(-1), hand: [9, 9], turn: first, rm: false, quiet: 0, over: null, last: null, mill: null };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const opp = 1 - p;
    if (s.rm) {
      const x = int(m?.x, 0, P - 1);
      if (!takeable(s, p).includes(x)) bad();
      s.b[x] = -1;
      s.rm = false;
      s.quiet = 0;
      s.last = { p, x };
      s.mill = null;
    } else {
      const i = int(m?.i, 0, P - 1);
      if (s.b[i] !== -1) bad();
      if (s.hand[p]) {
        if (m.f != null) bad();
        s.hand[p]--;
        s.last = { p, i };
      } else {
        const f = int(m?.f, 0, P - 1);
        if (!targets(s, p, f).includes(i)) bad();
        s.b[f] = -1;
        s.last = { p, f, i };
      }
      s.b[i] = p;
      s.quiet++;
      s.mill = millAt(s.b, i);
      if (s.mill && takeable(s, p).length) { s.rm = true; return s; } // aynı oyuncu bir taş alır
    }
    if (alive(s, opp) < 3) s.over = { w: p };
    else if (!canMove(s, opp)) s.over = { w: p };
    else if (s.quiet >= QUIET) s.over = { w: -1 };
    else s.turn = opp;
    return s;
  },
  /** Sıradaki oyuncunun bütün geçerli hamleleri (gösterimler bunlardan seçer). */
  moves(s) {
    if (s.over) return [];
    const p = s.turn;
    if (s.rm) return takeable(s, p).map((x) => ({ x }));
    if (s.hand[p]) return s.b.map((v, i) => (v < 0 ? { i } : null)).filter(Boolean);
    const out = [];
    s.b.forEach((v, f) => { if (v === p) for (const i of targets(s, p, f)) out.push({ f, i }); });
    return out;
  },
  info(s) { return [alive(s, 0), alive(s, 1)]; },
  note(s, ui) {
    if (s.over) return "";
    const p = s.turn;
    if (s.rm) return ui.L({ tr: `${ui.names[p]} değirmen kurdu: rakibin bir taşını alacak.`, en: `${ui.names[p]} made a mill and takes a stone.` });
    if (s.hand[p]) return ui.L({ tr: `${ui.names[p]} taş yerleştiriyor · elde ${s.hand[p]} taş`, en: `${ui.names[p]} is placing · ${s.hand[p]} left in hand` });
    if (flying(s, p)) return ui.L({ tr: `${ui.names[p]} üç taşa indi: istediği boş noktaya uçabilir.`, en: `${ui.names[p]} is down to three and can fly to any empty point.` });
    return ui.can && ui.mem.sel == null ? ui.L({ tr: "Kaydırmak için önce kendi taşına dokun.", en: "Tap one of your stones to move it." }) : "";
  },
  render(root, s, ui) {
    const p = s.turn;
    const sel = ui.can && !s.rm && !s.hand[p] && ui.mem.sel != null && s.b[ui.mem.sel] === p && ui.mem.key === s.b.join() ? ui.mem.sel : -1;
    const tg = sel >= 0 ? targets(s, p, sel) : [];
    const take = ui.can && s.rm ? takeable(s, p) : [];
    const bd = h("div.bd.morris");
    const lines = MILLS.map((m) => `<path d="M${pct(XY[m[0]][0])} ${pct(XY[m[0]][1])}L${pct(XY[m[2]][0])} ${pct(XY[m[2]][1])}"/>`).join("");
    const svg = h("div.mlines");
    svg.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${lines}</svg>`;
    bd.append(svg);
    for (let i = 0; i < P; i++) {
      const v = s.b[i];
      const cls = ["mp"];
      if (s.mill?.includes(i)) cls.push("mill");
      if (i === s.last?.i) cls.push("last");
      if (i === sel) cls.push("sel");
      let can = false, on = null;
      if (!ui.can) can = false;
      else if (s.rm) { can = take.includes(i); if (can) cls.push("prey"); }
      else if (s.hand[p]) { can = v < 0; if (can) cls.push("tg"); }
      else if (v === p) { can = targets(s, p, i).length > 0; if (can) cls.push("own"); on = () => { ui.sfx?.("select"); ui.mem.sel = i; ui.mem.key = s.b.join(); ui.redraw(); }; }
      else if (tg.includes(i)) { can = true; cls.push("tg"); on = () => { ui.mem.sel = null; ui.act({ f: sel, i }); }; }
      if (can && !on) on = () => { ui.mem.sel = null; ui.act(s.rm ? { x: i } : { i }); };
      const gone = s.last && s.last.x === i && v < 0;
      if (gone) cls.push("taken");
      const slid = s.last && s.last.f >= 0 && s.last.i === i;
      bd.append(h("button." + cls.join("."), {
        type: "button", disabled: !can, style: `left:${pct(XY[i][0])}%;top:${pct(XY[i][1])}%`, "aria-label": String(i + 1), onclick: on,
      }, v >= 0 ? h("span.pc.p" + v + (slid ? ".slid" : i === s.last?.i ? ".put" : ""), slid ? { style: `--dx:${((pct(XY[s.last.f][0]) - pct(XY[i][0])) * 11.4).toFixed(1)}%;--dy:${((pct(XY[s.last.f][1]) - pct(XY[i][1])) * 11.4).toFixed(1)}%` } : null)
        : gone ? h("span.pc.ghost.p" + (1 - s.last.p)) : null));
    }
    root.append(bd);
    // elde kalan taşlar
    const tray = h("div.mtray");
    for (const q of [0, 1]) {
      const row = h("div.mhand" + (q === p && !s.over ? ".on" : ""));
      for (let k = 0; k < s.hand[q]; k++) row.append(h("span.pc.p" + q));
      tray.append(row);
    }
    if (s.hand[0] || s.hand[1]) root.append(tray);
  },
};
