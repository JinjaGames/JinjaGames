// Çapraz Dama: 8x8, taşlar koyu karelerde çapraz ilerler. Taş almak zorunlu, art arda alış devam eder,
// karşı uca ulaşan taş "kral" olur ve geri de gidebilir.
import { h, clone, bad, int } from "./util.js";

const N = 8;
const DRAW_PLIES = 60; // taş alınmadan bu kadar hamle geçerse berabere
// 0 boş, 1 / 2 oyuncu 0'ın taşı / kralı, 3 / 4 oyuncu 1'in taşı / kralı
const owner = (v) => (v === 0 ? -1 : v <= 2 ? 0 : 1);
const isKing = (v) => v === 2 || v === 4;
const dirs = (v) => (isKing(v) ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : owner(v) === 0 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);
const at = (r, c) => (r >= 0 && r < N && c >= 0 && c < N ? r * N + c : -1);

function movesFrom(b, i) {
  const v = b[i], p = owner(v), r = Math.floor(i / N), c = i % N;
  const steps = [], jumps = [];
  for (const [dr, dc] of dirs(v)) {
    const a = at(r + dr, c + dc);
    if (a < 0) continue;
    if (b[a] === 0) steps.push({ f: i, t: a });
    else if (owner(b[a]) === 1 - p) {
      const l = at(r + 2 * dr, c + 2 * dc);
      if (l >= 0 && b[l] === 0) jumps.push({ f: i, t: l, x: a });
    }
  }
  return { steps, jumps };
}
export function legal(s, p) {
  if (s.chain >= 0) return movesFrom(s.b, s.chain).jumps;
  const steps = [], jumps = [];
  s.b.forEach((v, i) => {
    if (owner(v) !== p) return;
    const m = movesFrom(s.b, i);
    steps.push(...m.steps);
    jumps.push(...m.jumps);
  });
  return jumps.length ? jumps : steps;
}

export default {
  id: "dama",
  accent: "#F0803C",
  players: [2, 2],
  name: { tr: "Çapraz Dama", en: "Checkers" },
  tag: { tr: "Çapraz dama: atla, al, kral ol", en: "Jump, capture, get crowned" },
  rules: {
    tr: [
      "Taşlar koyu karelerde, çapraz ve ileri doğru birer kare gider.",
      "Önündeki rakip taşın arkası boşsa üstünden atlayarak alırsın. Alabiliyorsan almak zorundasın; aynı taşla alabildiğin kadar art arda al.",
      "Karşı uca ulaşan taş kral olur (taç simgesi) ve geri de gidebilir.",
      "Rakibin taşı kalmazsa ya da oynayacak hamlesi kalmazsa kazanırsın. 60 hamle boyunca taş alınmazsa berabere.",
    ],
    en: [
      "Pieces sit on the dark squares and move one square diagonally forward.",
      "If the square behind an enemy piece is empty, jump over it to capture. Capturing is mandatory; keep jumping with the same piece while you can.",
      "A piece that reaches the far row becomes a king (crown) and may move backward too.",
      "Win when your opponent has no pieces or no legal move. 60 moves without a capture is a draw.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><path d="M4 4h8v8H4zM20 4h8v8h-8zM12 12h8v8h-8zM4 20h8v8H4zM20 20h8v8h-8z" fill="currentColor" opacity=".2"/><circle cx="8" cy="24" r="3.3" fill="var(--p0)"/><circle cx="16" cy="16" r="3.3" fill="var(--p1)"/><circle cx="24" cy="8" r="3.3" fill="var(--p0)"/><path d="M8 24l14-14" stroke="var(--p0)" stroke-width="1.6" stroke-dasharray="2 2.5"/></svg>',

  init(seed, first) {
    const b = Array(N * N).fill(0);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if ((r + c) % 2 !== 1) continue;
      if (r < 3) b[r * N + c] = 3;
      else if (r > 4) b[r * N + c] = 1;
    }
    return { b, turn: first, over: null, chain: -1, last: null, quiet: 0 };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const f = int(m?.f, 0, N * N - 1), t = int(m?.t, 0, N * N - 1);
    const mv = legal(s, p).find((x) => x.f === f && x.t === t);
    if (!mv) bad();
    const v = s.b[f];
    s.b[t] = v;
    s.b[f] = 0;
    s.last = { f, t, x: mv.x ?? -1, xv: mv.x != null ? s0.b[mv.x] : 0 };
    const tr = Math.floor(t / N);
    let crowned = false;
    if (!isKing(v) && ((p === 0 && tr === 0) || (p === 1 && tr === N - 1))) { s.b[t] = v + 1; crowned = true; }
    if (mv.x != null) {
      s.b[mv.x] = 0;
      s.quiet = 0;
      s.chain = -1;
      if (!crowned && movesFrom(s.b, t).jumps.length) { s.chain = t; return s; }
    } else s.quiet++;
    s.chain = -1;
    s.turn = 1 - p;
    if (!legal(s, s.turn).length) s.over = { w: p };
    else if (s.quiet >= DRAW_PLIES) s.over = { w: -1 };
    return s;
  },
  info(s) {
    const n = [0, 0];
    for (const v of s.b) if (v) n[owner(v)]++;
    return n;
  },
  render(root, s, ui) {
    const moves = s.over ? [] : legal(s, s.turn);
    const sel = s.chain >= 0 ? s.chain : ui.mem.sel ?? -1;
    const movable = new Set(moves.map((m) => m.f));
    const targets = new Map(moves.filter((m) => m.f === sel).map((m) => [m.t, m]));
    const bd = h("div.bd.dama" + (ui.flip ? ".flip" : ""));
    for (let dr = 0; dr < N; dr++) for (let dc = 0; dc < N; dc++) {
      const r = ui.flip ? N - 1 - dr : dr, c = ui.flip ? N - 1 - dc : dc, i = r * N + c;
      const dark = (r + c) % 2 === 1;
      const v = s.b[i];
      const cls = ["sq", dark ? "dk" : "lt"];
      if (s.last && (s.last.f === i || s.last.t === i)) cls.push("last");
      if (i === sel) cls.push("sel");
      if (ui.can && movable.has(i)) cls.push("can");
      if (targets.has(i)) cls.push("tg");
      const click = ui.can && (targets.has(i) ? () => { ui.mem.sel = -1; ui.act({ f: sel, t: i }); }
        : movable.has(i) && s.chain < 0 ? () => { ui.mem.sel = i; ui.redraw(); } : null);
      let pc = v ? h("span.pc.p" + owner(v) + (isKing(v) ? ".king" : "")) : null;
      if (pc && s.last && s.last.t === i) {
        const sg = ui.flip ? -1 : 1, [fr, fc] = [Math.floor(s.last.f / N), s.last.f % N];
        pc.classList.add("slid");
        // taş karenin %76'sı: bir kare = taşın %131,6'sı
        pc.style.setProperty("--dx", (fc - c) * sg * 131.6 + "%");
        pc.style.setProperty("--dy", (fr - r) * sg * 131.6 + "%");
      }
      if (!v && s.last && s.last.x === i && s.last.xv) pc = h("span.pc.capt.p" + owner(s.last.xv) + (isKing(s.last.xv) ? ".king" : ""));
      bd.append(h("button." + cls.join("."), { type: "button", disabled: !click, tabindex: dark ? null : "-1", onclick: click }, pc));
    }
    root.append(bd);
  },
};
