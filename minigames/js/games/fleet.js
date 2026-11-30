// Deniz Savaşı: 8x8 deniz, gizli filolar. Gizli bilgi kimseye gönderilmez: her oyuncu filosunu kendi
// tarayıcısında tutar, başta yalnızca filonun özetini (SHA-256 mühür) gönderir ve atışları kendi cihazı yanıtlar.
// Oyun bitince iki taraf filosunu açar; mühür ve verilen yanıtlar tutmazsa ekranda uyarı çıkar.
import { h, clone, bad, int, sha256 } from "./util.js";

const N = 8;
const SHIPS = [4, 3, 3, 2, 2];
const TOTAL = SHIPS.reduce((a, b) => a + b, 0);
// atış sonuçları: 0 bilinmiyor, 1 boş, 2 isabet, 3 batık

const randInt = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
export function randomFleet() {
  for (;;) {
    const used = new Set(), ships = [];
    let ok = true;
    for (const len of SHIPS) {
      let placed = false;
      for (let t = 0; t < 200 && !placed; t++) {
        const vert = randInt(2) === 1;
        const r = randInt(vert ? N - len + 1 : N), c = randInt(vert ? N : N - len + 1);
        const cells = Array.from({ length: len }, (_, k) => (vert ? (r + k) * N + c : r * N + c + k));
        // gemiler birbirine değmez (köşeden bile)
        const near = (i) => { const rr = Math.floor(i / N), cc = i % N; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const a = rr + dr, b = cc + dc; if (a >= 0 && a < N && b >= 0 && b < N && used.has(a * N + b)) return true; } return false; };
        if (cells.some(near)) continue;
        cells.forEach((x) => used.add(x));
        ships.push(cells);
        placed = true;
      }
      if (!placed) { ok = false; break; }
    }
    if (ok) return ships;
  }
}
const salt = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
const seal = (ships, sl) => sha256(JSON.stringify(ships) + "|" + sl);

function validFleet(ships) {
  if (!Array.isArray(ships) || ships.length !== SHIPS.length) return false;
  const lens = ships.map((x) => (Array.isArray(x) ? x.length : -1)).sort((a, b) => b - a);
  if (lens.join() !== SHIPS.slice().sort((a, b) => b - a).join()) return false;
  const all = new Set();
  for (const sh of ships) {
    if (!sh.every((x) => Number.isInteger(x) && x >= 0 && x < N * N)) return false;
    const rs = sh.map((x) => Math.floor(x / N)), cs = sh.map((x) => x % N);
    const line = (rs.every((r) => r === rs[0]) && cs.every((c, k) => c === cs[0] + k)) || (cs.every((c) => c === cs[0]) && rs.every((r, k) => r === rs[0] + k));
    if (!line) return false;
    for (const x of sh) { if (all.has(x)) return false; all.add(x); }
  }
  return true;
}

export default {
  id: "fleet",
  accent: "#3D7CF5",
  players: [2, 2],
  hidden: true,
  name: { tr: "Deniz Savaşı", en: "Fleet Hunt" },
  tag: { tr: "Gizli filoyu bul ve batır", en: "Find and sink the hidden fleet" },
  rules: {
    tr: [
      "Herkesin 8x8 denizde 5 gemisi var (4, 3, 3, 2, 2 kare). Filonu \"Karıştır\" ile istediğin gibi diz, sonra \"Hazırım\"a bas.",
      "Sırayla rakibin denizinde bir kareye ateş et. Vurursan bir daha atarsın, ıskalarsan sıra rakibe geçer.",
      "Bir geminin bütün kareleri vurulunca gemi batar. Rakibin bütün filosunu ilk batıran kazanır.",
      "Filon yalnızca senin cihazında durur; başta yalnızca şifreli mührü gider. Oyun sonunda iki filo açılır ve mühürle karşılaştırılır.",
    ],
    en: [
      "Each player has 5 ships (4, 3, 3, 2, 2 squares) on an 8x8 sea. Shuffle your fleet until you like it, then press \"Ready\".",
      "Take turns firing at a square in your opponent's sea. A hit lets you fire again; a miss passes the turn.",
      "A ship sinks when all its squares are hit. The first to sink the whole enemy fleet wins.",
      "Your fleet never leaves your device; only a sealed hash is sent at the start. At the end both fleets are revealed and checked against the seals.",
    ],
  },
  icon: '<svg viewBox="0 0 32 32"><path d="M3 20h26l-4 6H7z" fill="var(--p1)"/><path d="M9 20v-6h8v6M12 14V9" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/><circle cx="24" cy="9" r="4.5" fill="none" stroke="var(--p0)" stroke-width="2"/><path d="M24 2v4M24 12v4M17 9h4M27 9h4" stroke="var(--p0)" stroke-width="2"/></svg>',

  init(seed, first) {
    return { phase: "place", seal: [null, null], shots: [Array(N * N).fill(0), Array(N * N).fill(0)], hits: [0, 0], turn: first, first, pending: null, over: null, reveal: [null, null], cheat: [false, false], last: [-1, -1] };
  },
  // Bu oyuncunun gizli verisi (yalnızca kendi cihazında)
  privInit() { return { ships: randomFleet(), salt: salt() }; },
  // Hamle sırası kimde (aynı cihazda oynarken hangi oyuncunun ekranı gösterilir)
  actor(s) {
    if (s.over) return null;
    if (s.phase === "place") return s.seal[s.first] ? 1 - s.first : s.first;
    return s.turn;
  },
  // Bu oyuncu şu an elle bir şey yapabilir mi (diziliş aşamasında iki taraf aynı anda hazırlanır)
  canAct(s, p) {
    if (s.over) return false;
    if (s.phase === "place") return !s.seal[p];
    return s.turn === p && !s.pending;
  },
  apply(s0, m, p) {
    const s = clone(s0);
    const t = m?.t;
    if (t === "rev") {
      if (!s.over || s.reveal[p]) bad();
      const ships = m.ships;
      let ok = validFleet(ships) && typeof m.salt === "string" && seal(ships, m.salt) === s.seal[p];
      if (ok) {
        const cells = new Set(ships.flat());
        s.shots[p].forEach((v, i) => { if ((v === 1 && cells.has(i)) || (v >= 2 && !cells.has(i))) ok = false; });
      }
      s.reveal[p] = validFleet(ships) ? ships : [];
      s.cheat[p] = !ok;
      return s;
    }
    if (s.over) bad();
    if (t === "ready") {
      if (s.phase !== "place" || s.seal[p] || typeof m.c !== "string" || !/^[0-9a-f]{64}$/.test(m.c)) bad();
      s.seal[p] = m.c;
      if (s.seal[0] && s.seal[1]) { s.phase = "fire"; s.turn = s.first; }
      return s;
    }
    if (s.phase !== "fire") bad();
    if (t === "fire") {
      if (s.turn !== p || s.pending) bad();
      const i = int(m.i, 0, N * N - 1);
      if (s.shots[1 - p][i]) bad();
      s.pending = { by: p, i };
      s.turn = 1 - p; // savunan taraf yanıtlar
      return s;
    }
    if (t === "ans") {
      if (!s.pending || s.pending.by !== 1 - p) bad();
      const { by, i } = s.pending;
      const hit = m.r === 1;
      s.shots[p][i] = hit ? 2 : 1;
      s.last[p] = i;
      if (hit) {
        s.hits[p]++;
        if (Array.isArray(m.sunk)) {
          const cells = m.sunk.filter((x) => Number.isInteger(x) && s.shots[p][x] === 2);
          if (cells.length === m.sunk.length && cells.includes(i)) cells.forEach((x) => (s.shots[p][x] = 3));
        }
      }
      s.pending = null;
      if (s.hits[p] >= TOTAL) s.over = { w: by };
      else s.turn = hit ? by : p;
      return s;
    }
    bad();
  },
  // Bu oyuncunun cihazının kendiliğinden göndereceği hamle (atışa yanıt, oyun sonunda filoyu açma)
  auto(s, priv, p) {
    if (!priv) return null;
    if (s.over) return s.reveal[p] ? null : { t: "rev", ships: priv.ships, salt: priv.salt };
    if (s.phase === "fire" && s.pending && s.pending.by === 1 - p) {
      const i = s.pending.i;
      const ship = priv.ships.find((sh) => sh.includes(i));
      if (!ship) return { t: "ans", r: 0 };
      const sunk = ship.every((x) => x === i || s.shots[p][x] >= 2);
      return { t: "ans", r: 1, ...(sunk ? { sunk: ship } : {}) };
    }
    return null;
  },
  ready(priv) { return { t: "ready", c: seal(priv.ships, priv.salt) }; },
  info(s) { return [s.hits[1], s.hits[0]]; }, // vurduğu kare sayısı
  note(s, ui) {
    if (s.over) {
      const bad = [0, 1].filter((p) => s.reveal[p] && s.cheat[p]);
      if (bad.length) return ui.L({ tr: `Dikkat: ${bad.map((p) => ui.names[p]).join(", ")} filosu mühürle ya da verdiği yanıtlarla tutmuyor.`, en: `Warning: ${bad.map((p) => ui.names[p]).join(", ")}'s fleet does not match the seal or the answers given.` });
      if (s.reveal[0] && s.reveal[1]) return ui.L({ tr: "İki filo da açıldı ve mühürlerle doğrulandı.", en: "Both fleets were revealed and verified against their seals." });
      return ui.L({ tr: "Filolar açılıyor…", en: "Revealing fleets…" });
    }
    if (s.phase === "place") return "";
    return ui.L({ tr: `Batırılan: ${ui.names[0]} ${sunkShips(s, 1)} / ${ui.names[1]} ${sunkShips(s, 0)}`, en: `Sunk: ${ui.names[0]} ${sunkShips(s, 1)} / ${ui.names[1]} ${sunkShips(s, 0)}` });
  },
  status(s, ui) {
    if (s.over || s.phase !== "place") return null;
    if (ui.spectator) return ui.L({ tr: "Filolar diziliyor…", en: "Fleets are being arranged…" });
    if (ui.local) return ui.L({ tr: `${ui.names[ui.me]}: filonu diz`, en: `${ui.names[ui.me]}: arrange your fleet` });
    if (!s.seal[ui.me]) return ui.L({ tr: "Filonu diz ve hazır ol", en: "Arrange your fleet and get ready" });
    return ui.L({ tr: "Rakip filosunu diziyor…", en: "Opponent is arranging their fleet…" });
  },
  render(root, s, ui) {
    if (ui.spectator) {
      // izleyici: iki denizde yalnızca atışlar; filolar oyun sonunda açılınca görünür
      const fleetOf = (p) => (s.reveal[p] ? new Set(s.reveal[p].flat()) : null);
      if (s.phase === "place" && !s.over) return;
      root.append(h("div.fleet-two", null,
        sea(s.shots[1], fleetOf(1), null, s.pending && s.pending.by === 0 ? s.pending.i : null, s.last[1], ui.names[1]),
        sea(s.shots[0], fleetOf(0), null, s.pending && s.pending.by === 1 ? s.pending.i : null, s.last[0], ui.names[0])));
      return;
    }
    const me = ui.me ?? 0, op = 1 - me;
    const priv = ui.priv;
    const mine = new Set(priv ? priv.ships.flat() : []);
    if (s.phase === "place" && !s.over) {
      if (!priv) return;
      const done = !!s.seal[me];
      root.append(h("div.fleet-one", null, sea(s.shots[me], mine, null, null, -1, ui.L({ tr: "Senin filon", en: "Your fleet" }))));
      if (!done) root.append(h("div.bar", null,
        h("button.btn", { type: "button", onclick: () => ui.setPriv({ ships: randomFleet(), salt: priv.salt }) }, ui.L({ tr: "Karıştır", en: "Shuffle" })),
        h("button.btn.p", { type: "button", onclick: () => ui.act(this.ready(priv)) }, ui.L({ tr: "Hazırım", en: "Ready" }))));
      return;
    }
    const revealed = s.reveal[op] ? new Set(s.reveal[op].flat()) : null;
    const canFire = ui.can && s.phase === "fire" && s.turn === me && !s.pending && !s.over;
    root.append(h("div.fleet-two", null,
      sea(s.shots[op], revealed, canFire ? (i) => ui.act({ t: "fire", i }) : null, s.pending && s.pending.by === me ? s.pending.i : null, s.last[op], ui.L({ tr: "Rakibin denizi", en: "Enemy sea" }), true),
      sea(s.shots[me], mine, null, s.pending && s.pending.by === op ? s.pending.i : null, s.last[me], ui.L({ tr: "Senin filon", en: "Your fleet" }))));
  },
};

function sunkShips(s, p) {
  // p oyuncusunun denizinde batmış gemi sayısı (batık karelerin bağlı gruplarından)
  const seen = new Set();
  let n = 0;
  s.shots[p].forEach((v, i) => {
    if (v !== 3 || seen.has(i)) return;
    n++;
    const st = [i];
    while (st.length) {
      const x = st.pop();
      if (seen.has(x)) continue;
      seen.add(x);
      const r = Math.floor(x / N), c = x % N;
      for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (a >= 0 && a < N && b >= 0 && b < N && s.shots[p][a * N + b] === 3) st.push(a * N + b);
    }
  });
  return n + "/" + SHIPS.length;
}

function sea(shots, ships, onFire, pend, last, label, target) {
  const g = h("div.bd.sea" + (target ? ".target" : "") + (onFire ? ".armed" : ""), { role: "grid", "aria-label": label });
  shots.forEach((v, i) => {
    const cls = ["sq"];
    if (ships?.has(i)) cls.push("ship");
    if (v === 1) cls.push("miss");
    if (v === 2) cls.push("hit");
    if (v === 3) cls.push("sunk");
    if (i === pend) cls.push("pend");
    if (i === last) cls.push("last");
    const can = onFire && v === 0;
    g.append(h("button." + cls.join("."), { type: "button", disabled: !can, onclick: can ? () => onFire(i) : null, "aria-label": `${String.fromCharCode(65 + (i % N))}${Math.floor(i / N) + 1}` }));
  });
  return h("figure.seawrap", null, h("figcaption", { text: label }), g);
}
