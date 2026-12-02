// Beşle: 13x13 ızgarada beş taşı yan yana getiren kazanır.
import { h, clone, bad, int, lineAt } from "./util.js";

const N = 13;
const coarse = () => !!globalThis.matchMedia?.("(pointer: coarse)").matches;

export default {
  id: "five",
  accent: "#F0569B",
  players: [2, 4],
  name: { tr: "Beş Taş", en: "Five in a Row" },
  tag: { tr: "Beş taşı yan yana diz", en: "Five stones in a row" },
  rules: {
    tr: ["Sırayla boş bir kesişime taş koy.", "Beş taşını kesintisiz yatay, dikey ya da çapraz dizen kazanır. 3 ya da 4 kişide dört taş yeter.", "Tahta dolarsa berabere."],
    en: ["Take turns placing a stone on any empty point.", "Get five of your stones in an unbroken line across, down or diagonally to win. With 3 or 4 players, four is enough.", "If the board fills up, it is a draw."],
  },
  icon: '<svg viewBox="0 0 32 32"><path d="M4 8h24M4 16h24M4 24h24M8 4v24M16 4v24M24 4v24" stroke="currentColor" stroke-width="1.4" opacity=".3"/><g fill="var(--p0)"><circle cx="8" cy="24" r="3"/><circle cx="16" cy="16" r="3"/><circle cx="24" cy="8" r="3"/></g><g fill="var(--p1)"><circle cx="16" cy="24" r="3"/><circle cx="24" cy="16" r="3"/></g></svg>',

  init(seed, first, n = 2) {
    return { n, need: n > 2 ? 4 : 5, b: Array(N * N).fill(-1), turn: first, over: null, last: -1, line: null };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const i = int(m?.i, 0, N * N - 1);
    if (s.b[i] !== -1) bad();
    s.b[i] = p;
    s.last = i;
    const line = lineAt(s.b, N, N, i, s.need);
    if (line) { s.over = { w: p }; s.line = line; }
    else if (!s.b.includes(-1)) s.over = { w: -1 };
    else s.turn = (p + 1) % s.n;
    return s;
  },
  note(s, ui) {
    return ui.can && ui.mem?.pend >= 0 ? ui.L({ tr: "Koymak için aynı noktaya bir daha dokun.", en: "Tap the same point again to place it." }) : "";
  },
  render(root, s, ui) {
    const bd = h("div.bd.five" + (ui.can && coarse() ? ".confirm" : ""));
    s.b.forEach((v, i) => {
      const r = Math.floor(i / N), c = i % N;
      const cls = ["pt"];
      if (r === 0) cls.push("t"); if (r === N - 1) cls.push("b"); if (c === 0) cls.push("l"); if (c === N - 1) cls.push("r");
      if (i === s.last) cls.push("last");
      if (s.line?.includes(i)) cls.push("win");
      const can = ui.can && v === -1;
      // dokunmatik ekranda kareler küçük: ilk dokunuş taşı önizler, aynı yere ikinci dokunuş koyar
      const pend = ui.mem.pend === i && v < 0;
      if (pend) cls.push("pend");
      bd.append(h("button." + cls.join("."), {
        type: "button", disabled: !can, "aria-label": `${r + 1}-${c + 1}`,
        onclick: () => {
          if (coarse() && ui.mem.pend !== i) { ui.sfx?.("tap"); ui.mem.pend = i; ui.redraw(); return; }
          ui.mem.pend = -1;
          ui.act({ i });
        },
      }, v >= 0 ? h("span.pc.p" + v) : pend ? h("span.pc.ghost.p" + s.turn) : null));
    });
    root.append(bd);
  },
};
