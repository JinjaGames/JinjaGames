/* JinjaGames web uygulamaları: ortak onay paneli ve geri tuşu koruması (görünüm: /assets/jg-shell.css).
   Modül değil, düz betik: hem modül kullanan (Quiz, MiniGames, Football, Astro) hem kullanmayan (BaneBender, Peer)
   sayfalar aynı dosyayı yükler; window.JG üzerinden kullanılır.

   JG.ask({ title, text, ok, cancel, danger }) → Promise<boolean>
     Tarayıcının düz confirm() kutusu yerine JinjaQuiz'deki "emin misin?" paneliyle aynı görünüşte bir panel açar.
     Varsayılan düğmeler sayfanın diline göre: Vazgeç / Evet (Cancel / Yes). danger:false ise onay düğmesi vurgu renginde olur.

   JG.guard({ key, active, onBack })
     active() doğruyken (oyun, bağlantı, düzenleme sürerken) geçmişe bir adım eklenir. Geri tuşuna (fare 4 dahil)
     basılınca sayfa yerinde kalır, onBack() çağrılır; çoğunlukla JG.ask ile sorulur. */
(function () {
  "use strict";
  if (window.JG) return;
  var d = document;
  var isTr = function () {
    var r = d.documentElement;
    var l = String(r.getAttribute("data-lang") || r.lang || "tr").toLowerCase();
    return l.indexOf("en") !== 0;
  };

  var dlg = null, title, text, yes, no, done = null;
  function build() {
    dlg = d.createElement("dialog");
    dlg.className = "jg-ask";
    dlg.setAttribute("aria-labelledby", "jg-ask-t");
    dlg.setAttribute("aria-describedby", "jg-ask-p");
    dlg.innerHTML =
      '<div class="jg-ask-in"><div class="jg-ask-head"><h2 id="jg-ask-t"></h2>' +
      '<button type="button" class="jg-ask-x" data-jg-ask="0"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<p class="jg-ask-text" id="jg-ask-p"></p>' +
      '<div class="jg-ask-foot"><button type="button" class="jg-ask-no" data-jg-ask="0"></button><button type="button" class="jg-ask-yes" data-jg-ask="1"></button></div></div>';
    d.body.appendChild(dlg);
    title = dlg.querySelector("h2");
    text = dlg.querySelector(".jg-ask-text");
    yes = dlg.querySelector(".jg-ask-yes");
    no = dlg.querySelector(".jg-ask-no");
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) return finish(false); // panelin dışına tıklama: vazgeç
      var b = e.target.closest && e.target.closest("[data-jg-ask]");
      if (b) finish(b.getAttribute("data-jg-ask") === "1");
    });
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); finish(false); }); // Esc
  }
  function finish(v) {
    var f = done;
    done = null;
    if (dlg && dlg.open) dlg.close();
    if (f) f(v);
  }
  function ask(o) {
    o = typeof o === "string" ? { title: o } : o || {};
    if (!dlg) build();
    var tr = isTr();
    title.textContent = o.title || (tr ? "Emin misin?" : "Are you sure?");
    text.textContent = o.text || "";
    text.hidden = !o.text;
    yes.textContent = o.ok || (tr ? "Evet" : "Yes");
    no.textContent = o.cancel || (tr ? "Vazgeç" : "Cancel");
    dlg.querySelector(".jg-ask-x").setAttribute("aria-label", tr ? "Kapat" : "Close");
    yes.className = "jg-ask-yes" + (o.danger === false ? "" : " danger");
    if (done) { var prev = done; done = null; prev(false); }
    return new Promise(function (res) {
      done = res;
      if (!dlg.open) dlg.showModal();
      no.focus();
    });
  }

  function guard(o) {
    var key = o.key || "jgGuard";
    var mark = function () { var s = {}; s[key] = 1; try { history.pushState(s, ""); } catch (e) { /* yok */ } };
    var arm = function () { if (o.active() && !(history.state && history.state[key])) mark(); };
    setInterval(arm, 500);
    addEventListener("popstate", function () {
      if (!o.active()) return;
      mark(); // sayfada kal
      o.onBack();
    });
    return { arm: arm };
  }

  window.JG = { ask: ask, guard: guard, isTr: isTr };
})();
