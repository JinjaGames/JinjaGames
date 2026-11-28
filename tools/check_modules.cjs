// JinjaQuiz modül denetimi:  node --expose-internals tools/check_modules.cjs
// Tarayıcı bir modülü yüklerken içe aktarılan ad karşı modülde yoksa bütün sayfa açılmaz ("does not provide an
// export named …"). Sözdizimi denetimi bunu yakalamaz; bu araç her içe aktarmanın karşılığını arar.
// Ayrıca hiçbir yerde tanımlanmamış (içe aktarılması unutulmuş) adları bulur: tarayıcıda o kod çalışınca
// "… is not defined" hatası verirdi. Yükleme sırası hatalarını ise açılış testi (tests/quiz/boot.test.mjs) yakalar.
// Node'un kendi içindeki JavaScript ayrıştırıcısını (acorn) kullanır; paket kurulumu gerekmez.
const acorn = require("internal/deps/acorn/acorn/dist/acorn");
const walk = require("internal/deps/acorn/acorn-walk/dist/walk");
// Tarayıcıda var olan genel adlar. Bilerek eksik bırakılanlar: screen, name, status, event, origin, parent, length…
// (sitenin kendi değişkenleriyle karışırlar: içe aktarılmayı unutulan "screen", tarayıcının window.screen'ine düşerdi.)
const BROWSER = ["window", "document", "navigator", "location", "history", "localStorage", "sessionStorage", "requestAnimationFrame",
  "cancelAnimationFrame", "Audio", "Image", "AudioContext", "webkitAudioContext", "ResizeObserver", "MutationObserver", "IntersectionObserver",
  "HTMLElement", "HTMLInputElement", "HTMLDialogElement", "Element", "Node", "NodeFilter", "CustomEvent", "KeyboardEvent", "getComputedStyle", "matchMedia",
  "innerWidth", "innerHeight", "scrollX", "scrollY", "scrollTo", "alert", "confirm", "prompt", "open", "top", "self", "devicePixelRatio",
  "visualViewport", "getSelection", "indexedDB", "caches", "Notification", "FileReader", "DOMParser", "RTCPeerConnection", "createImageBitmap",
  "addEventListener", "removeEventListener", "dispatchEvent", "IdentityCredential", "google", "__JQ_TEST_RELAYS", "CSS", "OffscreenCanvas", "XMLSerializer"];
const NODE_ONLY = new Set(["process", "Buffer", "global", "require", "module", "exports", "__dirname", "__filename"]);
const GLOBALS = new Set([...Object.getOwnPropertyNames(globalThis).filter((n) => !NODE_ONLY.has(n)), ...BROWSER, "undefined", "arguments"]);
GLOBALS.delete("screen"); GLOBALS.delete("name"); GLOBALS.delete("status"); GLOBALS.delete("event"); GLOBALS.delete("origin");
function undeclared(ast) {
  const declared = new Set();
  const addP = (p) => names(p).forEach((n) => declared.add(n));
  walk.full(ast, (n) => {
    if (n.type === "VariableDeclarator") addP(n.id);
    else if (n.type === "FunctionDeclaration" || n.type === "FunctionExpression" || n.type === "ArrowFunctionExpression") { if (n.id) declared.add(n.id.name); n.params.forEach(addP); }
    else if ((n.type === "ClassDeclaration" || n.type === "ClassExpression") && n.id) declared.add(n.id.name);
    else if (n.type === "CatchClause" && n.param) addP(n.param);
    else if (n.type === "ImportSpecifier" || n.type === "ImportDefaultSpecifier" || n.type === "ImportNamespaceSpecifier") declared.add(n.local.name);
  });
  const out = new Map();
  walk.fullAncestor(ast, (n, _st, anc) => {
    if (n.type !== "Identifier") return;
    const p = anc[anc.length - 2];
    if (!p) return;
    if (p.type === "MemberExpression" && p.property === n && !p.computed) return;
    if ((p.type === "Property" || p.type === "MethodDefinition" || p.type === "PropertyDefinition") && p.key === n && !p.computed && !p.shorthand) return;
    if (["LabeledStatement", "BreakStatement", "ContinueStatement", "ExportSpecifier", "MetaProperty", "ImportSpecifier", "ImportDefaultSpecifier", "ImportNamespaceSpecifier"].includes(p.type)) return;
    if (declared.has(n.name) || GLOBALS.has(n.name)) return;
    if (!out.has(n.name)) out.set(n.name, n.loc?.start.line || 0);
  });
  return out;
}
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
  try { ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: "module", locations: true }); }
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
  info.set(f, { exp, imp, und: undeclared(ast) });
}
let bad = 0;
const ALLOW = { "catalog-frame.js": ["parent"] }; // çerçeve içinde çalışan betik: üst pencere
for (const [f, { und }] of info) for (const [n, line] of und) { if (ALLOW[f]?.includes(n)) continue; console.error(`✖ ${f}:${line}: "${n}" hiçbir yerde tanımlı değil (içe aktarma unutulmuş olabilir)`); bad++; }
for (const [f, { imp }] of info) {
  for (const i of imp) {
    const target = path.basename(i.from);
    if (path.dirname(path.join(DIR, i.from)) !== DIR) continue; // vendor vb.
    const t = info.get(target);
    if (!t) { console.error(`✖ ${f}: "${i.from}" yok`); bad++; continue; }
    for (const n of i.names) if (!t.exp.has(n)) { console.error(`✖ ${f}: ${target} "${n}" adını dışa aktarmıyor`); bad++; }
  }
}
console.log(bad ? `${bad} hata` : `${info.size} modülün bütün içe aktarmaları karşılıklı, tanımsız ad yok`);
process.exit(bad || process.exitCode ? 1 : 0);
