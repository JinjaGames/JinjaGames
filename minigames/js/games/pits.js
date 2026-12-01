// Mangala (Türk kuralları): iki sıra altışar kuyu ve iki hazine.
import { h, clone, bad, int } from "./util.js";

// 0..5 oyuncu 0'ın kuyuları, 6 hazinesi, 7..12 oyuncu 1'in kuyuları, 13 hazinesi (saat yönünün tersine)
const STORE = [6, 13];
const own = (p, i) => (p === 0 ? i >= 0 && i <= 5 : i >= 7 && i <= 12);

export default {
  id: "pits",
  accent: "#B77CF2",
  players: [2, 2],
  name: { tr: "Mangala", en: "Mancala" },
  tag: { tr: "Taşları dağıt, hazineni doldur", en: "Sow stones, fill your store" },
  rules: {
    tr: [
      "Kendi tarafındaki bir kuyuyu seç ve içindeki bütün taşları al. İlk taşı aynı kuyuya bırak, kalanları sağa doğru birer birer dağıt (rakibin hazinesi atlanır). Kuyuda tek taş varsa o taş yandaki kuyuya geçer.",
      "Son taş kendi hazinene düşerse bir daha oynarsın.",
      "Son taş rakibin bir kuyusuna düşüp oradaki taş sayısını çift yaparsa, o kuyudaki bütün taşlar senin hazinene geçer.",
      "Son taş kendi tarafındaki boş bir kuyuya düşerse, o taş ve karşısındaki kuyunun bütün taşları hazinene geçer.",
      "Bir oyuncunun kuyuları boşalınca oyun biter; kuyuları boşalan oyuncu rakibinin kuyularında kalan taşları da alır. Hazinesinde çok taş olan kazanır.",
    ],
    en: [
      "Pick a pit on your side and take all its stones. Drop the first stone back into the same pit, then sow the rest one by one to the right (your opponent's store is skipped). A single stone moves to the next pit.",
      "If the last stone lands in your own store, you go again.",
      "If the last stone lands in an opponent's pit and makes its count even, you capture all the stones in that pit.",
      "If the last stone lands in an empty pit on your side, it and all stones in the opposite pit go to your store.",
      "When one player's pits are all empty the game ends, and that player also takes the stones left in the opponent's pits. Most stones in the store wins.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><rect x="2" y="8" width="28" height="16" rx="8" fill="currentColor" opacity=".15"/><circle cx="11" cy="13" r="2.6" fill="none" stroke="currentColor" opacity=".5"/><circle cx="16" cy="13" r="2.6" fill="none" stroke="currentColor" opacity=".5"/><circle cx="21" cy="13" r="2.6" fill="none" stroke="currentColor" opacity=".5"/><circle cx="11" cy="19" r="2.6" fill="var(--p0)"/><circle cx="16" cy="19" r="2.6" fill="var(--p0)" opacity=".6"/><circle cx="21" cy="19" r="2.6" fill="none" stroke="currentColor" opacity=".5"/><rect x="4" y="11" width="3" height="10" rx="1.5" fill="var(--p1)"/><rect x="25" y="11" width="3" height="10" rx="1.5" fill="var(--p0)"/></svg>',

  init(seed, first) {
    const b = Array(14).fill(4);
    b[6] = 0; b[13] = 0;
    return { b, turn: first, over: null, last: -1, from: -1, again: false, cap: false, path: [], capAt: -1 };
  },
  // Türk Mangala kuralları
  apply(s0, m, p) {
    const s = clone(s0);
    if (s.over || s.turn !== p) bad();
    const i = int(m?.i, 0, 13);
    if (!own(p, i) || !s.b[i]) bad();
    let n = s.b[i], k = i;
    s.b[i] = 0;
    s.path = [];
    if (n === 1) { k = i + 1; s.b[k]++; s.path.push(k); n = 0; } // tek taş yandaki kuyuya (ya da hazineye) geçer
    else { s.b[i] = 1; s.path.push(i); n--; }
    while (n) {
      k = (k + 1) % 14;
      if (k === STORE[1 - p]) continue;
      s.b[k]++;
      s.path.push(k);
      n--;
    }
    s.from = i;
    s.last = k;
    s.cap = false;
    s.capAt = -1;
    if (own(1 - p, k) && s.b[k] % 2 === 0) {
      // rakibin kuyusunu çift yaptı: o kuyu alınır
      s.b[STORE[p]] += s.b[k];
      s.b[k] = 0;
      s.cap = true;
      s.capAt = k;
    } else if (own(p, k) && s.b[k] === 1 && s.b[12 - k] > 0) {
      s.b[STORE[p]] += s.b[12 - k] + 1;
      s.b[12 - k] = 0;
      s.b[k] = 0;
      s.cap = true;
      s.capAt = 12 - k;
    }
    s.again = k === STORE[p];
    const side = (q) => (q === 0 ? s.b.slice(0, 6) : s.b.slice(7, 13)).reduce((a, x) => a + x, 0);
    const empty = [0, 1].filter((q) => !side(q));
    if (empty.length) {
      // kuyuları boşalan oyuncu rakibin kuyularındaki taşları da alır
      const taker = empty.includes(p) ? p : empty[0];
      for (let j = 0; j < 6; j++) { s.b[STORE[taker]] += s.b[j]; s.b[j] = 0; }
      for (let j = 7; j < 13; j++) { s.b[STORE[taker]] += s.b[j]; s.b[j] = 0; }
      s.over = { w: s.b[6] === s.b[13] ? -1 : s.b[6] > s.b[13] ? 0 : 1 };
      s.again = false;
    } else if (!s.again) s.turn = 1 - p;
    return s;
  },
  info(s) { return [s.b[6], s.b[13]]; },
  note(s, ui) {
    if (s.over || s.from < 0) return "";
    if (s.again) return ui.L({ tr: `Son taş hazineye düştü: ${ui.names[s.turn]} bir daha oynuyor.`, en: `Last stone landed in the store: ${ui.names[s.turn]} goes again.` });
    if (s.cap) return ui.L({ tr: "Bir kuyunun taşları alındı!", en: "A pit was captured!" });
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
      const step = (s.path || []).indexOf(i);
      if (i === s.last) cls.push("last");
      if (i === s.from) cls.push("from");
      return h("button." + cls.join("."), { type: "button", disabled: !ok, onclick: () => ui.act({ i }), "aria-label": String(s.b[i]) },
        stones(s.b[i]), h("b", { text: String(s.b[i]) }), step >= 0 ? h("span.drop", { style: `--i:${step}` }) : null, s.capAt === i ? h("span.grab") : null);
    };
    const store = (p) => {
      const step = (s.path || []).indexOf(STORE[p]);
      return h("div.store.p" + p + (STORE[p] === s.last ? ".last" : ""), null, stones(s.b[STORE[p]]), h("b", { text: String(s.b[STORE[p]]) }), step >= 0 ? h("span.drop", { style: `--i:${step}` }) : null);
    };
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
