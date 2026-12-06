// Kişilik testleri (tek kişilik; çevrimiçi oynanmaz, sıralaması yok). Metinler [Türkçe, İngilizce].
// Her test 15 soru ve en az 15 sonuçtan oluşur; sorular 4 ile 6 şıklıdır. Her şık dört eksene ağırlık verir:
// [sosyal, planlı, mantık, macera] (−2…2). Bir sorudaki şıkların ağırlıkları birbirinden farklıdır; bu yüzden tek bir
// cevap değişince eksen yüzdeleri ve eşleşme oranı da değişir (tests/quiz/persona.test.mjs bunu denetler).
// Sonuç, cevapların çizdiği profile en yakın tiptir. Soru: [TR, EN, şıklar, emoji]; emoji soru ekranında hareketli çizilir.
export const AXES = [
  { id: "e", lo: ["Kendi başına", "Solo"], hi: ["Sosyal", "Social"] },
  { id: "p", lo: ["Akışına", "Go-with-the-flow"], hi: ["Planlı", "Planner"] },
  { id: "m", lo: ["Duygu", "Heart"], hi: ["Mantık", "Head"] },
  { id: "a", lo: ["Konfor", "Comfort"], hi: ["Macera", "Adventure"] },
];
import { slugify } from "./slug.js?v=52460850";
import P1 from "./persona-p1.js?v=2b1cff8d";
import P2 from "./persona-p2.js?v=d1c71017";
import P3 from "./persona-p3.js?v=40623330";
import P4 from "./persona-p4.js?v=d43ef33f";
import P5 from "./persona-p5.js?v=b216ce3b";
import P6 from "./persona-p6.js?v=dd135651";
import P7 from "./persona-p7.js?v=43055ed0";
import P8 from "./persona-p8.js?v=d96a0a3d";
import P9 from "./persona-p9.js?v=834fe2fe";
import P10 from "./persona-p10.js?v=9067558d";

/**
 * Cevaplardan sonucu hesaplar. answers: her soru için seçilen şıkkın sırası (0'dan başlar).
 * Her eksen, rastgele cevaplarda beklenen ortalama ve sapmaya göre ölçeklenir (z puanı); böylece hiçbir sonuç
 * yalnızca "ortada kaldığı" için kazanmaz. Sonuç, bu profile en yakın tiptir; eksen yüzdeleri de gösterilir.
 */
export function personaResult(t, answers) {
  const sum = [0, 0, 0, 0], mean = [0, 0, 0, 0], vari = [0, 0, 0, 0], max = [0, 0, 0, 0];
  t.q.forEach((q, i) => {
    const w = q[2][answers[i]][2];
    for (let k = 0; k < 4; k++) {
      const xs = q[2].map((x) => x[2][k]);
      const m = xs.reduce((a, b) => a + b, 0) / xs.length;
      sum[k] += w[k];
      mean[k] += m;
      vari[k] += xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length;
      max[k] += Math.max(...xs.map(Math.abs));
    }
  });
  const z = sum.map((s, k) => (vari[k] ? (s - mean[k]) / Math.sqrt(vari[k]) : 0));
  const axes = z.map((v) => Math.round(Math.min(99, Math.max(1, 50 + v * 20)) * 10) / 10);
  const ranked = t.r
    .map((r, i) => {
      const d = Math.hypot(...r.v.map((v, k) => v - z[k]));
      return { i, r, match: Math.round(Math.max(1, 100 - d * 14) * 10) / 10 };
    })
    .sort((a, b) => b.match - a.match || a.i - b.i);
  return { axes, ranked, sum };
}

// Testler üçer üçer persona-p1.js … persona-p10.js dosyalarında; sıraları ve kimlikleri değişmez.
export const PERSONAS = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10].flat();

// Her testin kendi bağlantısı var: jinjagames.com/quiz/<İngilizce adı> (ör. /quiz/which-coffee-are-you).
// Adres, quizlerle aynı yoldan açılır (404.html → ?q=, main.js openSlug). İngilizce ad değişirse eski bağlantı
// kırılır; tests/quiz/persona.test.mjs adresleri sabitler.
export const personaSlug = (t) => slugify(String(t.name[1]).replace(/['’]/g, ""));
export const personaBySlug = (s) => PERSONAS.find((t) => personaSlug(t) === s);
