"""8 Jelly oyununun gizlilik, veri silme ve hizmet şartları sayfalarını üretir:
   <slug>/privacy/index.html  ->  https://jinjagames.com/<slug>/privacy/
   <slug>/delete/index.html   ->  https://jinjagames.com/<slug>/delete/
   <slug>/terms/index.html    ->  https://jinjagames.com/<slug>/terms/  (Play Console "Hizmet Şartları" bağlantısı)
Oyunlar bu adreslere bakar (lib/services/legal.dart: https://jinjagames.com/<oyun>/privacy/ ve /delete/).

İçerik oyunların kodundan çıkarıldı (Puzzles/apps/jelly_*): isteğe bağlı hesap (Firebase Authentication + Cloud Firestore,
e-posta ya da Google ile giriş), isteğe bağlı Google Play Oyunlar, Google AdMob (AB/İngiltere'de UMP onay formu),
Firebase Analytics + Crashlytics + Remote Config, yaş kapısı ("13 yaşından küçüğüm" → kişiselleştirilmiş reklam, analiz ve
çökme raporu kapanır), Google Play ile uygulama içi satın alma, yerel bildirimler, uygulama içinden hesap silme.
Oyunlara yeni bir veri işleyen hizmet eklenirse bu metin güncellenip betik yeniden çalıştırılmalı.

ÖNEMLİ: privacy/ ve delete/ sayfaları bu betikten sonra doğrudan HTML olarak düzenlendi (Google Play Oyunlar otomatik
girişi, hukuki dayanak, yurt dışı aktarım, veri sorumlusu adı, başa dön düğmesi; 83f2a0d, c8f6e1d, 68c7dd0). Buradaki EN/TR
ve DEL_* metinleri o yüzden eski. Betik varsayılan olarak yalnız terms/ sayfalarını yazar; privacy/ ve delete/ sayfalarını
yeniden üretmek için --all gerekir, ama önce buradaki metinler yayındaki sayfalarla eşitlenmeli, yoksa o düzenlemeler kaybolur.

Not: Trails ve Pipes sayfaları (make_jelly_privacy.py) 19 Ekim tarihli ve "hesap yok, analiz yok" diyor; bu iki oyunun
kodu da artık aynı Firebase paketlerini taşıyor, o yüzden yayından önce aynı metne taşınmalı."""
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, 'jelly_pages'))
import make_jelly_privacy as M  # noqa: E402  (yalnız PAGE kalıbı)
import build_new as BN  # noqa: E402

ROOT = M.ROOT
PUZZLES = M.PUZZLES
UPDATED = ('24 October 2026', '24 Ekim 2026')
MAIL = 'jinjagamesofficial@gmail.com'

EN = '''
    <p class="note">{name} is a puzzle game made by JinjaGames, an independent studio in Ankara, Türkiye. The game is for players aged 13 and over. This page explains what data is processed when you play. In short: you can play without any account, your progress stays on your device unless you choose to back it up, and the outside services involved are Google (AdMob, Firebase, Google Play).</p>

    <h2>What we process</h2>
    <ul>
      <li><strong>Game progress</strong> (level stars, gems, items, settings, quest and achievement state) is stored on your device. If you create an optional account, it is also backed up to the cloud.</li>
      <li><strong>Optional account:</strong> your email address and, if you sign in with Google, your Google account ID. They are kept with Firebase Authentication and Cloud Firestore (Google LLC), together with your cloud progress. You do not need an account to play.</li>
      <li><strong>Google Play Games (optional):</strong> if you connect it, Google Play Games services handle your player profile for achievements and leaderboards, under Google's policies.</li>
      <li><strong>Ads:</strong> Google AdMob may use your advertising ID, approximate location (from your IP address), and device and app information to show and measure ads. In the EEA and the UK, Google's consent form (UMP) is shown and you can decline personalised ads.</li>
      <li><strong>Analytics and crash reports:</strong> Firebase Analytics and Crashlytics collect device model, operating system, app version, game events (for example finishing a level) and crash logs. Firebase Remote Config delivers game settings to your device.</li>
      <li><strong>Purchases:</strong> handled by Google Play. We never receive your card details, only the purchase record (product ID) needed to give you what you bought.</li>
      <li><strong>Notifications:</strong> reminders are local notifications scheduled on your device. No data is sent to a server for them, and you can turn them off in Settings or in your system settings.</li>
    </ul>

    <h2>Players under 13</h2>
    <p>The first time you open the game it asks your age. The game is not directed to children under 13. If you choose "I'm under 13", personalised ads, analytics and crash reporting are switched off, and we do not knowingly collect personal data from children under 13. If you believe a child has shared data with us, write to us and we will delete it.</p>

    <h2>Why we use it</h2>
    <p>To run the game, back up and restore your progress, verify purchases, show ads, find and fix bugs, and improve the game. We do not sell your data.</p>

    <h2>Retention and deletion</h2>
    <p>Account data is kept until you delete it. You can delete your account in the game (Settings &rsaquo; Account &amp; cloud save &rsaquo; Delete account &amp; cloud data) or follow the steps on the <a href="../delete/">data deletion page</a>. Your cloud progress is then permanently deleted. Data on your device is removed when you uninstall the game or clear its data.</p>

    <h2>Third parties</h2>
    <p>Google (AdMob, Firebase, Google Play and Google Play services) processes data under its own policies:</p>
    <ul>
      <li><a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Privacy Policy</a></li>
      <li><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">How Google uses information from apps that use its services</a></li>
    </ul>
    <p>You can reset or delete your advertising ID, or opt out of personalised ads, in your device settings (on most Android devices: Settings &rsaquo; Google &rsaquo; Ads).</p>

    <h2>Permissions</h2>
    <p>The game uses an internet connection for ads, purchases, account backup and settings. It asks for permission to show notifications, and to restore your reminders after the phone restarts. It does not access your contacts, photos, camera, microphone or precise location.</p>

    <h2>Your rights</h2>
    <p>Depending on where you live (for example under the GDPR or Türkiye's KVKK), you may have the right to access, correct, delete and object to the processing of your data. Write to us and we will help.</p>

    <h2>Changes</h2>
    <p>If the game starts handling data differently, this page will be updated and the date at the top will change.</p>

    <h2>Contact</h2>
    <p>JinjaGames, Ankara, Türkiye · <a href="mailto:{mail}">{mail}</a></p>
    <p class="small">App: {name} · Package: {pkg}</p>
'''

TR = '''
    <p class="note">{name}, Ankara merkezli bağımsız stüdyo JinjaGames tarafından geliştirilen bir bulmaca oyunudur. Oyun 13 yaş ve üzeri oyuncular içindir. Bu sayfa, oyunu oynarken hangi verilerin işlendiğini açıklar. Kısaca: hesapsız oynayabilirsin, ilerlemen yedeklemeyi seçmediğin sürece cihazında kalır ve işin içindeki dış hizmetler Google'ın hizmetleridir (AdMob, Firebase, Google Play).</p>

    <h2>Neyi işleriz</h2>
    <ul>
      <li><strong>Oyun ilerlemesi</strong> (bölüm yıldızları, elmaslar, öğeler, ayarlar, görev ve başarım durumu) cihazında saklanır. İsteğe bağlı bir hesap açarsan buluta da yedeklenir.</li>
      <li><strong>İsteğe bağlı hesap:</strong> e-posta adresin ve Google ile girersen Google hesap kimliğin. Bulut ilerlemenle birlikte Firebase Authentication ve Cloud Firestore'da (Google LLC) tutulur. Oynamak için hesap gerekmez.</li>
      <li><strong>Google Play Oyunlar (isteğe bağlı):</strong> bağlarsan başarımlar ve skor tabloları için oyuncu profilini Google Play Oyunlar hizmetleri, Google'ın politikalarına göre işler.</li>
      <li><strong>Reklamlar:</strong> Google AdMob reklamları göstermek ve ölçmek için reklam kimliğini, (IP adresinden çıkarılan) yaklaşık konumu, cihaz ve uygulama bilgilerini kullanabilir. AEA ve Birleşik Krallık'ta Google'ın onay formu (UMP) gösterilir ve kişiselleştirilmiş reklamları reddedebilirsin.</li>
      <li><strong>Analiz ve çökme raporları:</strong> Firebase Analytics ve Crashlytics cihaz modeli, işletim sistemi, uygulama sürümü, oyun olayları (örneğin bölüm bitirme) ve çökme kayıtlarını toplar. Firebase Remote Config oyun ayarlarını cihazına iletir.</li>
      <li><strong>Satın almalar:</strong> Google Play tarafından işlenir. Kart bilgilerin bize hiç ulaşmaz; yalnızca aldığını vermek için gereken satın alma kaydını (ürün kimliği) alırız.</li>
      <li><strong>Bildirimler:</strong> hatırlatmalar cihazında zamanlanan yerel bildirimlerdir. Bunlar için bir sunucuya veri gönderilmez; Ayarlar'dan ya da sistem ayarlarından kapatabilirsin.</li>
    </ul>

    <h2>13 yaşından küçük oyuncular</h2>
    <p>Oyunu ilk açtığında yaşını sorar. Oyun 13 yaşından küçük çocuklara yönelik değildir. "13 yaşından küçüğüm" dersen kişiselleştirilmiş reklamlar, analiz ve çökme raporu kapatılır; 13 yaşından küçüklerden bilerek kişisel veri toplamayız. Bir çocuğun bize veri verdiğini düşünüyorsan bize yaz, sileriz.</p>

    <h2>Ne için kullanırız</h2>
    <p>Oyunu çalıştırmak, ilerlemeni yedeklemek ve geri yüklemek, satın almaları doğrulamak, reklam göstermek, hataları bulup düzeltmek ve oyunu geliştirmek için. Verilerini satmayız.</p>

    <h2>Saklama ve silme</h2>
    <p>Hesap verilerin, sen silene kadar saklanır. Hesabını oyun içinden (Ayarlar &rsaquo; Hesap ve bulut kaydı &rsaquo; Hesabı ve bulut verisini sil) ya da <a href="../delete/">veri silme sayfasındaki</a> adımlarla silebilirsin. Buluttaki ilerleme kaydın kalıcı olarak silinir. Cihazındaki veriler oyunu kaldırdığında ya da verilerini temizlediğinde silinir.</p>

    <h2>Üçüncü taraflar</h2>
    <p>Google (AdMob, Firebase, Google Play ve Google Play hizmetleri) verileri kendi politikalarına göre işler:</p>
    <ul>
      <li><a href="https://policies.google.com/privacy?hl=tr" target="_blank" rel="noopener">Google Gizlilik Politikası</a></li>
      <li><a href="https://policies.google.com/technologies/partner-sites?hl=tr" target="_blank" rel="noopener">Google, hizmetlerini kullanan uygulamalardan gelen bilgileri nasıl kullanır</a></li>
    </ul>
    <p>Reklam kimliğini sıfırlayabilir ya da silebilir, kişiselleştirilmiş reklamları cihaz ayarlarından kapatabilirsin (çoğu Android cihazda: Ayarlar &rsaquo; Google &rsaquo; Reklamlar).</p>

    <h2>İzinler</h2>
    <p>Oyun internet bağlantısını reklam, satın alma, hesap yedeği ve ayarlar için kullanır. Bildirim göstermek ve telefon yeniden başlayınca hatırlatmalarını geri kurmak için izin ister. Rehberine, fotoğraflarına, kamerana, mikrofonuna ya da hassas konumuna erişmez.</p>

    <h2>Haklarınız</h2>
    <p>Yaşadığın yere göre (örneğin GDPR ya da KVKK kapsamında) verilerine erişme, düzeltme, silme ve işlenmesine itiraz etme hakkın olabilir. Bize yaz, yardımcı olalım.</p>

    <h2>Değişiklikler</h2>
    <p>Oyun verileri farklı bir şekilde işlemeye başlarsa bu sayfa güncellenir ve üstteki tarih değişir.</p>

    <h2>İletişim</h2>
    <p>JinjaGames, Ankara, Türkiye · <a href="mailto:{mail}">{mail}</a></p>
    <p class="small">Uygulama: {name} · Paket: {pkg}</p>
'''

DEL_EN = '''
    <p class="note">You can delete your {name} account and the data we hold about it at any time. If you never created an account, we hold no data about you on our servers.</p>

    <h2>In the game</h2>
    <p>Open <strong>Settings &rsaquo; Account &amp; cloud save &rsaquo; Delete account &amp; cloud data</strong>. Your account and your cloud progress are permanently deleted.</p>

    <h2>By email</h2>
    <p>From the address you used for your account, send a message titled <strong>"Data deletion request - {name}"</strong> to <a href="mailto:{mail}?subject=Data%20deletion%20request%20-%20{name_q}">{mail}</a>. We delete the data within 30 days and confirm by email.</p>

    <h2>What is deleted</h2>
    <ul>
      <li>your account email and sign in ID</li>
      <li>your cloud progress: levels, gems, items, quest and achievement state</li>
    </ul>
    <p>Purchase records that must be kept by law stay with Google Play; they are not ours. Data on your device is removed when you uninstall the game. Ad and analytics data held by Google can be managed in your Google account and device settings, see the <a href="../privacy/">privacy policy</a>.</p>

    <h2>Contact</h2>
    <p>JinjaGames, Ankara, Türkiye · <a href="mailto:{mail}">{mail}</a></p>
    <p class="small">App: {name} · Package: {pkg}</p>
'''

DEL_TR = '''
    <p class="note">{name} hesabını ve hakkında tuttuğumuz verileri istediğin an silebilirsin. Hiç hesap açmadıysan sunucularımızda sana ait veri yoktur.</p>

    <h2>Oyun içinden</h2>
    <p><strong>Ayarlar &rsaquo; Hesap ve bulut kaydı &rsaquo; Hesabı ve bulut verisini sil</strong> yolunu aç. Hesabın ve buluttaki ilerleme kaydın kalıcı olarak silinir.</p>

    <h2>E-posta ile</h2>
    <p>Hesabında kullandığın adresten <a href="mailto:{mail}?subject=Veri%20silme%20talebi%20-%20{name_q}">{mail}</a> adresine <strong>"Veri silme talebi - {name}"</strong> konulu bir mesaj gönder. Verileri en geç 30 gün içinde sileriz ve e-postayla haber veririz.</p>

    <h2>Neler silinir</h2>
    <ul>
      <li>hesap e-postan ve giriş kimliğin</li>
      <li>bulut ilerlemen: bölümler, elmaslar, öğeler, görev ve başarım durumu</li>
    </ul>
    <p>Yasal zorunluluk gereği saklanması gereken satın alma kayıtları Google Play'de kalır; bunlar bize ait değildir. Cihazındaki veriler oyunu kaldırdığında silinir. Google'ın tuttuğu reklam ve analiz verilerini Google hesabından ve cihaz ayarlarından yönetebilirsin, <a href="../privacy/">gizlilik politikasına</a> bak.</p>

    <h2>İletişim</h2>
    <p>JinjaGames, Ankara, Türkiye · <a href="mailto:{mail}">{mail}</a></p>
    <p class="small">Uygulama: {name} · Paket: {pkg}</p>
'''

# Hizmet şartları (Google Play "Hizmet Şartları" bağlantısı). Olgular oyun kodundan doğrulandı (Aralık 2026, 8 oyunda aynı):
#  - services/billing_service.dart: gems_250/1500/3400/7500/21000, remove_ads ve starter_pack(_last) tek seferlik,
#    season_pass tüketilebilir; abonelik yok.
#  - state/game_state.dart: adsRemoved -> geçiş reklamı yok, ödüllü reklam izlenmeden ödül verir (bekleme ve sınırlar aynı),
#    oyun önde ve çevrimiçiyken 15 dakikada bir +5 elmas (Eco.dripEvery / Eco.dripGems).
#  - state/extras.dart: starter pack kurulumdan sonra 7 gün, son gün ucuz; 3000 elmas + 8 ipucu + 2 sınırsız can (1 saat).
#    Aylık pass: 30 görev, 5 görevde bir basamak (6 basamak), ay ortasında alınınca ulaşılmış basamaklar açılır;
#    _rollMonth yeni ayda ilerlemeyi, alınmamış ücretsiz/pass ödüllerini ve pass'i siler (otomatik verilmez).
#  - toCloud: elmas, ipucu, sınırsız can hakkı, pass ve görev durumu hesapla (ya da Google Play Oyunlar ile) taşınır;
#    remove_ads buluta yazılmaz, Google Play'den geri yüklenir.
# Bunlardan biri değişirse metin güncellenmeli ve TERMS_UPDATED ilerletilmeli.
TERMS_UPDATED = ('3 December 2026', '3 Aralık 2026')
RULES_EN = 'https://support.google.com/googleplay/answer/2479637'
RULES_TR = 'https://support.google.com/googleplay/answer/2479637?hl=tr'

TERMS_EN = '''
    <p class="note">These terms are the agreement between you and JinjaGames for using {name} (the "game"). They are written to be short and readable. Please also see the <a href="../privacy/">privacy policy</a>, which explains what data is processed, and the <a href="../delete/">data deletion page</a>.</p>

    <h2>1. Accepting these terms</h2>
    <ul>
      <li>By downloading, installing or playing {name}, you accept these terms. If you do not accept them, please do not use the game.</li>
      <li>The game is intended for players aged 13 and over and is not directed at children under 13. The first time you open it, the game asks your age; if you choose "I'm under 13", personalised ads, analytics and crash reporting are switched off.</li>
      <li>If you are under the age of majority where you live, a parent or guardian must accept these terms for you and should approve any purchase.</li>
    </ul>

    <h2>2. The game</h2>
    <ul>
      <li>{name} is a puzzle game that is free to download. It shows ads and offers optional in-app purchases.</li>
      <li>You can play the levels without an internet connection. Ads, purchases, the account and cloud save, and some features need a connection.</li>
      <li>The game has no subscriptions, no multiplayer mode, no chat and no user-created content.</li>
    </ul>

    <h2>3. Account and cloud save</h2>
    <ul>
      <li>An account is optional. You can sign in with an email address or with Google (Firebase Authentication); your progress is then backed up with Cloud Firestore so you can continue on another device. You do not need an account to play.</li>
      <li><strong>Google Play Games:</strong> on Android, if you use a Google Play Games profile on your device, the game signs in to it automatically and keeps a copy of your progress there (saved games), so you can continue on another device. You can stop this by signing out of Google Play Games on your device.</li>
      <li>Keep your sign in details safe. You are responsible for what happens through your account. If you think someone else has used it, write to us.</li>
      <li>You can delete your account at any time: in the game (Settings &rsaquo; Account &amp; cloud save &rsaquo; Delete account &amp; cloud data) or as explained on the <a href="../delete/">data deletion page</a>. Your cloud progress, including the gems and items stored in it, is then permanently deleted and cannot be restored. Deleting your account does not by itself refund purchases (see section 8).</li>
    </ul>

    <h2>4. Licence and fair play</h2>
    <ul>
      <li>JinjaGames gives you a personal, non-commercial, non-exclusive, non-transferable licence to install and play {name} on devices you own or control, under these terms and the Google Play terms. We may withdraw this licence if you break these terms.</li>
      <li>You must not:
        <ul>
          <li>copy, modify, decompile, reverse engineer or redistribute the game, except where the law allows it;</li>
          <li>use cheats, modified versions, bots, automation or tools that change the game or its saved data;</li>
          <li>exploit bugs, change your device clock or use other tricks to get gems, items or rewards you have not earned;</li>
          <li>misuse ads, purchases or our services, for example with fraudulent payments or refund abuse.</li>
        </ul>
      </li>
      <li>If you find a bug that gives an unfair advantage, please tell us instead of using it.</li>
      <li>The game, its levels, graphics, characters, music, sounds and text, and the names and logos of {name} and JinjaGames, belong to JinjaGames or its licensors. These terms do not give you any other rights to them.</li>
    </ul>

    <h2>5. In-app purchases</h2>
    <ul>
      <li>Purchases are made only through Google Play Billing and are also covered by the Google Play Terms of Service. Google handles the payment; we never see your card details.</li>
      <li>The price is shown in your local currency before you confirm. Prices differ by country and may change. US prices for reference:
        <ul>
          <li><strong>Gem packs</strong> (used up when bought, can be bought again): 250 gems US$0.99, 1,500 gems US$4.99, 3,400 gems US$9.99, 7,500 gems US$19.99, 21,000 gems US$49.99.</li>
          <li><strong>Remove Ads</strong>: one-time purchase, US$4.99, permanent for this game. See section 9.</li>
          <li><strong>Starter Pack</strong>: one-time purchase with 3,000 gems, 8 hints and 2 one-hour unlimited lives. It is offered for 7 days after you install the game, at US$4.99, and at US$2.49 on the last day. It can be bought once.</li>
          <li><strong>Monthly Pass</strong>: US$4.99, valid until the end of the calendar month. See section 6.</li>
        </ul>
      </li>
      <li>Every purchase is a single payment that you confirm. Nothing renews automatically.</li>
      <li>Items are delivered as soon as Google Play confirms the payment. If a payment is pending, the item arrives when it is approved. If you paid and did not receive it, tap "Restore purchases" in Settings or in the Shop, or write to us with your Google Play order number (it starts with GPA).</li>
      <li><strong>Moving to another device:</strong> Remove Ads and the Starter Pack are linked to your Google Play account and are restored when you use the same Google Play account. Gems, hints, unused unlimited lives and the Monthly Pass are stored in the game's save: they move to another device only if your progress is backed up with an account or in Google Play Games saved games. Without a backup, uninstalling the game, clearing its data or changing device can lose them, and we have no copy to restore.</li>
    </ul>

    <h2>6. Monthly Pass</h2>
    <ul>
      <li>The Monthly Pass is valid from the moment you buy it until the end of that calendar month (in your device's time zone). Before you buy, the game shows how many days are left in the month.</li>
      <li>It is not a subscription and does not renew. If you want it again next month, you buy it again.</li>
      <li>Each month has 30 tasks. Every 5 completed tasks unlock a reward tier, 6 tiers in total. Each tier has a free reward for everyone and a Pass reward for Pass holders. If you buy the Pass in the middle of the month, the Pass rewards of the tiers you have already reached that month are unlocked too.</li>
      <li>Rewards must be collected in the game before the month ends. When a new month starts, task progress resets, the Pass ends, and any free or Pass rewards you have not collected are lost. They are not added to your balance automatically and are not refunded. Rewards you have already collected stay with you.</li>
    </ul>

    <h2>7. Gems and other virtual items</h2>
    <ul>
      <li>Gems, hints, unlimited lives, map themes and other in-game items give you a limited right to use them inside {name}. They are not your property and have no real money value.</li>
      <li>They cannot be exchanged for cash, sold, or transferred to another player, account or game, and they cannot be used outside {name}, including in other JinjaGames games.</li>
      <li>To keep the game fair and fun, we may change in-game prices, rewards and balance, including through remote settings (Firebase Remote Config). We may also remove gems or items obtained through bugs, cheating or refunded payments.</li>
    </ul>

    <h2>8. Refunds and right of withdrawal</h2>
    <ul>
      <li>Payments are taken by Google Play, so refunds follow <a href="{rules_en}" target="_blank" rel="noopener">Google Play's refund policy</a> and are requested through Google Play. You can also write to us; we will look at your request, but any refund is still made through Google Play.</li>
      <li><strong>Right of withdrawal (EU, UK and Türkiye consumers):</strong> online purchases normally come with a 14-day right of withdrawal. For digital content that is not supplied on a physical medium, this right ends once delivery has started with your express consent and your acknowledgement that you lose the right of withdrawal (EU Directive 2011/83/EU, Article 16(m); UK Consumer Contracts Regulations 2013, regulation 37; Türkiye Distance Contracts Regulation, Article 15(1)(ğ)). Items in {name} are delivered immediately after payment. By confirming a purchase, you ask for immediate delivery and acknowledge that you lose the right of withdrawal once the item is delivered.</li>
      <li>This does not affect your legal rights if something you bought is not delivered or does not work as described. In that case, write to us and we will fix it, or help you get a refund through Google Play.</li>
    </ul>

    <h2>9. Ads</h2>
    <ul>
      <li>The game shows ads through Google AdMob: full screen ads between levels, and rewarded videos that you choose to watch for a reward. Rewarded videos are always optional. Ads are limited to content rated for teens.</li>
      <li>In the EEA and the UK, Google's consent form is shown, and you can change your choice at any time in Settings &rsaquo; Ad privacy options. You can also limit personalised ads in your device settings. Details are in the <a href="../privacy/">privacy policy</a>.</li>
      <li>Ads are provided by third parties. We do not choose each ad and are not responsible for the products advertised. If you see an inappropriate ad, please tell us.</li>
      <li><strong>What Remove Ads does:</strong> no full screen ads are shown, and rewards that normally need a rewarded video are given instantly without an ad (the usual waiting times and limits still apply). As a bonus, while the game is open on screen and online, you get +5 gems every 15 minutes. Remove Ads applies only to {name}, not to other JinjaGames games.</li>
    </ul>

    <h2>10. Changes and ending the service</h2>
    <ul>
      <li>We may update the game and add, change or remove levels, features, items and prices. Some updates may be needed to keep using online features.</li>
      <li>We may update these terms. The date at the top of this page then changes. Changes do not apply to purchases you made before them.</li>
      <li>We may stop offering the game or its online features, such as cloud save. Where possible, we will announce this in advance on this page.</li>
      <li>If you break these terms, for example by cheating or by fraudulent payments, we may restrict or close your account or your access to online features, and remove items obtained unfairly.</li>
      <li>You can stop using the game at any time by deleting your account and uninstalling it.</li>
    </ul>

    <h2>11. Limitation of liability</h2>
    <ul>
      <li>The game is provided "as is" and "as available". We work to keep it running well, but we do not promise that it will always be free of errors or interruptions, or that progress can never be lost. Backing up with an account is the best protection.</li>
      <li>As far as the law allows, JinjaGames is not responsible for indirect losses, or for problems caused by third-party services (Google Play, AdMob, Firebase), your device or your internet connection. Our total liability to you is limited to the amount you paid for purchases in {name} in the 12 months before the claim.</li>
      <li>Nothing in these terms limits liability that cannot be limited by law, or your mandatory rights as a consumer.</li>
    </ul>

    <h2>12. Privacy</h2>
    <p>How your data is processed is explained in the <a href="../privacy/">{name} privacy policy</a>. You can delete your account and data on the <a href="../delete/">data deletion page</a>.</p>

    <h2>13. Governing law and disputes</h2>
    <ul>
      <li>These terms are governed by the laws of the Republic of Türkiye.</li>
      <li>If you are a consumer living in another country, you keep the protection of the mandatory consumer laws of your country, and you can also bring a claim in the courts of your country where its law allows.</li>
      <li>Consumers in Türkiye can apply to the Consumer Arbitration Committees (Tüketici Hakem Heyetleri) within the yearly limits, and to the consumer courts.</li>
      <li>Please write to us first; most problems can be solved quickly.</li>
    </ul>

    <h2>14. Contact</h2>
    <p>Eren Oğur, publishing as JinjaGames · Ankara, Türkiye · <a href="mailto:{mail}">{mail}</a></p>
    <p class="small">App: {name} · Package: {pkg} · These terms were last updated on {upd_en}.</p>
'''

TERMS_TR = '''
    <p class="note">Bu şartlar, {name} oyununu (bundan sonra "oyun") kullanman için seninle JinjaGames arasındaki anlaşmadır. Kısa ve anlaşılır olsun diye sade yazıldı. Hangi verilerin işlendiğini anlatan <a href="../privacy/">gizlilik politikasına</a> ve <a href="../delete/">veri silme sayfasına</a> da göz at.</p>

    <h2>1. Şartların kabulü</h2>
    <ul>
      <li>{name} oyununu indirerek, kurarak ya da oynayarak bu şartları kabul etmiş olursun. Kabul etmiyorsan lütfen oyunu kullanma.</li>
      <li>Oyun 13 yaş ve üzeri oyuncular içindir; 13 yaşından küçük çocuklara yönelik değildir. Oyunu ilk açtığında yaşını sorar; "13 yaşından küçüğüm" dersen kişiselleştirilmiş reklamlar, analiz ve çökme raporu kapatılır.</li>
      <li>Yaşadığın yerde reşit değilsen bu şartları senin adına ebeveynin ya da vasin kabul etmeli ve satın almaları onaylamalıdır.</li>
    </ul>

    <h2>2. Oyun</h2>
    <ul>
      <li>{name}, ücretsiz indirilen bir bulmaca oyunudur. Reklam gösterir ve isteğe bağlı uygulama içi satın almalar sunar.</li>
      <li>Bölümleri internet bağlantısı olmadan oynayabilirsin. Reklamlar, satın almalar, hesap ve bulut kaydı ile bazı özellikler bağlantı gerektirir.</li>
      <li>Oyunda abonelik, çok oyunculu mod, sohbet ya da kullanıcıların oluşturduğu içerik yoktur.</li>
    </ul>

    <h2>3. Hesap ve bulut kaydı</h2>
    <ul>
      <li>Hesap isteğe bağlıdır. E-posta adresinle ya da Google ile giriş yapabilirsin (Firebase Authentication); ilerlemen Cloud Firestore'a yedeklenir ve başka cihazda devam edebilirsin. Oynamak için hesap gerekmez.</li>
      <li><strong>Google Play Oyunlar:</strong> Android'de cihazında bir Google Play Oyunlar profili kullanıyorsan oyun ona otomatik olarak giriş yapar ve ilerlemenin bir kopyasını orada (kayıtlı oyunlar) tutar; böylece başka cihazda devam edebilirsin. Cihazında Google Play Oyunlar'dan çıkış yaparak bunu durdurabilirsin.</li>
      <li>Giriş bilgilerini güvende tut. Hesabın üzerinden yapılanlardan sen sorumlusun. Başka birinin hesabını kullandığını düşünüyorsan bize yaz.</li>
      <li>Hesabını istediğin an silebilirsin: oyun içinden (Ayarlar &rsaquo; Hesap ve bulut kaydı &rsaquo; Hesabı ve bulut verisini sil) ya da <a href="../delete/">veri silme sayfasındaki</a> adımlarla. Buluttaki ilerlemen, içindeki elmas ve öğelerle birlikte kalıcı olarak silinir ve geri getirilemez. Hesabı silmek tek başına satın almaların iadesi anlamına gelmez (bkz. madde 8).</li>
    </ul>

    <h2>4. Lisans ve adil oyun</h2>
    <ul>
      <li>JinjaGames sana, {name} oyununu sahibi olduğun ya da kullandığın cihazlara kurup oynaman için bu şartlara ve Google Play şartlarına bağlı, kişisel, ticari olmayan, münhasır olmayan ve devredilemez bir lisans verir. Bu şartlara uymazsan lisansı geri alabiliriz.</li>
      <li>Şunları yapmamalısın:
        <ul>
          <li>yasanın izin verdiği durumlar dışında oyunu kopyalamak, değiştirmek, kaynak koda dönüştürmek, tersine mühendislik yapmak ya da yeniden dağıtmak;</li>
          <li>hile, değiştirilmiş sürüm, bot, otomasyon ya da oyunu veya kayıt verisini değiştiren araçlar kullanmak;</li>
          <li>hak etmediğin elmas, öğe ya da ödülleri almak için hatalardan yararlanmak, cihaz saatini değiştirmek ya da başka yollara başvurmak;</li>
          <li>reklamları, satın almaları ya da hizmetlerimizi kötüye kullanmak (örneğin sahte ödeme ya da iade suistimali).</li>
        </ul>
      </li>
      <li>Haksız avantaj sağlayan bir hata bulursan kullanmak yerine lütfen bize bildir.</li>
      <li>Oyun, bölümleri, görselleri, karakterleri, müzikleri, sesleri ve metinleri ile {name} ve JinjaGames adları ve logoları JinjaGames'e ya da lisans verenlerine aittir. Bu şartlar sana bunlar üzerinde başka bir hak vermez.</li>
    </ul>

    <h2>5. Uygulama içi satın almalar</h2>
    <ul>
      <li>Satın almalar yalnızca Google Play Faturalandırma üzerinden yapılır ve Google Play Hizmet Şartları'na da tabidir. Ödemeyi Google işler; kart bilgilerin bize hiç ulaşmaz.</li>
      <li>Fiyat, onaylamadan önce yerel para biriminle gösterilir. Fiyatlar ülkeye göre farklıdır ve değişebilir. Örnek olarak ABD fiyatları:
        <ul>
          <li><strong>Elmas paketleri</strong> (alınınca kullanılır, tekrar alınabilir): 250 elmas 0,99 ABD doları, 1.500 elmas 4,99 ABD doları, 3.400 elmas 9,99 ABD doları, 7.500 elmas 19,99 ABD doları, 21.000 elmas 49,99 ABD doları.</li>
          <li><strong>Reklamları Kaldır</strong>: tek seferlik satın alma, 4,99 ABD doları, bu oyun için kalıcıdır. Bkz. madde 9.</li>
          <li><strong>Başlangıç Paketi</strong>: tek seferlik satın alma; 3.000 elmas, 8 ipucu ve 2 adet 1 saatlik sınırsız can. Oyunu kurduktan sonra 7 gün boyunca 4,99 ABD doları, son gün 2,49 ABD doları fiyatla sunulur. Bir kez alınabilir.</li>
          <li><strong>Aylık Pass</strong>: 4,99 ABD doları, takvim ayının sonuna kadar geçerli. Bkz. madde 6.</li>
        </ul>
      </li>
      <li>Her satın alma, senin onayladığın tek bir ödemedir. Hiçbir şey otomatik olarak yenilenmez.</li>
      <li>Ürünler, Google Play ödemeyi onaylar onaylamaz verilir. Ödeme onay bekliyorsa ürün onaylandığında gelir. Ödeme yaptığın hâlde ürünü almadıysan Ayarlar'daki ya da Mağaza'daki "Satın alımları geri yükle" düğmesine dokun veya Google Play sipariş numaranla (GPA ile başlar) bize yaz.</li>
      <li><strong>Başka cihaza geçiş:</strong> Reklamları Kaldır ve Başlangıç Paketi Google Play hesabına bağlıdır; aynı Google Play hesabını kullandığında geri yüklenir. Elmas, ipucu, kullanılmamış sınırsız can hakları ve Aylık Pass oyunun kaydında tutulur: yalnızca ilerlemen bir hesapla ya da Google Play Oyunlar kayıtlı oyunlarında yedeklendiyse başka cihaza taşınır. Yedek yoksa oyunu kaldırmak, verilerini temizlemek ya da cihaz değiştirmek bunları kaybettirebilir ve bizde geri yükleyebileceğimiz bir kopya bulunmaz.</li>
    </ul>

    <h2>6. Aylık Pass</h2>
    <ul>
      <li>Aylık Pass, satın aldığın andan o takvim ayının sonuna kadar (cihazının saat dilimine göre) geçerlidir. Satın almadan önce oyun, ayın bitmesine kaç gün kaldığını gösterir.</li>
      <li>Abonelik değildir ve kendiliğinden yenilenmez. Sonraki ay da istersen yeniden satın alırsın.</li>
      <li>Her ay 30 görev vardır. Tamamlanan her 5 görev bir ödül basamağı açar, toplam 6 basamak. Her basamakta herkese açık bir ücretsiz ödül ve Pass sahiplerine bir Pass ödülü bulunur. Pass'i ayın ortasında alırsan o ay ulaştığın basamakların Pass ödülleri de açılır.</li>
      <li>Ödüller ay bitmeden oyunda toplanmalıdır. Yeni ay başladığında görev ilerlemesi sıfırlanır, Pass sona erer ve toplamadığın ücretsiz ya da Pass ödülleri kaybolur. Bunlar bakiyene otomatik olarak eklenmez ve iade edilmez. Önceden topladığın ödüller sende kalır.</li>
    </ul>

    <h2>7. Elmaslar ve diğer sanal öğeler</h2>
    <ul>
      <li>Elmaslar, ipuçları, sınırsız can hakları, harita temaları ve diğer oyun içi öğeler, bunları yalnızca {name} içinde kullanman için sınırlı bir hak verir. Senin mülkün değildir ve gerçek para değeri yoktur.</li>
      <li>Nakde çevrilemez, satılamaz, başka bir oyuncuya, hesaba ya da oyuna aktarılamaz; JinjaGames'in diğer oyunları dahil {name} dışında kullanılamaz.</li>
      <li>Oyunu adil ve eğlenceli tutmak için oyun içi fiyatları, ödülleri ve dengeyi uzaktan ayarlarla (Firebase Remote Config) da olmak üzere değiştirebiliriz. Hata, hile ya da iade edilen ödemeyle elde edilen elmas ve öğeleri geri alabiliriz.</li>
    </ul>

    <h2>8. İadeler ve cayma hakkı</h2>
    <ul>
      <li>Ödemeleri Google Play aldığı için iadeler <a href="{rules_tr}" target="_blank" rel="noopener">Google Play iade politikasına</a> göre yapılır ve Google Play üzerinden talep edilir. Bize de yazabilirsin; talebini inceleriz, ancak iade yine Google Play üzerinden yapılır.</li>
      <li><strong>Cayma hakkı (AB, Birleşik Krallık ve Türkiye'deki tüketiciler):</strong> çevrim içi satın almalarda normalde 14 günlük cayma hakkı vardır. Maddi bir ortamda sunulmayan dijital içeriklerde bu hak, açık onayınla ve cayma hakkını kaybedeceğini kabul etmenle ifaya başlandığında sona erer (AB 2011/83/AB sayılı Direktif m.16(m); Birleşik Krallık Consumer Contracts Regulations 2013 m.37; Mesafeli Sözleşmeler Yönetmeliği m.15/1(ğ)). {name} içindeki ürünler ödemeden hemen sonra teslim edilir. Bir satın almayı onayladığında hemen teslim edilmesini istemiş ve ürün teslim edildiğinde cayma hakkını kaybedeceğini kabul etmiş olursun.</li>
      <li>Aldığın bir şey teslim edilmezse ya da anlatıldığı gibi çalışmazsa yasal hakların saklıdır. Böyle bir durumda bize yaz; sorunu gideririz ya da Google Play üzerinden iade almana yardımcı oluruz.</li>
    </ul>

    <h2>9. Reklamlar</h2>
    <ul>
      <li>Oyun Google AdMob üzerinden reklam gösterir: bölüm aralarında tam ekran reklamlar ve ödül için kendi isteğinle izlediğin ödüllü videolar. Ödüllü videolar her zaman isteğe bağlıdır. Reklamlar gençlere uygun içerikle sınırlıdır.</li>
      <li>AEA ve Birleşik Krallık'ta Google'ın onay formu gösterilir; seçimini istediğin an Ayarlar &rsaquo; Reklam gizlilik seçenekleri bölümünden değiştirebilirsin. Kişiselleştirilmiş reklamları cihaz ayarlarından da sınırlayabilirsin. Ayrıntılar <a href="../privacy/">gizlilik politikasında</a>.</li>
      <li>Reklamları üçüncü taraflar sağlar. Her reklamı biz seçmeyiz ve reklamı yapılan ürünlerden sorumlu değiliz. Uygunsuz bir reklam görürsen lütfen bize bildir.</li>
      <li><strong>Reklamları Kaldır ne yapar:</strong> tam ekran reklam gösterilmez; normalde ödüllü video gerektiren ödüller reklam izlemeden anında verilir (olağan bekleme süreleri ve sınırlar geçerlidir). Ek olarak oyun ekranda açıkken ve internet varken 15 dakikada bir +5 elmas kazanırsın. Reklamları Kaldır yalnızca {name} için geçerlidir; JinjaGames'in diğer oyunlarını kapsamaz.</li>
    </ul>

    <h2>10. Değişiklikler ve hizmetin sona ermesi</h2>
    <ul>
      <li>Oyunu güncelleyebilir; bölüm, özellik, öğe ve fiyat ekleyebilir, değiştirebilir ya da kaldırabiliriz. Çevrim içi özellikleri kullanmaya devam etmek için bazı güncellemeler gerekebilir.</li>
      <li>Bu şartları güncelleyebiliriz; bu durumda sayfanın üstündeki tarih değişir. Değişiklikler, öncesinde yaptığın satın almalara uygulanmaz.</li>
      <li>Oyunu ya da bulut kaydı gibi çevrim içi özelliklerini sunmayı bırakabiliriz. Mümkün olduğunda bunu bu sayfada önceden duyururuz.</li>
      <li>Bu şartlara uymazsan (örneğin hile ya da sahte ödeme) hesabını veya çevrim içi özelliklere erişimini kısıtlayabilir ya da kapatabilir, haksız elde edilen öğeleri geri alabiliriz.</li>
      <li>Hesabını silip oyunu kaldırarak oyunu kullanmayı istediğin an bırakabilirsin.</li>
    </ul>

    <h2>11. Sorumluluğun sınırlandırılması</h2>
    <ul>
      <li>Oyun "olduğu gibi" ve "mevcut olduğu şekilde" sunulur. İyi çalışması için uğraşırız, ancak her zaman hatasız ya da kesintisiz olacağını veya ilerlemenin asla kaybolmayacağını garanti etmeyiz. En iyi koruma, ilerlemeni bir hesapla yedeklemektir.</li>
      <li>Yasanın izin verdiği ölçüde JinjaGames dolaylı zararlardan ya da üçüncü taraf hizmetlerin (Google Play, AdMob, Firebase), cihazının veya internet bağlantının yol açtığı sorunlardan sorumlu değildir. Sana karşı toplam sorumluluğumuz, talepten önceki 12 ay içinde {name} içinde yaptığın satın almaların tutarıyla sınırlıdır.</li>
      <li>Bu şartlardaki hiçbir hüküm, yasa gereği sınırlandırılamayan sorumluluğu ya da tüketici olarak sahip olduğun zorunlu hakları sınırlamaz.</li>
    </ul>

    <h2>12. Gizlilik</h2>
    <p>Verilerinin nasıl işlendiği <a href="../privacy/">{name} gizlilik politikasında</a> anlatılır. Hesabını ve verilerini <a href="../delete/">veri silme sayfasından</a> silebilirsin.</p>

    <h2>13. Uygulanacak hukuk ve uyuşmazlıklar</h2>
    <ul>
      <li>Bu şartlara Türkiye Cumhuriyeti hukuku uygulanır.</li>
      <li>Başka bir ülkede yaşayan bir tüketiciysen, o ülkenin zorunlu tüketici koruma kurallarından yararlanmaya devam edersin ve o ülkenin hukuku izin veriyorsa kendi ülkendeki mahkemelere de başvurabilirsin.</li>
      <li>Türkiye'deki tüketiciler, her yıl belirlenen parasal sınırlar içinde Tüketici Hakem Heyetlerine, bu sınırların üzerinde tüketici mahkemelerine başvurabilir.</li>
      <li>Lütfen önce bize yaz; çoğu sorun hızlıca çözülebilir.</li>
    </ul>

    <h2>14. İletişim</h2>
    <p>Eren Oğur, JinjaGames adıyla yayımlar · Ankara, Türkiye · <a href="mailto:{mail}">{mail}</a></p>
    <p class="small">Uygulama: {name} · Paket: {pkg} · Bu şartlar en son {upd_tr} tarihinde güncellendi.</p>
'''

PAGE = M.PAGE


def terms_page(tpl):
    t = tpl.replace('{name} Privacy Policy | JinjaGames', '{name} Terms of Service | JinjaGames')
    t = t.replace('{name} privacy policy. No accounts and no personal data collected by JinjaGames; ads by Google AdMob and purchases by Google Play.',
                  '{name} terms of service: in-app purchases through Google Play, the Monthly Pass, virtual items, refunds and ads.')
    t = t.replace('https://jinjagames.com/{slug}/privacy/', 'https://jinjagames.com/{slug}/terms/')
    t = t.replace('<span class="eyebrow en">PRIVACY POLICY</span><span class="eyebrow tr">GİZLİLİK POLİTİKASI</span>', '<span class="eyebrow en">TERMS OF SERVICE</span><span class="eyebrow tr">HİZMET ŞARTLARI</span>')
    t = t.replace('<h1 class="en">{name} Privacy Policy</h1>', '<h1 class="en">{name} Terms of Service</h1>')
    t = t.replace('<h1 class="tr">{name} Gizlilik Politikası</h1>', '<h1 class="tr">{name} Hizmet Şartları</h1>')
    t = t.replace('ul{{padding-left:22px}}', 'ul{{padding-left:22px}}\nli>ul{{margin:4px 0}}')
    t = t.replace('<script src="../../assets/local-links.js?v=20261012d"></script>',
                  '<script src="../../assets/local-links.js?v=20261012d"></script><script src="../../assets/to-top.js?v=2" defer></script>')
    assert 'to-top.js' in t
    assert 'TERMS OF SERVICE' in t and 'Terms of Service</h1>' in t and '/terms/' in t and 'li>ul' in t
    return t


def delete_page(tpl):
    t = tpl.replace('{name} Privacy Policy | JinjaGames', '{name} Delete Your Data | JinjaGames')
    t = t.replace('{name} privacy policy. No accounts and no personal data collected by JinjaGames; ads by Google AdMob and purchases by Google Play.',
                  'How to delete your {name} account and cloud data.')
    t = t.replace('https://jinjagames.com/{slug}/privacy/', 'https://jinjagames.com/{slug}/delete/')
    t = t.replace('<span class="eyebrow en">PRIVACY POLICY</span><span class="eyebrow tr">GİZLİLİK POLİTİKASI</span>', '<span class="eyebrow en">DATA DELETION</span><span class="eyebrow tr">VERİ SİLME</span>')
    t = t.replace('<h1 class="en">{name} Privacy Policy</h1>', '<h1 class="en">Delete your {name} data</h1>')
    t = t.replace('<h1 class="tr">{name} Gizlilik Politikası</h1>', '<h1 class="tr">{name} verilerini sil</h1>')
    assert 'DATA DELETION' in t and 'Delete your' in t and '/delete/' in t
    return t


def apps():
    for slug, g in BN.GAMES.items():
        yield dict(slug=slug, name=g['name'], pkg=g['pkg'], store=g['app'], accent=g['light']['accent'], accent_d=g['dark']['accent'], bg=g['light']['bg'], bg_d=g['dark']['bg'])
    for m in M.APPS:  # Trails ve Pipes: renkler make_jelly_privacy.py'den
        yield dict(slug=m['slug'], name=m['name'], pkg=m['pkg'], store=m['store'], accent=m['accent'], accent_d=m['accent_d'], bg=m['bg'], bg_d=m['bg_d'])


def main():
    page_priv = PAGE.replace('{name} privacy policy. No accounts and no personal data collected by JinjaGames; ads by Google AdMob and purchases by Google Play.',
                             '{name} privacy policy: optional account, ads by Google AdMob, analytics by Firebase, purchases by Google Play.')
    assert page_priv != PAGE
    page_del = delete_page(PAGE)
    page_terms = terms_page(PAGE)
    kinds = [('privacy', EN, TR, page_priv, UPDATED), ('delete', DEL_EN, DEL_TR, page_del, UPDATED)] if '--all' in sys.argv[1:] else []
    kinds.append(('terms', TERMS_EN, TERMS_TR, page_terms, TERMS_UPDATED))
    for a in apps():
        a.update(mail=MAIL, name_q=a['name'].replace(' ', '%20'), rules_en=RULES_EN, rules_tr=RULES_TR)
        slug = a['slug']
        for kind, en, tr, page, upd in kinds:
            a.update(upd_en=upd[0], upd_tr=upd[1])
            out = os.path.join(ROOT, slug, kind)
            os.makedirs(out, exist_ok=True)
            icon = Image.open(os.path.join(PUZZLES, a['store'], 'app_icon.png')).convert('RGBA')
            icon.thumbnail((128, 128))
            icon.save(os.path.join(out, 'icon.png'), optimize=True)
            html = page.format(en=en.format(**a), tr=tr.format(**a), **a)
            html = html.replace('href="../../"', 'href="../../"')
            open(os.path.join(out, 'index.html'), 'w', encoding='utf8', newline='\n').write(html)
            print('ok', slug, kind)


if __name__ == '__main__':
    main()
