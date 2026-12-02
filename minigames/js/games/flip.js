// Çevir: 8x8. Taşını, rakibin taşlarını kendi iki taşının arasına alacak yere koy; aradakiler senin rengine döner.
import { h, clone, bad, int } from "./util.js";

const N = 8;
const D = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

function flips(b, i, p) {
  if (b[i] !== -1) return [];
  const r0 = Math.floor(i / N), c0 = i % N, out = [];
  for (const [dr, dc] of D) {
    const run = [];
    let r = r0 + dr, c = c0 + dc;
    while (r >= 0 && r < N && c >= 0 && c < N && b[r * N + c] === 1 - p) { run.push(r * N + c); r += dr; c += dc; }
    if (run.length && r >= 0 && r < N && c >= 0 && c < N && b[r * N + c] === p) out.push(...run);
  }
  return out;
}
const anyMove = (b, p) => b.some((_, i) => flips(b, i, p).length > 0);

export default {
  id: "flip",
  accent: "#2FB463",
  players: [2, 2],
  name: { tr: "Çevirmece", en: "Reversi" },
  tag: { tr: "Arada kalanı kendi rengine çevir", en: "Trap discs to flip them" },
  rules: {
    tr: [
      "Taşını, rakip taşları kendi taşınla yeni taşın arasında (düz ya da çapraz bir sırada) kıstıracak bir kareye koy.",
      "Kıstırılan bütün rakip taşlar senin rengine döner. Noktalı kareler oynayabileceğin yerlerdir.",
      "Oynayacak yerin yoksa sıra rakibe geçer. Kimse oynayamayınca çok taşı olan kazanır.",
    ],
    en: [
      "Place a disc so that a straight or diagonal row of enemy discs is trapped between it and another of your discs.",
      "All trapped discs flip to your colour. Dotted squares show where you can play.",
      "If you have no move, your turn passes. When nobody can move, the one with more discs wins.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="4" fill="currentColor" opacity=".12"/><circle cx="11" cy="11" r="5" fill="var(--p0)"/><circle cx="21" cy="11" r="5" fill="var(--p1)"/><circle cx="11" cy="21" r="5" fill="var(--p1)"/><circle cx="21" cy="21" r="5" fill="var(--p0)"/></svg>',

  init(seed, first) {
    const b = Array(N * N).fill(-1);
    b[27] = 1; b[36] = 1; b[28] = 0; b[35] = 0;
    return { b, turn: first, over: null, last: -1, flipped: [], passed: false };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const i = int(m?.i, 0, N * N - 1);
    const f = flips(s.b, i, p);
    if (!f.length) bad();
    s.b[i] = p;
    for (const x of f) s.b[x] = p;
    s.last = i;
    s.flipped = f;
    s.passed = false;
    if (anyMove(s.b, 1 - p)) s.turn = 1 - p;
    else if (anyMove(s.b, p)) s.passed = true; // rakip oynayamıyor: sıra yine bende
    else {
      const n = this.info(s);
      s.over = { w: n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1 };
    }
    return s;
  },
  info(s) {
    return [s.b.filter((x) => x === 0).length, s.b.filter((x) => x === 1).length];
  },
  note(s, ui) {
    return s.passed && !s.over ? ui.L({ tr: `${ui.names[1 - s.turn]} oynayamadı; ${ui.names[s.turn]} bir daha oynuyor.`, en: `${ui.names[1 - s.turn]} had no move, so ${ui.names[s.turn]} plays again.` }) : "";
  },
  render(root, s, ui) {
    const bd = h("div.bd.flip");
    s.b.forEach((v, i) => {
      const ok = !s.over && ui.can && v === -1 && flips(s.b, i, s.turn).length > 0;
      const cls = ["sq"];
      if (ok) cls.push("hint");
      if (i === s.last) cls.push("last");
      const pc = v >= 0 ? h("span.pc.p" + v + (s.flipped.includes(i) ? ".turned" : "")) : null;
      if (pc && s.flipped.includes(i)) {
        const d = Math.max(Math.abs(Math.floor(i / N) - Math.floor(s.last / N)), Math.abs((i % N) - (s.last % N)));
        pc.style.setProperty("--i", d);
      }
      bd.append(h("button." + cls.join("."), { type: "button", disabled: !ok, onclick: () => ui.act({ i }) }, pc));
    });
    root.append(bd);
  },
};
