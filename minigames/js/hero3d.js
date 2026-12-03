// Ana sayfa hero'su: eğik duran 3D oyun masası. Masada bilgisayara karşı oynanan XOX, atınca yeni oyun başlatan bir zar
// ve kazandıkça yükselen iki pul yığını var. Masa fareye doğru eğilir, dokunulan yere doğru yatar.
// Kimse oynamıyorsa masa kendi kendine bir oyun oynatır. Hepsi CSS 3D (WebGL yok); yalnız ekrandayken çalışır.
// "Az hareket" tercihinde eğilme, süzülme ve kendi kendine oyun kapalı; oyun yine oynanır.
import { sfx } from "./sfx.js";

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const tr = () => document.documentElement.lang !== "en";
const TXT = {
  pick: ["Bir kare seç, X sensin", "Pick a square, you're X"],
  you: ["Sıra sende", "Your move"],
  ai: ["Rakip düşünüyor…", "Rival is thinking…"],
  win: ["Kazandın!", "You win!"],
  lose: ["Rakip kazandı", "Rival wins"],
  draw: ["Berabere!", "A draw!"],
  demo: ["Şimdi oynanıyor · bir kareye dokun", "Playing now · tap a square"],
  die: ["Zarı at: yeni oyun", "Roll the die: new game"],
  board: ["Mini XOX: bilgisayara karşı oyna", "Mini tic-tac-toe against the computer"],
  cell: ["Kare", "Square"],
  empty: ["boş", "empty"],
  score: ["Skor", "Score"],
};
const T = (k) => TXT[k][tr() ? 0 : 1];
// zarın yüzleri: hangi açı hangi yüzü öne getirir
const FACES = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]];
const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

let root = null;
let st = null; // { b, mode: "demo"|"play"|"over", p, timer, idle, wins:[0,0], plies }

function build(box) {
  const cells = Array.from({ length: 9 }, (_, i) => `<button type="button" class="t3-c" data-i="${i}"><span class="t3-m"></span></button>`).join("");
  const die = PIPS.map((p, f) => `<span class="t3-f f${f}">${Array.from({ length: 9 }, (_, k) => `<i${p.includes(k) ? ' class="on"' : ""}></i>`).join("")}</span>`).join("");
  const stack = (cls) => `<span class="t3-stack ${cls}" aria-hidden="true">${Array.from({ length: 10 }, (_, k) => `<i style="--k:${k}"></i>`).join("")}</span>`;
  box.innerHTML = `<div class="t3-stage">
      <div class="t3-rig"><div class="t3-sway">
        <div class="t3-table" aria-hidden="true"></div>
        <div class="t3-board" role="group">${cells}</div>
        ${stack("s0")}${stack("s1")}
        <button type="button" class="t3-die"><span class="t3-cube">${die}</span></button>
      </div></div>
    </div>
    <p class="t3-cap"><span class="lv-dot" aria-hidden="true"></span><b aria-live="polite"></b><span class="t3-score" aria-hidden="true"><i class="x"></i><em>0</em><span>:</span><em>0</em><i class="o"></i></span></p>`;
}

function texts() {
  root.querySelector(".t3-board").setAttribute("aria-label", T("board"));
  const d = root.querySelector(".t3-die");
  d.setAttribute("aria-label", T("die"));
  d.title = T("die");
  root.querySelectorAll(".t3-c").forEach((c, i) => {
    const v = st.b[i];
    c.setAttribute("aria-label", `${T("cell")} ${i + 1}: ${v < 0 ? T("empty") : v ? "O" : "X"}`);
  });
  say();
}
function say(k) {
  if (k) st.msg = k;
  const b = root.querySelector(".t3-cap b");
  const t = T(st.msg || "pick");
  if (b.textContent !== t) b.textContent = t;
  root.dataset.state = st.msg || "pick";
}
function draw(i, pop) {
  const c = root.querySelectorAll(".t3-c")[i];
  const v = st.b[i];
  c.className = "t3-c" + (v < 0 ? "" : v ? " o" : " x") + (pop ? " pop" : "");
  c.querySelector(".t3-m").innerHTML = v < 0 ? "" : "<i></i><i></i><i></i>"; // üç katman: kalın, kabartma görünüm
  c.disabled = st.mode === "over" || (st.mode !== "demo" && v >= 0); // kendi kendine oyunda her kare yeni oyunu başlatır
  c.setAttribute("aria-label", `${T("cell")} ${i + 1}: ${v < 0 ? T("empty") : v ? "O" : "X"}`);
}
function drawAll() { for (let i = 0; i < 9; i++) draw(i, false); }
function stacks() {
  [0, 1].forEach((p) => {
    const n = Math.min(st.wins[p], 9);
    root.querySelectorAll(`.t3-stack.s${p} i`).forEach((d, k) => d.classList.toggle("on", k < n + 1)); // en az bir pul hep durur
  });
  const em = root.querySelectorAll(".t3-score em");
  em[0].textContent = st.wins[0];
  em[1].textContent = st.wins[1];
}
const winner = (b) => LINES.find(([a, c, d]) => b[a] > -1 && b[a] === b[c] && b[a] === b[d]);
function aiMove(who) {
  const b = st.b;
  const free = b.map((v, i) => (v < 0 ? i : -1)).filter((i) => i > -1);
  const can = (w) => free.find((i) => { b[i] = w; const x = winner(b); b[i] = -1; return !!x; });
  // kazanan hamle, yoksa engelle (her zaman değil: yenilebilir kalsın), yoksa orta, yoksa rastgele
  return can(who) ?? (Math.random() < 0.82 ? can(1 - who) : undefined) ?? (free.includes(4) && Math.random() < 0.6 ? 4 : free[Math.floor(Math.random() * free.length)]);
}
function clear() {
  clearTimeout(st.timer);
  st.b = Array(9).fill(-1);
  st.plies = 0;
  root.querySelectorAll(".t3-c").forEach((c) => c.classList.remove("win"));
  root.classList.remove("won", "lost");
  drawAll();
}
function place(i, who) {
  st.b[i] = who;
  st.plies++;
  draw(i, true);
  if (st.mode === "play") sfx(who ? "stone" : "pop");
  const w = winner(st.b);
  if (w || st.plies === 9) {
    if (w) w.forEach((k) => root.querySelectorAll(".t3-c")[k].classList.add("win"));
    if (st.mode === "play") {
      if (w) { st.wins[who]++; stacks(); sfx(who ? "lose" : "win"); root.classList.add(who ? "lost" : "won"); }
      say(w ? (who ? "lose" : "win") : "draw");
      st.mode = "over";
      root.querySelectorAll(".t3-c").forEach((c) => { c.disabled = true; });
      st.timer = setTimeout(() => { st.mode = "play"; clear(); say("pick"); idleLater(); }, 2600);
    } else {
      st.timer = setTimeout(() => { clear(); demoStep(); }, w ? 2000 : 1500);
    }
    return true;
  }
  return false;
}
// kimse oynamıyorsa masa kendi kendine oynar (ekranda değilse ya da sekme gizliyse bekler)
function demoStep() {
  if (!root.isConnected || st.mode !== "demo") return;
  if (document.hidden || !st.vis) { st.timer = setTimeout(demoStep, 1200); return; }
  if (place(aiMove(st.p), st.p)) return;
  st.p = 1 - st.p;
  st.timer = setTimeout(demoStep, 850);
}
function idleLater() {
  clearTimeout(st.idle);
  if (calm()) return;
  st.idle = setTimeout(() => {
    if (st.mode !== "play" || st.plies) return idleLater();
    st.mode = "demo"; st.p = 0; say("demo"); clear(); demoStep();
  }, 9000);
}
function userMove(i) {
  if (st.mode === "over") return;
  if (st.mode === "demo") { st.mode = "play"; clear(); } // demo sürerken dokunulursa yeni oyun başlar, ilk hamle senin
  if (st.b[i] >= 0) return;
  clearTimeout(st.timer);
  clearTimeout(st.idle);
  if (place(i, 0)) return;
  say("ai");
  root.querySelectorAll(".t3-c").forEach((c) => { c.disabled = true; });
  st.timer = setTimeout(() => {
    if (st.mode !== "play") return;
    if (!place(aiMove(1), 1)) { say("you"); root.querySelectorAll(".t3-c").forEach((c, k) => { c.disabled = st.b[k] >= 0; }); idleLater(); }
  }, 520);
}

/* ---------- 3D eğilme: fare / dokunma ---------- */
function tilt() {
  const rig = root.querySelector(".t3-rig");
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, back = 0;
  const loop = () => {
    cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
    rig.style.setProperty("--ty", cx.toFixed(2) + "deg");
    rig.style.setProperty("--tx", cy.toFixed(2) + "deg");
    raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.02 ? requestAnimationFrame(loop) : 0;
  };
  const aim = (x, y, k = 1) => {
    if (calm()) return;
    const r = root.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / (r.width / 2)));
    const ny = Math.max(-1, Math.min(1, (y - (r.top + r.height / 2)) / (r.height / 2 + 120)));
    tx = nx * 14 * k; ty = -ny * 9 * k;
    if (!raf) raf = requestAnimationFrame(loop);
  };
  // fare: hero'nun neresinde olursa olsun masa imlece doğru döner
  const hero = root.closest(".hero") || root;
  hero.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && st.vis) aim(e.clientX, e.clientY); }, { passive: true });
  hero.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { tx = ty = 0; if (!raf) raf = requestAnimationFrame(loop); } });
  // dokunma: masa dokunulan yere doğru yatar, sonra yerine döner
  root.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    aim(e.clientX, e.clientY, 1.3);
    clearTimeout(back);
    back = setTimeout(() => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(loop); }, 650);
  }, { passive: true });
}

function rollDie() {
  const cube = root.querySelector(".t3-cube");
  const f = Math.floor(Math.random() * 6);
  st.spins = (st.spins || 0) + 1;
  const [x, y] = FACES[f];
  const turns = calm() ? 0 : 360 * (st.spins % 2 ? 2 : 3);
  cube.style.transform = `rotateX(${x + turns}deg) rotateY(${y + turns}deg)`;
  root.classList.add("rolled");
  sfx("rotate");
  clearTimeout(st.timer);
  clearTimeout(st.idle);
  st.mode = "play";
  clear();
  say("pick");
  idleLater();
}

export function hero3d() {
  const box = document.getElementById("t3");
  if (!box) return;
  if (root === box && st) { texts(); return; } // dil değişti: yalnız yazılar
  root = box;
  st = { b: Array(9).fill(-1), mode: calm() ? "play" : "demo", p: 0, timer: 0, idle: 0, wins: [0, 0], plies: 0, vis: true, msg: calm() ? "pick" : "demo" };
  build(box);
  drawAll();
  stacks();
  texts();
  if (calm()) { // hareketsiz: oyunun ortasından sabit bir an
    [[4, 0], [0, 1], [8, 0]].forEach(([i, v]) => { st.b[i] = v; });
    st.plies = 3; st.mode = "play"; drawAll(); say("you");
  }
  box.addEventListener("click", (e) => {
    const c = e.target.closest(".t3-c");
    if (c) return userMove(Number(c.dataset.i));
    if (e.target.closest(".t3-die")) rollDie();
  });
  // ekrandan çıkınca süzülme ve zarın dönmesi durur, kendi kendine oyun bekler
  if (typeof IntersectionObserver === "function") {
    new IntersectionObserver(([en]) => { st.vis = en.isIntersecting; box.classList.toggle("off", !st.vis); }, { rootMargin: "40px" }).observe(box);
  }
  tilt();
  if (st.mode === "demo") st.timer = setTimeout(demoStep, 900);
}
