/* JinjaCut sayfaları: dil ve tema düğmeleri. Metinler sayfada .en / .tr olarak durur, CSS dile göre gösterir.
   Betikle yazılan kısa metinler tx('Türkçe', 'English') ile seçilir. jg_lang / jg_theme anahtarları sitenin geri kalanıyla aynı.
   Sayfa başlığı: <title data-tr="…"> (yoksa tanıtım sayfasının başlığı). */
const L = {
  title: ['JinjaCut | Yapay zekâsı bilgisayarında çalışan video düzenleyici', 'JinjaCut | Video editor with on device AI'],
  lang: ['Dili değiştir', 'Switch language'],
  theme: ['Temayı değiştir', 'Switch theme'],
};

export function lang() {
  return document.documentElement.getAttribute('data-lang') === 'tr' ? 'tr' : 'en';
}

/** Dile göre metin. */
export const tx = (tr, en) => (lang() === 'tr' ? tr : en);

function t(key) {
  return L[key][lang() === 'tr' ? 0 : 1];
}

let titleEn = null;

export function apply() {
  const te = document.querySelector('title');
  if (te && titleEn === null) titleEn = te.textContent;
  document.title = te && te.dataset.tr ? tx(te.dataset.tr, titleEn) : t('title');
  const lb = document.getElementById('btn-lang');
  const tb = document.getElementById('btn-theme');
  if (lb) { lb.setAttribute('aria-label', t('lang')); lb.title = t('lang'); }
  if (tb) { tb.setAttribute('aria-label', t('theme')); tb.title = t('theme'); }
  const cur = document.getElementById('lang-cur');
  if (cur) cur.textContent = lang().toUpperCase();
}

/** Düğmeleri bağlar. onLang: dil değişince (betikle yazılan metinleri yeniden çizmek için). */
export function wire(onLang) {
  const d = document.documentElement;
  const tb = document.getElementById('btn-theme');
  if (tb) tb.addEventListener('click', () => {
    const n = d.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    d.setAttribute('data-theme', n);
    try { localStorage.setItem('jg_theme', n); } catch (e) {}
  });
  const lb = document.getElementById('btn-lang');
  if (lb) lb.addEventListener('click', () => {
    const n = lang() === 'tr' ? 'en' : 'tr';
    d.setAttribute('data-lang', n);
    d.lang = n;
    try { localStorage.setItem('jg_lang', n); } catch (e) {}
    apply();
    if (onLang) onLang();
  });
  apply();
}

/** 1500 → "1.500 TL" (TR) / "TRY 1,500" (EN). */
export function money(v) {
  const n = Number(v);
  const s = n.toLocaleString(lang() === 'tr' ? 'tr-TR' : 'en-US', { maximumFractionDigits: n % 1 ? 2 : 0 });
  return lang() === 'tr' ? `${s} TL` : `TRY ${s}`;
}

/** Kısa bildirim (sayfada #toasts olmalı). */
export function toast(msg, bad = false) {
  const box = document.getElementById('toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast' + (bad ? ' bad' : '');
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}
