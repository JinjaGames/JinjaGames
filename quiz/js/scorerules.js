// Puan sıralamasının kuralları: site (board.js) ve arşiv betiği (tools/archive_community.mjs) aynı dosyayı kullanır.
// Sunucu olmadığı için puanı oyuncunun tarayıcısı imzalar; yazılabilecek her puan bu kurallardan geçmek zorundadır:
//  - 10 soruda alınabilecek en yüksek puanı ve doğru sayısıyla tutarlılığı aşamaz;
//  - insan hızının üstünde olamaz (her soruya ortalama yarım saniyeden hızlı cevap verilemez);
//  - geleceğe tarihli olamaz; günün quizinin puanı yalnızca o gün (saat dilimi payıyla) yazılabilir.
// Kararlı biri yine de sınırların içinde kalan sahte bir puan yazabilir; bu, sunucusuz yapının kaçınılmaz bedeli.
export const LB_MAX = 2000;
export const LB_QUESTIONS = 10;
const isNumQuiz = (k) => /^nq-(?![0-9a-f]{16}-)/.test(k); // Sayı Quizi "nq-<kategori>"; topluluk quizleri "nq-<16 hane>-…"
// Sıralama puanı soru başına en çok 100 (şarkı quizinde zorlukla 1,625 katı). Puan cevap hızıyla düşer:
// 10 + 90 × (1 − süre / 20 sn). Her soruya ortalama 0,5 sn'de cevap vermek soru başına 97,75 eder; üstü insan hızı değil.
const HUMAN = 97.75 / 100;
/** Puan sınırlar içinde mi. key: quiz sıralama anahtarı, s: puan, c: doğru sayısı, at: kaydın zamanı (sn). */
export function plausible(key, s, c, at = 0, now = Date.now() / 1000) {
  if (!Number.isInteger(s) || s < 0 || s > LB_MAX) return false;
  if (at && at > now + 600) return false; // geleceğe tarihli
  const d = /^daily-(\d{4})(\d{2})(\d{2})$/.exec(key);
  if (d && at) {
    const start = Date.UTC(+d[1], +d[2] - 1, +d[3]) / 1000;
    if (at < start - 86400 || at > start + 3 * 86400) return false; // geçmiş günün quizine sonradan yazılan puan
  }
  if (/^(t-|daily-)/.test(key) || /^an-(?!op$)/.test(key)) return s <= Math.min(1000 * HUMAN, c * 100 * HUMAN);
  if (key === "an-op") return s <= 1500;
  if (isNumQuiz(key)) return s <= 300; // Sayı Quizi: seri (en uzun zincir öğe sayısından kısa)
  return s <= Math.min(1625, c * 163) * HUMAN;
}
