import { DOWNLOAD_URL } from './config.js';
import { apply, wire } from './i18n.js';
import { loadPlans, renderCompare, renderPlans } from './pricing.js';

let tier = 'pro';

function draw() {
  renderPlans(document.getElementById('plans'), tier);
  renderCompare(document.getElementById('cmp'));
}

const dl = document.getElementById('dl');
if (DOWNLOAD_URL) {
  dl.href = DOWNLOAD_URL;
  dl.setAttribute('data-i18n', 'ctaDownload');
} else {
  dl.removeAttribute('href');
  dl.setAttribute('aria-disabled', 'true');
}

document.querySelectorAll('[data-tier]').forEach((b) => b.addEventListener('click', () => {
  tier = b.getAttribute('data-tier');
  document.querySelectorAll('[data-tier]').forEach((x) => x.classList.toggle('on', x === b));
  draw();
}));

wire(draw);
apply();
loadPlans().then(draw);
