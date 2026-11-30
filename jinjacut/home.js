import { wire } from './i18n.js';

wire();

/* Bölümler ekrana girerken hafifçe belirsin (hareket azaltma açıksa CSS bunu kapatır). */
const items = document.querySelectorAll('.tile, .studio li, .cmds li, .privacy, .soon');
if ('IntersectionObserver' in window) {
  items.forEach((el) => el.classList.add('rv'));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
}
