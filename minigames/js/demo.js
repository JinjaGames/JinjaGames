// "Nasıl oynanır?" slaytları: her slayt oyunun gerçek tahtasında, gerçek kurallarla adım adım oynayan küçük bir
// gösterimdir. Hamleler oyun motorundan geçer (yanlış bir hamle yazılırsa testte yakalanır).
import { byId } from "./games/index.js";
import { rng } from "./games/util.js";

const A_FLEET = [[0, 1, 2, 3], [16, 24, 32], [21, 22, 23], [45, 53], [57, 58]];
const B_FLEET = [[9, 10, 11, 12], [40, 48, 56], [30, 38, 46], [7, 15], [61, 62]];
const fleetPrivs = () => [{ ships: A_FLEET, salt: "a1", sel: -1 }, { ships: B_FLEET, salt: "b2", sel: -1 }];
const fleetReady = (G) => [[G.ready(fleetPrivs()[0]), 0], [G.ready(fleetPrivs()[1]), 1]];
const D = (i) => i; // okunabilirlik için

export const SLIDES = {
  fleet: [
    { tr: "Gemilerini yerleştir: aşağıdan bir gemi seç, denizde bir kareye dokun. \"Döndür\" ile yatay ya da dikey yap; gemiler birbirine değemez.", en: "Place your ships: pick a ship, tap a square. Use \"Rotate\" to switch between horizontal and vertical; ships may not touch.",
      privFrames: [0, 1, 2, 3, 4, 5].map((k) => ({ ships: A_FLEET.map((sh, j) => (j < k ? sh : null)), salt: "a1", sel: k < 5 ? k : -1, vert: k === 1 || k === 4, justPlaced: k - 1 })) },
    { tr: "Sırayla rakibin denizinde bir kareye ateş edin. Boş suya düşerse su sıçrar ve sıra rakibe geçer.", en: "Take turns firing at a square in the enemy sea. A miss splashes into the water and the turn passes.",
      pre: (G) => fleetReady(G), seq: [[{ t: "fire", i: 0 }, 0], [{ t: "fire", i: 63 }, 1]] },
    { tr: "İsabet! Bir gemiyi vurursan patlar ve bir daha ateş edersin.", en: "A hit! The ship explodes and you fire again.",
      pre: (G) => fleetReady(G), seq: [[{ t: "fire", i: 9 }, 0], [{ t: "fire", i: 10 }, 0], [{ t: "fire", i: 11 }, 0]] },
    { tr: "Bir geminin bütün kareleri vurulunca gemi batar. Rakibin bütün filosunu ilk batıran kazanır.", en: "When every square of a ship is hit, it sinks. The first to sink the whole enemy fleet wins.",
      pre: (G) => [...fleetReady(G), [{ t: "fire", i: 7 }, 0]], seq: [[{ t: "fire", i: 15 }, 0]] },
  ],
  drop: [
    { tr: "Sırayla bir sütun seç; pulun o sütunda en alttaki boş yere düşer.", en: "Take turns choosing a column; your disc falls to the lowest free spot.",
      seq: [[{ c: 3 }, 0], [{ c: 3 }, 1], [{ c: 4 }, 0], [{ c: 2 }, 1]] },
    { tr: "Dört pulunu yan yana, üst üste ya da çapraz dizen kazanır.", en: "Line up four discs across, down or diagonally to win.",
      pre: [[{ c: 3 }, 0], [{ c: 3 }, 1], [{ c: 4 }, 0], [{ c: 4 }, 1], [{ c: 5 }, 0], [{ c: 5 }, 1]], seq: [[{ c: 6 }, 0]] },
    { tr: "Rakibin dördünü tamamlamasına izin verme: sütunun üstüne kendi pulunu at.", en: "Do not let your opponent finish four: drop your disc on top to block.",
      pre: [[{ c: 0 }, 0], [{ c: 1 }, 1], [{ c: 0 }, 0], [{ c: 1 }, 1], [{ c: 0 }, 0]], seq: [[{ c: 0 }, 1]] },
    { tr: "3 ya da 4 kişiyle de oynanır; tahta 9x7 olur ve sıra sırayla döner.", en: "Also for 3 or 4 players: the board grows to 9x7 and turns go round.",
      n: 4, auto: 10 },
  ],
  triad: [
    { tr: "Sırayla boş bir kareye işaretini koy.", en: "Take turns placing your mark on an empty square.",
      seq: [[{ i: 4 }, 0], [{ i: 0 }, 1], [{ i: 2 }, 0], [{ i: 6 }, 1]] },
    { tr: "Üç işaretini yatay, dikey ya da çapraz dizen kazanır.", en: "Get three marks in a row across, down or diagonally to win.",
      pre: [[{ i: 4 }, 0], [{ i: 0 }, 1], [{ i: 2 }, 0], [{ i: 1 }, 1]], seq: [[{ i: 6 }, 0]] },
    { tr: "Tahtada en çok 3 işaretin olur: 4.yü koyunca en eskisi kaybolur. Kaybolacak olan soluk görünür.", en: "You can have at most 3 marks: placing a 4th removes your oldest, shown faded.",
      pre: [[{ i: 0 }, 0], [{ i: 4 }, 1], [{ i: 8 }, 0], [{ i: 2 }, 1], [{ i: 6 }, 0]], seq: [[{ i: 3 }, 1], [{ i: 5 }, 0]] },
    { tr: "Bu yüzden oyun beraberlikle tıkanmaz; dikkat etmeyen kaybeder.", en: "So the game never locks into a draw; the careless player loses.", auto: 12 },
  ],
  dama: [
    { tr: "Taşlar ileri ya da yana birer kare gider; geri gidemez.", en: "Pieces move one square forward or sideways, never backward.",
      seq: [[{ f: 41, t: 33 }, 0], [{ f: 22, t: 30 }, 1], [{ f: 44, t: 36 }, 0], [{ f: 21, t: 29 }, 1]] },
    { tr: "Önündeki ya da yanındaki rakip taşın arkası boşsa atlayıp alırsın. Alma zorunlu; aynı taşla art arda alırsın.", en: "Jump an enemy piece in front or beside you into the empty square behind it. Capturing is mandatory; keep jumping.",
      pre: [[{ f: 41, t: 33 }, 0], [{ f: 17, t: 25 }, 1]], seq: [[{ f: 33, t: 17 }, 0], [{ f: 17, t: 1 }, 0]] },
    { tr: "Karşı uca varan taş dama olur: dört yönde istediği kadar gider, uzaktan alır. En çok taşı alan yol seçilmeli.", en: "A piece reaching the far row becomes a king: it slides any distance and captures from afar. Take the route that wins the most.",
      setup: (G) => { const s = G.init(1, 0); s.b = Array(64).fill(0); s.b[59] = 2; s.b[27] = 3; s.b[13] = 3; s.b[62] = 1; s.b[8] = 3; return s; },
      seq: [[{ f: 59, t: 11 }, 0], [{ f: 11, t: 14 }, 0]] },
    { tr: "Rakibin taşı ya da oynayacak hamlesi kalmayınca kazanırsın.", en: "You win when your opponent has no pieces or moves left.",
      setup: (G) => { const s = G.init(1, 0); s.b = Array(64).fill(0); s.b[33] = 1; s.b[25] = 3; s.b[46] = 1; return s; },
      seq: [[{ f: 33, t: 17 }, 0]] },
  ],
  boxes: [
    { tr: "Sırayla iki komşu nokta arasına bir çizgi çek.", en: "Take turns drawing a line between two neighbouring dots.",
      seq: [[{ l: 0 }, 0], [{ l: 20 }, 1], [{ l: 9 }, 0], [{ l: 33 }, 1]] },
    { tr: "Bir kutunun dördüncü kenarını sen çizersen kutu senin olur ve bir daha oynarsın.", en: "Draw the fourth side of a box and it is yours, and you go again.",
      pre: [[{ l: 0 }, 0], [{ l: 20 }, 1], [{ l: 4 }, 0]], seq: [[{ l: 21 }, 1], [{ l: 10 }, 1]] },
    { tr: "Dikkat: bir kutunun üçüncü kenarını çizersen rakibe kutu hediye edersin.", en: "Careful: drawing a box's third side hands it to your opponent.",
      pre: [[{ l: 0 }, 0], [{ l: 20 }, 1]], seq: [[{ l: 4 }, 0], [{ l: 21 }, 1]] },
    { tr: "Bütün kutular dolunca çok kutusu olan kazanır.", en: "When every box is taken, the one with the most boxes wins.", auto: 40, fast: true },
  ],
  flip: [
    { tr: "Taşını, rakip taşları kendi taşınla arasına alacak bir kareye koy.", en: "Place a disc so enemy discs are trapped between it and one of yours.",
      seq: [[{ i: 26 }, 0]] },
    { tr: "Arada kalan bütün rakip taşlar senin rengine döner; düz ya da çapraz.", en: "Every trapped enemy disc flips to your colour, straight or diagonal.",
      pre: [[{ i: 26 }, 0]], seq: [[{ i: 18 }, 1]], autoAfter: 3 },
    { tr: "Noktalı kareler oynayabileceğin yerlerdir. Oynayacak yerin yoksa sıra rakibe geçer.", en: "Dotted squares show where you can play. With no move, your turn passes.", auto: 6 },
    { tr: "Kimse oynayamayınca çok taşı olan kazanır.", en: "When nobody can move, the one with more discs wins.", auto: 60, fast: true },
  ],
  pits: [
    { tr: "Kendi tarafından bir kuyu seç, bütün taşlarını al. İlk taşı aynı kuyuya bırak, kalanları sağa doğru birer birer dağıt.", en: "Pick a pit on your side and take all its stones. Drop the first one back, then sow the rest to the right.",
      seq: [[{ i: 2 }, 0]] },
    { tr: "Son taş kendi hazinene düşerse bir daha oynarsın.", en: "If the last stone lands in your store, you go again.",
      seq: [[{ i: 3 }, 0], [{ i: 0 }, 0]] },
    { tr: "Son taş rakibin kuyusundaki taşları çift yaparsa o kuyunun taşları senin olur.", en: "If your last stone makes an opponent's pit even, you take that pit.",
      pre: [[{ i: 2 }, 0]], seq: [[{ i: 7 }, 1], [{ i: 5 }, 0]] },
    { tr: "Kuyuları ilk boşalan, rakibinin kuyularındaki taşları da alır. Hazinesi dolu olan kazanır.", en: "Whoever empties their pits first also takes the stones left on the other side. Most stones wins.", auto: 40, fast: true },
  ],
  five: [
    { tr: "Sırayla tahtadaki boş bir kesişime taş koy.", en: "Take turns placing a stone on an empty point.",
      seq: [[{ i: 84 }, 0], [{ i: 85 }, 1], [{ i: 71 }, 0], [{ i: 97 }, 1]] },
    { tr: "Beş taşını kesintisiz yan yana, üst üste ya da çapraz dizen kazanır.", en: "Five stones in an unbroken line, across, down or diagonally, wins.",
      pre: [[{ i: 82 }, 0], [{ i: 0 }, 1], [{ i: 83 }, 0], [{ i: 1 }, 1], [{ i: 84 }, 0], [{ i: 2 }, 1], [{ i: 85 }, 0], [{ i: 14 }, 1]], seq: [[{ i: 86 }, 0]] },
    { tr: "Rakibin dörtlü dizisini bir ucundan kapat.", en: "Block your opponent's line of four at one end.",
      pre: [[{ i: 82 }, 0], [{ i: 0 }, 1], [{ i: 83 }, 0], [{ i: 1 }, 1], [{ i: 84 }, 0], [{ i: 2 }, 1], [{ i: 85 }, 0]], seq: [[{ i: 86 }, 1]] },
    { tr: "3 ya da 4 kişide dört taş yeter.", en: "With 3 or 4 players, four in a row is enough.", n: 3, auto: 12 },
  ],
  isle: [
    { tr: "Taşını vezir gibi düz ya da çapraz istediğin kadar ilerlet.", en: "Move your piece like a queen: any distance, straight or diagonal.",
      seq: [[{ t: 24 }, 0], [{ t: 10 }, 1]] },
    { tr: "Ayrıldığın kare çöker ve bir daha kullanılamaz.", en: "The square you leave crumbles for good.",
      pre: [[{ t: 24 }, 0], [{ t: 10 }, 1]], seq: [[{ t: 22 }, 0], [{ t: 13 }, 1]] },
    { tr: "Çöken karelerin ya da başka taşın üstünden geçemezsin.", en: "You cannot pass crumbled squares or another piece.", auto: 6 },
    { tr: "Sırası geldiğinde hiç hamlesi kalmayan kaybeder.", en: "Whoever has no move on their turn loses.", auto: 40 },
  ],
  nim: [
    { tr: "Sırayla tek bir sıradan istediğin kadar taş al.", en: "Take any number of stones from a single row.",
      setup: (G) => { const s = G.init(1, 0); s.rows = [1, 3, 5, 7]; s.start = [1, 3, 5, 7]; return s; },
      seq: [[{ r: 3, n: 2 }, 0], [{ r: 1, n: 1 }, 1], [{ r: 2, n: 3 }, 0]] },
    { tr: "Bir taşa dokununca o taş ve sağındakiler seçilir; \"Al\" ile onaylarsın.", en: "Tap a stone to select it and those to its right, then confirm with \"Take\".",
      setup: (G) => { const s = G.init(1, 0); s.rows = [1, 3, 5, 7]; s.start = [1, 3, 5, 7]; return s; },
      seq: [[{ r: 3, n: 4 }, 0]], pick: { r: 3, k: 3 } },
    { tr: "Son taşı alan kazanır.", en: "Whoever takes the last stone wins.",
      setup: (G) => { const s = G.init(1, 0); s.rows = [0, 0, 1, 1]; s.start = [1, 3, 5, 7]; return s; },
      seq: [[{ r: 2, n: 1 }, 0], [{ r: 3, n: 1 }, 1]] },
    { tr: "3 ya da 4 kişiyle de oynanır; her turda taş dizilişi değişir.", en: "Also for 3 or 4 players; the layout changes every round.", n: 3, auto: 12 },
  ],
  morris: [
    { tr: "Önce sırayla dokuz taşını boş noktalara yerleştirin.", en: "First take turns placing your nine stones on empty points.",
      seq: [[{ i: 0 }, 0], [{ i: 9 }, 1], [{ i: 2 }, 0], [{ i: 17 }, 1]] },
    { tr: "Bir çizgide üç taşını dizersen değirmen kurarsın ve rakibin bir taşını alırsın.", en: "Line up three on a line to make a mill and take one of your opponent's stones.",
      pre: [[{ i: 0 }, 0], [{ i: 9 }, 1], [{ i: 2 }, 0], [{ i: 17 }, 1]], seq: [[{ i: 1 }, 0], [{ x: 9 }, 0]] },
    { tr: "Taşlar bitince bir taşını çizgi boyunca komşu boş noktaya kaydır. Değirmeni açıp yeniden kapatmak da yeni bir taş alır.", en: "Once all stones are down, slide one along a line to a free neighbour. Opening and closing a mill again takes another stone.",
      setup: (G) => { const s = G.init(1, 0); s.hand = [0, 0]; s.b = Array(24).fill(-1); [0, 1, 2, 11, 20].forEach((i) => (s.b[i] = 0)); [9, 17, 5, 13, 22].forEach((i) => (s.b[i] = 1)); return s; },
      seq: [[{ f: 2, i: 3 }, 0], [{ f: 13, i: 12 }, 1], [{ f: 3, i: 2 }, 0], [{ x: 12 }, 0]] },
    { tr: "Üç taşı kalan uçabilir. Taşı ikiye inen ya da oynayacak hamlesi kalmayan kaybeder.", en: "With three stones left you may fly anywhere. Drop to two, or have no move, and you lose.", auto: 40 },
  ],
  pig: [
    { tr: "Sıran gelince zar at. Gelen sayılar turun kumbarasında birikir.", en: "Roll on your turn. The numbers pile up in this turn's pot.",
      setup: (G) => G.init(3, 0), seq: [[{ t: "roll" }, 0], [{ t: "roll" }, 0], [{ t: "roll" }, 0]] },
    { tr: "\"Yeter\" dersen kumbara hanene yazılır ve sıra rakibe geçer.", en: "Say \"Bank\" and the pot goes to your score; the turn passes.",
      setup: (G) => G.init(2, 0), seq: [[{ t: "roll" }, 0], [{ t: "roll" }, 0], [{ t: "hold" }, 0]] },
    { tr: "1 gelirse o turun kumbarası yanar. Ne zaman duracağını iyi seç!", en: "Roll a 1 and the pot is lost. Choose wisely when to stop!",
      setup: (G) => G.init(13, 0), seq: [[{ t: "roll" }, 0], [{ t: "roll" }, 0]] },
    { tr: "2 ile 4 kişi oynanır; 50 puana ilk ulaşan kazanır.", en: "For 2 to 4 players; first to 50 wins.", n: 3, auto: 30 },
  ],
};

// Gösterimde rastgele hamle seçerken denenecek hamleler
const CANDS = {
  triad: () => [...Array(9).keys()].map((i) => ({ i })),
  drop: (s) => [...Array(s.W || 7).keys()].map((c) => ({ c })),
  dama: () => { const o = []; for (let f = 0; f < 64; f++) for (let t = 0; t < 64; t++) if (t !== f && (t % 8 === f % 8 || (t >> 3) === (f >> 3))) o.push({ f, t }); return o; },
  boxes: (s) => [...Array(s.l.length).keys()].map((l) => ({ l })),
  flip: () => [...Array(64).keys()].map((i) => ({ i })),
  pits: () => [...Array(14).keys()].map((i) => ({ i })),
  nim: (s) => { const o = []; s.rows.forEach((x, r) => { for (let n = 1; n <= x; n++) o.push({ r, n }); }); return o; },
  five: () => [...Array(169).keys()].map((i) => ({ i })),
  isle: () => [...Array(49).keys()].map((t) => ({ t })),
  fleet: () => [],
};

/** Bir slaydın kare kare durumları (ilk kare başlangıç). */
export function frames(id, sl, seed = 7) {
  const G = byId(id);
  if (sl.privFrames) {
    const s = G.init(1, 0);
    return sl.privFrames.map((priv) => ({ s, priv }));
  }
  let s = sl.setup ? sl.setup(G) : G.init(seed, 0, sl.n || 2);
  const privs = id === "fleet" ? fleetPrivs() : null;
  const autos = () => {
    if (!privs) return;
    for (let k = 0; k < 6; k++) {
      let did = false;
      for (const p of [0, 1]) { const a = G.auto(s, privs[p], p); if (a) { s = G.apply(s, a, p); did = true; } }
      if (!did) break;
    }
  };
  const step = ([m, p]) => { s = G.apply(s, m, p); autos(); };
  const pre = typeof sl.pre === "function" ? sl.pre(G) : sl.pre || [];
  pre.forEach(step);
  const out = [{ s, priv: privs?.[0] }];
  for (const mv of sl.seq || []) { step(mv); out.push({ s, priv: privs?.[0] }); }
  const extra = sl.auto || sl.autoAfter || 0;
  if (extra) {
    const r = rng(seed * 31 + 5);
    for (let k = 0; k < extra && !s.over; k++) {
      if (G.moves) { const ms = G.moves(s); if (!ms.length) break; s = G.apply(s, ms[Math.floor(r() * ms.length)], s.turn); out.push({ s, priv: privs?.[0] }); continue; }
      const ms = CANDS[id](s);
      for (let tries = 0; tries < 400; tries++) {
        const m = ms[Math.floor(r() * ms.length)];
        try { s = G.apply(s, m, s.turn); out.push({ s, priv: privs?.[0] }); break; } catch {}
      }
    }
  }
  return out;
}
