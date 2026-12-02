// Üçle: 3x3 tahtada üç işaret yan yana. Her oyuncunun tahtada en çok 3 işareti olur;
// 4. işaretini koyunca en eski işareti silinir. Bu yüzden oyun beraberlikle tıkanmaz.
import { h, clone, bad, int, lineAt } from "./util.js";

const MAX_PLIES = 80;

export default {
  id: "triad",
  accent: "#FF5C4D",
  players: [2, 2],
  name: { tr: "Kaybolan XOX", en: "Vanishing Tic-Tac-Toe" },
  tag: { tr: "Üçü yan yana; en eski işaretin kaybolur", en: "Three in a row; your oldest mark vanishes" },
  rules: {
    tr: [
      "Sırayla boş bir kareye işaretini koy.",
      "Kendi işaretlerinden üçünü yatay, dikey ya da çapraz dizen kazanır.",
      "Tahtada en çok 3 işaretin olabilir: 4.yü koyunca en eskisi silinir. Silinecek olan soluk görünür.",
    ],
    en: [
      "Take turns placing your mark on an empty square.",
      "Line up three of your marks across, down or diagonally to win.",
      "You can have at most 3 marks on the board: placing a 4th removes your oldest one. The one about to vanish is shown faded.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><path d="M11 4v24M21 4v24M4 11h24M4 21h24" stroke="currentColor" stroke-width="2" opacity=".35"/><path d="M5 5l4 4M9 5l-4 4" stroke="var(--p0)" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="16" r="2.6" fill="none" stroke="var(--p1)" stroke-width="2.2"/><path d="M23 23l4 4M27 23l-4 4" stroke="var(--p0)" stroke-width="2.4" stroke-linecap="round"/></svg>',

  init(seed, first) {
    return { b: Array(9).fill(-1), q: [[], []], turn: first, over: null, last: -1, line: null, plies: 0 };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const i = int(m?.i, 0, 8);
    if (s.b[i] !== -1) bad();
    s.b[i] = p;
    s.q[p].push(i);
    s.vanish = -1;
    if (s.q[p].length > 3) { s.vanish = s.q[p].shift(); s.b[s.vanish] = -1; }
    s.last = i;
    s.plies++;
    const line = lineAt(s.b, 3, 3, i, 3);
    if (line) { s.over = { w: p }; s.line = line; }
    else if (s.plies >= MAX_PLIES) s.over = { w: -1 };
    else s.turn = 1 - p;
    return s;
  },
  render(root, s, ui) {
    const fade = !s.over && s.q[s.turn].length === 3 ? s.q[s.turn][0] : -1;
    const bd = h("div.bd.triad");
    s.b.forEach((v, i) => {
      const cls = ["cell"];
      if (i === s.last) cls.push("last");
      if (s.line?.includes(i)) cls.push("win");
      if (i === fade) cls.push("fade");
      const can = ui.can && v === -1;
      bd.append(h("button." + cls.join("."), {
        type: "button", disabled: !can, "aria-label": `${Math.floor(i / 3) + 1}-${(i % 3) + 1}`,
        onclick: () => ui.act({ i }),
      }, v >= 0 ? mark(v) : i === s.vanish ? h("span.puff") : null));
    });
    root.append(bd);
  },
};

export function mark(p) {
  const e = document.createElement("span");
  e.className = "mk p" + p;
  e.innerHTML = p === 0
    ? '<svg viewBox="0 0 40 40"><path d="M10 10l20 20M30 10L10 30"/></svg>'
    : '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11"/></svg>';
  return e;
}
