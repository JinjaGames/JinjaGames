/* JinjaCut tanıtım sayfası: dil ve tema düğmeleri. Metinler sayfada .en / .tr olarak durur, CSS dile göre gösterir.
   jg_lang / jg_theme anahtarları sitenin geri kalanıyla aynı. */
const L = {
  title: ['JinjaCut | Yapay zekâsı bilgisayarında çalışan video düzenleyici, çok yakında', 'JinjaCut | Video editor with on device AI, coming soon'],
  lang: ['Dili değiştir', 'Switch language'],
  theme: ['Temayı değiştir', 'Switch theme'],
};

export function lang() {
  return document.documentElement.getAttribute('data-lang') === 'tr' ? 'tr' : 'en';
}

function t(key) {
  return L[key][lang() === 'tr' ? 0 : 1];
}

export function apply() {
  document.title = t('title');
  const lb = document.getElementById('btn-lang');
  const tb = document.getElementById('btn-theme');
  if (lb) { lb.setAttribute('aria-label', t('lang')); lb.title = t('lang'); }
  if (tb) { tb.setAttribute('aria-label', t('theme')); tb.title = t('theme'); }
  const cur = document.getElementById('lang-cur');
  if (cur) cur.textContent = lang().toUpperCase();
}

export function wire() {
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
  });
  apply();
}
