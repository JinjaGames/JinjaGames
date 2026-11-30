/* JinjaCut sayfalarının metinleri (TR / EN) ve tema / dil düğmeleri. jg_lang / jg_theme anahtarları sitenin geri kalanıyla aynı. */
const T = {
  skip: ['İçeriğe geç', 'Skip to content'],
  navHome: ['JinjaCut', 'JinjaCut'],
  navPricing: ['Fiyatlar', 'Pricing'],
  navAccount: ['Hesabım', 'My account'],
  langSwitch: ['Dili değiştir', 'Switch language'],
  themeSwitch: ['Temayı değiştir', 'Switch theme'],
  eyebrow: ['Windows için video düzenleyici', 'Video editor for Windows'],
  h1: ['Cümleyle düzenle, gerisini JinjaCut yapsın.', 'Edit with a sentence, JinjaCut does the rest.'],
  lead: [
    'Katmanlı zaman çizelgesi, efektler ve geçişler; üstüne bilgisayarında çalışan yapay zekâ. Oyun anlarını bulur, şarkının vuruşuna göre keser, altyazıyı yazar. Videoların bilgisayarından çıkmaz.',
    'A layered timeline, effects and transitions, plus AI that runs on your own PC. It finds game moments, cuts to the beat of a song and writes subtitles. Your videos never leave your computer.',
  ],
  ctaDownload: ['Windows için indir', 'Download for Windows'],
  ctaSoon: ['İndirme yakında', 'Download coming soon'],
  ctaPricing: ['Paketleri gör', 'See plans'],
  chip1: ['Ücretsiz başla', 'Start free'],
  chip2: ['Google ile giriş', 'Sign in with Google'],
  chip3: ['Yapay zekâ bilgisayarında', 'AI runs on your PC'],
  featH: ['Neler yapar', 'What it does'],
  f1h: ['Cümleyle kurgu', 'Edit by sentence'],
  f1: ['“Sessiz yerleri kes”, “9:16 yap”, “ortaya merhaba yaz”: yazarak ya da konuşarak düzenle.', '“Cut the silences”, “make it 9:16”, “write hello in the middle”: edit by typing or talking.'],
  f2h: ['Oyun anları', 'Game moments'],
  f2: ['Valorant, CS2, Fortnite, Apex, EA FC, Rocket League ve daha fazlasında öldürme, gol ve şut anlarını bulup derler.', 'Finds and compiles kills, goals and shots in Valorant, CS2, Fortnite, Apex, EA FC, Rocket League and more.'],
  f3h: ['Şarkıyla montaj', 'Music montage'],
  f3: ['Kesimleri şarkının vuruşlarına oturtur, güçlü anlarda yavaş çekim ve geçiş ekler.', 'Puts cuts on the beat of the song, adds slow motion and transitions on strong beats.'],
  f4h: ['Altyazı ve sesler', 'Subtitles and audio'],
  f4: ['Konuşmayı yazıya çevirir, vokali müzikten ayırır, sessizlikleri temizler.', 'Turns speech into subtitles, separates vocals from music, cleans up silences.'],
  f5h: ['Arka plan ve yazı', 'Background and text'],
  f5: ['Kişiyi arka plandan ayırır; yazıyı kişinin arkasına alır.', 'Separates people from the background; puts text behind the person.'],
  f6h: ['Gizlilik', 'Privacy'],
  f6: ['Yapay zekâ modelleri bilgisayarında çalışır. Videolar hiçbir sunucuya yüklenmez.', 'AI models run on your computer. Videos are never uploaded to any server.'],
  pricingH: ['Paketler', 'Plans'],
  pricingSub: [
    'Ücretsiz paketle başla. Pro ile 4K ve filigransız dışa aktarma, oyun anları ve otomatik kurgu açılır; Pro+ ile yapay zekâ özellikleri sınırsızdır. Süreli paketler otomatik yenilenmez.',
    'Start with the free plan. Pro unlocks 4K exports without watermark, game moments and auto edits; Pro+ makes the AI features unlimited. Timed plans do not renew automatically.',
  ],
  tierPro: ['Pro', 'Pro'],
  tierPlus: ['Pro+', 'Pro+'],
  m1: ['1 aylık', '1 month'],
  m3: ['3 aylık', '3 months'],
  m12: ['12 aylık', '12 months'],
  m36: ['3 yıllık', '3 years'],
  life: ['Ömür boyu', 'Lifetime'],
  perMonth: ['aylık', 'per month'],
  oneTime: ['Tek ödeme, süresiz', 'One payment, forever'],
  save: ['tasarruf', 'saved'],
  best: ['En avantajlı', 'Best value'],
  buy: ['Satın al', 'Buy'],
  consent: ['Satış sözleşmesini okudum; dijital içerik hemen teslim edildiği için cayma hakkımın olmadığını kabul ediyorum.', 'I have read the sales agreement and accept that, as digital content is delivered immediately, the right of withdrawal does not apply.'],
  consentLink: ['Sözleşme', 'Agreement'],
  consentNeed: ['Satın almadan önce sözleşme onayını işaretle.', 'Tick the agreement box before buying.'],
  vat: ['Fiyatlara KDV dahildir. Ödeme iyzico güvenli ödeme sayfasında yapılır; kart bilgin bize gelmez.', 'Prices include VAT. Payment happens on the secure iyzico page; your card details never reach us.'],
  cmpH: ['Karşılaştırma', 'Compare'],
  cmpFeature: ['Özellik', 'Feature'],
  cmpFree: ['Ücretsiz', 'Free'],
  unlimited: ['Sınırsız', 'Unlimited'],
  yes: ['Var', 'Yes'],
  no: ['Yok', 'No'],
  l_export_max_height: ['Dışa aktarma çözünürlüğü (p)', 'Export resolution (p)'],
  l_export_watermark: ['Filigran', 'Watermark'],
  l_devices: ['Cihaz', 'Devices'],
  l_auto_edits_month: ['Otomatik kurgu / ay', 'Auto edits / month'],
  l_ai_commands_month: ['JinjaAI+ uzun komut / ay', 'JinjaAI+ long commands / month'],
  l_subtitles_min_month: ['Otomatik altyazı (dk / ay)', 'Auto subtitles (min / month)'],
  l_vocal_split_min_month: ['Vokal ayırma (dk / ay)', 'Vocal separation (min / month)'],
  l_bg_remove_month: ['Arka plan kaldırma / ay', 'Background removal / month'],
  l_shorts_find_month: ['Otomatik short bulma / ay', 'Auto shorts / month'],
  l_youtube_accounts: ['YouTube hesabı', 'YouTube accounts'],
  l_moments_games: ['Oyun anları', 'Game moments'],
  l_premium_effects: ['Premium efekt ve şablon', 'Premium effects and templates'],
  faqH: ['Sık sorulanlar', 'FAQ'],
  q1: ['Ödeme sonrası ne olur?', 'What happens after payment?'],
  a1: ['Paketin hesabına hemen tanımlanır. JinjaCut içinde Ayarlar, Hesap, “Lisansı yenile”ye bas.', 'Your plan is added to your account right away. In JinjaCut press Settings, Account, “Refresh license”.'],
  q2: ['Kaç bilgisayarda kullanabilirim?', 'On how many computers?'],
  a2: ['Ücretsiz 1, Pro 2, Pro+ 3 cihaz. Eski bir cihazı Hesabım sayfasından çıkarabilirsin.', 'Free 1, Pro 2, Pro+ 3 devices. You can remove an old device on the account page.'],
  q3: ['Abonelik kendiliğinden yenilenir mi?', 'Does it renew automatically?'],
  a3: ['Hayır. Süre bitince ücretsiz pakete dönersin; istediğinde yeniden alırsın. Erken alırsan süre eklenir, gün kaybetmezsin.', 'No. When it ends you go back to the free plan; buy again whenever you like. Buying early adds to your time, you lose no days.'],
  q4: ['İade alabilir miyim?', 'Can I get a refund?'],
  a4: ['Ayrıntılar satış sözleşmesinde. Sorun yaşarsan bize yaz, birlikte çözelim.', 'See the sales agreement for details. If something goes wrong, write to us.'],
  footLegal: ['Satış sözleşmesi ve iade', 'Sales agreement and refunds'],
  footPrivacy: ['Gizlilik', 'Privacy'],
  footNote: ['JinjaCut hesap sayfaları giriş ve ödeme için Supabase ve iyzico ile bağlantı kurar.', 'JinjaCut account pages connect to Supabase and iyzico for sign in and payments.'],
  accH: ['Hesabım', 'My account'],
  accSub: ['Paketin, cihazların ve ödemelerin.', 'Your plan, devices and payments.'],
  signIn: ['Google ile giriş yap', 'Sign in with Google'],
  signOut: ['Çıkış yap', 'Sign out'],
  signedOutText: ['Satın almak ve paketini görmek için JinjaCut uygulamasında kullandığın Google hesabıyla giriş yap.', 'Sign in with the Google account you use in the JinjaCut app to buy and see your plan.'],
  notConfigured: ['Hesap sistemi henüz açılmadı.', 'The account system is not open yet.'],
  plan: ['Paket', 'Plan'],
  until: ['Bitiş', 'Ends'],
  lifetime: ['Ömür boyu', 'Lifetime'],
  freePlan: ['Ücretsiz', 'Free'],
  devicesH: ['Cihazlar', 'Devices'],
  noDevices: ['Henüz cihaz yok. JinjaCut uygulamasında giriş yapınca burada görünür.', 'No devices yet. They appear here after you sign in in the JinjaCut app.'],
  remove: ['Çıkar', 'Remove'],
  lastSeen: ['son görülme', 'last seen'],
  paymentsH: ['Ödemeler', 'Payments'],
  noPayments: ['Henüz ödeme yok.', 'No payments yet.'],
  redeemH: ['Lisans anahtarı', 'License key'],
  redeemHint: ['Sana verilen JCUT ile başlayan anahtarı yaz.', 'Enter the key starting with JCUT that you received.'],
  redeemBtn: ['Kullan', 'Redeem'],
  redeemOk: ['Anahtar kullanıldı, paketin güncellendi.', 'Key redeemed, your plan was updated.'],
  redeemBad: ['Anahtar geçersiz, süresi dolmuş ya da kullanılmış.', 'The key is invalid, expired or already used.'],
  redeemMany: ['Çok fazla deneme. Biraz sonra tekrar dene.', 'Too many tries. Try again later.'],
  buyH: ['Paket al', 'Buy a plan'],
  err: ['Bir sorun oluştu. Biraz sonra tekrar dene.', 'Something went wrong. Try again later.'],
  payOkH: ['Ödeme tamamlandı', 'Payment complete'],
  payOk: ['Paketin hesabına tanımlandı. JinjaCut içinde Ayarlar, Hesap, “Lisansı yenile”ye bas.', 'Your plan is on your account. In JinjaCut press Settings, Account, “Refresh license”.'],
  payErrH: ['Ödeme tamamlanmadı', 'Payment not completed'],
  payErr: ['Kartından para çekilmediyse tekrar deneyebilirsin. Çekildiyse ama paket görünmüyorsa bize yaz.', 'If you were not charged you can try again. If you were charged but the plan is missing, write to us.'],
  toAccount: ['Hesabıma git', 'Go to my account'],
};

export function lang() {
  return document.documentElement.getAttribute('data-lang') === 'tr' ? 'tr' : 'en';
}

export function t(key) {
  const v = T[key];
  return v ? v[lang() === 'tr' ? 0 : 1] : key;
}

export function apply(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.getAttribute('data-i18n-attr').split(',').forEach((pair) => {
      const [attr, key] = pair.split(':');
      el.setAttribute(attr, t(key));
    });
  });
  const cur = document.getElementById('lang-cur');
  if (cur) cur.textContent = lang().toUpperCase();
}

/** Tema ve dil düğmeleri; dil değişince [onChange] yeniden çizer. */
export function wire(onChange) {
  const d = document.documentElement;
  const tb = document.getElementById('btn-theme');
  if (tb) tb.addEventListener('click', () => {
    const n = d.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    d.setAttribute('data-theme', n);
    try { localStorage.setItem('jg_theme', n); } catch (e) {}
  });
  const lb = document.getElementById('btn-lang');
  if (lb) lb.addEventListener('click', () => {
    const n = lang() === 'tr' ? 'en' : 'tr';
    d.setAttribute('data-lang', n);
    d.lang = n;
    try { localStorage.setItem('jg_lang', n); } catch (e) {}
    apply();
    if (onChange) onChange();
  });
  apply();
}

export function money(v) {
  return new Intl.NumberFormat(lang() === 'tr' ? 'tr-TR' : 'en-US', { maximumFractionDigits: 0 }).format(Math.round(v)) + ' ₺';
}

export function toast(msg, err) {
  let box = document.getElementById('toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast' + (err ? ' err' : '');
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 5200);
}
