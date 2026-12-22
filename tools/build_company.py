# JinjaGames kurumsal sayfaları: Hakkında, İş birliği, Basın kiti, Yayıncılar için, Yol haritası, Kariyer.
# Üst menü, alt bilgi, dil ve tema düğmeleri ana sayfadan (index.html) alınır; böylece tasarım her yerde aynı kalır.
# Kullanım: python tools/build_company.py   (index.html değişince yeniden çalıştır)
import re
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SRC = (ROOT / "index.html").read_text(encoding="utf-8")
MAIL = "jinjagamesofficial@gmail.com"


def mailto(subject):
    return f"mailto:{MAIL}?subject={quote(subject)}"


def t(en, tr):  # satır içi iki dilli metin
    return f'<span class="en i">{en}</span><span class="tr i">{tr}</span>'


def p(en, tr, cls=""):  # iki dilli paragraf
    c = f" {cls}" if cls else ""
    return f'<p class="en{c}">{en}</p><p class="tr{c}">{tr}</p>'


def h(tag, en, tr, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c}>{t(en, tr)}</{tag}>'


# ---------- iskelet ----------
head_end = SRC.index('<main id="top">')
foot_start = SRC.index("</main>") + len("</main>")
TOP, BOTTOM = SRC[:head_end], SRC[foot_start:]
TOP = re.sub(r'<link rel="stylesheet" href="assets/(home|fonts)\.css[^>]*>\s*', "", TOP)  # yalnız ana sayfanın düzeni
BOTTOM = re.sub(r'<script src="assets/(vendor/three\.min|home3d)\.js[^>]*></script>\s*', "", BOTTOM)  # açılış ekranının betikleri
BOTTOM = re.sub(r'<script>\s*/\* Açılış ekranı.*?</script>\s*', "", BOTTOM, flags=re.S)
TOP = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', "", TOP, count=1, flags=re.S)


def fix_links(s):
    # göreli adresleri kökten yaz; ana sayfa çapalarını ana sayfaya yönlendir
    s = re.sub(r'(href|src)="(?!https?:|/|#|mailto:|data:|javascript:)([^"]*)"', r'\1="/\2"', s)
    s = s.replace('href="#top"', 'href="/"')
    s = re.sub(r'href="#(?!content)([a-z0-9-]+)"', r'href="/#\1"', s)
    return s


TOP, BOTTOM = fix_links(TOP), fix_links(BOTTOM)

PAGES = [
    ("about", "About", "Hakkında"),
    ("business", "Business", "İş birliği"),
    ("press", "Press kit", "Basın kiti"),
    ("publishers", "For publishers", "Yayıncılar için"),
    ("roadmap", "Roadmap", "Yol haritası"),
]


def subnav(cur):
    return '<div class="cnav" role="navigation" aria-label="JinjaGames">' + "".join(
        f'<a href="/{k}/"{" aria-current=\"page\"" if k == cur else ""}>{t(en, tr)}</a>' for k, en, tr in PAGES) + "</div><script>(function(){var n=document.querySelector('.cnav'),a=n.querySelector('[aria-current]');n.scrollLeft=a.offsetLeft-n.offsetLeft-20;})()</script>"


def page(slug, title_en, title_tr, desc, body):
    top = TOP
    top = re.sub(r"<title>.*?</title>", f"<title>{title_en} · JinjaGames</title>", top, count=1, flags=re.S)
    top = re.sub(r'<meta name="description" content="[^"]*" />', f'<meta name="description" content="{desc}" />', top, count=1)
    top = re.sub(r'<link rel="canonical" href="[^"]*" />', f'<link rel="canonical" href="https://jinjagames.com/{slug}/" />', top, count=1)
    top = re.sub(r'<meta property="og:title" content="[^"]*" />', f'<meta property="og:title" content="{title_en} · JinjaGames" />', top, count=1)
    top = re.sub(r'<meta property="og:description" content="[^"]*" />', f'<meta property="og:description" content="{desc}" />', top, count=1)
    top = re.sub(r'<meta property="og:url" content="[^"]*" />', f'<meta property="og:url" content="https://jinjagames.com/{slug}/" />', top, count=1)
    top = top.replace("</head>", '<link rel="stylesheet" href="/assets/company.css?v=5">\n</head>', 1)
    # bulunulan sayfa: üst menüde ve telefondaki "Menü" sayfasında seçili görünür
    top = top.replace(f'<a class="dd-link" href="/{slug}/"', f'<a class="dd-link" href="/{slug}/" aria-current="page"')
    top = top.replace('<li class="apps-menu about-menu">\n          <button class="apps-trigger"', '<li class="apps-menu about-menu">\n          <button class="apps-trigger active"')
    bottom = BOTTOM.replace(f'<a class="dd-link" href="/{slug}/"', f'<a class="dd-link" href="/{slug}/" aria-current="page"')
    bottom = bottom.replace('<a href="/about/" data-sheet=', '<a class="on" href="/about/" data-sheet=')
    html = top + f'<main id="top" class="cpage"><span id="content"></span><div class="wrap">{body}</div></main>' + bottom
    out = ROOT / slug / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8", newline="\n")
    print("yazıldı:", out.relative_to(ROOT))


def hero(cur, h1_en, h1_tr, lede_en, lede_tr):
    return f'''<div class="chero">
  {h("h1", h1_en, h1_tr)}
  {p(lede_en, lede_tr, "lede")}
  {subnav(cur)}
</div>'''


def cta(en_h, tr_h, en_p, tr_p, subject, btn_en="Email us", btn_tr="E-posta gönder"):
    return f'''<section class="cta"><div><h2 class="en">{en_h}</h2><h2 class="tr">{tr_h}</h2>{p(en_p, tr_p)}</div>
  <a class="btn p" href="{mailto(subject)}">{t(btn_en, btn_tr)}</a></section>'''


ICON = {
    "brief": '<rect x="3.5" y="7.5" width="17" height="12" rx="2.2"/><path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7M3.5 12.5h17"/>',
    "press": '<path d="M5 4h11v16H6a1 1 0 0 1-1-1z"/><path d="M16 8h3v10a2 2 0 0 1-2 2h-1"/><path d="M8 8h5M8 12h5M8 16h3"/>',
    "help": '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7"/><path d="M12 16.9v.2"/>',
}

# ================= HAKKINDA =================
JELLY = [("jellytrails", "Trails"), ("jellypipes", "Pipes"), ("jellyjars", "Jars"), ("jellylogic", "Logic"),
         ("jellyloops", "Loops"), ("jellypark", "Park"), ("jellyseek", "Seek"), ("jellyslide", "Slide")]
APPS = [("/quiz/", "jinjaquiz", "JinjaQuiz"), ("/minigames/", "jinjaminigames", "JinjaMiniGames"), ("/astro/", "jinjaastro", "JinjaAstro"),
        ("/football/", "football", "Jinja Football"), ("/peer/", "jinjapeer", "JinjaPeer")]


def icons(items):  # (adres, görsel, ad) listesi: simge ve altında adı
    return '<div class="icons">' + "".join(f'<a href="{u}"><img src="{i}" alt="" width="64" height="64" loading="lazy"><span>{n}</span></a>' for u, i, n in items) + "</div>"


JELLY_ICONS = icons([(f"/{k}/", f"/{k}/img/icon.png", n) for k, n in JELLY])
APP_ICONS = icons([(u, f"/assets/img/apps/{i}.svg", n) for u, i, n in APPS])


def step(when, img, title, plan=False):
    return f'<li{" class=\"plan\"" if plan else ""}>{img}<time>{when}</time><h3>{title}</h3></li>'


def pic(src):
    return f'<span class="pic"><img src="{src}" alt="" loading="lazy"></span>'


def quad(srcs):  # dört simgelik küçük pano
    return '<span class="pic quad">' + "".join(f'<img src="{x}" alt="" loading="lazy">' for x in srcs) + "</span>"


about = hero("about", "About JinjaGames", "JinjaGames hakkında",
             "An independent game studio from Ankara, Türkiye.",
             "Ankara'dan bağımsız bir oyun stüdyosu.")
about += f'''
<section class="made">
  <a class="big" href="/cyberacademy/"><img src="/cyberacademy/img/shot-11.webp" alt=""><b>Cyber Academy</b><span>{t("PC, out in Early Access", "PC, Erken Erişim'de")}</span></a>
  <a class="big" href="/locard/"><img src="/locard/img/hero-sm.webp" alt=""><b>Locard</b><span>{t("PC, planned for Q1 2027", "PC, 2027'nin ilk çeyreği planlı")}</span></a>
  <div class="set"><h2>{t("Eight Jelly puzzle games", "Sekiz Jelly bulmaca oyunu")}</h2>{JELLY_ICONS}</div>
  <div class="set"><h2>{t("Free web apps", "Ücretsiz web uygulamaları")}</h2>{APP_ICONS}</div>
</section>
<section class="csec">
  {h("h2", "How we got here", "Buraya nasıl geldik")}
  <ol class="steps">
    {step("2023", pic("/brand-mark.png").replace("pic", "pic brandpic"), t("First games", "İlk oyunlar"))}
    {step("2026", pic("/cyberacademy/img/shot-12-t.webp"), t("Cyber Academy on Steam", "Cyber Academy Steam'de"))}
    {step(t("Oct to Nov 2026", "Ekim, Kasım 2026"), quad([f"/assets/img/apps/{i}.svg" for i in ("jinjaquiz", "jinjaastro", "football", "jinjapeer")]), t("Web apps", "Web uygulamaları"))}
    {step(t("Dec 2026", "Aralık 2026"), quad([f"/{k}/img/icon.png" for k in ("jellytrails", "jellyjars", "jellypark", "jellyslide")]), t("Eight Jelly games", "Sekiz Jelly oyunu"))}
    {step(t("Jan 2027, planned", "Ocak 2027, planlanan"), pic("/cyberacademy/img/shot-15-t.webp"), t("Cyber Academy with 25 modules", "25 modüllü Cyber Academy"), True)}
    {step(t("Q1 2027, planned", "2027 ilk çeyrek, planlanan"), pic("/locard/img/shot-city-t.webp"), t("Locard Early Access", "Locard Erken Erişim"), True)}
  </ol>
</section>
<section class="csec who">
  <img src="/linkedinphoto.jpg" alt="Eren Oğur" width="400" height="400" loading="lazy">
  <div>
    <h2>Eren Oğur</h2>
    {p("Founder and developer. The design, the code and the visuals are all my work.", "Kurucu ve geliştirici. Tasarım, kod ve görseller benim elimden çıkıyor.")}
    <p class="acts"><a class="btn g" href="https://www.linkedin.com/company/jinjagamesofficial" target="_blank" rel="noopener">LinkedIn</a><a class="btn g" href="/roadmap/">{t("Roadmap", "Yol haritası")}</a></p>
  </div>
</section>
''' + cta("Want to work with us?", "Birlikte bir şey yapalım mı?", "Partnerships, publishing, press or a simple question.", "İş birliği, yayıncılık, basın ya da basit bir soru.", "JinjaGames: Hello")
page("about", "About JinjaGames", "JinjaGames hakkında", "JinjaGames: an independent studio from Ankara making games that make you think and free web tools.", about)

# ================= İŞ BİRLİĞİ =================
biz = hero("business", "Business, press and support", "İş, basın ve destek",
           "I read every message myself.",
           "Her mesajı kendim okuyorum.")
biz += f'''
<div class="lanes">
  <div class="lane"><span class="ico"><svg viewBox="0 0 24 24">{ICON["brief"]}</svg></span>{h("h3", "Business inquiries", "İş görüşmeleri")}
    {p("Publishing, licensing, sponsorship or education.", "Yayıncılık, lisanslama, sponsorluk ya da eğitim.")}
    <a class="btn p" href="{mailto('Business inquiry')}">{t("Business email", "İş e-postası")}</a></div>
  <div class="lane"><span class="ico"><svg viewBox="0 0 24 24">{ICON["press"]}</svg></span>{h("h3", "Press and creators", "Basın ve içerik üreticileri")}
    {p("Review keys, interviews, logos and screenshots.", "İnceleme anahtarı, röportaj, logo ve ekran görüntüleri.")}
    <a class="btn g" href="/press/">{t("Press kit", "Basın kiti")}</a></div>
  <div class="lane"><span class="ico"><svg viewBox="0 0 24 24">{ICON["help"]}</svg></span>{h("h3", "Player support", "Oyuncu desteği")}
    {p("A bug, a lost purchase or a question.", "Bir hata, kaybolan bir satın alma ya da bir soru.")}
    <a class="btn g" href="{mailto('Support')}">{t("Support email", "Destek e-postası")}</a></div>
</div>
<section class="csec">
  {h("h2", "Where we can work together", "Nerelerde birlikte çalışabiliriz")}
  <div class="picks">
    <a href="/publishers/"><span class="pic"><img src="/locard/img/keyart-t.webp" alt="" loading="lazy"></span>{h("h3", "Publishing", "Yayıncılık")}<small>{t("Funding, console ports, localization", "Finansman, konsol portu, yerelleştirme")}</small></a>
    <a href="/cyberacademy/"><span class="pic"><img src="/cyberacademy/img/shot-12-t.webp" alt="" loading="lazy"></span>{h("h3", "Education", "Eğitim")}<small>{t("Cyber Academy for schools and companies", "Okullar ve şirketler için Cyber Academy")}</small></a>
    <a href="/apps/"><span class="pic quad"><img src="/assets/img/apps/jinjaquiz.svg" alt="" loading="lazy"><img src="/assets/img/apps/jinjaminigames.svg" alt="" loading="lazy"><img src="/assets/img/apps/football.svg" alt="" loading="lazy"><img src="/assets/img/apps/jinjaastro.svg" alt="" loading="lazy"></span>{h("h3", "Brands", "Markalar")}<small>{t("Quizzes and tools for your community", "Topluluğuna özel quizler ve araçlar")}</small></a>
  </div>
  <p class="note">{t("Also open to co-development in Unity and on the web, and to localization and QA partners.", "Unity ve web'de ortak geliştirmeye, yerelleştirme ve test ortaklarına da açığız.")}</p>
</section>
''' + cta("Prefer a direct line?", "Doğrudan yazmak mı istersin?", MAIL, MAIL, "JinjaGames: Business inquiry")
page("business", "Business, press and support", "İş, basın ve destek", "Business inquiries, partnership opportunities, press and player support for JinjaGames.", biz)

# ================= BASIN KİTİ =================
def asset(img, name, href, dark=False, cover=False):
    cls = "pv" + (" dark" if dark else "") + (" cover" if cover else "")
    m = re.search(r'<span class="en i">(.*?)</span>', name)
    alt = (m.group(1) if m else name).replace('"', "")
    return f'<div class="asset"><div class="{cls}"><img src="{img}" alt="{alt}" loading="lazy"></div><div class="m"><span>{name}</span><a href="{href}" download>{t("Download", "İndir")}</a></div></div>'


def copyblock(en, tr):
    return f'<div class="copy en">{en}<button type="button" data-copy>Copy</button></div><div class="copy tr">{tr}<button type="button" data-copy>Kopyala</button></div>'


press = hero("press", "Press kit", "Basın kiti",
             "Logos, images, fact sheet and ready to use descriptions. You can use these freely when writing about JinjaGames and its products.",
             "Logolar, görseller, künye ve kullanıma hazır açıklamalar. JinjaGames ve ürünleri hakkında yazarken serbestçe kullanabilirsin.")
press += f'''
<section class="csec">
  {h("h2", "Fact sheet", "Künye")}
  <div class="facts">
    <div><small>{t("Studio", "Stüdyo")}</small><b>JinjaGames</b></div>
    <div><small>{t("Founder", "Kurucu")}</small><b>Eren Oğur</b></div>
    <div><small>{t("Based in", "Merkez")}</small><b>Ankara, Türkiye</b></div>
    <div><small>{t("Since", "Başlangıç")}</small><b>2023</b></div>
    <div><small>{t("Platforms", "Platformlar")}</small><b>PC (Steam), Android, Web</b></div>
    <div><small>{t("Website", "Web sitesi")}</small><b>jinjagames.com</b></div>
    <div><small>{t("Press contact", "Basın iletişim")}</small><b style="font-size:15px">{MAIL}</b></div>
    <div><small>{t("Social", "Sosyal")}</small><b style="font-size:15px">Instagram · LinkedIn · GitHub</b></div>
  </div>
</section>
<section class="csec">
  {h("h2", "Boilerplate", "Kısa tanıtım metni")}
  {copyblock("JinjaGames is an independent game studio based in Ankara, Türkiye, founded by Eren Oğur. The studio makes games that make you think, including the cyber security game Cyber Academy, the detective game Locard and the Jelly family of puzzle games, alongside free, privacy friendly web apps such as JinjaQuiz and JinjaAstro.",
             "JinjaGames, Eren Oğur tarafından kurulan, Ankara merkezli bağımsız bir oyun stüdyosudur. Siber güvenlik oyunu Cyber Academy, dedektif oyunu Locard ve Jelly bulmaca ailesi gibi düşündüren oyunların yanında JinjaQuiz ve JinjaAstro gibi ücretsiz, gizliliğe saygılı web uygulamaları da geliştirir.")}
</section>
<section class="csec">
  {h("h2", "Logos and brand mark", "Logolar ve marka işareti")}
  <div class="assets">
    {asset("/logo-512.png", "Logo 512", "/logo-512.png")}
    {asset("/logo.png", t("Logo (large)", "Logo (büyük)"), "/logo.png", dark=True)}
    {asset("/brand-mark.png", t("Brand mark", "Marka işareti"), "/brand-mark.png")}
    {asset("/JinjaGamesBanner.png", t("Banner", "Afiş"), "/JinjaGamesBanner.png")}
  </div>
  <p class="note">{t("Please do not stretch, recolor or redraw the logo. Leave some empty space around it.", "Lütfen logoyu esnetme, rengini değiştirme ya da yeniden çizme; etrafında biraz boşluk bırak.")}</p>
</section>
<section class="csec">
  {h("h2", "Products", "Ürünler")}
  <div class="cgrid two">
    <div class="ccard"><span class="k">PC · Steam · {t("Early Access", "Erken Erişim")}</span><h3>Cyber Academy</h3>{p("Learn real security by doing it inside a virtual operating system, then enter the Dark Net to attack, defend and trace other players. Available in 25 languages.", "Gerçek güvenliği sanal bir işletim sisteminin içinde yaparak öğren, sonra diğer oyunculara saldırmak, savunmak ve iz sürmek için Karanlık Ağ'a gir. 25 dilde.")}<a class="btn g" href="/cyberacademy/">{t("Product page", "Ürün sayfası")}</a></div>
    <div class="ccard"><span class="k">PC · Steam · 2027 Q1</span><h3>Locard</h3>{p("A first person case in the city of Meridian, solved with evidence instead of hunches. Alone or with up to three friends.", "Meridian kentinde, önseziyle değil delille çözülen birinci şahıs bir dosya. Tek başına ya da üç arkadaşınla.")}<a class="btn g" href="/locard/">{t("Product page", "Ürün sayfası")}</a></div>
    <div class="ccard"><span class="k">Android · Google Play</span><h3>{t("The Jelly games", "Jelly oyunları")}</h3>{p("Eight calm puzzle games with 500 levels each: Trails, Pipes, Jars, Logic, Loops, Park, Seek and Slide.", "Her birinde 500 bölüm olan sekiz sakin bulmaca oyunu: Trails, Pipes, Jars, Logic, Loops, Park, Seek ve Slide.")}<a class="btn g" href="/games/">{t("All games", "Tüm oyunlar")}</a></div>
    <div class="ccard"><span class="k">Web · {t("free", "ücretsiz")}</span><h3>{t("Web apps", "Web uygulamaları")}</h3>{p("JinjaQuiz (song and trivia quizzes), JinjaAstro (3D birth chart), Jinja Football and JinjaPeer. No account, no install.", "JinjaQuiz (şarkı ve trivia quizleri), JinjaAstro (3D doğum haritası), Jinja Football ve JinjaPeer. Hesap yok, kurulum yok.")}<a class="btn g" href="/apps/">{t("All web apps", "Tüm web uygulamaları")}</a></div>
  </div>
</section>
<section class="csec">
  {h("h2", "Cyber Academy screenshots", "Cyber Academy ekran görüntüleri")}
  <div class="assets">
    {asset("/ss1_darknet_desktop.png", "Dark Net", "/ss1_darknet_desktop.png", cover=True)}
    {asset("/ss2_attack_chain.png", t("Attack chain", "Saldırı zinciri"), "/ss2_attack_chain.png", cover=True)}
    {asset("/ss3_defense_wall.png", t("Defense wall", "Savunma duvarı"), "/ss3_defense_wall.png", cover=True)}
    {asset("/ss5_module_lesson.png", t("Lesson module", "Ders modülü"), "/ss5_module_lesson.png", cover=True)}
  </div>
</section>
''' + cta("Need something else?", "Başka bir şey mi lazım?", "Review keys, interviews, higher resolution assets or quotes.", "İnceleme anahtarı, röportaj, daha yüksek çözünürlüklü görsel ya da alıntı.", "Press request")
press += '''<script>document.addEventListener("click",function(e){var b=e.target.closest("[data-copy]");if(!b)return;var c=b.parentElement.cloneNode(true);c.querySelector("button").remove();navigator.clipboard&&navigator.clipboard.writeText(c.textContent.trim()).then(function(){var o=b.textContent;b.textContent="✓";setTimeout(function(){b.textContent=o},1400)})});</script>'''
page("press", "Press kit", "Basın kiti", "JinjaGames press kit: logos, screenshots, fact sheet and product descriptions.", press)

# ================= YAYINCILAR =================
pub = hero("publishers", "For publishers", "Yayıncılar için",
           "One game live on Steam, one on the way, eight on phones.",
           "Steam'de biri yayında, biri yolda; telefonda sekiz oyun.")
pub += f'''
<section class="csec">
  {h("h2", "Projects to discuss", "Konuşabileceğimiz projeler")}
  <div class="picks">
    <a href="/locard/"><span class="pic"><img src="/locard/img/keyart-t.webp" alt="" loading="lazy"></span><h3>Locard</h3><small>{t("Detective game for 1 to 4 players. Early Access planned for Q1 2027.", "1 ila 4 oyunculu dedektif oyunu. Erken Erişim 2027'nin ilk çeyreğinde planlı.")}</small></a>
    <a href="/cyberacademy/"><span class="pic"><img src="/cyberacademy/img/shot-11-t.webp" alt="" loading="lazy"></span><h3>Cyber Academy</h3><small>{t("Live on Steam in 25 languages. Education market and console ports.", "Steam'de yayında, 25 dilde. Eğitim pazarı ve konsol portları.")}</small></a>
    <a href="/games/"><span class="pic quad"><img src="/jellytrails/img/icon.png" alt="" loading="lazy"><img src="/jellyjars/img/icon.png" alt="" loading="lazy"><img src="/jellypark/img/icon.png" alt="" loading="lazy"><img src="/jellyslide/img/icon.png" alt="" loading="lazy"></span><h3>{t("Jelly games", "Jelly oyunları")}</h3><small>{t("Eight puzzle games on Google Play and the App Store.", "Google Play ve App Store'da sekiz bulmaca oyunu.")}</small></a>
  </div>
</section>
<section class="csec">
  {h("h2", "What we are looking for", "Ne arıyoruz")}
  <ul class="plain">
    <li>{t("Marketing and PR for PC launches", "PC çıkışları için pazarlama ve tanıtım")}</li>
    <li>{t("Funding to grow the team", "Ekibi büyütmek için finansman")}</li>
    <li>{t("Console porting and certification", "Konsol portu ve sertifikasyon")}</li>
    <li>{t("QA and localization review", "Test ve yerelleştirme kontrolü")}</li>
  </ul>
  <p class="note">{t("Builds, a pitch deck and plans are available under NDA.", "Oynanabilir sürüm, sunum ve planları gizlilik sözleşmesiyle paylaşırız.")}</p>
</section>
''' + cta("Let's talk about a project", "Bir proje hakkında konuşalım", "Tell us which game you are interested in and we will send a build and a deck.", "Hangi oyunla ilgilendiğini yaz; sürümü ve sunumu gönderelim.", "Publishing: ", "Contact us", "Bize yaz")
page("publishers", "For publishers", "Yayıncılar için", "JinjaGames for publishers: what we bring, what we are looking for and projects open to publishing partnerships.", pub)

# ================= YOL HARİTASI =================
def row(img, name, sub_en, sub_tr, st, st_en, st_tr, items):
    li = "".join(f"<li>{t(a, b)}</li>" for a, b in items)
    return f'<div class="rmrow"><img src="{img}" alt="" width="56" height="56" loading="lazy"><div><h3>{name}</h3><small>{t(sub_en, sub_tr)}</small></div><div><span class="st {st}">{t(st_en, st_tr)}</span></div><ul>{li}</ul></div>'


rm = hero("roadmap", "Roadmap", "Yol haritası",
          "Where our games and apps stand and what comes next. Dates are goals, not promises.",
          "Oyunlar ve uygulamalar ne durumda, sırada ne var. Tarihler hedeftir, söz değil.")
rm += f'''
<section class="csec">
  {h("h2", "Games", "Oyunlar")}
  <div class="rm">
    {row("/cyberacademy/img/icon.webp", "Cyber Academy", "PC · Steam", "PC · Steam", "ea", "Early Access", "Erken Erişim", [("5 modules playable now", "Şu an 5 modül oynanabiliyor"), ("All 25 modules planned for January 2027", "25 modülün tamamı Ocak 2027'de planlanıyor"), ("More missions in the Dark Net", "Karanlık Ağ'da daha fazla görev")])}
    {row("/locard/img/keyart-t.webp", "Locard", "PC · Steam · 1–4", "PC · Steam · 1–4", "dev", "In development", "Geliştiriliyor", [("Early Access planned for 2027 Q1", "Erken Erişim 2027 Q1 için planlanıyor"), ("Steam wishlist open now", "Steam istek listesi şimdiden açık")])}
    {row("/jellytrails/img/icon.png", t("Jelly games", "Jelly oyunları"), "Android · iOS", "Android · iOS", "live", "Released", "Yayında", [("All eight games live on Google Play and the App Store; 500 levels each", "Sekiz oyunun hepsi Google Play ve App Store'da; her birinde 500 bölüm"), ("Fixes and quality updates based on player feedback", "Oyuncu geri bildirimine göre düzeltmeler ve iyileştirmeler")])}
    {row("/daypot/img/daypot-icon.png", "DayPot", "Android · kitchen helper", "Android · mutfak yardımcısı", "dev", "In development", "Yapımda", [("250+ recipes, offline, no account and no ads", "250+ tarif, internetsiz, hesapsız ve reklamsız"), ("Release on Google Play", "Google Play'de yayın")])}
  </div>
</section>
<section class="csec">
  {h("h2", "Web apps", "Web uygulamaları")}
  <div class="rm">
    {row("/assets/img/apps/jinjaquiz.svg", "JinjaQuiz", "Web", "Web", "live", "Live", "Yayında", [("Song, trivia and number quizzes, solo or in a lobby", "Şarkı, trivia ve sayı quizleri; tek başına ya da lobide"), ("More reliable lobbies between phones", "Telefonlar arasında daha sağlam lobiler")])}
    {row("/assets/img/apps/jinjaastro.svg", "JinjaAstro", "Web", "Web", "live", "Live", "Yayında", [("Birth chart, compatibility, weekly and monthly readings", "Doğum haritası, uyum, haftalık ve aylık yorumlar"), ("Readings refreshed automatically every week and month", "Yorumlar her hafta ve ay kendiliğinden yenilenir")])}
    {row("/assets/img/apps/football.svg", "Jinja Football", "Web", "Web", "live", "Live", "Yayında", [("Daily match, transfer and manager news", "Günlük maç, transfer ve teknik direktör haberleri")])}
    {row("/assets/img/apps/jinjapeer.svg?v=3", "JinjaPeer", "Web", "Web", "live", "Live", "Yayında", [("Encrypted device to device file transfer", "Cihazdan cihaza şifreli dosya gönderimi")])}
  </div>
</section>
''' + cta("Have an idea for us?", "Bize bir fikrin mi var?", "Feature requests and feedback shape this roadmap.", "Özellik istekleri ve geri bildirimler bu yol haritasını şekillendiriyor.", "Roadmap feedback", "Send feedback", "Geri bildirim gönder")
page("roadmap", "Roadmap", "Yol haritası", "JinjaGames roadmap: the current state of our games and web apps and what comes next.", rm)
