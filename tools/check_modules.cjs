// JinjaQuiz modül denetimi:  node --expose-internals tools/check_modules.cjs
// Tarayıcı bir modülü yüklerken içe aktarılan ad karşı modülde yoksa bütün sayfa açılmaz ("does not provide an
// export named …"). Sözdizimi denetimi bunu yakalamaz; bu araç her içe aktarmanın karşılığını arar.
// Ayrıca: modülün yüklenirken (işlev dışında) döngüsel bağımlılığın henüz çalışmamış bir değerini kullanmasını
// ve tanımsız (hiçbir yerde bildirilmemiş) adları yakalamaya çalışmaz; onları testler ve tarayıcı denemesi yakalar.
// Node'un kendi içindeki JavaScript ayrıştırıcısını (acorn) kullanır; paket kurulumu gerekmez.
const acorn = require("internal/deps/acorn/acorn/dist/acorn");
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(ROOT, "quiz", "js");
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".js"));
const names = (p) => !p ? [] : p.type === "Identifier" ? [p.name] : p.type === "ObjectPattern" ? p.properties.flatMap((x) => names(x.type === "RestElement" ? x.argument : x.value)) : p.type === "ArrayPattern" ? p.elements.flatMap(names) : p.type === "AssignmentPattern" ? names(p.left) : p.type === "RestElement" ? names(p.argument) : [];
const info = new Map();
for (const f of files) {
  const src = fs.readFileSync(path.join(DIR, f), "utf8");
  let ast;
  try { ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: "module" }); }
  catch (e) { console.error(`✖ ${f}: ayrıştırılamadı: ${e.message}`); process.exitCode = 1; continue; }
  const exp = new Set(), imp = [];
  const top = new Set();
  for (const st of ast.body) {
    const d = st.type === "ExportNamedDeclaration" ? st.declaration : st;
    if (d?.type === "FunctionDeclaration" || d?.type === "ClassDeclaration") top.add(d.id.name);
    if (d?.type === "VariableDeclaration") d.declarations.forEach((x) => names(x.id).forEach((n) => top.add(n)));
    if (st.type === "ExportNamedDeclaration") {
      if (d?.id) exp.add(d.id.name);
      if (d?.type === "VariableDeclaration") d.declarations.forEach((x) => names(x.id).forEach((n) => exp.add(n)));
      for (const s of st.specifiers || []) exp.add(s.exported.name);
    }
    if (st.type === "ExportDefaultDeclaration") exp.add("default");
    if (st.type === "ImportDeclaration") {
      for (const s of st.specifiers) top.add(s.local.name);
      if (st.source.value.startsWith(".")) imp.push({ from: st.source.value.split("?")[0], names: st.specifiers.filter((s) => s.type === "ImportSpecifier").map((s) => s.imported.name) });
    }
  }
  info.set(f, { exp, imp });
}
let bad = 0;
for (const [f, { imp }] of info) {
  for (const i of imp) {
    const target = path.basename(i.from);
    if (path.dirname(path.join(DIR, i.from)) !== DIR) continue; // vendor vb.
    const t = info.get(target);
    if (!t) { console.error(`✖ ${f}: "${i.from}" yok`); bad++; continue; }
    for (const n of i.names) if (!t.exp.has(n)) { console.error(`✖ ${f}: ${target} "${n}" adını dışa aktarmıyor`); bad++; }
  }
}
console.log(bad ? `${bad} içe aktarma hatası` : `${info.size} modülün bütün içe aktarmaları karşılıklı`);
process.exit(bad || process.exitCode ? 1 : 0);
