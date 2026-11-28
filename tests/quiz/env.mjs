// JinjaQuiz testleri için tarayıcı taklidi. Her test dosyası ayrı süreçte çalışır; bu dosya önce yüklenir:
//   node --import ./tests/quiz/env.mjs --test tests/quiz/
// - Modüller birbirini "x.js?v=12" gibi sürüm ekiyle çağırır; testlerde ek atılır ki her modülün tek kopyası olsun.
// - localStorage / sessionStorage, document, addEventListener ve WebSocket (sahte röle) taklit edilir.
import { registerHooks } from "node:module";

registerHooks({
  resolve(spec, ctx, next) {
    const r = next(spec, ctx);
    if (r.url.startsWith("file:") && r.url.includes("?v=")) return { ...r, url: r.url.replace(/\?v=[^#]*/, "") };
    return r;
  },
});

class MemStorage {
  constructor() { this.m = new Map(); }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.m.set(k, String(v)); }
  removeItem(k) { this.m.delete(k); }
  clear() { this.m.clear(); }
  key(i) { return [...this.m.keys()][i] ?? null; }
  get length() { return this.m.size; }
}
globalThis.localStorage = new MemStorage();
globalThis.sessionStorage = new MemStorage();
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.document = {
  hidden: false,
  body: { dataset: {}, append() {} },
  documentElement: { dataset: {} },
  createElement: () => ({ getContext: () => null, style: {}, append() {}, setAttribute() {} }),
  querySelector: () => null,
  querySelectorAll: () => [],
};
globalThis.window = globalThis;
globalThis.location ??= { href: "http://localhost/quiz/", pathname: "/quiz/", search: "", hash: "" };
// Ağ: varsayılan olarak hiçbir dosya yok (site arşivi boş sayılır)
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => null });

// ---------- sahte röle ----------
// relay.events: rölede duran kayıtlar; relay.sent: sitenin gönderdiği kayıtlar. Filtreler basitçe uygulanır.
export const relay = { events: [], sent: [], accept: true };
const match = (e, f) =>
  (!f.kinds || f.kinds.includes(e.kind)) &&
  (!f.authors || f.authors.includes(e.pubkey)) &&
  Object.entries(f).every(([k, v]) => !k.startsWith("#") || e.tags.some((t) => t[0] === k.slice(1) && v.includes(t[1])));
globalThis.WebSocket = class {
  constructor(url) { this.url = url; setTimeout(() => this.onopen?.(), 0); }
  send(raw) {
    const msg = JSON.parse(raw);
    const out = (x) => setTimeout(() => this.onmessage?.({ data: JSON.stringify(x) }), 0);
    if (msg[0] === "REQ") {
      const [, sub, f] = msg;
      for (const e of relay.events.filter((e) => match(e, f))) out(["EVENT", sub, e]);
      out(["EOSE", sub]);
    } else if (msg[0] === "EVENT") {
      const e = msg[1];
      if (relay.accept && !relay.sent.some((x) => x.id === e.id && x.url === this.url)) relay.sent.push({ ...e, url: this.url });
      out(["OK", e.id, relay.accept, ""]);
    }
  }
  close() {}
};
