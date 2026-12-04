/* Hesap sayfası: Google ile giriş, paket, bilgisayarlar, satın alımlar, anahtar kullanma.
   ?al=<paket> ile gelinirse (paketler bölümündeki "Satın al") girişten sonra ödeme başlatılır. */
import { configured, finishSignIn, fn, rest, session, signIn, signOut } from './auth.js';
import { PADDLE_CLIENT_TOKEN } from './config.js';
import { lang, money, toast, tx, wire } from './i18n.js?v=2';

const $ = (id) => document.getElementById(id);
const fmtDate = (s) => new Date(s).toLocaleDateString(lang() === 'tr' ? 'tr-TR' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const tierName = (x) => (x === 'pro_plus' ? 'Pro+' : x === 'pro' ? 'Pro' : tx('Ücretsiz', 'Free'));
const PLAN_RE = /^[a-z0-9_]{1,32}$/;
/* Onay paneli: sitenin diğer uygulamalarındakiyle aynı (/assets/jg-shell.js). */
const ask = (o) => (window.JG ? window.JG.ask(o) : Promise.resolve(true));

function row(title, sub, actionLabel, onAction) {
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
    btn.className = 'btn';
    btn.type = 'button';
    btn.textContent = actionLabel;
    btn.addEventListener('click', () => onAction(btn));
    el.appendChild(btn);
  }
  return el;
}

function empty(ul, text) {
  ul.textContent = '';
  const el = document.createElement('li');
  el.className = 'muted';
  el.textContent = text;
  ul.appendChild(el);
}

let cache = null;

async function fetchAll() {
  const [ents, dev, pays] = await Promise.all([
    rest('entitlements?status=eq.active&select=tier,ends_at,starts_at&order=ends_at.desc.nullsfirst'),
    rest('devices?revoked=eq.false&select=device_id,name,last_seen&order=last_seen.desc'),
    rest('payments?select=plan_id,amount_try,status,created_at&order=created_at.desc&limit=20'),
  ]);
  cache = { ents, dev, pays };
}

function draw() {
  const s = session();
  if (!s || !cache) return;
  $('who').textContent = s.email ? `${tx('Hesap', 'Account')}: ${s.email}` : '';
  const now = Date.now();
  const ents = cache.ents.filter((e) => Date.parse(e.starts_at) <= now && (e.ends_at === null || Date.parse(e.ends_at) > now));
  const best = ents.slice().sort((a, b) => (b.tier === 'pro_plus') - (a.tier === 'pro_plus'))[0];
  $('plan').textContent = tierName(best ? best.tier : 'free');
  const same = best ? ents.filter((e) => e.tier === best.tier) : [];
  $('until').textContent = !best ? '·' : same.some((e) => e.ends_at === null) ? tx('Süresiz', 'No end date')
    : fmtDate(same.map((e) => e.ends_at).sort().pop());

  const ul = $('devices');
  if (!cache.dev.length) empty(ul, tx('Henüz bir bilgisayar yok. Uygulamada giriş yapınca burada görünür.', 'No computers yet. They appear here after you sign in in the app.'));
  else {
    ul.textContent = '';
    for (const d of cache.dev) {
      const dn = d.name || d.device_id.slice(0, 8);
      ul.appendChild(row(dn, `${tx('Son görülme', 'Last seen')} ${fmtDate(d.last_seen)}`, tx('Kaldır', 'Remove'), async (btn) => {
        const ok = await ask({
          title: tx('Bilgisayar kaldırılsın mı?', 'Remove this computer?'),
          text: tx(`${dn} bu hesaptan çıkarılır. O bilgisayarda paketini kullanmak için yeniden giriş yapman gerekir.`,
            `${dn} is removed from this account. To use your plan there again, sign in on that computer.`),
          ok: tx('Kaldır', 'Remove'),
        });
        if (!ok) return;
        btn.disabled = true;
        const r = await fn('license', { revoke_device: d.device_id }).catch(() => ({ status: 0 }));
        if (r.status === 200) { await refresh(); toast(tx('Bilgisayar kaldırıldı.', 'Computer removed.')); }
        else { btn.disabled = false; toast(tx('Bir sorun oldu, tekrar dene.', 'Something went wrong, try again.'), true); }
      }));
    }
  }

  const pl = $('payments');
  if (!cache.pays.length) empty(pl, tx('Henüz satın alım yok.', 'No purchases yet.'));
  else {
    pl.textContent = '';
    const st = { success: tx('Ödendi', 'Paid'), refunded: tx('İade edildi', 'Refunded'), failure: tx('Başarısız', 'Failed') };
    for (const p of cache.pays) pl.appendChild(row(`${p.plan_id} · ${money(Number(p.amount_try))}`, `${fmtDate(p.created_at)} · ${st[p.status] || p.status}`));
  }
}

async function refresh() {
  await fetchAll();
  draw();
}

/** Ödeme: sunucu Paddle'da işlemi açar, ödeme sayfasının adresini döner. */
async function startCheckout(planId) {
  $('buying').hidden = false;
  const r = await fn('checkout', { plan_id: planId }).catch(() => ({ status: 0, body: {} }));
  const url = r.body && r.body.url;
  if (r.status === 200 && typeof url === 'string' && url.startsWith(`${location.origin}/jinjacut/odeme/`)) {
    location.assign(url);
    return;
  }
  $('buying').hidden = true;
  toast(r.status === 429 ? tx('Çok fazla deneme. Biraz sonra tekrar dene.', 'Too many attempts. Try again a bit later.')
    : tx('Ödeme başlatılamadı. Biraz sonra tekrar dene.', 'Could not start the payment. Try again a bit later.'), true);
  refresh().catch(() => {});
}

async function main() {
  wire(draw);
  // ?al=… satın alma isteği girişten sonra da hatırlansın
  const al = new URLSearchParams(location.search).get('al');
  if (al && PLAN_RE.test(al)) { try { sessionStorage.setItem('jc_buy', al); } catch (e) {} }
  if (al) history.replaceState(null, '', location.pathname);
  if (!configured()) return;
  try { await finishSignIn(); } catch (e) { toast(tx('Giriş tamamlanamadı, tekrar dene.', 'Sign in failed, try again.'), true); }

  if (!session()) {
    $('out').hidden = false;
    $('signin').addEventListener('click', () => signIn('/jinjacut/hesap/'));
    return;
  }
  $('in').hidden = false;
  $('signout').addEventListener('click', async () => {
    const ok = await ask({
      title: tx('Çıkış yapılsın mı?', 'Sign out?'),
      text: tx('Bu tarayıcıda JinjaCut hesabından çıkarsın. Paketin ve bilgisayarların etkilenmez.', 'You are signed out of JinjaCut in this browser. Your plan and computers are not affected.'),
      ok: tx('Çıkış yap', 'Sign out'),
      danger: false,
    });
    if (!ok) return;
    await signOut();
    location.reload();
  });
  $('redeem').addEventListener('click', async () => {
    const code = $('code').value.trim().toUpperCase();
    if (!code) return;
    $('redeem').disabled = true;
    const r = await fn('redeem', { code }).catch(() => ({ status: 0 }));
    $('redeem').disabled = false;
    if (r.status === 200) { toast(tx('Anahtar kullanıldı, paketin tanımlandı.', 'Key redeemed, your plan is active.')); $('code').value = ''; refresh(); }
    else toast(r.status === 429 ? tx('Çok fazla deneme. Biraz sonra tekrar dene.', 'Too many attempts. Try again later.')
      : tx('Anahtar geçersiz ya da kullanılmış.', 'The key is invalid or already used.'), true);
  });

  let pending = null;
  try { pending = sessionStorage.getItem('jc_buy'); sessionStorage.removeItem('jc_buy'); } catch (e) {}
  if (pending && PLAN_RE.test(pending) && PADDLE_CLIENT_TOKEN) { startCheckout(pending); return; }
  try { await refresh(); } catch (e) { toast(tx('Hesap bilgileri yüklenemedi.', 'Could not load your account.'), true); }
}

main();
