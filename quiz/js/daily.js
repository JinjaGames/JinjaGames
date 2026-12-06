// Günün quizi: o gün herkese aynı 10 soru. Sorular Türkiye saatine göre tarihten türeyen bir tohumla,
// sitenin kendi trivia havuzundan (her biri farklı kategoriden) seçilir; sunucu gerekmez.
// Sıralaması board.js ile tutulur (anahtar: daily-YYYYMMDD); yalnızca o günkü ilk oyun sıralamaya girer.

/** Türkiye saatine göre bugünün tarihi: "2026-11-27" */
export const dailyDate = (t = Date.now()) => new Date(t + 3 * 3600e3).toISOString().slice(0, 10);
/** Bir sonraki günün quizine kalan süre (ms) */
export const dailyLeft = (t = Date.now()) => {
  const tr = t + 3 * 3600e3;
  return 86400e3 - (tr % 86400e3);
};

function rng(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffle = (a, r) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export const dailyLabel = (date) => {
  const d = new Date(date + "T12:00:00Z");
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${DAYS[d.getUTCDay()]}`;
};

/** Bu günden önceki günler (6 Aralık 2026 dahil, oynanmış ve sıralaması olan günler) eski seçimle kalır. */
export const FILL_FROM = "2026-12-07";

/** O günün quizi (trivia biçiminde). Dört şıklı sorular; her kategoriden en fazla bir soru. */
export function dailyQuiz(TRIVIA, date = dailyDate()) {
  const r = rng("jinjaquiz-daily-" + date);
  const byCat = new Map();
  // since: o tarihten önce eklenmemiş sayılır (sonradan eklenen sorular geçmiş günlerin sorularını değiştirmesin)
  for (const t of [...TRIVIA].filter((t) => !t.noDaily && !(t.since > date)).sort((a, b) => (a.id < b.id ? -1 : 1))) {
    if (!byCat.has(t.cat)) byCat.set(t.cat, []);
    byCat.get(t.cat).push(t);
  }
  const order = shuffle([...byCat.keys()].sort(), r);
  const items = [];
  const used = new Set();
  const pool = (quiz) => (quiz.dailyItems || quiz.items).filter((it) => it.a.length === 4 && !it.img && !it.qf && !it.qs && !(it.since > date) && !used.has(it.q));
  // Eskiden seçilen quizde uygun soru yoksa (ör. iki şıklı Doğru/Yanlış) o kategori atlanır, gün 9 soruyla kalırdı.
  // FILL_FROM'dan itibaren aynı kategorinin başka bir quizine, o da olmazsa sıradaki kategoriye geçilir. Yedek
  // seçimler ayrı bir tohum kullanır: ana sıra hiç değişmez, 10 soruluk günler eskisiyle birebir aynı kalır.
  const fill = date >= FILL_FROM ? rng("jinjaquiz-daily-fill-" + date) : null;
  const take = (c, it) => { used.add(it.q); items.push({ ...it, cat: c }); };
  const backup = (c) => {
    for (const q of shuffle(byCat.get(c), fill)) {
      const it = shuffle(pool(q), fill)[0];
      if (it) return it;
    }
  };
  for (const c of order.slice(0, 10)) {
    const quiz = shuffle(byCat.get(c), r)[0];
    const it = shuffle(pool(quiz), r)[0] || (fill && backup(c));
    if (it) take(c, it);
  }
  if (fill) for (const c of order.slice(10)) {
    if (items.length >= 10) break;
    const it = backup(c);
    if (it) take(c, it);
  }
  return {
    id: "daily-" + date.replace(/-/g, ""), kind: "trivia", daily: date, cat: "Genel Kültür", genre: "Günün Quizi", emoji: "🎯",
    name: `Günün Quizi · ${dailyLabel(date)}`, desc: "Bugün herkes aynı 10 soruyu çözüyor. İlk oyunun günün sıralamasına yazılır.",
    items, cats: items.map((x) => x.cat),
  };
}

// ---- bu tarayıcıdaki sonuçlar ve seri ----
const KEY = "jqDaily";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const dailyResult = (date = dailyDate()) => read()[date] || null;
export function saveDaily(date, res) {
  const all = read();
  if (all[date]) return; // yalnızca o günün ilk oyunu
  all[date] = res;
  const keys = Object.keys(all).sort().slice(-60);
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(keys.map((k) => [k, all[k]])))); } catch {}
}
/** Arka arkaya kaç gün oynandı (bugün ya da dün biten seri) */
export function dailyStreak(today = dailyDate()) {
  const all = read();
  let n = 0;
  let t = Date.parse(today + "T12:00:00Z");
  if (!all[today]) t -= 86400e3;
  while (all[new Date(t).toISOString().slice(0, 10)]) { n++; t -= 86400e3; }
  return n;
}
