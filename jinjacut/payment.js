/* Ödeme sayfası. Sunucu (checkout fonksiyonu) Paddle'da işlemi açar ve buraya ?_ptxn=txn_… ile yönlendirir;
   Paddle.js işlemi bu adresten tanıyıp ödeme penceresini açar. Paket, ödeme sunucuda (Paddle bildirimi + API
   sorgusu) doğrulanınca verilir; bu sayfanın gösterdiği sonuç yalnız bilgi içindir. */
import { PADDLE_CLIENT_TOKEN, PADDLE_ENV } from './config.js';
import { lang, wire } from './i18n.js?v=2';

wire();
const $ = (id) => document.getElementById(id);
const show = (id) => { for (const x of ['wait', 'ok', 'bad']) $(x).hidden = x !== id; };

const q = new URLSearchParams(location.search);
const txn = q.get('_ptxn') || '';
let done = false;
let loaded = false;

if (q.get('durum') === 'tamam') show('ok');
else if (!/^txn_[a-z0-9]+$/.test(txn) || !PADDLE_CLIENT_TOKEN || !window.Paddle) show('bad');
else {
  const P = window.Paddle;
  if (PADDLE_ENV !== 'production') P.Environment.set('sandbox');
  P.Initialize({
    token: PADDLE_CLIENT_TOKEN,
    checkout: {
      settings: {
        displayMode: 'overlay',
        theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
        locale: lang() === 'tr' ? 'tr' : 'en',
        allowLogout: false,
      },
    },
    eventCallback(ev) {
      if (!ev || !ev.name) return;
      if (ev.name === 'checkout.loaded') loaded = true;
      if (ev.name === 'checkout.completed') {
        done = true;
        show('ok');
        history.replaceState(null, '', `${location.pathname}?durum=tamam`);
      }
      if (ev.name === 'checkout.closed' && !done) show('bad');
    },
  });
  /* Paddle.js _ptxn'i kendisi açar; açmadıysa elle aç */
  setTimeout(() => { if (!loaded && !done) P.Checkout.open({ transactionId: txn }); }, 3500);
}
