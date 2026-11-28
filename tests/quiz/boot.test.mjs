// Sitenin açılışı: bütün modüller (main.js ve çağırdıkları) sahte bir sayfa üzerinde yüklenir, ana sayfa çizilir.
// Yakaladıkları: eksik içe aktarma, modüllerin birbirini yanlış sırada kullanması ("before initialization"),
// açılışta fırlayan hatalar. Sahte sayfa her şeyi kabul eder; görünümü değil, kodun çalıştığını sınar.
import { test } from "node:test";
import assert from "node:assert/strict";

const errors = [];
process.on("uncaughtException", (e) => errors.push(e));
process.on("unhandledRejection", (e) => errors.push(e));

// Her özelliği ve çağrıyı kabul eden sahte nesne; atanan değerleri saklar.
function fake(init = {}) {
  const own = new Map(Object.entries(init));
  const f = function () { return fake(); };
  return new Proxy(f, {
    get(_, k) {
      if (own.has(k)) return own.get(k);
      if (k === Symbol.iterator) return function* () {};
      if (k === Symbol.toPrimitive) return (hint) => (hint === "number" ? 0 : "");
      if (k === "then") return undefined;
      if (k === "length" || k === "scrollTop" || k === "offsetHeight" || k === "clientWidth" || k === "scrollWidth" || k === "scrollLeft") return 0;
      if (k === "dataset" || k === "style") { const o = {}; own.set(k, k === "style" ? { setProperty() {}, removeProperty() {} } : o); return own.get(k); }
      if (k === "classList") { const c = { add() {}, remove() {}, toggle() {}, contains: () => false }; own.set(k, c); return c; }
      if (k === "hidden" || k === "open" || k === "disabled" || k === "checked") return false;
      if (k === "closest" || k === "querySelector" || k === "getElementById") return () => null;
      if (k === "querySelectorAll" || k === "getElementsByTagName") return () => [];
      return fake();
    },
    set(_, k, v) { own.set(k, v); return true; },
    apply() { return fake(); },
    construct() { return fake(); },
  });
}
const app = fake();
const body = fake({ dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false } });
globalThis.document = fake({
  hidden: false,
  body,
  documentElement: fake({ dataset: {}, lang: "tr", style: { setProperty() {} } }),
  querySelector: (s) => (s === "#app" ? app : fake()),
  querySelectorAll: () => [],
  getElementById: () => null,
  createElement: () => fake(),
  addEventListener() {},
  visibilityState: "visible",
  referrer: "",
  title: "",
});
const _si = globalThis.setInterval, _st = globalThis.setTimeout;
globalThis.setInterval = (...a) => _si(...a).unref();
globalThis.setTimeout = (...a) => _st(...a).unref();
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
globalThis.history = { state: null, pushState() {}, replaceState() {}, back() {}, length: 1 };
globalThis.location = { href: "http://localhost/quiz/", pathname: "/quiz/", search: "", hash: "", hostname: "localhost", origin: "http://localhost", reload() {}, replace() {} };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.scrollTo = () => {};
globalThis.scrollY = 0;
globalThis.innerWidth = 1280;
globalThis.innerHeight = 800;
globalThis.getComputedStyle = () => fake();
for (const C of ["Audio", "Image", "ResizeObserver", "MutationObserver", "IntersectionObserver", "AudioContext", "BroadcastChannel"]) globalThis[C] = class { constructor() { return fake(); } };
globalThis.HTMLElement = class {};
globalThis.Element = class {};
globalThis.CSS = { supports: () => true, escape: (s) => s };
globalThis.addEventListener = () => {};
globalThis.top = globalThis;
globalThis.confirm = () => true;
globalThis.alert = () => {};
globalThis.prompt = () => null;
globalThis.self = globalThis;

test("site açılıyor: bütün modüller yükleniyor, ana sayfa çiziliyor, hata yok", async () => {
  await import("../../quiz/js/main.js");
  await new Promise((r) => _st(r, 300));
  const html = String(app.innerHTML || "");
  assert.deepEqual(errors.map((e) => String(e?.stack || e).split("\n").slice(0, 3).join(" | ")), []);
  assert.match(html, /hm-hero/, "ana sayfa çizilmedi");
  assert.match(html, /data-list="t-/, "trivia kartları yok");
});
