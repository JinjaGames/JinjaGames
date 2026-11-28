// JinjaQuiz betiklerinin hepsi sözdizimi olarak geçerli mi (tarayıcıda yüklenmeden önce yakalansın)
import { readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = [...walk(join(ROOT, "quiz/js")), ...walk(join(ROOT, "tools")).filter((f) => f.endsWith(".mjs"))].filter((f) => /\.m?js$/.test(f));
let bad = 0;
for (const f of files) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); }
  catch (e) { bad++; console.error(`✖ ${relative(ROOT, f)}\n${String(e.stderr || e.message).split("\n").slice(0, 6).join("\n")}`); }
}
console.log(bad ? `${bad} dosyada sözdizimi hatası` : `${files.length} betiğin sözdizimi geçerli`);
process.exit(bad ? 1 : 0);
