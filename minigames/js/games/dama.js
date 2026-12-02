// Dama (Türk daması): 8x8, bütün kareler kullanılır. Taşlar ileri ya da yana birer kare gider, geri gitmez.
// Alma zorunludur ve en çok taşı alan yol seçilmelidir; alınan taş hemen kalkar, aynı taşla art arda alınır
// (bir alıştan hemen sonra ters yöne dönülmez). Karşı uca varan taş "dama" olur: dört yönde istediği kadar gider,
// uzaktaki taşı da atlayarak alır.
import { h, clone, bad, int } from "./util.js";

const N = 8;
const DRAW_PLIES = 60; // taş alınmadan bu kadar hamle geçerse berabere
// 0 boş, 1 / 2 oyuncu 0'ın taşı / daması, 3 / 4 oyuncu 1'in taşı / daması
const owner = (v) => (v === 0 ? -1 : v <= 2 ? 0 : 1);
const isKing = (v) => v === 2 || v === 4;
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // yukarı, aşağı, sol, sağ
const opp = (d) => (d < 0 ? -1 : d ^ 1); // 0<->1, 2<->3
const fwd = (p) => (p === 0 ? 0 : 1); // oyuncu 0 yukarı, oyuncu 1 aşağı gider
const dirsOf = (v) => (isKing(v) ? [0, 1, 2, 3] : [fwd(owner(v)), 2, 3]);
const at = (r, c) => (r >= 0 && r < N && c >= 0 && c < N ? r * N + c : -1);

/** i'deki taşın alıcı hamleleri (son yönün tersi hariç). */
function jumpsFrom(b, i, last = -1) {
  const v = b[i], p = owner(v), r = Math.floor(i / N), c = i % N, out = [];
  for (const d of dirsOf(v)) {
    if (last >= 0 && d === opp(last)) continue;
    const [dr, dc] = DIRS[d];
    if (isKing(v)) {
      let k = 1, a;
      while ((a = at(r + dr * k, c + dc * k)) >= 0 && b[a] === 0) k++;
      if (a < 0 || owner(b[a]) !== 1 - p) continue;
      for (let j = k + 1; ; j++) {
        const l = at(r + dr * j, c + dc * j);
        if (l < 0 || b[l] !== 0) break;
        out.push({ f: i, t: l, x: a, d });
      }
    } else {
      const a = at(r + dr, c + dc), l = at(r + 2 * dr, c + 2 * dc);
      if (a >= 0 && l >= 0 && owner(b[a]) === 1 - p && b[l] === 0) out.push({ f: i, t: l, x: a, d });
    }
  }
  return out;
}
function stepsFrom(b, i) {
  const v = b[i], r = Math.floor(i / N), c = i % N, out = [];
  for (const d of dirsOf(v)) {
    const [dr, dc] = DIRS[d];
    for (let k = 1; ; k++) {
      const a = at(r + dr * k, c + dc * k);
      if (a < 0 || b[a] !== 0) break;
      out.push({ f: i, t: a, d });
      if (!isKing(v)) break;
    }
  }
  return out;
}
function jumpTo(b, m) {
  const nb = b.slice();
  nb[m.t] = nb[m.f]; nb[m.f] = 0; nb[m.x] = 0;
  return nb;
}
/** i'deki taşla (son yön last) alınabilecek en çok taş sayısı. */
function best(b, i, last) {
  let m = 0;
  for (const j of jumpsFrom(b, i, last)) m = Math.max(m, 1 + best(jumpTo(b, j), j.t, j.d));
  return m;
}
export function legal(s, p) {
  if (s.chain >= 0) return jumpsFrom(s.b, s.chain, s.dir).filter((j) => 1 + best(jumpTo(s.b, j), j.t, j.d) === s.need);
  const jumps = [];
  let top = 0;
  s.b.forEach((v, i) => {
    if (owner(v) !== p) return;
    for (const j of jumpsFrom(s.b, i)) {
      const n = 1 + best(jumpTo(s.b, j), j.t, j.d);
      if (n > top) { top = n; jumps.length = 0; }
      if (n === top) jumps.push(j);
    }
  });
  if (jumps.length) return jumps;
  const steps = [];
  s.b.forEach((v, i) => { if (owner(v) === p) steps.push(...stepsFrom(s.b, i)); });
  return steps;
}

export default {
  id: "dama",
  accent: "#F0803C",
  players: [2, 2],
  name: { tr: "Dama", en: "Turkish Draughts" },
  tag: { tr: "İleri, yana; en çok taşı al", en: "Forward, sideways, take the most" },
  rules: {
    tr: [
      "Taşlar ileri ya da yana birer kare gider; geri gidemez.",
      "Önündeki ya da yanındaki rakip taşın arkası boşsa üstünden atlayıp alırsın. Alabiliyorsan almak zorundasın ve en çok taşı alan yolu seçmelisin; aynı taşla art arda alırsın.",
      "Karşı uca varan taş dama olur: dört yönde istediği kadar gider, uzaktaki taşı da atlayarak alır.",
      "Rakibin taşı ya da hamlesi kalmazsa kazanırsın. 60 hamle boyunca taş alınmazsa berabere.",
    ],
    en: [
      "Pieces move one square forward or sideways, never backward.",
      "Jump over an enemy piece in front or beside you into the empty square behind it to capture. Capturing is mandatory and you must take the route that captures the most; keep jumping with the same piece.",
      "A piece reaching the far row becomes a king: it moves any distance in four directions and captures from afar.",
      "Win when your opponent has no pieces or moves left. 60 moves without a capture is a draw.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><path d="M4 4h24v24H4z" fill="currentColor" opacity=".12"/><path d="M4 12h24M4 20h24M12 4v24M20 4v24" stroke="currentColor" stroke-width="1" opacity=".3"/><circle cx="8" cy="24" r="3.3" fill="var(--p0)"/><circle cx="16" cy="24" r="3.3" fill="var(--p0)"/><circle cx="16" cy="16" r="3.3" fill="var(--p1)"/><circle cx="24" cy="8" r="3.3" fill="var(--p1)"/><path d="M16 21v-9" stroke="var(--p0)" stroke-width="1.6" stroke-dasharray="2 2.5"/></svg>',

  init(seed, first) {
    const b = Array(N * N).fill(0);
    for (let c = 0; c < N; c++) { b[1 * N + c] = 3; b[2 * N + c] = 3; b[5 * N + c] = 1; b[6 * N + c] = 1; }
    return { b, turn: first, over: null, chain: -1, dir: -1, need: 0, last: null, quiet: 0, got: [] };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const f = int(m?.f, 0, N * N - 1), t = int(m?.t, 0, N * N - 1);
    const mv = legal(s, p).find((x) => x.f === f && x.t === t);
    if (!mv) bad();
    const v = s.b[f];
    if (s.chain < 0) s.got = [];
    s.b[t] = v; s.b[f] = 0;
    s.last = { f, t, x: mv.x ?? -1, xv: mv.x != null ? s0.b[mv.x] : 0, crowned: false };
    if (mv.x != null) {
      s.b[mv.x] = 0;
      s.got.push(mv.x);
      s.quiet = 0;
      const more = best(s.b, t, mv.d);
      if (more > 0) { s.chain = t; s.dir = mv.d; s.need = more; return s; }
    } else s.quiet++;
    // hamle bitti: karşı uca vardıysa dama olur
    const tr = Math.floor(t / N);
    if (!isKing(v) && ((p === 0 && tr === 0) || (p === 1 && tr === N - 1))) { s.b[t] = v + 1; s.last.crowned = true; }
    s.chain = -1; s.dir = -1; s.need = 0;
    s.turn = 1 - p;
    const left = this.info(s);
    const kingsOnly = s.b.filter((x) => x).every(isKing);
    if (!legal(s, s.turn).length) s.over = { w: p };
    else if (s.quiet >= DRAW_PLIES || (left[0] === 1 && left[1] === 1 && kingsOnly)) s.over = { w: -1 };
    return s;
  },
  /** Gösterimler için geçerli hamleler. */
  moves(s) { return s.over ? [] : legal(s, s.turn).map((m) => ({ f: m.f, t: m.t })); },
  info(s) {
    const n = [0, 0];
    for (const v of s.b) if (v) n[owner(v)]++;
    return n;
  },
  note(s, ui) {
    if (s.over) return "";
    if (s.chain >= 0) return ui.L({ tr: `Aynı taşla almaya devam et (${s.need} taş daha).`, en: `Keep capturing with the same piece (${s.need} more).` });
    const ms = legal(s, s.turn);
    if (ms.length && ms[0].x != null) {
      const n = 1 + best(jumpTo(s.b, ms[0]), ms[0].t, ms[0].d);
      return ui.L({ tr: `Alma zorunlu: en çok taşı alan yol (${n} taş).`, en: `Capture is mandatory: take the route that wins the most (${n}).` });
    }
    return "";
  },
  render(root, s, ui) {
    const moves = s.over ? [] : legal(s, s.turn);
    const sel = s.chain >= 0 ? s.chain : ui.mem.sel ?? -1;
    const movable = new Set(moves.map((m) => m.f));
    const targets = new Map(moves.filter((m) => m.f === sel).map((m) => [m.t, m]));
    const bd = h("div.bd.dama.tr" + (ui.flip ? ".flip" : ""));
    for (let dr = 0; dr < N; dr++) for (let dc = 0; dc < N; dc++) {
      const r = ui.flip ? N - 1 - dr : dr, c = ui.flip ? N - 1 - dc : dc, i = r * N + c;
      const v = s.b[i];
      const cls = ["sq", (r + c) % 2 ? "dk" : "lt"];
      if (s.last && (s.last.f === i || s.last.t === i)) cls.push("last");
      if (i === sel) cls.push("sel");
      if (ui.can && movable.has(i)) cls.push("can");
      if (targets.has(i)) cls.push("tg");
      if (targets.has(i) && targets.get(i).x != null) cls.push("tgx");
      const click = ui.can && (targets.has(i) ? () => { ui.mem.sel = -1; ui.act({ f: sel, t: i }); }
        : movable.has(i) && s.chain < 0 ? () => { ui.sfx?.("select"); ui.mem.sel = i; ui.redraw(); } : null);
      let pc = v ? h("span.pc.p" + owner(v) + (isKing(v) ? ".king" : "") + (s.last?.crowned && s.last.t === i ? ".crowned" : "")) : null;
      if (pc && s.last && s.last.t === i) {
        const sg = ui.flip ? -1 : 1, [fr, fc] = [Math.floor(s.last.f / N), s.last.f % N];
        pc.classList.add("slid");
        // taş karenin %78'i: bir kare = taşın %128'i
        pc.style.setProperty("--dx", (fc - c) * sg * 128 + "%");
        pc.style.setProperty("--dy", (fr - r) * sg * 128 + "%");
      }
      if (!v && s.last && s.last.x === i && s.last.xv) pc = h("span.pc.capt.p" + owner(s.last.xv) + (isKing(s.last.xv) ? ".king" : ""));
      bd.append(h("button." + cls.join("."), { type: "button", disabled: !click, onclick: click }, pc));
    }
    root.append(bd);
  },
};
