// Son Taş: birkaç sırada taşlar. Sırayla tek bir sıradan istediğin kadar taş al; son taşı alan kazanır.
import { h, clone, bad, int, rng } from "./util.js";

const SETS = [[1, 3, 5, 7], [3, 4, 5], [2, 4, 6, 8], [1, 2, 4, 6, 7], [3, 5, 7], [2, 3, 5, 6]];

export default {
  id: "nim",
  accent: "#6D6BF0",
  players: [2, 4],
  name: { tr: "Son Taş", en: "Last Stone" },
  tag: { tr: "Taş al, sonuncusunu sen kap", en: "Take stones, grab the last one" },
  rules: {
    tr: ["Sırayla tek bir sıradan en az bir taş al; o sıradan istediğin kadar alabilirsin.", "Bir taşa dokununca o taş ve sağındakiler seçilir; \"Al\" ile onayla.", "Son taşı alan kazanır. Her turda taş dizilişi değişir."],
    en: ["Take turns removing at least one stone from a single row; take as many as you like from it.", "Tap a stone to select it and every stone to its right, then confirm with \"Take\".", "Whoever takes the last stone wins. The layout changes every round."],
  },
  icon: '<svg viewBox="0 0 32 32"><g fill="var(--p1)"><circle cx="16" cy="7" r="2.6"/><circle cx="11" cy="15" r="2.6"/><circle cx="16" cy="15" r="2.6"/><circle cx="21" cy="15" r="2.6"/></g><g fill="currentColor" opacity=".35"><circle cx="6" cy="23" r="2.6"/><circle cx="11" cy="23" r="2.6"/><circle cx="16" cy="23" r="2.6"/></g><g fill="var(--p0)"><circle cx="21" cy="23" r="2.6"/><circle cx="26" cy="23" r="2.6"/></g></svg>',

  init(seed, first, n = 2) {
    const rows = SETS[Math.floor(rng(seed)() * SETS.length)].slice();
    return { n, rows, start: rows.slice(), turn: first, over: null, last: null, gone: rows.map(() => []) };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const r = int(m?.r, 0, s.rows.length - 1);
    const n = int(m?.n, 1, s.rows[r]);
    s.rows[r] -= n;
    s.last = { r, n, p };
    if (s.rows.every((x) => !x)) s.over = { w: p };
    else s.turn = (p + 1) % s.n;
    return s;
  },
  note(s, ui) {
    return s.last && !s.over ? ui.L({ tr: `${ui.names[s.last.p]} ${s.last.r + 1}. sıradan ${s.last.n} taş aldı.`, en: `${ui.names[s.last.p]} took ${s.last.n} from row ${s.last.r + 1}.` }) : "";
  },
  render(root, s, ui) {
    const sel = ui.mem.sel && ui.mem.sel.key === JSON.stringify(s.rows) ? ui.mem.sel : null;
    const bd = h("div.bd.nim");
    s.rows.forEach((left, r) => {
      const row = h("div.nrow");
      row.append(h("span.rn", { text: String(r + 1) }));
      for (let k = 0; k < s.start[r]; k++) {
        if (k >= left) {
          const just = s.last && s.last.r === r && k < left + s.last.n;
          const g = h("span.st.gone" + (just ? ".just" : ""));
          if (just) { g.style.setProperty("--i", k - left); g.append(h("i")); }
          row.append(g);
          continue;
        }
        const picked = sel && sel.r === r && k >= sel.k;
        row.append(h("button.st" + (picked ? ".pick" : ""), {
          type: "button", disabled: !ui.can, "aria-label": `${r + 1}: ${left - k}`,
          onclick: () => { ui.sfx?.("tap"); ui.mem.sel = { r, k, key: JSON.stringify(s.rows) }; ui.redraw(); },
        }));
      }
      bd.append(row);
    });
    root.append(bd);
    if (ui.can) {
      const n = sel ? s.rows[sel.r] - sel.k : 0;
      root.append(h("div.bar", null, h("button.btn.p", {
        type: "button", disabled: !n,
        onclick: () => { ui.mem.sel = null; ui.act({ r: sel.r, n }); },
      }, n ? ui.L({ tr: `${n} taş al`, en: `Take ${n}` }) : ui.L({ tr: "Bir taş seç", en: "Pick a stone" }))));
    }
  },
};
