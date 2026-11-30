/* Paket kartları ve karşılaştırma tablosu. Fiyatlar veritabanından (herkese açık okuma), olmazsa plans.json. */
import { configured, fn, rest, session, signIn } from './auth.js';
import { money, t, toast } from './i18n.js';

let data = null;

export async function loadPlans() {
  if (data) return data;
  try {
    if (configured()) {
      const [plans, limits] = await Promise.all([
        rest('plans?active=eq.true&select=id,tier,months,price_try,title,sort&order=sort'),
        rest('plan_limits?select=tier,key,value'),
      ]);
      const lim = { free: {}, pro: {}, pro_plus: {} };
      for (const r of limits) (lim[r.tier] = lim[r.tier] || {})[r.key] = r.value;
      if (plans.length) return (data = { plans, limits: lim });
    }
  } catch (e) { /* çevrimdışı: yedek */ }
  const r = await fetch('/jinjacut/plans.json?v=1');
  return (data = await r.json());
}

const durKey = (m) => (m == null ? 'life' : m === 1 ? 'm1' : m === 3 ? 'm3' : m === 12 ? 'm12' : 'm36');

/** Satın al: giriş yoksa önce Google girişi (dönüşte satın alma sürer). */
export async function buy(planId, { resume = false } = {}) {
  if (!configured()) { toast(t('notConfigured'), true); return; }
  const c = document.getElementById('consent');
  if (!resume && (!c || !c.checked)) { toast(t('consentNeed'), true); if (c) c.focus(); return; }
  if (!session()) {
    try { sessionStorage.setItem('jc_buy', planId); } catch (e) {}
    await signIn('/jinjacut/hesap/');
    return;
  }
  const r = await fn('checkout', { plan_id: planId });
  if (r.status === 200 && typeof r.body.url === 'string' && r.body.url.startsWith('https://')) {
    location.assign(r.body.url);
  } else {
    toast(t('err'), true);
  }
}

export function renderPlans(el, tier) {
  const plans = data.plans.filter((p) => p.tier === tier);
  const monthly = plans.length ? Number(plans[0].price_try) : 0;
  el.textContent = '';
  for (const p of plans) {
    const price = Number(p.price_try);
    const per = p.months ? price / p.months : null;
    const saving = per && monthly ? 1 - per / monthly : 0;
    const card = document.createElement('div');
    card.className = 'plan' + (p.months === 12 ? ' best' : '');
    if (p.months === 12) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = t('best');
      card.appendChild(tag);
    }
    const dur = document.createElement('div');
    dur.className = 'dur';
    dur.textContent = t(durKey(p.months));
    const pr = document.createElement('div');
    pr.className = 'price';
    pr.textContent = money(price);
    const sub = document.createElement('div');
    sub.className = 'per';
    sub.textContent = per
      ? `${t('perMonth')} ${money(per)}${saving > 0.01 ? ` · %${Math.round(saving * 100)} ${t('save')}` : ''}`
      : t('oneTime');
    const b = document.createElement('button');
    b.className = 'btn' + (p.months === 12 ? ' p' : '');
    b.type = 'button';
    b.textContent = t('buy');
    b.addEventListener('click', () => { b.disabled = true; buy(p.id).finally(() => { b.disabled = false; }); });
    card.append(dur, pr, sub, b);
    el.appendChild(card);
  }
}

const ORDER = ['export_max_height', 'export_watermark', 'devices', 'auto_edits_month', 'moments_games', 'ai_commands_month',
  'subtitles_min_month', 'vocal_split_min_month', 'bg_remove_month', 'shorts_find_month', 'youtube_accounts', 'premium_effects'];
const FLAGS = new Set(['export_watermark', 'moments_games', 'premium_effects']);

export function renderCompare(tbody) {
  tbody.textContent = '';
  const cell = (k, v) => {
    if (FLAGS.has(k)) return v === 1 ? t('yes') : t('no');
    if (v === -1) return t('unlimited');
    if (v === 0) return t('no');
    return String(v);
  };
  for (const k of ORDER) {
    const tr = document.createElement('tr');
    const th = document.createElement('td');
    th.textContent = t('l_' + k);
    tr.appendChild(th);
    for (const tier of ['free', 'pro', 'pro_plus']) {
      const td = document.createElement('td');
      td.className = 'c';
      td.textContent = cell(k, (data.limits[tier] || {})[k] ?? 0);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
}
