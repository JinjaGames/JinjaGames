// Hazır quiz verileri ve sitenin kendi tutarlılığı (yanlış veri ya da kırık bağlantı yayına çıkmasın)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const Q = new URL("../../quiz/", import.meta.url);
const read = (p) => readFileSync(new URL(p, Q), "utf8");
const { TRIVIA, cleanItems, TCATS, T_MIN, EMOJIS } = await import("../../quiz/js/trivia.js");
const { NUMCATS, numChain, fmtNum } = await import("../../quiz/js/numdata.js");
const { ANIME_QUIZZES } = await import("../../quiz/js/anime.js");
const { RANK_QUIZZES } = await import("../../quiz/js/rank.js");
const { PRESETS, MIXES } = await import("../../quiz/js/music.js");
const { slugTable, quizSlug, slugify } = await import("../../quiz/js/slug.js");

test("trivia quizleri: her soru geçerli (hiçbiri süzgeçte düşmüyor), şıklar farklı, kimlikler tekil", () => {
  const ids = new Set();
  for (const t of TRIVIA) {
    assert.ok(!ids.has(t.id), "tekrarlanan kimlik: " + t.id);
    ids.add(t.id);
    assert.match(t.id, /^t-[a-z0-9-]+$/, t.id);
    assert.ok(TCATS.includes(t.cat), `${t.id}: kategori ${t.cat}`);
    assert.ok(EMOJIS.includes(t.emoji), `${t.id}: emoji`);
    const clean = cleanItems(t.items);
    assert.equal(clean.length, Math.min(t.items.length, 100), `${t.id}: ${t.items.length - clean.length} soru geçersiz`);
    assert.ok(clean.length >= T_MIN, t.id);
    const qs = new Set();
    for (const it of t.items) {
      // aynı metinli sorular resimle / bayrakla ayrılabilir ("Bu bayrak hangi ülkenin?")
      const k = JSON.stringify([it.q, it.f, it.qf, it.qs, it.e, it.img, it.a[0]]);
      assert.ok(!qs.has(k), `${t.id}: aynı soru iki kez: ${it.q} (${it.a[0]})`);
      qs.add(k);
    }
  }
  assert.ok(TRIVIA.length >= 100);
});

test("Sayı Quizi kategorileri: yeterli öğe, her zincir oynanabilir, sayı biçimleri çalışır", () => {
  for (const c of NUMCATS) {
    assert.ok(c.items.length >= 10, c.id);
    for (let i = 0; i < 20; i++) {
      const ch = numChain(c);
      assert.ok(ch.length >= 3, c.id);
      for (const [a, b] of ch) assert.ok(Number.isFinite(a.v) && Number.isFinite(b.v) && a.n !== b.n, c.id);
    }
    assert.equal(typeof fmtNum(c.items[0].v, c.fmt), "string");
  }
});

test("bütün hazır quizlerin kimlikleri ve bağlantı adları (jinjagames.com/quiz/<ad>) tekil", () => {
  const all = [...PRESETS, ...MIXES, ...RANK_QUIZZES, ...ANIME_QUIZZES, ...TRIVIA];
  const ids = all.map((l) => String(l.id));
  assert.equal(new Set(ids).size, ids.length, "tekrarlanan kimlik: " + ids.filter((x, i) => ids.indexOf(x) !== i));
  const { bySlug } = slugTable(all);
  const plain = all.map(quizSlug);
  const dup = plain.filter((s, i) => plain.indexOf(s) !== i);
  assert.deepEqual(dup, [], "aynı adresi alan hazır quizler (biri -2 olur): " + dup);
  for (const s of bySlug.keys()) assert.match(s, /^[a-z0-9-]{1,80}$/);
  for (const r of ["profile", "create", "oyuncu"]) assert.ok(!bySlug.has(r), "ayrılmış adres bir quize verilmiş: " + r);
  assert.equal(slugify("Çılgın Şarkılar & Türküler!"), "cilgin-sarkilar-ve-turkuler");
});

test("çeviri sözlüğünde aynı Türkçe metin iki kez tanımlanmamış (sonraki öncekini sessizce ezer)", () => {
  const src = read("js/i18n.js");
  const body = src.slice(src.indexOf("const D = {"), src.indexOf("\n};", src.indexOf("const D = {")));
  const keys = [...body.matchAll(/^\s*"((?:[^"\\]|\\.)*)":\s*"|,\s*"((?:[^"\\]|\\.)*)":\s*"/gm)].map((m) => m[1] ?? m[2]);
  const seen = new Map(), dups = [];
  for (const k of keys) { if (seen.has(k)) dups.push(k); seen.set(k, 1); }
  assert.deepEqual(dups, []);
});

test("kodda kullanılan her simge dosyası var", () => {
  const icons = new Set(readdirSync(new URL("assets/icons/", Q)).map((f) => f.replace(/\.svg$/, "")));
  const missing = new Set();
  for (const f of readdirSync(new URL("js/", Q)).filter((f) => f.endsWith(".js"))) {
    for (const m of read("js/" + f).matchAll(/\bic\(\s*"([a-z0-9-]+)"/g)) if (!icons.has(m[1])) missing.add(`${m[1]} (${f})`);
  }
  assert.deepEqual([...missing], []);
});

test("her içe aktarma (import) var olan bir dosyayı gösteriyor ve aynı modül her yerde aynı sürümle çağrılıyor", () => {
  const versions = new Map();
  const files = readdirSync(new URL("js/", Q)).filter((f) => f.endsWith(".js"));
  for (const f of files) {
    const src = read("js/" + f);
    for (const m of src.matchAll(/(?:import|export)\s[^;]*?from\s+"([^"]+)"|import\(\s*"([^"]+)"\s*\)/g)) {
      const spec = m[1] || m[2];
      if (!spec.startsWith(".")) continue;
      const path = spec.split("?")[0];
      const target = new URL(path, new URL("js/" + f, Q));
      assert.ok(existsSync(fileURLToPath(target)), `${f}: ${spec} yok`);
      const v = (spec.split("?")[1] || "");
      const key = fileURLToPath(target);
      if (!versions.has(key)) versions.set(key, new Map());
      versions.get(key).set(v, [...(versions.get(key).get(v) || []), f]);
    }
  }
  const mixed = [...versions].filter(([, vs]) => vs.size > 1).map(([k, vs]) => `${k.split(/[\\/]/).pop()}: ${[...vs].map(([v, fs]) => `${v || "(eksiz)"} ← ${fs.join(",")}`).join(" | ")}`);
  assert.deepEqual(mixed, [], "aynı modül farklı sürümlerle yüklenirse tarayıcıda iki kopyası çalışır");
});

test("sayfalar var olan betik ve stil dosyalarını çağırıyor", () => {
  for (const page of ["index.html", "create/index.html"]) {
    const html = read(page);
    for (const m of html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css))(?:\?[^"]*)?"/g)) {
      // "/assets/…" gibi kökten adresler sitenin kökünden (deponun kökü) çözülür
      const base = m[1].startsWith("/") ? new URL("../", Q) : new URL(page, Q);
      assert.ok(existsSync(fileURLToPath(new URL(m[1].replace(/^\//, ""), base))), `${page}: ${m[1]}`);
    }
  }
});
