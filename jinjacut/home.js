import { DOWNLOAD_URL, PADDLE_CLIENT_TOKEN } from './config.js';
import { wire } from './i18n.js?v=2';
import { loadStatic, renderCompare, renderPlans } from './pricing.js?v=3';

/* İndirme hazırsa "çok yakında" yerine indirme düğmesi */
if (DOWNLOAD_URL && /^https:\/\//.test(DOWNLOAD_URL)) {
  const dl = document.getElementById('dl');
  dl.href = DOWNLOAD_URL;
  dl.hidden = false;
  for (const id of ['dl-soon', 'soon-pill']) { const el = document.getElementById(id); if (el) el.hidden = true; }
  const soon = document.querySelector('.soon');
  if (soon) soon.closest('section').hidden = true;
}

/* Paketler: plans.json (bu sayfa dışarıya istek atmaz). Satın al → hesap sayfası (giriş + ödeme orada). */
let data = null;
let tier = 'pro';
const salesOpen = Boolean(PADDLE_CLIENT_TOKEN);
const buy = salesOpen ? (id) => { location.assign(`/jinjacut/hesap/?al=${encodeURIComponent(id)}`); } : null;

function draw() {
  if (!data) return;
  renderPlans(document.getElementById('plans'), data, tier, buy);
  renderCompare(document.getElementById('cmp'), data);
}

document.querySelectorAll('[data-tier]').forEach((b) => b.addEventListener('click', () => {
  tier = b.getAttribute('data-tier');
  document.querySelectorAll('[data-tier]').forEach((x) => {
    x.classList.toggle('on', x === b);
    x.setAttribute('aria-pressed', String(x === b));
  });
  draw();
}));

wire(draw);
loadStatic().then((d) => { data = d; draw(); }).catch(() => {});

/* Bölümler ekrana girerken hafifçe belirsin (hareket azaltma açıksa CSS bunu kapatır). */
const items = document.querySelectorAll('.tile, .studio li, .cmds li, .privacy, .soon');
if ('IntersectionObserver' in window) {
  items.forEach((el) => el.classList.add('rv'));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
}
