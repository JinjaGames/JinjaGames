// JinjaQuiz içerik çevirisi (EN): tools/en/ altındaki çevirilerden quiz/data/en.json sözlüğünü üretir.
// Site İngilizce kipteyken bu sözlüğü yükler; ekrandaki Türkçe metin birebir eşleşirse İngilizcesi gösterilir
// (quiz/js/i18n.js, addContent). Türkçe oynayan hiçbir şey indirmez.
//
// Kaynaklar:
//   tools/en/trivia/<quiz-id>.json  { name, desc, items: [[soru, şık1, şık2, …], …] }
//     items, quizin Türkçe sorularıyla AYNI SIRADA ve aynı şık sayısıyla yazılır (doğru şık ilk sırada, Türkçedeki gibi).
//     Özel isimler (kişi, yer, eser, kulüp…) olduğu gibi kalır.
//   tools/en/extra.json  { "Türkçe": "English" } düz sözlük (Sayı Quizi öğeleri, kalıplar, diğerleri)
//
// Kullanım: node tools/build_en.mjs           sözlüğü yazar ve kapsamı gösterir
//           node tools/build_en.mjs --check   sözlük güncel değilse ya da bir çeviri dosyası bozuksa hata verir
//           node tools/build_en.mjs --dump <quiz-id>   o quizin Türkçe içeriğini çeviri için yazdırır
//           node tools/build_en.mjs --todo    çevirisi olmayan quizleri listeler
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "tools/en");
const OUT = join(ROOT, "quiz/data/en.json");
await import(pathToFileURL(join(ROOT, "tests/quiz/env.mjs")).href);
const { TRIVIA } = await import(pathToFileURL(join(ROOT, "quiz/js/trivia.js")).href);

const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
export const SEP = "␟";
const NUM = /^[\d\s.,:%+\-–/°'"″′×x]+$/i;

/** Bir quizin çeviri dosyasını Türkçesiyle eşleştirir; hataları döndürür. */
function pairs(t, en) {
  const errs = [], out = [];
  if (!en || !Array.isArray(en.items)) return { errs: [`${t.id}: items yok`], out };
  if (en.items.length !== t.items.length) errs.push(`${t.id}: ${t.items.length} soru var, çeviride ${en.items.length}`);
  if (en.name) out.push([t.name, en.name]);
  if (en.desc && t.desc) out.push([t.desc, en.desc]);
  t.items.forEach((it, i) => {
    const e = en.items[i];
    if (!e) return;
    if (!Array.isArray(e) || e.length !== it.a.length + 1 || e.some((x) => typeof x !== "string" || !norm(x))) {
      errs.push(`${t.id} #${i + 1}: biçim yanlış (soru + ${it.a.length} şık bekleniyor): ${JSON.stringify(e).slice(0, 120)}`);
      return;
    }
    out.push([it.q, e[0]]);
    it.a.forEach((a, j) => {
      // sayılar ve yıllar aynı kalmalı (sıra kaymasını yakalar)
      const digits = (x) => String(x).replace(/\D/g, "");
      if (NUM.test(a) && digits(a) !== digits(e[j + 1]) && !/[a-zğüşıöç]/i.test(e[j + 1])) errs.push(`${t.id} #${i + 1}: sayı değişmiş: ${a} → ${e[j + 1]}`);
      out.push([a, e[j + 1], it.q]);
    });
  });
  return { errs, out };
}

function build() {
  const map = new Map(), errs = [], conflicts = [];
  // Aynı Türkçe şık farklı sorularda farklı çevrilebilir ("At": Horse / Knight). İlk çeviri genel olur;
  // farklı olanlar sorunun Türkçesiyle birlikte ("soru␟şık") yazılır, site önce bunu dener.
  const add = (tr, en, from, ctx) => {
    tr = norm(tr); en = norm(en);
    if (!tr || !en) return;
    const had = map.get(tr) ?? (tr === en ? tr : undefined);
    if (had !== undefined && had !== en) {
      if (ctx) map.set(norm(ctx) + SEP + tr, en);
      else conflicts.push(`"${tr}": "${had}" / "${en}" (${from})`);
      return;
    }
    if (had === undefined && tr !== en) map.set(tr, en);
  };
  let done = 0;
  for (const t of TRIVIA) {
    const f = join(SRC, "trivia", `${t.id}.json`);
    if (!existsSync(f)) continue;
    done++;
    const r = pairs(t, JSON.parse(readFileSync(f, "utf8")));
    errs.push(...r.errs);
    for (const [a, b, c] of r.out) add(a, b, t.id, c);
  }
  const ids = new Set(TRIVIA.map((t) => t.id));
  for (const f of existsSync(join(SRC, "trivia")) ? readdirSync(join(SRC, "trivia")) : []) if (!ids.has(f.replace(/\.json$/, ""))) errs.push(`${f}: böyle bir quiz yok`);
  const ef = join(SRC, "extra.json");
  if (existsSync(ef)) for (const [a, b] of Object.entries(JSON.parse(readFileSync(ef, "utf8")))) add(a, b, "extra");
  const obj = Object.fromEntries([...map].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)));
  return { json: JSON.stringify(obj) + "\n", errs, conflicts, done, total: TRIVIA.length, size: map.size };
}

const arg = process.argv[2];
if (arg === "--dump") {
  const t = TRIVIA.find((x) => x.id === process.argv[3]);
  if (!t) { console.error("Quiz bulunamadı."); process.exit(1); }
  console.log(JSON.stringify({ name: t.name, desc: t.desc || "", items: t.items.map((it) => [it.q, ...it.a]) }));
} else if (arg === "--todo") {
  for (const t of TRIVIA) if (!existsSync(join(SRC, "trivia", `${t.id}.json`))) console.log(t.id, t.items.length, t.name);
} else {
  const r = build();
  for (const e of r.errs) console.error("HATA:", e);
  if (r.conflicts.length) console.log(`Uyarı: aynı Türkçe metnin ${r.conflicts.length} farklı çevirisi var (ilki kullanılır):\n  ` + r.conflicts.slice(0, 20).join("\n  "));
  // Windows'ta git satır sonlarını CRLF'e çevirebilir; karşılaştırma satır sonundan bağımsız
  const cur = existsSync(OUT) ? readFileSync(OUT, "utf8").replace(/\r\n/g, "\n") : "";
  if (arg === "--check") {
    if (r.errs.length) process.exit(1);
    // her hazır trivia quizinin İngilizcesi olmalı (yeni quiz eklenince çevirisi de tools/en/trivia/ altına yazılır)
    const missing = TRIVIA.filter((t) => !existsSync(join(SRC, "trivia", `${t.id}.json`))).map((t) => t.id);
    if (missing.length) { console.error(`İngilizce çevirisi olmayan trivia quizleri: ${missing.join(", ")} (node tools/build_en.mjs --dump <id>)`); process.exit(1); }
    if (cur !== r.json) { console.error("quiz/data/en.json güncel değil: node tools/build_en.mjs"); process.exit(1); }
    console.log(`Çeviri sözlüğü güncel (${r.done}/${r.total} trivia quizi çevrili).`);
  } else {
    if (r.errs.length) process.exit(1);
    writeFileSync(OUT, r.json);
    console.log(`quiz/data/en.json yazıldı: ${r.size} metin, ${r.done}/${r.total} trivia quizi çevrili, ${(r.json.length / 1024).toFixed(0)} KB.`);
  }
}
