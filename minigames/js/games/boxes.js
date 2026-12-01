// Kutu Kapmaca: noktaların arasına sırayla çizgi çek; bir kutunun dördüncü kenarını kapatan kutuyu alır
// ve bir daha oynar. Çok kutu alan kazanır.
import { h, clone, bad, int } from "./util.js";

// B x B kutu: 2 kişide 4x4, 3-4 kişide 5x5
const geo = (B) => {
  const HN = (B + 1) * B; // yatay çizgi sayısı
  const hId = (r, c) => r * B + c; // r 0..B, c 0..B-1
  const vId = (r, c) => HN + r * (B + 1) + c; // r 0..B-1, c 0..B
  return { B, LN: HN * 2, hId, vId, sides: (r, c) => [hId(r, c), hId(r + 1, c), vId(r, c), vId(r, c + 1)] };
};

export default {
  id: "boxes",
  accent: "#17B8A6",
  players: [2, 4],
  name: { tr: "Kutu Kapmaca", en: "Dots and Boxes" },
  tag: { tr: "Çizgi çek, kutuyu kap", en: "Draw lines, claim the boxes" },
  rules: {
    tr: ["Sırayla iki komşu nokta arasına bir çizgi çek.", "Bir kutunun dördüncü kenarını sen çizersen kutu senin olur ve bir daha oynarsın.", "Bütün kutular dolunca çok kutusu olan kazanır. 3 ya da 4 kişide tahta 5x5 kutudur."],
    en: ["Take turns drawing a line between two neighbouring dots.", "Draw the fourth side of a box and it is yours, and you go again.", "When every box is taken, the one with the most boxes wins. With 3 or 4 players the board has 5x5 boxes."],
  },
  icon: '<svg viewBox="0 0 32 32"><g fill="currentColor" opacity=".55"><circle cx="6" cy="6" r="2"/><circle cx="16" cy="6" r="2"/><circle cx="26" cy="6" r="2"/><circle cx="6" cy="16" r="2"/><circle cx="16" cy="16" r="2"/><circle cx="26" cy="16" r="2"/><circle cx="6" cy="26" r="2"/><circle cx="16" cy="26" r="2"/><circle cx="26" cy="26" r="2"/></g><rect x="7" y="7" width="8" height="8" fill="var(--p0)" opacity=".35"/><path d="M6 6h10v10H6z" fill="none" stroke="var(--p0)" stroke-width="2"/><path d="M16 16h10M26 16v10" stroke="var(--p1)" stroke-width="2"/></svg>',

  init(seed, first, n = 2) {
    const B = n > 2 ? 5 : 4;
    return { n, B, l: Array(geo(B).LN).fill(-1), box: Array(B * B).fill(-1), turn: first, over: null, last: -1 };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const { B, LN, sides } = geo(s.B);
    const l = int(m?.l, 0, LN - 1);
    if (s.l[l] !== -1) bad();
    s.l[l] = p;
    s.last = l;
    let got = 0;
    s.got = [];
    for (let r = 0; r < B; r++) for (let c = 0; c < B; c++) {
      const k = r * B + c;
      if (s.box[k] === -1 && sides(r, c).every((x) => s.l[x] !== -1)) { s.box[k] = p; got++; s.got.push(k); }
    }
    if (!s.box.includes(-1)) {
      const n = this.info(s), top = Math.max(...n);
      s.over = { w: n.filter((x) => x === top).length > 1 ? -1 : n.indexOf(top) };
    } else if (!got) s.turn = (p + 1) % s.n;
    return s;
  },
  info(s) {
    return Array.from({ length: s.n }, (_, p) => s.box.filter((x) => x === p).length);
  },
  render(root, s, ui) {
    const { B, hId, vId } = geo(s.B);
    const bd = h("div.bd.boxes.b" + B);
    for (let gr = 0; gr <= 2 * B; gr++) for (let gc = 0; gc <= 2 * B; gc++) {
      const r = gr >> 1, c = gc >> 1;
      if (gr % 2 === 0 && gc % 2 === 0) bd.append(h("span.dot"));
      else if (gr % 2 === 1 && gc % 2 === 1) {
        const o = s.box[r * B + c];
        bd.append(h("span.box" + (o >= 0 ? ".p" + o : "") + (s.got?.includes(r * B + c) ? ".got" : "")));
      } else {
        const id = gr % 2 === 0 ? hId(r, c) : vId(r, c);
        const o = s.l[id];
        bd.append(h("button.ln." + (gr % 2 === 0 ? "hz" : "vt") + (o >= 0 ? ".on.p" + o : "") + (id === s.last ? ".last" : ""), {
          type: "button", disabled: !ui.can || o >= 0, "aria-label": "line " + (id + 1), onclick: () => ui.act({ l: id }),
        }, h("i")));
      }
    }
    root.append(bd);
  },
};
