import { configured, finishSignIn, fn, rest, session, signIn, signOut } from './auth.js';
import { apply, lang, money, t, toast, wire } from './i18n.js';
import { buy, loadPlans, renderPlans } from './pricing.js';

const $ = (id) => document.getElementById(id);
let tier = 'pro';

const fmtDate = (s) => new Date(s).toLocaleDateString(lang() === 'tr' ? 'tr-TR' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const tierName = (x) => (x === 'pro_plus' ? 'Pro+' : x === 'pro' ? 'Pro' : t('freePlan'));

function li(title, sub, actionLabel, onAction) {
  const el = document.createElement('li');
  const d = document.createElement('div');
  const b = document.createElement('b');
  b.textContent = title;
  const s = document.createElement('small');
  s.textContent = sub;
  d.append(b, s);
  el.appendChild(d);
  if (actionLabel) {
    const btn = document.createElement('button');
    btn.className = 'btn g';
    btn.type = 'button';
    btn.textContent = actionLabel;
    btn.addEventListener('click', () => onAction(btn));
    el.appendChild(btn);
  }
  return el;
}

function empty(ul, key) {
  ul.textContent = '';
  const el = document.createElement('li');
  el.textContent = t(key);
  ul.appendChild(el);
}

async function drawAccount() {
  const s = session();
  $('who').textContent = s.name || s.email;
  // aktif haklar (RLS: yalnız kendi satırları)
  const now = Date.now();
  const ents = (await rest('entitlements?status=eq.active&select=tier,ends_at,starts_at&order=ends_at.desc.nullsfirst'))
    .filter((e) => Date.parse(e.starts_at) <= now && (e.ends_at === null || Date.parse(e.ends_at) > now));
  const best = ents.sort((a, b) => (b.tier === 'pro_plus') - (a.tier === 'pro_plus'))[0];
  $('plan').textContent = tierName(best ? best.tier : 'free');
  const sameTier = best ? ents.filter((e) => e.tier === best.tier) : [];
  $('until').textContent = !best ? '·' : sameTier.some((e) => e.ends_at === null) ? t('lifetime')
    : fmtDate(sameTier.map((e) => e.ends_at).sort().pop());

  const dev = await rest('devices?revoked=eq.false&select=device_id,name,last_seen&order=last_seen.desc');
  const ul = $('devices');
  if (!dev.length) empty(ul, 'noDevices');
  else {
    ul.textContent = '';
    for (const d of dev) {
      ul.appendChild(li(d.name || d.device_id.slice(0, 8), `${t('lastSeen')} ${fmtDate(d.last_seen)}`, t('remove'), async (btn) => {
        btn.disabled = true;
        const r = await fn('license', { revoke_device: d.device_id });
        if (r.status === 200) drawAccount(); else { btn.disabled = false; toast(t('err'), true); }
      }));
    }
  }

  const pays = await rest('payments?select=plan_id,amount_try,status,created_at&order=created_at.desc&limit=20');
  const pl = $('payments');
  if (!pays.length) empty(pl, 'noPayments');
  else {
    pl.textContent = '';
    for (const p of pays) pl.appendChild(li(`${p.plan_id} · ${money(Number(p.amount_try))}`, `${fmtDate(p.created_at)} · ${p.status}`));
  }
}

function drawPlans() { renderPlans($('plans'), tier); }

async function main() {
  wire(() => { if (session()) { drawPlans(); drawAccount().catch(() => {}); } });
  apply();
  if (!configured()) { $('nocfg').hidden = false; return; }
  try { await finishSignIn(); } catch (e) { toast(t('err'), true); }
  if (!session()) {
    $('out').hidden = false;
    $('signin').addEventListener('click', () => signIn('/jinjacut/hesap/'));
    return;
  }
  $('in').hidden = false;
  $('signout').addEventListener('click', async () => { await signOut(); location.reload(); });
  document.querySelectorAll('[data-tier]').forEach((b) => b.addEventListener('click', () => {
    tier = b.getAttribute('data-tier');
    document.querySelectorAll('[data-tier]').forEach((x) => x.classList.toggle('on', x === b));
    drawPlans();
  }));
  $('redeem').addEventListener('click', async () => {
    const code = $('code').value.trim();
    if (!code) return;
    $('redeem').disabled = true;
    const r = await fn('redeem', { code });
    $('redeem').disabled = false;
    if (r.status === 200) { toast(t('redeemOk')); $('code').value = ''; drawAccount(); }
    else toast(t(r.status === 429 ? 'redeemMany' : 'redeemBad'), true);
  });
  await loadPlans();
  drawPlans();
  try { await drawAccount(); } catch (e) { toast(t('err'), true); }
  // girişten önce bir paket seçilmişse satın almaya devam
  let pending = null;
  try { pending = sessionStorage.getItem('jc_buy'); sessionStorage.removeItem('jc_buy'); } catch (e) {}
  // onay kutusu girişten önce işaretlenmişti (yoksa satın alma başlamazdı)
  if (pending) buy(pending, { resume: true });
}

main();
