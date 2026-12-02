// JinjaPeer ses efektleri (JinjaMiniGames ile aynı ses dili): JinjaQuiz'deki gibi dosya indirmeden, Web Audio ile üretilen kısa sesler.
// Ayar: localStorage "jgSfx" ("0" = kapalı; JinjaPeer ile ortak). Tarayıcı ses izni ilk dokunuşta açılır.
let ctx = null, master = null;
export const sfxOn = () => { try { return localStorage.getItem("jgSfx") !== "0"; } catch { return true; } };
export function setSfxOn(v) { try { localStorage.setItem("jgSfx", v ? "1" : "0"); } catch {} }
const VOL = 0.42;

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = VOL;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}
// mobil tarayıcılar sesi ancak bir dokunuştan sonra açar (iOS: touchend/click)
const UNLOCK = ["pointerdown", "touchend", "click", "keydown"];
function unlock() {
  const c = ac();
  if (c && c.state === "running") for (const e of UNLOCK) removeEventListener(e, unlock);
}
for (const e of UNLOCK) addEventListener(e, unlock, { passive: true });

function tone(f, t0, dur, { type = "sine", vol = 1, to = null, attack = 0.005 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}
function noise(t0, dur, vol = 0.4, { hp = 0, lp = 0 } = {}) {
  const n = Math.max(1, Math.round(ctx.sampleRate * dur)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = b; g.gain.value = vol;
  let node = s;
  if (hp) { const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp; node = node.connect(f); }
  if (lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; node = node.connect(f); }
  node.connect(g).connect(master);
  s.start(t0);
}
// ahşap/taş "tık": kısa gürültü + düşük ton
const knock = (t, f = 420, v = 0.5) => { noise(t, 0.05, v * 0.6, { lp: 2600 }); tone(f, t, 0.08, { type: "triangle", vol: v * 0.5, to: f * 0.7 }); };

const SOUNDS = {
  // arayüz
  tap: (t) => tone(1200, t, 0.04, { type: "triangle", vol: 0.18 }),
  select: (t) => { tone(880, t, 0.05, { type: "triangle", vol: 0.25 }); tone(1320, t + 0.03, 0.06, { type: "triangle", vol: 0.2 }); },
  nope: (t) => { tone(180, t, 0.12, { type: "square", vol: 0.12, to: 140 }); tone(150, t + 0.09, 0.14, { type: "square", vol: 0.1, to: 110 }); },
  rotate: (t) => { noise(t, 0.12, 0.12, { hp: 2500 }); tone(500, t, 0.1, { type: "sine", vol: 0.18, to: 760 }); },
  confirm: (t) => { tone(660, t, 0.08, { type: "triangle", vol: 0.35 }); tone(990, t + 0.06, 0.16, { type: "triangle", vol: 0.32 }); },
  turn: (t) => { tone(988, t, 0.1, { type: "sine", vol: 0.28 }); tone(1480, t + 0.08, 0.18, { type: "sine", vol: 0.22 }); },
  join: (t) => { tone(523, t, 0.1, { type: "triangle", vol: 0.3 }); tone(784, t + 0.08, 0.18, { type: "triangle", vol: 0.3 }); },
  leave: (t) => { tone(659, t, 0.1, { type: "triangle", vol: 0.25 }); tone(440, t + 0.08, 0.2, { type: "triangle", vol: 0.22 }); },
  offer: (t) => { [784, 988, 784].forEach((f, i) => tone(f, t + i * 0.1, 0.12, { type: "triangle", vol: 0.28 })); },
  start: (t) => { [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * 0.07, 0.18, { type: "triangle", vol: 0.32 })); noise(t + 0.25, 0.25, 0.08, { hp: 5000 }); },
  // hamleler
  pop: (t) => { tone(520, t, 0.07, { type: "sine", vol: 0.45, to: 900 }); noise(t, 0.03, 0.15, { hp: 3000 }); },
  vanish: (t) => tone(900, t, 0.25, { type: "sine", vol: 0.18, to: 300 }),
  drop: (t) => { tone(1400, t, 0.18, { type: "sine", vol: 0.14, to: 500 }); knock(t + 0.17, 260, 0.7); },
  stone: (t) => knock(t, 700, 0.55),
  slide: (t) => { noise(t, 0.16, 0.16, { lp: 1800 }); knock(t + 0.14, 380, 0.5); },
  capture: (t) => { knock(t, 300, 0.7); tone(700, t + 0.08, 0.14, { type: "triangle", vol: 0.3, to: 1100 }); },
  crown: (t) => { [784, 1047, 1319, 1568].forEach((f, i) => tone(f, t + i * 0.07, 0.22, { type: "triangle", vol: 0.3 })); noise(t + 0.25, 0.3, 0.1, { hp: 6000 }); },
  line: (t) => { noise(t, 0.09, 0.2, { hp: 1800 }); tone(600, t, 0.08, { type: "sine", vol: 0.2, to: 900 }); },
  box: (t) => { tone(784, t, 0.1, { type: "triangle", vol: 0.35 }); tone(1175, t + 0.08, 0.2, { type: "triangle", vol: 0.35 }); },
  flip: (t, n = 1) => { knock(t, 600, 0.5); for (let i = 0; i < Math.min(n, 8); i++) tone(700 + i * 90, t + 0.08 + i * 0.05, 0.06, { type: "triangle", vol: 0.2 }); },
  sow: (t, n = 3) => { for (let i = 0; i < Math.min(n, 12); i++) knock(t + i * 0.07, 520 + (i % 3) * 60, 0.32); },
  take: (t, n = 1) => { for (let i = 0; i < Math.min(n, 7); i++) knock(t + i * 0.06, 460 - i * 20, 0.4); },
  step: (t) => { knock(t, 480, 0.45); noise(t + 0.12, 0.3, 0.14, { lp: 900 }); },
  fire: (t) => { noise(t, 0.12, 0.3, { lp: 1200 }); tone(900, t, 0.35, { type: "sine", vol: 0.16, to: 300 }); },
  splash: (t) => { noise(t, 0.4, 0.3, { hp: 900 }); tone(300, t, 0.15, { type: "sine", vol: 0.15, to: 120 }); },
  boom: (t) => { noise(t, 0.55, 0.65, { lp: 900 }); tone(120, t, 0.45, { type: "sine", vol: 0.6, to: 45 }); },
  sink: (t) => { noise(t, 0.7, 0.6, { lp: 700 }); tone(160, t, 0.9, { type: "sawtooth", vol: 0.18, to: 50 }); [523, 392, 330].forEach((f, i) => tone(f, t + 0.3 + i * 0.14, 0.2, { type: "triangle", vol: 0.2 })); },
  ready: (t) => { tone(440, t, 0.08, { type: "square", vol: 0.12 }); tone(660, t + 0.07, 0.12, { type: "square", vol: 0.12 }); },
  // JinjaPeer
  code: (t) => { tone(660, t, 0.08, { type: "triangle", vol: 0.3 }); tone(880, t + 0.06, 0.14, { type: "triangle", vol: 0.28 }); },
  connect: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.24, { type: "triangle", vol: 0.34 })); noise(t + 0.3, 0.3, 0.08, { hp: 6000 }); },
  incoming: (t) => { [880, 1175, 880, 1175].forEach((f, i) => tone(f, t + i * 0.11, 0.12, { type: "sine", vol: 0.26 })); },
  done: (t) => { tone(784, t, 0.12, { type: "triangle", vol: 0.36 }); tone(1175, t + 0.1, 0.3, { type: "triangle", vol: 0.34 }); },
  error: (t) => { tone(260, t, 0.22, { type: "sawtooth", vol: 0.14, to: 170 }); },
  // oyun sonu
  win: (t) => { [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.11, 0.26, { type: "triangle", vol: 0.4 })); tone(1047, t + 0.33, 0.7, { type: "triangle", vol: 0.42 }); noise(t + 0.33, 0.5, 0.1, { hp: 6000 }); },
  lose: (t) => { [392, 349, 311].forEach((f, i) => tone(f, t + i * 0.16, 0.3, { type: "triangle", vol: 0.32 })); tone(233, t + 0.48, 0.6, { type: "triangle", vol: 0.3 }); },
  draw: (t) => { tone(587, t, 0.2, { type: "triangle", vol: 0.32 }); tone(587, t + 0.2, 0.35, { type: "triangle", vol: 0.28 }); },
};
export function sfx(name, n) {
  if (!sfxOn() || !SOUNDS[name]) return;
  const c = ac();
  if (!c || c.state !== "running") return;
  try { SOUNDS[name](c.currentTime + 0.01, n); } catch {}
}
