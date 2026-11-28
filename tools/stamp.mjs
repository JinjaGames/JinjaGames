// JinjaQuiz dosya sürümleri: tarayıcı önbelleği eski dosyayı kullanmasın diye her yerel betik/stil "?v=<sürüm>"
// ekiyle çağrılır. Bu araç sürümü elle artırmak yerine dosyanın İÇERİĞİNDEN üretir (8 haneli özet):
// dosya değişince (ya da çağırdığı bir modül değişince) sürümü kendiliğinden değişir; değişmeyenin sürümü aynı kalır.
//
//   node tools/stamp.mjs          sürümleri günceller
//   node tools/stamp.mjs --check  güncel değilse hata verir (otomatik testler bunu çalıştırır)
//
// Modül zinciri: a.js, b.js'i çağırıyorsa a'nın sürümü b'nin sürümünü de içerir; b değişince a da yeni sürüm alır
// (yoksa tarayıcı önbellekteki eski a'yı, o da eski b'yi yükler).
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname, resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const QUIZ = join(ROOT, "quiz");
const PAGES = ["index.html", "create/index.html", "catalog.html"].map((p) => join(QUIZ, p));
const check = process.argv.includes("--check");

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const jsFiles = walk(QUIZ).filter((f) => /\.(m?js)$/.test(f) && !f.includes(`${sep}data${sep}`));
const JS_SPEC = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"'?#]+\.m?js)(\?v=[^"'#]*)?\2/g;
const PAGE_SPEC = /(\b(?:src|href)=)(["'])((?![a-z]+:|\/\/|\/|#)[^"'?#]+\.(?:m?js|css))(\?v=[^"'#]*)?\2/g;

const src = new Map(jsFiles.map((f) => [f, readFileSync(f, "utf8")]));
const deps = new Map();
for (const [f, s] of src) {
  const ds = new Set();
  for (const m of s.matchAll(JS_SPEC)) {
    const t = resolve(dirname(f), m[3]);
    if (!src.has(t)) throw Error(`${relative(ROOT, f)}: "${m[3]}" bulunamadı`);
    ds.add(t);
  }
  deps.set(f, [...ds].sort());
}
// sürümler çıkarılmış içerik; satır sonları (Windows CRLF / LF) özeti değiştirmez
const lf = (s) => s.replace(/\r\n/g, "\n");
const norm = (s, re) => lf(s).replace(re, (_, a, q, p) => `${a}${q}${p}${q}`);

// Döngülü modüller (a → b → a) birlikte özetlenir (Tarjan, güçlü bağlı bileşenler)
const hash = new Map();
let idx = 0;
const st = [], on = new Set(), index = new Map(), low = new Map();
function strong(v) {
  index.set(v, idx); low.set(v, idx); idx++; st.push(v); on.add(v);
  for (const w of deps.get(v)) {
    if (!index.has(w)) { strong(w); low.set(v, Math.min(low.get(v), low.get(w))); }
    else if (on.has(w)) low.set(v, Math.min(low.get(v), index.get(w)));
  }
  if (low.get(v) === index.get(v)) {
    const comp = [];
    let w;
    do { w = st.pop(); on.delete(w); comp.push(w); } while (w !== v);
    const rel = (f) => relative(QUIZ, f).split(sep).join("/"); // makineden bağımsız (Windows / Linux aynı özeti versin)
    comp.sort((a, b) => (rel(a) < rel(b) ? -1 : 1));
    const h = createHash("sha256");
    for (const f of comp) {
      h.update(relative(QUIZ, f).split(sep).join("/") + "\0" + norm(src.get(f), JS_SPEC) + "\0");
      for (const d of deps.get(f)) if (!comp.includes(d)) h.update(hash.get(d) + "\0");
    }
    const group = h.digest("hex");
    for (const f of comp) hash.set(f, comp.length === 1 ? group.slice(0, 8) : createHash("sha256").update(group + rel(f)).digest("hex").slice(0, 8));
  }
}
for (const f of src.keys()) if (!index.has(f)) strong(f);

const fileHash = (f) => hash.get(f) || createHash("sha256").update(/\.(css|html|m?js|json|svg)$/.test(f) ? lf(readFileSync(f, "utf8")) : readFileSync(f)).digest("hex").slice(0, 8);
const stale = [];
function rewrite(f, s, re) {
  const out = s.replace(re, (all, a, q, p) => {
    const t = resolve(dirname(f), p);
    try { statSync(t); } catch { throw Error(`${relative(ROOT, f)}: "${p}" bulunamadı`); }
    return `${a}${q}${p}?v=${fileHash(t)}${q}`;
  });
  if (out !== s) {
    stale.push(relative(ROOT, f));
    if (!check) writeFileSync(f, out);
  }
}
for (const [f, s] of src) rewrite(f, s, JS_SPEC);
for (const p of PAGES) rewrite(p, readFileSync(p, "utf8"), PAGE_SPEC);

if (check && stale.length) {
  console.error("Sürümler güncel değil; `node tools/stamp.mjs` çalıştırıp değişiklikleri ekle:\n  " + stale.join("\n  "));
  process.exit(1);
}
console.log(stale.length ? `Sürümü güncellenen dosyalar (${stale.length}):\n  ${stale.join("\n  ")}` : "Bütün sürümler güncel.");
