// Dörtle: 7 sütun, 6 satır. Pul seçilen sütunda en alta düşer; dört pulu yan yana getiren kazanır.
import { h, clone, bad, int, lineAt, piece } from "./util.js";


export default {
  id: "drop",
  accent: "#FFB627",
  players: [2, 4],
  name: { tr: "Dört Bir Arada", en: "Four in a Row" },
  tag: { tr: "Pulu at, dördünü yan yana getir", en: "Drop discs, line up four" },
  rules: {
    tr: ["Sırayla bir sütun seç; pulun o sütunda en alttaki boş yere düşer.", "Dört pulunu yatay, dikey ya da çapraz dizen kazanır.", "3 ya da 4 kişide tahta 9x7 olur.", "Tahta dolarsa berabere."],
    en: ["Take turns choosing a column; your disc falls to the lowest empty spot.", "Connect four of your discs across, down or diagonally to win.", "With 3 or 4 players the board is 9x7.", "If the board fills up, it is a draw."],
  },
  icon: '<svg viewBox="0 0 32 32"><rect x="3" y="6" width="26" height="22" rx="4" fill="none" stroke="currentColor" stroke-width="2" opacity=".35"/><circle cx="10" cy="22" r="3.2" fill="var(--p0)"/><circle cx="16" cy="22" r="3.2" fill="var(--p1)"/><circle cx="16" cy="15" r="3.2" fill="var(--p0)"/><circle cx="22" cy="22" r="3.2" fill="var(--p0)"/><path d="M22 2v7M19 6l3 3 3-3" fill="none" stroke="var(--p1)" stroke-width="2" stroke-linecap="round"/></svg>',

  init(seed, first, n = 2) {
    const W = n > 2 ? 9 : 7, H = n > 2 ? 7 : 6;
    return { n, W, H, b: Array(W * H).fill(-1), turn: first, over: null, last: -1, line: null };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    const { W, H } = s;
    if (s.over || s.turn !== p) bad();
    const c = int(m?.c, 0, W - 1);
    let r = H - 1;
    while (r >= 0 && s.b[r * W + c] !== -1) r--;
    if (r < 0) bad();
    const i = r * W + c;
    s.b[i] = p;
    s.last = i;
    const line = lineAt(s.b, W, H, i, 4);
    if (line) { s.over = { w: p }; s.line = line; }
    else if (!s.b.includes(-1)) s.over = { w: -1 };
    else s.turn = (p + 1) % s.n;
    return s;
  },
  render(root, s, ui) {
    const { W, H } = s;
    const bd = h("div.bd.drop" + (W > 7 ? ".wide" : ""));
    for (let c = 0; c < W; c++) {
      const full = s.b[c] !== -1;
      const col = h("button.col", { type: "button", disabled: !ui.can || full, "aria-label": String(c + 1), onclick: () => ui.act({ c }) });
      col.append(h("span.ghost", null, piece(s.turn)));
      for (let r = 0; r < H; r++) {
        const i = r * W + c, v = s.b[i];
        col.append(h("span.slot" + (i === s.last ? ".last" : "") + (s.line?.includes(i) ? ".win" : ""), null, v >= 0 ? piece(v, i === s.last ? "drop-in" : "") : null));
      }
      bd.append(col);
    }
    root.append(bd);
  },
};
