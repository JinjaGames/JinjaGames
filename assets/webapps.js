/* Üst menüdeki açılır listeler (Yazılım ve Araçlar, JinjaGames Hakkında): tıkla aç/kapa, fareyle üstüne gelince aç, Esc ve dışarı tıklama kapatır.
   Telefonda alt çubuktaki "Hakkında" aynı listeyi çubuğun üstünde açar. */
(function () {
  'use strict';
  var menus = document.querySelectorAll('.apps-menu');
  Array.prototype.forEach.call(menus, function (m) {
    var btn = m.querySelector('.apps-trigger'), pop = m.querySelector('.apps-pop'), t = 0, viaHover = false;
    if (!btn || !pop) return;
    function set(open) {
      m.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (viaHover) { viaHover = false; set(true); return; } set(!m.classList.contains('open')); });
    var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) {
      m.addEventListener('mouseenter', function () { clearTimeout(t); if (!m.classList.contains('open')) viaHover = true; set(true); });
      m.addEventListener('mouseleave', function () { clearTimeout(t); t = setTimeout(function () { viaHover = false; set(false); }, 180); });
    }
    document.addEventListener('click', function (e) { if (!m.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('open')) { set(false); btn.focus(); } });
    m.addEventListener('focusout', function (e) { if (!m.contains(e.relatedTarget)) set(false); });
  });

  /* Telefondaki "Menü": alttan açılan sayfa. Parmakla aşağı çekilince parmağı izler; bırakınca hızına göre kapanır ya da geri oturur.
     Hareket hep ekrandaki konumdan başlar, geçişin ortasında yakalanabilir. */
  var triggers = document.querySelectorAll('[data-sheet]');
  Array.prototype.forEach.call(triggers, function (a) {
    var sheet = document.getElementById(a.getAttribute('data-sheet'));
    if (!sheet) return;
    sheet.hidden = false;
    var scrim = document.createElement('div'), drag = null, moved = false;
    scrim.className = 'dock-scrim';
    sheet.parentNode.insertBefore(scrim, sheet);
    function isOpen() { return sheet.classList.contains('on'); }
    function set(open) {
      sheet.classList.toggle('on', open);
      scrim.classList.toggle('on', open);
      a.classList.toggle('open', open);
      a.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    a.addEventListener('click', function (e) { e.preventDefault(); set(!isOpen()); });
    scrim.addEventListener('click', function () { set(false); });
    sheet.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); moved = false; return; }
      if (e.target.closest('a')) set(false);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { set(false); a.focus(); } });

    function currentY() { var m = getComputedStyle(sheet).transform.match(/matrix\(([^)]+)\)/); return m ? parseFloat(m[1].split(',')[5]) : 0; }
    sheet.addEventListener('dragstart', function (e) { e.preventDefault(); });
    sheet.addEventListener('pointerdown', function (e) {
      if (!isOpen() || e.button) return;
      moved = false;
      drag = { id: e.pointerId, y: e.clientY, base: currentY(), pts: [[e.timeStamp, e.clientY]], on: false };
    });
    sheet.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = e.clientY - drag.y;
      if (!drag.on) { if (Math.abs(dy) < 8) return; drag.on = moved = true; drag.y = e.clientY; dy = 0; sheet.setPointerCapture(e.pointerId); sheet.classList.add('drag'); }
      drag.pts.push([e.timeStamp, e.clientY]); if (drag.pts.length > 5) drag.pts.shift();
      var y = drag.base + dy;
      if (y < 0) y = -(-y * 60 * 0.55) / (60 + 0.55 * -y); // yukarı çekince yumuşak direnç
      sheet.style.transform = 'translateY(' + y + 'px)';
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      if (!d.on) return;
      var f = d.pts[0], l = d.pts[d.pts.length - 1], v = l[0] > f[0] ? (l[1] - f[1]) / (l[0] - f[0]) : 0;
      var landing = currentY() + v * 200; // hızın götüreceği yer
      sheet.classList.remove('drag'); void sheet.offsetHeight; sheet.style.transform = '';
      set(e.type !== 'pointercancel' && landing > sheet.offsetHeight / 2 ? false : true);
      setTimeout(function () { moved = false; }, 50);
    }
    sheet.addEventListener('pointerup', end);
    sheet.addEventListener('pointercancel', end);
  });
})();
