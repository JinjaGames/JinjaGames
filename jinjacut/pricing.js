/* Paket kartları ve karşılaştırma tablosu. Tanıtım sayfası plans.json'u okur (dış istek yok);
   hesap sayfası fiyatları veritabanından da okuyabilir. Ödeme tutarı her durumda sunucuda veritabanından alınır. */
import { money, tx } from './i18n.js';

export async function loadStatic() {
  const r = await fetch('/jinjacut/plans.json?v=2');
  return r.json();
}

const dur = (m) => (m == null ? tx('Ömür boyu', 'Lifetime')
  : m === 1 ? tx('1 ay', '1 month') : m === 3 ? tx('3 ay', '3 months') : m === 12 ? tx('12 ay', '12 months') : tx('3 yıl', '3 years'));

/**
 * @param el kapsayıcı
 * @param data { plans, limits }
 * @param tier 'pro' | 'pro_plus'
 * @param buy (planId, button) => void ya da null (satış kapalı: "çok yakında")
 */
export function renderPlans(el, data, tier, buy) {
  const plans = data.plans.filter((p) => p.tier === tier).sort((a, b) => a.sort - b.sort);
  const monthly = plans.length ? Number(plans[0].price_try) : 0;
  el.textContent = '';
  for (const p of plans) {
    const price = Number(p.price_try);
    const per = p.months ? price / p.months : null;
    const saving = per && monthly ? 1 - per / monthly : 0;
    const best = p.months === 12;
    const card = document.createElement('div');
    card.className = 'plan' + (best ? ' best' : '');
    if (best) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = tx('En avantajlı', 'Best value');
      card.appendChild(tag);
    }
    const d = document.createElement('div');
    d.className = 'dur';
    d.textContent = dur(p.months);
    const pr = document.createElement('div');
    pr.className = 'price';
    pr.textContent = money(price);
    const sub = document.createElement('div');
    sub.className = 'per';
    sub.textContent = per
      ? `${tx('Aylık', 'Per month')} ${money(Math.round(per))}${saving > 0.01 ? ` · %${Math.round(saving * 100)} ${tx('tasarruf', 'saved')}` : ''}`
      : tx('Tek ödeme, süresiz', 'One payment, no end date');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn' + (best ? ' p' : '');
    if (buy) {
      b.textContent = tx('Satın al', 'Buy');
      b.addEventListener('click', () => buy(p.id, b));
    } else {
      b.textContent = tx('Çok yakında', 'Coming soon');
      b.disabled = true;
    }
    card.append(d, pr, sub, b);
    el.appendChild(card);
  }
}

const ROWS = [
  ['export_max_height', 'Dışa aktarma kalitesi', 'Export quality'],
  ['export_watermark', 'Filigransız dışa aktarma', 'Export without watermark'],
  ['devices', 'Cihaz sayısı', 'Devices'],
  ['auto_edits_month', 'Otomatik kurgu (aylık)', 'Automatic edits (per month)'],
  ['moments_games', 'Oyun anları derlemesi', 'Game moment compilations'],
  ['ai_commands_month', 'JinjaAI+ komutları (aylık)', 'JinjaAI+ commands (per month)'],
  ['subtitles_min_month', 'Otomatik altyazı (dakika/ay)', 'Automatic subtitles (min per month)'],
  ['vocal_split_min_month', 'Vokal ayırma (dakika/ay)', 'Vocal separation (min per month)'],
  ['bg_remove_month', 'Arka plan kaldırma (aylık)', 'Background removal (per month)'],
  ['shorts_find_month', 'Uzun videodan short bulma (aylık)', 'Shorts from long videos (per month)'],
  ['youtube_accounts', 'YouTube kanalına yükleme (hesap)', 'Upload to YouTube (accounts)'],
  ['premium_effects', 'Premium efektler', 'Premium effects'],
];
const FLAGS = new Set(['moments_games', 'premium_effects']);

export function renderCompare(tbody, data) {
  tbody.textContent = '';
  const cell = (k, v) => {
    if (k === 'export_watermark') return v === 1 ? '·' : '✓';
    if (k === 'export_max_height') return v >= 2160 ? '4K' : `${v}p`;
    if (FLAGS.has(k)) return v === 1 ? '✓' : '·';
    if (v === -1) return tx('Sınırsız', 'Unlimited');
    if (v === 0) return '·';
    return String(v);
  };
  for (const [k, trL, enL] of ROWS) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = tx(trL, enL);
    tr.appendChild(th);
    for (const tier of ['free', 'pro', 'pro_plus']) {
      const td = document.createElement('td');
      td.textContent = cell(k, (data.limits[tier] || {})[k] ?? 0);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
}
