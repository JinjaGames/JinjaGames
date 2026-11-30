import { apply, wire } from './i18n.js';

wire();
apply();
const ok = new URLSearchParams(location.search).get('durum') === 'tamam';
document.getElementById(ok ? 'ok' : 'bad').hidden = false;
