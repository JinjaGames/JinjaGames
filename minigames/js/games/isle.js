// Ada: 7x7 tahtada iki taş. Taşını düz ya da çapraz istediğin kadar ilerlet; ayrıldığın kare çöker.
// Hamle yapamayan kaybeder.
import { h, clone, bad, int } from "./util.js";

const N = 7;
const D = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

const occupied = (s, i) => s.pos.includes(i);
function reach(s, p) {
  const out = [];
  const r0 = Math.floor(s.pos[p] / N), c0 = s.pos[p] % N;
  for (const [dr, dc] of D) {
    let r = r0 + dr, c = c0 + dc;
    while (r >= 0 && r < N && c >= 0 && c < N) {
      const i = r * N + c;
      if (s.gone[i] || occupied(s, i)) break;
      out.push(i);
      r += dr; c += dc;
    }
  }
  return out;
}

export default {
  id: "isle",
  accent: "#8CC63F",
  players: [2, 4],
  name: { tr: "Çöken Kareler", en: "Isolation" },
  tag: { tr: "Arkanda kare çöker, rakibini kıstır", en: "Squares crumble behind you, trap your rival" },
  rules: {
    tr: [
      "Taşını vezir gibi düz ya da çapraz istediğin kadar kare ilerlet. Çöken karelerin ya da rakip taşın üstünden geçemezsin.",
      "Ayrıldığın kare çöker ve bir daha kullanılamaz.",
      "Sırası geldiğinde hiç hamlesi kalmayan kaybeder. 3 ya da 4 kişide hamlesi kalmayan elenir; en son kalan kazanır.",
    ],
    en: [
      "Move your piece like a queen: any distance in a straight or diagonal line. You cannot pass crumbled squares or the other piece.",
      "The square you leave crumbles and can never be used again.",
      "Whoever has no move on their turn loses. With 3 or 4 players they are knocked out; the last one standing wins.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="3" fill="currentColor" opacity=".12"/><rect x="12" y="12" width="8" height="8" fill="currentColor" opacity=".35"/><rect x="4" y="20" width="8" height="8" fill="currentColor" opacity=".35"/><circle cx="8" cy="8" r="3.4" fill="var(--p0)"/><circle cx="24" cy="24" r="3.4" fill="var(--p1)"/><path d="M11 11l2 2" stroke="var(--p0)" stroke-width="2" stroke-linecap="round"/></svg>',

  init(seed, first, n = 2) {
    const at = (r, c) => r * N + c;
    const pos = n === 2 ? [at(6, 3), at(0, 3)] : n === 3 ? [at(6, 3), at(0, 0), at(0, 6)] : [at(6, 3), at(3, 0), at(0, 3), at(3, 6)];
    return { n, pos, out: Array(n).fill(false), gone: Array(N * N).fill(false), turn: first, over: null, last: null };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const t = int(m?.t, 0, N * N - 1);
    if (!reach(s, p).includes(t)) bad();
    s.last = { f: s.pos[p], t };
    s.gone[s.pos[p]] = true;
    s.pos[p] = t;
    // sıradaki oyuncu: hamlesi olmayan elenir (taşı engel olarak kalır); tek kişi kalınca o kazanır
    let q = p;
    for (;;) {
      q = (q + 1) % s.n;
      if (q === p) { s.over = { w: p }; break; }
      if (s.out[q]) continue;
      if (reach(s, q).length) { s.turn = q; break; }
      s.out[q] = true;
      if (s.out.filter((x) => !x).length === 1) { s.over = { w: p }; break; }
    }
    return s;
  },
  note(s, ui) {
    const o = (s.out || []).map((x, p) => (x ? ui.names[p] : null)).filter(Boolean);
    return o.length && !s.over ? ui.L({ tr: "Elenen: " + o.join(", "), en: "Out: " + o.join(", ") }) : "";
  },
  render(root, s, ui) {
    const can = new Set(ui.can && !s.over ? reach(s, s.turn) : []);
    const bd = h("div.bd.isle" + (ui.flip ? ".flip" : ""));
    for (let dr = 0; dr < N; dr++) for (let dc = 0; dc < N; dc++) {
      const r = ui.flip ? N - 1 - dr : dr, c = ui.flip ? N - 1 - dc : dc, i = r * N + c;
      const cls = ["sq"];
      if (s.gone[i]) cls.push("gone");
      if (can.has(i)) cls.push("tg");
      if (s.last && s.last.t === i) cls.push("last");
      if (s.last && s.last.f === i) cls.push("just");
      const who = s.pos.indexOf(i);
      const pc = who >= 0 ? h("span.pc.p" + who + (s.turn === who && !s.over ? ".act" : "") + (s.out?.[who] ? ".out" : "")) : null;
      if (pc && s.last && s.last.t === i) {
        const sg = ui.flip ? -1 : 1, fr = Math.floor(s.last.f / N), fc = s.last.f % N;
        pc.classList.add("slid");
        // taş karenin %70'i; kareler arasında 6 px boşluk
        pc.style.setProperty("--dx", `calc(${(fc - c) * sg * 142.86}% + ${(fc - c) * sg * 6}px)`);
        pc.style.setProperty("--dy", `calc(${(fr - r) * sg * 142.86}% + ${(fr - r) * sg * 6}px)`);
      }
      bd.append(h("button." + cls.join("."), { type: "button", disabled: !can.has(i), onclick: () => ui.act({ t: i }) }, pc));
    }
    root.append(bd);
  },
};
