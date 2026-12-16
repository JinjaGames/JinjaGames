"""8 Jelly sayfasına oynanış videosu bölümünü ve TikTok / YouTube düğmelerini ekler.

Sayfaların kendisini düzenler (build.py'nin üstünden geçmez): App Store düğmeleri sayfalara üreticinin dışından
eklendiği için build.py / build_new.py çalıştırmak onları siler. Tekrar çalıştırılabilir: kendi bloklarını
işaretlerinden bulup yeniler.   python -X utf8 tools/jelly_pages/add_video_social.py"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TIKTOK = 'https://www.tiktok.com/@jinjagames'
YOUTUBE = 'https://www.youtube.com/@JinjaGames'
# her oyunun YouTube videosu
YT = {
    'jellytrails': 'uzcG8cZwRaY', 'jellypipes': '2kwnfDo6j6E', 'jellyslide': 'dmYkh_T_Gps', 'jellypark': 'JeZ-BukhJ9Y',
    'jellyjars': 'Wf8Ri14ZQqQ', 'jellyloops': 'i2Fh6qaJcZ0', 'jellylogic': 'bJwbpBQWJUA', 'jellyseek': 'k6U2kQifdS0',
}
H = {
    'jellytrails': ('Watch the colours <span class="hl">find each other.</span>', 'Renklerin <span class="hl">buluşmasını izle.</span>'),
    'jellypipes': ('Watch the water <span class="hl">reach every flower.</span>', 'Suyun her çiçeğe <span class="hl">ulaşmasını izle.</span>'),
    'jellyslide': ('Watch a jelly <span class="hl">glide across the ice.</span>', 'Jölenin buzda <span class="hl">süzülüşünü izle.</span>'),
    'jellypark': ('Watch the jam <span class="hl">come undone.</span>', 'Park çıkmazının <span class="hl">çözülüşünü izle.</span>'),
    'jellyjars': ('Watch the layers <span class="hl">fall into place.</span>', 'Katmanların <span class="hl">yerine oturuşunu izle.</span>'),
    'jellylogic': ('Watch the last number <span class="hl">click into place.</span>', 'Son sayının <span class="hl">yerine oturuşunu izle.</span>'),
    'jellyloops': ('Watch the string <span class="hl">close its loop.</span>', 'İpin halkayı <span class="hl">kapatışını izle.</span>'),
    'jellyseek': ('Watch the hidden candies <span class="hl">come out.</span>', 'Gizli şekerlerin <span class="hl">ortaya çıkışını izle.</span>'),
}

CSS = '''/*vs:css*/
.vid{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,340px);gap:clamp(28px,6vw,84px);align-items:center}
.vid .head{margin-bottom:26px}
.vid-links{display:flex;gap:13px;flex-wrap:wrap}
.vid video{display:block;width:100%;aspect-ratio:9/16;height:auto;object-fit:cover;border-radius:32px;background:var(--bg-soft);border:6px solid var(--surface);box-shadow:var(--shadow-2)}
.btn .soc{width:18px;height:18px;fill:currentColor;flex:none}
@media (max-width:760px){.vid{grid-template-columns:minmax(0,1fr)}.vid video{max-width:330px;margin:0 auto}}
/*vs:css-end*/'''
I_TT = '<svg class="soc" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.2a6.3 6.3 0 1 0 5.3 6.2V8.6a7.5 7.5 0 0 0 4.4 1.4V6.7a4.4 4.4 0 0 1-4.4-4.4z"/></svg>'
I_YT = '<svg class="soc" viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.3V8.7l5.7 3.3z"/></svg>'


def btn(url, icon, text):
    return '<a class="btn g" href="%s" target="_blank" rel="noopener">%s%s</a>' % (url, icon, text)


def section(slug):
    en, tr = H[slug]
    yt = 'https://www.youtube.com/shorts/' + YT[slug] if YT[slug] else YOUTUBE
    return '''  <!-- VIDEO -->
  <section id="video" class="blk">
    <div class="wrap vid">
      <div>
        <div class="head rv">
          <span class="eyebrow"><span class="en i">24 seconds of play</span><span class="tr i">24 saniyelik oynanış</span></span>
          <h2 class="en">%s</h2>
          <h2 class="tr">%s</h2>
          <p class="en">Real gameplay, recorded from the game itself. New clips go up on TikTok and YouTube.</p>
          <p class="tr">Doğrudan oyunun içinden kaydedilmiş gerçek oynanış. Yeni videolar TikTok ve YouTube'da.</p>
        </div>
        <div class="vid-links rv">%s%s</div>
      </div>
      <video class="rv" controls playsinline preload="none" poster="img/trailer.jpg" width="540" height="960" aria-label="%s gameplay video"><source src="img/trailer.mp4" type="video/mp4"></video>
    </div>
  </section>
  <!-- /VIDEO -->

''' % (en, tr, btn(yt, I_YT, 'YouTube'), btn(TIKTOK, I_TT, 'TikTok'), slug.replace('jelly', 'Jelly ').title())


for slug in H:
    p = os.path.join(ROOT, slug, 'index.html')
    t = open(p, encoding='utf8', newline='').read()
    crlf = '\r\n' in t
    t = t.replace('\r\n', '\n')
    t = re.sub(r'\n/\*vs:css\*/.*?/\*vs:css-end\*/', '', t, flags=re.S)
    t = re.sub(r'  <!-- VIDEO -->.*?<!-- /VIDEO -->\n\n', '', t, flags=re.S)
    t = re.sub(r'\n[ ]*<a class="btn g"[^\n]*<!--vs-->', '', t)
    i = t.index('</style>')
    t = t[:i] + CSS[0:] + '\n' + t[i:]
    t = t.replace('\n' * 2 + '/*vs:css*/', '\n/*vs:css*/')
    # oynanabilir demodan hemen sonra
    k = t.index('</section>', t.index('<section id="try"')) + len('</section>\n\n')
    t = t[:k] + section(slug) + t[k:]
    ig = re.search(r'\n([ ]*)<a class="btn g" href="https://www\.instagram\.com/[^\n]*', t)
    add = ''.join('\n' + ig.group(1) + btn(u, ic, n) + '<!--vs-->' for u, ic, n in ((TIKTOK, I_TT, 'TikTok'), (YOUTUBE, I_YT, 'YouTube')))
    t = t[:ig.end()] + add + t[ig.end():]
    open(p, 'w', encoding='utf8', newline='').write(t.replace('\n', '\r\n') if crlf else t)
    print('ok', slug)
