// Amiral Battı: 8x8 deniz, gizli filolar. Gizli bilgi kimseye gönderilmez: her oyuncu filosunu kendi
// tarayıcısında tutar, başta yalnızca filonun özetini (SHA-256 mühür) gönderir ve atışları kendi cihazı yanıtlar.
// Oyun bitince iki taraf filosunu açar; mühür ve verilen yanıtlar tutmazsa ekranda uyarı çıkar.
import { h, clone, bad, int, sha256 } from "./util.js";

const N = 8;
const SHIPS = [4, 3, 3, 2, 2];
const TOTAL = SHIPS.reduce((a, b) => a + b, 0);
// atış sonuçları: 0 bilinmiyor, 1 boş, 2 isabet, 3 batık

const randInt = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const rc = (i) => [Math.floor(i / N), i % N];
const lineCells = (i, len, vert) => {
  const [r, c] = rc(i);
  if (vert ? r + len > N : c + len > N) return null;
  return Array.from({ length: len }, (_, k) => (vert ? (r + k) * N + c : r * N + c + k));
};
// gemiler üst üste binmez; yan yana (bitişik) durabilirler
function fits(cells, others) {
  if (!cells) return false;
  const used = new Set(others.flat());
  return cells.every((i) => !used.has(i));
}
export function randomFleet() {
  for (;;) {
    const ships = [];
    let ok = true;
    for (const len of SHIPS) {
      let cells = null;
      for (let t = 0; t < 200 && !cells; t++) {
        const c = lineCells(randInt(N * N), len, randInt(2) === 1);
        if (fits(c, ships)) cells = c;
      }
      if (!cells) { ok = false; break; }
      ships.push(cells);
    }
    if (ok) return ships;
  }
}
export const salt = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
const seal = (ships, sl) => sha256(JSON.stringify(ships) + "|" + sl);
const placed = (priv) => (priv?.ships || []).filter(Boolean);
const sunkOf = (s, p) => s.sunkShips?.[p] || sunkGroups(s.shots[p]);
const complete = (priv) => !!priv && priv.ships.length === SHIPS.length && priv.ships.every(Boolean);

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

/* ---------- gemi çizimi ---------- */
// Yatay çizilir (pruva sağda); dikey gemide aynı çizim döndürülür. Boy kare sayısıyla orantılı.
export function shipSvg(len, vert = false) {
  const W = len * 40, H = 40;
  const T = { 1: [20], 2: [28], 3: [24, 90], 4: [22, 104, 128] }[len] || [24];
  const turrets = T.map((x) => `<circle cx="${x}" cy="20" r="6.5" fill="#5D6876" stroke="rgba(15,20,30,.55)" stroke-width="2.5"/><path d="M${x} 20h9" stroke="rgba(15,20,30,.55)" stroke-width="3" stroke-linecap="round"/>`).join("");
  const bx = { 3: 46, 4: 54 }[len];
  const bridge = bx ? `<rect x="${bx}" y="9" width="24" height="22" rx="4" fill="#E9EEF3" stroke="rgba(15,20,30,.55)" stroke-width="2.5"/><rect x="${bx + 5}" y="13" width="14" height="5" rx="1.5" fill="#3D7CF5"/>` : "";
  const g = `<path d="M8 5H${W - 24}Q${W - 6} 8 ${W - 2} 20Q${W - 6} 32 ${W - 24} 35H8Q3 35 3 30V10Q3 5 8 5Z" fill="#8A97A6" stroke="rgba(15,20,30,.55)" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M10 12H${W - 26}Q${W - 14} 13 ${W - 10} 20Q${W - 14} 27 ${W - 26} 28H10Z" fill="#B9C3CE"/>` + turrets + bridge;
  return vert
    ? `<svg viewBox="0 0 ${H} ${W}" aria-hidden="true"><g transform="translate(${H} 0) rotate(90)">${g}</g></svg>`
    : `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}</svg>`;
}
const isVert = (cells) => cells.length > 1 && cells[1] - cells[0] === N;
const shipEl = (cells, cls = "") => {
  const [r, c] = rc(Math.min(...cells));
  const v = isVert(cells);
  const e = h("span.ship" + cls, { style: `grid-row:${r + 1} / span ${v ? cells.length : 1};grid-column:${c + 1} / span ${v ? 1 : cells.length}` });
  e.innerHTML = shipSvg(cells.length, v);
  return e;
};
// batmış gemiler: bitişik "batık" kareler
function sunkGroups(shots) {
  const seen = new Set(), out = [];
  shots.forEach((v, i) => {
    if (v !== 3 || seen.has(i)) return;
    const g = [], st = [i];
    while (st.length) {
      const x = st.pop();
      if (seen.has(x)) continue;
      seen.add(x);
      g.push(x);
      const [r, c] = rc(x);
      for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (a >= 0 && a < N && b >= 0 && b < N && shots[a * N + b] === 3) st.push(a * N + b);
    }
    out.push(g.sort((a, b) => a - b));
  });
  return out;
}

export default {
  id: "fleet",
  accent: "#3D7CF5",
  players: [2, 2],
  hidden: true,
  name: { tr: "Amiral Battı", en: "Sea Battle" },
  tag: { tr: "Gemilerini diz, rakibin filosunu batır", en: "Place your ships, sink the enemy fleet" },
  rules: {
    tr: [
      "Herkesin 8x8 denizde 5 gemisi var (4, 3, 3, 2, 2 kare). Bir gemi seç, denizde bir kareye dokun; \"Döndür\" (ya da R tuşu) ile yönünü değiştir. Gemiler birbirine değemez. Yerleştirdiğin gemiye dokunursan geri alırsın.",
      "Sırayla rakibin denizinde bir kareye ateş et. Vurursan bir daha atarsın, ıskalarsan sıra rakibe geçer.",
      "Bir geminin bütün kareleri vurulunca gemi batar. Rakibin bütün filosunu ilk batıran kazanır.",
      "Filon yalnızca senin cihazında durur; başta yalnızca şifreli mührü gider. Oyun sonunda iki filo açılır ve mühürle karşılaştırılır.",
    ],
    en: [
      "Each player has 5 ships (4, 3, 3, 2, 2 squares) on an 8x8 sea. Pick a ship and tap a square to place it; use \"Rotate\" (or the R key) to turn it. Ships may not touch. Tap a placed ship to pick it up again.",
      "Take turns firing at a square in your opponent's sea. A hit lets you fire again; a miss passes the turn.",
      "A ship sinks when all its squares are hit. The first to sink the whole enemy fleet wins.",
      "Your fleet never leaves your device; only a sealed hash is sent at the start. At the end both fleets are revealed and checked against the seals.",
    ],
  },
  icon: "",

  init(seed, first) {
    return { sunkShips: [[], []], phase: "place", seal: [null, null], shots: [Array(N * N).fill(0), Array(N * N).fill(0)], hits: [0, 0], turn: first, first, pending: null, over: null, reveal: [null, null], cheat: [false, false], last: [-1, -1] };
  },
  // Bu oyuncunun gizli verisi (yalnızca kendi cihazında): gemiler boş başlar, oyuncu yerleştirir
  privInit() { return { ships: SHIPS.map(() => null), salt: salt(), sel: 0, vert: false }; },
  actor(s) {
    if (s.over) return null;
    if (s.phase === "place") return s.seal[s.first] ? 1 - s.first : s.first;
    return s.turn;
  },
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
          if (cells.length === m.sunk.length && cells.includes(i)) {
            cells.forEach((x) => (s.shots[p][x] = 3));
            (s.sunkShips ||= [[], []])[p].push(cells.slice().sort((x, y) => x - y));
          }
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
    if (s.over) return s.reveal[p] || !complete(priv) ? null : { t: "rev", ships: priv.ships, salt: priv.salt };
    if (s.phase === "fire" && s.pending && s.pending.by === 1 - p) {
      const i = s.pending.i;
      const ship = placed(priv).find((sh) => sh.includes(i));
      if (!ship) return { t: "ans", r: 0 };
      const sunk = ship.every((x) => x === i || s.shots[p][x] >= 2);
      return { t: "ans", r: 1, ...(sunk ? { sunk: ship } : {}) };
    }
    return null;
  },
  ready(priv) { return { t: "ready", c: seal(priv.ships, priv.salt) }; },
  complete,
  randomPriv(priv) { return { ...priv, ships: randomFleet(), sel: -1, draft: null }; },
  info(s) { return [s.hits[1], s.hits[0]]; }, // vurduğu kare sayısı
  note(s, ui) {
    if (s.over) {
      const bad = [0, 1].filter((p) => s.reveal[p] && s.cheat[p]);
      if (bad.length) return ui.L({ tr: `Dikkat: ${bad.map((p) => ui.names[p]).join(", ")} filosu mühürle ya da verdiği yanıtlarla tutmuyor.`, en: `Warning: ${bad.map((p) => ui.names[p]).join(", ")}'s fleet does not match the seal or the answers given.` });
      if (s.reveal[0] && s.reveal[1]) return ui.L({ tr: "İki filo da açıldı ve mühürlerle doğrulandı.", en: "Both fleets were revealed and verified against their seals." });
      return ui.L({ tr: "Filolar açılıyor…", en: "Revealing fleets…" });
    }
    if (s.phase === "place") return "";
    return ui.L({ tr: `Batırılan: ${ui.names[0]} ${sunkOf(s, 1).length}/5 · ${ui.names[1]} ${sunkOf(s, 0).length}/5`, en: `Sunk: ${ui.names[0]} ${sunkOf(s, 1).length}/5 · ${ui.names[1]} ${sunkOf(s, 0).length}/5` });
  },
  status(s, ui) {
    if (s.over || s.phase !== "place") return null;
    if (ui.spectator) return ui.L({ tr: "Filolar diziliyor…", en: "Fleets are being arranged…" });
    if (ui.local) return ui.L({ tr: `${ui.names[ui.me]}: filonu yerleştir`, en: `${ui.names[ui.me]}: place your fleet` });
    if (!s.seal[ui.me]) return ui.L({ tr: "Filonu yerleştir", en: "Place your fleet" });
    return ui.L({ tr: "Rakip filosunu yerleştiriyor…", en: "Opponent is placing their fleet…" });
  },
  render(root, s, ui) {
    if (ui.spectator) {
      if (s.phase === "place" && !s.over) return;
      root.append(h("div.fleet-two", null,
        sea(s, 1, { label: ui.names[1], ui, reveal: s.reveal[1] }),
        sea(s, 0, { label: ui.names[0], ui, reveal: s.reveal[0] })));
      return;
    }
    const me = ui.me ?? 0, op = 1 - me;
    const priv = ui.priv;
    if (s.phase === "place" && !s.over) {
      if (!priv) return;
      if (s.seal[me]) { root.append(h("div.fleet-one", null, sea(s, me, { label: ui.L({ tr: "Senin filon", en: "Your fleet" }), ui, own: placed(priv) }))); return; }
      root.append(placer(priv, ui));
      return;
    }
    const canFire = ui.can && s.phase === "fire" && s.turn === me && !s.pending && !s.over;
    root.append(h("div.fleet-two", null,
      sea(s, op, { label: ui.L({ tr: "Rakibin denizi", en: "Enemy sea" }), ui, fire: canFire ? (i) => ui.act({ t: "fire", i }) : null, reveal: s.reveal[op], target: true }),
      sea(s, me, { label: ui.L({ tr: "Senin filon", en: "Your fleet" }), ui, own: placed(priv) })));
  },
};

/* ---------- deniz ---------- */
// p oyuncusunun denizi: atış sonuçları, (görebiliyorsak) gemiler, batmış gemiler ve son atışın efekti
function sea(s, p, { label, ui, fire = null, own = null, reveal = null, target = false }) {
  const shots = s.shots[p];
  const pend = s.pending && s.pending.by === 1 - p ? s.pending.i : -1;
  const last = s.last[p];
  const grid = h("div.bd.sea" + (target ? ".target" : "") + (fire ? ".armed" : ""), { role: "grid", "aria-label": label });
  shots.forEach((v, i) => {
    const cls = ["sq"];
    if (v === 1) cls.push("miss");
    if (v === 2) cls.push("hit");
    if (v === 3) cls.push("sunk");
    if (i === pend) cls.push("pend");
    if (i === last) cls.push("last");
    const can = fire && v === 0;
    const b = h("button." + cls.join("."), { type: "button", disabled: !can, onclick: can ? () => fire(i) : null, "aria-label": `${String.fromCharCode(65 + (i % N))}${Math.floor(i / N) + 1}` });
    if (i === last && v === 1) b.append(h("span.fx.splash", null, h("i"), h("i"), h("i")));
    if (i === last && v >= 2) b.append(h("span.fx.boom", null, h("i"), h("i"), h("i"), h("i"), h("i"), h("i")));
    if (i === pend) b.append(h("span.fx.aim"));
    grid.append(b);
  });
  // gemiler: kendi filon, oyun sonunda açılan filo ya da batırılan gemiler
  const layer = h("div.ships");
  const sunk = sunkOf(s, p);
  const sunkKey = new Set(sunk.map((g) => g.join()));
  const ships = own || reveal || [];
  for (const sh of ships) if (!sunkKey.has(sh.slice().sort((a, b) => a - b).join())) layer.append(shipEl(sh, own ? "" : ".ghost"));
  for (const g of sunk) layer.append(shipEl(g, ".sunk" + (g.includes(last) ? ".sinking" : "")));
  return h("figure.seawrap", null, h("figcaption", { text: label }), h("div.seabox", null, grid, layer));
}

/* ---------- filo yerleştirme ---------- */
// Gemi seç (alttan ya da denizden), boş bir kareye dokunup koy ya da sürükleyip bırak. Seçili gemiye yeniden dokunmak,
// "Döndür" ya da R tuşu gemiyi yerinde döndürür. Gemiler birbirine değemez; sığmayan yer kırmızı görünür.
const clampStart = (i, len, vert) => {
  let [r, c] = rc(i);
  if (vert) r = Math.min(r, N - len); else c = Math.min(c, N - len);
  return r * N + c;
};
// i karesine bırakılan gemi (tutulduğu yer: off) hangi karelere oturur
const cellsAt = (i, len, vert, off = 0) => {
  let [r, c] = rc(i);
  if (vert) r = Math.max(0, r - off); else c = Math.max(0, c - off);
  return lineCells(clampStart(r * N + c, len, vert), len, vert);
};
// yerinde döndürme: önce baş kareden, sığmazsa geminin öbür karelerinden döndürmeyi dener
function rotated(cells, others) {
  const v = !isVert(cells), len = cells.length;
  for (const pivot of cells) {
    for (let off = 0; off < len; off++) {
      const c = cellsAt(pivot, len, v, off);
      if (fits(c, others)) return c;
    }
  }
  return null;
}
function placer(priv, ui) {
  const set = (patch) => ui.setPriv({ ...priv, justPlaced: -1, ...patch });
  const ships = priv.ships;
  const draft = priv.draft && Array.isArray(priv.draft.cells) ? priv.draft : null; // onay bekleyen yerleşim
  const sel = priv.sel ?? -1;
  const selPlaced = sel >= 0 && !!ships[sel];
  const vert = selPlaced ? isVert(ships[sel]) : !!priv.vert;
  const others = (k) => ships.filter((x, j) => x && j !== k);
  const nextFree = (list, from) => { for (let k = 1; k <= SHIPS.length; k++) { const j = (from + k) % SHIPS.length; if (!list[j]) return j; } return -1; };
  const grid = h("div.bd.sea.placing", { role: "grid", "aria-label": ui.L({ tr: "Senin denizin", en: "Your sea" }) });
  const nope = () => { ui.sfx?.("nope"); grid.classList.remove("nope"); void grid.offsetWidth; grid.classList.add("nope"); };
  const showPv = (cells, ok) => {
    grid.querySelectorAll(".pv").forEach((x) => x.classList.remove("pv", "bad"));
    (cells || []).forEach((x) => grid.children[x]?.classList.add("pv", ...(ok ? [] : ["bad"])));
  };
  // k gemisini c karelerine taslak olarak koy; "Onayla" ile kesinleşir
  const put = (k, c) => {
    if (!fits(c, others(k))) { nope(); return false; }
    ui.sfx?.("pop");
    set({ draft: { k, cells: c }, sel: k, vert: isVert(c) });
    return true;
  };
  const confirm = () => {
    if (!draft) return;
    const { k, cells } = draft;
    const next = ships.map((x, j) => (j === k ? cells : x));
    const wasPlaced = !!ships[k];
    ui.sfx?.("confirm");
    set({ ships: next, draft: null, sel: wasPlaced ? -1 : nextFree(next, k), justPlaced: k, vert: isVert(cells) });
  };
  const rotate = () => {
    ui.sfx?.("rotate");
    if (draft) {
      const c = rotated(draft.cells, others(draft.k));
      if (!c) return nope();
      return set({ draft: { k: draft.k, cells: c }, vert: isVert(c) });
    }
    if (selPlaced) {
      const c = rotated(ships[sel], others(sel));
      if (!c) return nope();
      return set({ ships: ships.map((x, j) => (j === sel ? c : x)), justPlaced: sel });
    }
    set({ vert: !vert });
  };
  rotKey = sel >= 0 ? rotate : null;
  okKey = draft ? confirm : null;
  let drag = null; // { k, off, vert, moved, x0, y0, tap }
  const cellUnder = (x, y) => { const e = document.elementFromPoint(x, y)?.closest?.(".placing .sq"); return e && grid.contains(e) ? +e.dataset.i : -1; };
  const onMove = (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
    drag.moved = true;
    grid.classList.add("dragging");
    const i = cellUnder(e.clientX, e.clientY);
    if (i < 0) return showPv(null);
    const c = cellsAt(i, SHIPS[drag.k], drag.vert, drag.off);
    showPv(c, fits(c, others(drag.k)));
  };
  const onUp = (e) => {
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerup", onUp);
    removeEventListener("pointercancel", onUp);
    const d = drag;
    drag = null;
    grid.classList.remove("dragging");
    showPv(null);
    if (!d) return;
    if (!d.moved) return d.tap();
    const i = cellUnder(e.clientX, e.clientY);
    if (i >= 0) put(d.k, cellsAt(i, SHIPS[d.k], d.vert, d.off));
  };
  const startDrag = (e, k, off, v, tap) => {
    if (e.button > 0) return;
    e.preventDefault();
    drag = { k, off, vert: v, moved: false, x0: e.clientX, y0: e.clientY, tap };
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp);
  };
  for (let i = 0; i < N * N; i++) {
    const occ = ships.findIndex((x, j) => x && x.includes(i) && !(draft && draft.k === j));
    const inDraft = !!draft && draft.cells.includes(i);
    const b = h("button.sq" + (occ >= 0 ? ".occ" : ""), {
      type: "button", "data-i": i, "aria-label": `${String.fromCharCode(65 + (i % N))}${Math.floor(i / N) + 1}`,
      onpointerenter: () => { if (!drag && sel >= 0 && occ < 0) { const c = cellsAt(i, SHIPS[sel], vert); showPv(c, fits(c, others(sel))); } },
      onpointerleave: () => { if (!drag) showPv(null); },
    });
    if (occ >= 0) {
      // gemiye dokun: seç; seçiliyse döndür. Basılı tutup sürükle: taşı.
      const cells = ships[occ];
      const tap = () => (occ === sel ? rotate() : set({ sel: occ }));
      b.addEventListener("pointerdown", (e) => startDrag(e, occ, cells.indexOf(i), isVert(cells), tap));
      b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
    } else {
      b.addEventListener("click", () => { if (inDraft) rotate(); else if (sel >= 0) put(sel, cellsAt(i, SHIPS[sel], vert)); });
    }
    grid.append(b);
  }
  const layer = h("div.ships");
  ships.forEach((sh, k) => { if (sh && !(draft && draft.k === k)) layer.append(shipEl(sh, (k === priv.justPlaced ? ".dropped" : "") + (k === sel && !draft ? ".sel" : ""))); });
  if (draft) layer.append(shipEl(draft.cells, ".draft" + (fits(draft.cells, others(draft.k)) ? "" : ".bad")));
  const tray = h("div.tray", { role: "group", "aria-label": ui.L({ tr: "Gemiler", en: "Ships" }) }, SHIPS.map((len, k) => {
    const b = h("button.tship" + (ships[k] ? ".done" : "") + (k === sel ? ".on" : ""), {
      type: "button", "aria-pressed": String(k === sel), "aria-label": ui.L({ tr: `${len} karelik gemi`, en: `${len} square ship` }),
    });
    // alttaki gemiye dokun: seç; denize sürükle: koy
    const tap = () => set({ sel: k === sel ? -1 : k });
    b.addEventListener("pointerdown", (e) => startDrag(e, k, 0, ships[k] ? isVert(ships[k]) : vert, tap));
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
    b.innerHTML = shipSvg(len, false);
    b.append(h("b", { text: String(len) }));
    return b;
  }));
  const all = complete(priv);
  const hint = draft
    ? ui.L({ tr: "Yerleşimi onayla. Taşımak için başka bir kareye, döndürmek için gemiye dokun.", en: "Confirm the placement. Tap another square to move it, tap the ship to rotate." })
    : selPlaced
    ? ui.L({ tr: "Gemi seçili: başka bir kareye dokun ya da sürükle; gemiye yeniden dokunursan döner.", en: "Ship selected: tap another square or drag it; tap the ship again to rotate." })
    : sel >= 0
      ? ui.L({ tr: `${SHIPS[sel]} karelik gemiyi koymak için bir kareye dokun · ${vert ? "dikey" : "yatay"}`, en: `Tap a square to place the ${SHIPS[sel]} square ship · ${vert ? "vertical" : "horizontal"}` })
      : all ? ui.L({ tr: "Filon hazır. Bir gemiye dokunup yerini ya da yönünü değiştirebilirsin.", en: "Your fleet is ready. Tap a ship to move or rotate it." })
        : ui.L({ tr: "Alttan bir gemi seç ya da denize sürükle.", en: "Pick a ship below or drag it onto the sea." });
  return h("div.placer", null,
    h("p.place-hint", { text: hint }),
    h("div.seabox", null, grid, layer),
    tray,
    draft ? h("div.bar", null,
      h("button.btn.rot", { type: "button", onclick: rotate, "aria-keyshortcuts": "R" }, h("span.rot-ic" + (vert ? ".v" : "")), ui.L({ tr: "Döndür", en: "Rotate" })),
      h("button.btn.g", { type: "button", onclick: () => set({ draft: null }) }, ui.L({ tr: "Vazgeç", en: "Cancel" })),
      h("button.btn.p.okbtn", { type: "button", onclick: confirm, "aria-keyshortcuts": "Enter" }, "✓ ", ui.L({ tr: "Onayla", en: "Confirm" }))) :
    h("div.bar", null,
      h("button.btn.rot", { type: "button", onclick: rotate, disabled: sel < 0, "aria-keyshortcuts": "R" }, h("span.rot-ic" + (vert ? ".v" : "")), ui.L({ tr: "Döndür", en: "Rotate" })),
      selPlaced ? h("button.btn", { type: "button", onclick: () => set({ ships: ships.map((x, j) => (j === sel ? null : x)), draft: null }) }, ui.L({ tr: "Kaldır", en: "Remove" })) : null,
      h("button.btn", { type: "button", onclick: () => { ui.sfx?.("rotate"); set({ ships: randomFleet(), sel: -1, draft: null }); } }, ui.L({ tr: "Karıştır", en: "Shuffle" })),
      h("button.btn.g", { type: "button", disabled: !placed(priv).length, onclick: () => set({ ships: SHIPS.map(() => null), sel: 0, draft: null }) }, ui.L({ tr: "Temizle", en: "Clear" })),
      h("button.btn.p", { type: "button", disabled: !all, onclick: () => ui.act({ t: "ready", c: seal(priv.ships, priv.salt) }) }, ui.L({ tr: "Hazırım", en: "Ready" }))));
}
// R tuşu: yerleştirme ekranı açıkken gemiyi döndürür
let rotKey = null, okKey = null;
globalThis.addEventListener?.("keydown", (e) => {
  if (e.key === "Enter" && okKey && document.querySelector(".placer") && !/INPUT|TEXTAREA|BUTTON/.test(document.activeElement?.tagName || "")) { e.preventDefault(); okKey(); return; }
  if ((e.key === "r" || e.key === "R") && rotKey && document.querySelector(".placer") && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) { e.preventDefault(); rotKey(); }
});
