/* JinjaCut hesap ve ödeme ayarları. Gizli değer YOK: buradaki her şey herkese açıktır.
   - Supabase adresi ve "anon" anahtarı: güvenlik veritabanı kurallarıyla (RLS) ve sunucu fonksiyonlarıyla sağlanır.
   - Paddle "client-side token": yalnız ödeme penceresini açmaya yarar (Paddle panelinde "Client-side tokens").
   Paddle API anahtarı, webhook anahtarı ve lisans imzalama anahtarı yalnız Supabase'in gizli ayarlarındadır. */
export const SUPABASE_URL = 'https://qjubwllcoupccnektlvp.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqdWJ3bGxjb3VwY2NuZWt0bHZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5NzM0NDcsImV4cCI6MjExMTU0OTQ0N30.Q2jDOb6694YtQf1UNsJ8Q_WQN6fGlH12GYd338m96xA';
/* Paddle: 'sandbox' (test) ya da 'production'. Token boşsa satın alma düğmeleri "çok yakında" görünür. */
export const PADDLE_ENV = 'sandbox';
export const PADDLE_CLIENT_TOKEN = '';
/* Windows kurulum dosyasının adresi (GitHub Releases vb.). Boşsa indirme "çok yakında" görünür. */
export const DOWNLOAD_URL = '';
