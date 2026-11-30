/* JinjaCut hesabı: Google ile giriş (Supabase Auth, PKCE) ve sunucu çağrıları. Harici kütüphane yok. */
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const KEY = 'jc_session';
const VERIFIER = 'jc_pkce';

export const configured = () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

function b64url(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
}
function save(s) {
  try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch (e) {}
}

function take(tok) {
  const s = {
    access: tok.access_token,
    refresh: tok.refresh_token,
    exp: Date.now() + ((tok.expires_in || 3600) - 60) * 1000,
    email: tok.user && tok.user.email || '',
    name: tok.user && tok.user.user_metadata && (tok.user.user_metadata.full_name || tok.user.user_metadata.name) || '',
    id: tok.user && tok.user.id || '',
  };
  save(s);
  return s;
}

async function authPost(path, body) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`auth ${r.status}`);
  return r.json();
}

/** Google ile giriş: Supabase'e yönlendirir, dönüş /jinjacut/hesap/ sayfasına (?code=…). */
export async function signIn(returnPath = '/jinjacut/hesap/') {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  sessionStorage.setItem(VERIFIER, verifier);
  const u = new URL(`${SUPABASE_URL}/auth/v1/authorize`);
  u.searchParams.set('provider', 'google');
  u.searchParams.set('redirect_to', location.origin + returnPath);
  u.searchParams.set('code_challenge', challenge);
  u.searchParams.set('code_challenge_method', 's256');
  location.assign(u.toString());
}

/** Dönüşteki ?code= varsa oturumu açar ve adresi temizler. */
export async function finishSignIn() {
  const q = new URLSearchParams(location.search);
  const code = q.get('code');
  if (!code) return null;
  const verifier = sessionStorage.getItem(VERIFIER);
  sessionStorage.removeItem(VERIFIER);
  history.replaceState(null, '', location.pathname);
  if (!verifier) return null;
  return take(await authPost('token?grant_type=pkce', { auth_code: code, code_verifier: verifier }));
}

export function session() { return load(); }

export async function accessToken() {
  const s = load();
  if (!s) return null;
  if (Date.now() < s.exp) return s.access;
  try {
    return take(await authPost('token?grant_type=refresh_token', { refresh_token: s.refresh })).access;
  } catch (e) {
    save(null);
    return null;
  }
}

export async function signOut() {
  const t = await accessToken();
  save(null);
  if (t) {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${t}` } });
    } catch (e) {}
  }
}

/** Kullanıcının kendi kayıtları (RLS: yalnız kendi satırları okunur). */
export async function rest(path) {
  const t = await accessToken();
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${t || SUPABASE_ANON_KEY}` },
  });
  if (!r.ok) throw new Error(`rest ${r.status}`);
  return r.json();
}

/** Sunucu fonksiyonu (license, checkout, redeem…). */
export async function fn(name, body) {
  const t = await accessToken();
  if (!t) throw new Error('giris');
  const r = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  let j = {};
  try { j = await r.json(); } catch (e) {}
  return { status: r.status, body: j };
}
