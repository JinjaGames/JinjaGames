// Ana sayfanın canlı katmanı: süzülen oyun taşları, kendi kendine oynayan mini XOX ve kayan oyun adları.
import { GAMES } from "./games/index.js";
import { L } from "./i18n.js";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const X = '<svg viewBox="0 0 32 32"><path d="M7 7l18 18M25 7L7 25" stroke="var(--p0)" stroke-width="5.5" stroke-linecap="round" fill="none"/></svg>';
const O = '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="9" stroke="var(--p1)" stroke-width="5.5" fill="none"/></svg>';
const disc = (c) => `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="${c}"/><circle cx="16" cy="16" r="7" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"/></svg>`;
const SHIP = '<svg viewBox="0 0 32 32"><path d="M3 20h26l-4 7H7z" fill="var(--p1)"/><rect x="12" y="11" width="9" height="9" rx="1.5" fill="var(--p0)"/><path d="M16 11V5" stroke="var(--p1)" stroke-width="2" stroke-linecap="round"/></svg>';
const CROWN = '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="var(--p1)"/><path d="M9 21l1.5-8 5.5 4 5.5-4 1.5 8z" fill="#fff"/></svg>';
const DIE = '<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="6" fill="#fff"/><g fill="var(--p0)"><circle cx="11" cy="11" r="2.4"/><circle cx="21" cy="21" r="2.4"/><circle cx="16" cy="16" r="2.4"/></g></svg>';
const STONE = '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="10" fill="#F3D9A6"/><circle cx="12.5" cy="13" r="3" fill="#fff" opacity=".7"/></svg>';
const PIECES = [X, O, disc("var(--p0)"), disc("var(--p1)"), SHIP, CROWN, DIE, STONE, X, O, disc("#F3B01C"), disc("#22A863")];

let floated = false;
function floatPieces() {
  const box = document.querySelector("#hero .hero-art");
  if (!box || floated) return;
  floated = true;
  const n = window.innerWidth < 700 ? 9 : 16;
  const items = [];
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "fp";
    s.innerHTML = PIECES[i % PIECES.length];
    const sz = 34 + Math.random() * 38;
    s.style.cssText = `left:${(i * 37 + Math.random() * 18) % 96}%;top:${(i * 53 + Math.random() * 20) % 92}%;width:${sz}px;height:${sz}px;--d:${(7 + Math.random() * 7).toFixed(1)}s;--dl:${(-Math.random() * 9).toFixed(1)}s;--r:${(Math.random() * 50 - 25) | 0}deg;--z:${(0.35 + Math.random() * 0.65).toFixed(2)}`;
    box.append(s);
    items.push(s);
  }
  if (calm()) return;
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const loop = () => {
    cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
    box.style.setProperty("--px", cx.toFixed(2) + "px");
    box.style.setProperty("--py", cy.toFixed(2) + "px");
    raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.05 ? requestAnimationFrame(loop) : 0;
  };
  addEventListener("pointermove", (e) => {
    tx = (e.clientX / innerWidth - 0.5) * 36; ty = (e.clientY / innerHeight - 0.5) * 24;
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
}

/* kendi kendine oynayan XOX */
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
let liveTimer = 0;
function live() {
  const box = document.getElementById("live");
  if (!box) return;
  if (!box.firstChild) {
    box.innerHTML = '<div class="lv-b">' + '<i></i>'.repeat(9) + '</div><div class="lv-t"><span class="lv-dot"></span><b></b></div>';
  }
  const cells = [...box.querySelectorAll(".lv-b i")];
  const cap = box.querySelector(".lv-t b");
  const tr = document.documentElement.lang !== "en";
  const say = (p) => { cap.textContent = p == null ? (tr ? "Şimdi oynanıyor" : "Playing now") : p === -1 ? (tr ? "Berabere!" : "A draw!") : (tr ? (p ? "O kazandı!" : "X kazandı!") : (p ? "O wins!" : "X wins!")); };
  clearTimeout(liveTimer);
  if (calm()) { cells.forEach((c, i) => { c.className = [0, 4, 8].includes(i) ? "x on" : [1, 5].includes(i) ? "o on" : ""; }); say(null); return; }
  let b, p, plies;
  const reset = () => { b = Array(9).fill(-1); p = 0; plies = 0; cells.forEach((c) => { c.className = ""; }); say(null); };
  const winner = () => LINES.find(([a, c, d]) => b[a] > -1 && b[a] === b[c] && b[a] === b[d]);
  const step = () => {
    if (!document.body.contains(box)) return;
    if (document.hidden || box.offsetParent === null) { liveTimer = setTimeout(step, 1500); return; }
    const free = b.map((v, i) => (v < 0 ? i : -1)).filter((i) => i > -1);
    // kazanan hamle varsa onu, yoksa rakibin kazanmasını engelleyeni, yoksa ortayı ya da rastgele
    const pick = (who) => free.find((i) => { b[i] = who; const w = winner(); b[i] = -1; return !!w; });
    const m = pick(p) ?? pick(1 - p) ?? (free.includes(4) && Math.random() < 0.6 ? 4 : free[Math.floor(Math.random() * free.length)]);
    b[m] = p; plies++;
    cells[m].className = (p ? "o" : "x") + " on pop";
    const w = winner();
    if (w) { w.forEach((i) => cells[i].classList.add("win")); say(p); liveTimer = setTimeout(() => { reset(); liveTimer = setTimeout(step, 700); }, 2200); return; }
    if (plies === 9) { say(-1); liveTimer = setTimeout(() => { reset(); liveTimer = setTimeout(step, 700); }, 1800); return; }
    p = 1 - p; liveTimer = setTimeout(step, 780);
  };
  reset();
  liveTimer = setTimeout(step, 900);
}

/* kayan oyun adları */
function marquee() {
  const m = document.getElementById("marquee");
  if (!m) return;
  const names = GAMES.map((g) => L(g.name));
  const row = names.map((n, i) => `<span>${n}</span><em aria-hidden="true">${["✦", "●", "▲", "■"][i % 4]}</em>`).join("");
  m.innerHTML = `<div class="mq-track">${row}${row}</div>`;
}

export function ambient() {
  floatPieces();
  marquee();
  live();
}
