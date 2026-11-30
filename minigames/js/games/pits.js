// Taşlı Kuyu: iki sıra altışar kuyu ve iki hazine. Bir kuyudaki taşları alıp sağa doğru birer birer dağıt.
import { h, clone, bad, int } from "./util.js";

// 0..5 oyuncu 0'ın kuyuları, 6 hazinesi, 7..12 oyuncu 1'in kuyuları, 13 hazinesi (saat yönünün tersine)
const STORE = [6, 13];
const own = (p, i) => (p === 0 ? i >= 0 && i <= 5 : i >= 7 && i <= 12);

export default {
  id: "pits",
  accent: "#B77CF2",
  players: [2, 2],
  name: { tr: "Taşlı Kuyu", en: "Stone Pits" },
  tag: { tr: "Taşları dağıt, hazineni doldur", en: "Sow stones, fill your store" },
  rules: {
    tr: [
      "Senin tarafındaki bir kuyuyu seç: içindeki taşlar sağa doğru birer birer dağıtılır (rakibin hazinesi atlanır).",
      "Son taş kendi hazinene düşerse bir daha oynarsın.",
      "Son taş kendi tarafındaki boş bir kuyuya düşerse, o taş ve karşısındaki kuyunun bütün taşları hazinene geçer.",
      "Bir tarafın kuyuları boşalınca oyun biter; kalan taşlar sahiplerinin hazinesine gider. Hazinesi dolu olan kazanır.",
    ],
    en: [
      "Pick a pit on your side: its stones are sown one by one to the right (your opponent's store is skipped).",
      "If the last stone lands in your own store, you go again.",
      "If the last stone lands in an empty pit on your side, it and all stones in the opposite pit go to your store.",
      "When one side's pits are all empty the game ends; remaining stones go to their owner's store. Most stones wins.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><rect x="2" y="8" width="28" height="16" rx="8" fill="currentColor" opacity=".15"/><circle cx="11" cy="13" r="2.6" fill="none" stroke="currentColor" opacity=".5"/><circle cx="16" cy="13" r="2.6" fill="none" stroke="currentColor" opacity=".5"/><circle cx="21" cy="13" r="2.6" fill="none" stroke="currentColor" opacity=".5"/><circle cx="11" cy="19" r="2.6" fill="var(--p0)"/><circle cx="16" cy="19" r="2.6" fill="var(--p0)" opacity=".6"/><circle cx="21" cy="19" r="2.6" fill="none" stroke="currentColor" opacity=".5"/><rect x="4" y="11" width="3" height="10" rx="1.5" fill="var(--p1)"/><rect x="25" y="11" width="3" height="10" rx="1.5" fill="var(--p0)"/></svg>',

  init(seed, first) {
    const b = Array(14).fill(4);
    b[6] = 0; b[13] = 0;
    return { b, turn: first, over: null, last: -1, from: -1, again: false, cap: false };
  },
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const i = int(m?.i, 0, 13);
    if (!own(p, i) || !s.b[i]) bad();
    let n = s.b[i], k = i;
    s.b[i] = 0;
    while (n) {
      k = (k + 1) % 14;
      if (k === STORE[1 - p]) continue;
      s.b[k]++;
      n--;
    }
    s.from = i;
    s.last = k;
    s.cap = false;
    if (own(p, k) && s.b[k] === 1 && s.b[12 - k] > 0) {
      s.b[STORE[p]] += s.b[12 - k] + 1;
      s.b[12 - k] = 0;
      s.b[k] = 0;
      s.cap = true;
    }
    s.again = k === STORE[p];
    const side0 = s.b.slice(0, 6).reduce((a, x) => a + x, 0);
    const side1 = s.b.slice(7, 13).reduce((a, x) => a + x, 0);
    if (!side0 || !side1) {
      for (let j = 0; j < 6; j++) { s.b[6] += s.b[j]; s.b[j] = 0; }
      for (let j = 7; j < 13; j++) { s.b[13] += s.b[j]; s.b[j] = 0; }
      s.over = { w: s.b[6] === s.b[13] ? -1 : s.b[6] > s.b[13] ? 0 : 1 };
      s.again = false;
    } else if (!s.again) s.turn = 1 - p;
    return s;
  },
  info(s) { return [s.b[6], s.b[13]]; },
  note(s, ui) {
    if (s.over || s.from < 0) return "";
    if (s.again) return ui.L({ tr: `Son taş hazineye düştü: ${ui.names[s.turn]} bir daha oynuyor.`, en: `Last stone landed in the store: ${ui.names[s.turn]} goes again.` });
    if (s.cap) return ui.L({ tr: "Karşıdaki kuyunun taşları alındı!", en: "The opposite pit was captured!" });
    return "";
  },
  render(root, s, ui) {
    // Bakan oyuncunun kuyuları altta, soldan sağa
    const me = ui.flip ? 1 : 0;
    const mine = me === 0 ? [0, 1, 2, 3, 4, 5] : [7, 8, 9, 10, 11, 12];
    const theirs = (me === 0 ? [7, 8, 9, 10, 11, 12] : [0, 1, 2, 3, 4, 5]).reverse();
    const pit = (i) => {
      const p = i <= 5 ? 0 : 1;
      const ok = ui.can && s.turn === p && s.b[i] > 0 && !s.over;
      const cls = ["pit", "p" + p];
      if (i === s.last) cls.push("last");
      if (i === s.from) cls.push("from");
      return h("button." + cls.join("."), { type: "button", disabled: !ok, onclick: () => ui.act({ i }), "aria-label": String(s.b[i]) },
        stones(s.b[i]), h("b", { text: String(s.b[i]) }));
    };
    const store = (p) => h("div.store.p" + p + (STORE[p] === s.last ? ".last" : ""), null, stones(s.b[STORE[p]]), h("b", { text: String(s.b[STORE[p]]) }));
    root.append(h("div.bd.pits", null,
      store(1 - me),
      h("div.rows", null, h("div.row", null, theirs.map(pit)), h("div.row", null, mine.map(pit))),
      store(me)));
  },
};

function stones(n) {
  const w = h("span.stones");
  for (let i = 0; i < Math.min(n, 24); i++) w.append(h("i"));
  return w;
}
