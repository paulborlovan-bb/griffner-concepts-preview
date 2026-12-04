/* Kleine Schritte auf der 1:1-Kopie von griffner.com (startseite-1zu1.html; tools/startseite-1zu1.mjs schreibt diese Datei in die Seite).
   Läuft neben Framers eigenem Code und liest dessen gemeinsamen Zustand (window.__griffner.store: finYellow, menuOpen, heroDark,
   connectorRect). Framer kann Teile der Kopfzeile neu zeichnen (Breakpoint-Wechsel): darum prüft ein Takt, ob unsere Teile noch da sind.
   Aussehen: css/1zu1-schritte.css. Links laufen über den Klick-Wächter der Kopie (öffnen griffner.com in einem neuen Tab). */
(function () {
  var bis = (window.__g1 && window.__g1.schritt) || 0;
  if (!bis) return;
  var root = document.documentElement;
  var PF = '<svg viewBox="0 0 14 10" aria-hidden="true"><path d="M0 5h12.5M8.5 1l4 4-4 4"/></svg>';
  var handy = function () { return innerWidth < 810; };
  var absTop = function (e) { return e.getBoundingClientRect().top + scrollY; };
  // Seitenrand der Website: Desktop clamp(24px, 5.5vw, 80px), Tablet 44 px, Handy 24 px (GriffnerMotion useDesktopMargin)
  var rand = function () { return innerWidth >= 1200 ? Math.max(24, Math.min(innerWidth * 0.055, 80)) : innerWidth >= 810 ? 44 : 24; };
  var wert = function (m) { try { return !!(m && m.get && m.get()); } catch (er) { return false; } };

  // ein gemeinsamer Takt: beim Scrollen höchstens einmal je Bild, sonst alle 250 ms
  var jobs = [], geplant = false;
  function lauf() { geplant = false; for (var i = 0; i < jobs.length; i++) { try { jobs[i](); } catch (er) { console.warn('Schritt', er); } } }
  function plane() { if (!geplant) { geplant = true; requestAnimationFrame(lauf); } }
  addEventListener('scroll', plane, { passive: true });
  addEventListener('resize', plane);
  setInterval(plane, 250);

  // Liegt an diesem Punkt Gelb (Feld, Formularfläche, Finale)?
  function gelbBei(store, x, y, eigen) {
    var c = store.connectorRect;
    if (c && c.visible && x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) return true;
    var l = document.elementsFromPoint(x, y);
    for (var i = 0; i < l.length; i++) {
      var e = l[i];
      if (eigen && eigen(e)) continue;
      if (e.tagName === 'IMG' || e.tagName === 'VIDEO' || e.tagName === 'CANVAS') return false;
      var m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
      if (m && (m[3] == null || +m[3] > 0.5)) return +m[0] > 200 && +m[1] > 140 && +m[1] < 215 && +m[2] < 90;
    }
    return false;
  }

  /* ---------- Schritt 1: Kopfzeile ---------- */
  function schritt1(store) {
    var knopf = document.createElement('a');
    knopf.className = 'g1-besuch'; knopf.href = './visit'; knopf.innerHTML = '<span>Besuch anfragen</span>' + PF;
    document.body.appendChild(knopf);
    var eigen = function (e) { return e === knopf || knopf.contains(e); };
    var schub = 0;
    function menuWort() {
      var b = document.querySelector('[data-framer-name="Menü Button"]');
      if (!b || !b.querySelector('[data-framer-name="Menü Label"]') || b.querySelector('.g1-menu-wort')) return;
      var w = document.createElement('span'); w.className = 'g1-menu-wort'; w.textContent = 'Menu'; w.setAttribute('aria-hidden', 'true');
      b.appendChild(w);
    }
    // „Katalog“ = Kopie von „Contact“ (und seiner gelben Fassung für die Stellen über Gelb), gleiche Schrift und Linie
    function katalog() {
      ['Projekt starten', 'Projekt starten (gelb)'].forEach(function (n) {
        var o = document.querySelector('a[data-framer-name="' + n + '"]');
        if (!o) return;
        var k = o.parentElement.querySelector('a.g1-katalog[data-g1-von="' + n + '"]');
        if (!k) {
          k = o.cloneNode(true);
          k.removeAttribute('data-framer-name'); k.classList.add('g1-katalog'); k.setAttribute('data-g1-von', n);
          k.setAttribute('href', './catalogue');
          k.querySelectorAll('p').forEach(function (p) { p.textContent = 'Katalog'; });
          if (n.indexOf('gelb') > 0) { k.setAttribute('aria-hidden', 'true'); k.tabIndex = -1; } else k.removeAttribute('aria-hidden');
          o.parentElement.insertBefore(k, o);
        }
        k.style.opacity = o.style.opacity !== '' ? o.style.opacity : getComputedStyle(o).opacity;
        k.style.right = o.style.right || getComputedStyle(o).right;
        k.style.transform = 'translateX(' + (-(schub + o.offsetWidth + 34)) + 'px)';
      });
    }
    jobs.push(function () {
      var ph = handy();
      root.style.setProperty('--g1-m', rand() + 'px');
      var p = document.querySelector('a[data-framer-name="Projekt starten"] p');
      if (p) root.style.setProperty('--g1-fs', getComputedStyle(p).fontSize);
      schub = ph ? 0 : knopf.offsetWidth + 30;
      root.style.setProperty('--g1-schub', schub + 'px');
      menuWort();
      if (!ph) katalog();
      var r = knopf.getBoundingClientRect();
      var gelb = !ph && (wert(store.finYellow) || [[0.5, 0.5], [0.04, 0.92], [0.96, 0.92], [0.5, 0.92]].some(function (q) { return gelbBei(store, r.left + r.width * q[0], r.top + r.height * q[1], eigen); }));
      knopf.classList.toggle('is-gelb', gelb);
      knopf.classList.toggle('is-weg', wert(store.menuOpen) || wert(store.preloaderActive));
    });
  }

  /* ---------- Schritt 2: Leiste am Handy ---------- */
  function schritt2(store) {
    var leiste = document.createElement('nav');
    leiste.className = 'g1-leiste'; leiste.setAttribute('aria-label', 'Schnell zu');
    leiste.innerHTML = '<a href="./catalogue">Katalog</a><a href="./visit">Besuch anfragen' + PF + '</a>';
    document.body.appendChild(leiste);
    jobs.push(function () {
      var kontakt = document.getElementById('contact');
      var da = handy() && scrollY > innerHeight * 0.8 && !wert(store.menuOpen) && !wert(store.preloaderActive) &&
        !(kontakt && kontakt.getBoundingClientRect().top < innerHeight * 0.9);
      leiste.classList.toggle('is-da', da);
      leiste.inert = !da;
      root.classList.toggle('g1-leiste-an', da);
    });
  }

  /* ---------- Schritt 3: Kapitel an der Linie links ---------- */
  function schritt3(store) {
    var KAP = [['Start', '#top'], ['Haltung', '#haltung'], ['Concepts', '#ideas'], ['Projects', '#proj'], ['Services', 'section[data-framer-name="Services Band"]'], ['Journey', 'section[data-framer-name="Journey Brett"]'], ['Visit', '#erleben'], ['Contact', '#contact']];
    var striche = document.createElement('div'); striche.className = 'g1-kap-striche'; striche.setAttribute('aria-hidden', 'true');
    striche.innerHTML = KAP.map(function () { return '<i></i>'; }).join('');
    var nav = document.createElement('nav'); nav.className = 'g1-kap'; nav.setAttribute('aria-label', 'Kapitel der Startseite');
    nav.innerHTML = '<span class="g1-kap__pad" aria-hidden="true"></span>' + KAP.map(function (k, i) {
      return '<button type="button" class="g1-kap__b" data-i="' + i + '" aria-label="Zu ' + k[0] + ' springen"><span class="g1-kap__n">' + k[0] + '</span></button>';
    }).join('');
    document.body.appendChild(striche); document.body.appendChild(nav);
    var knoepfe = nav.querySelectorAll('.g1-kap__b'), namen = nav.querySelectorAll('.g1-kap__n'), marken = striche.children;
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('.g1-kap__b'); if (!b) return;
      var el = document.querySelector(KAP[+b.dataset.i][1]); if (!el) return;
      var y = absTop(el);
      if (window.__griffnerJump) window.__griffnerJump(y); else scrollTo({ top: y, behavior: 'smooth' });
    });
    jobs.push(function () {
      var f = document.querySelector('[data-framer-name="Fortschritt"]');
      var r = f && f.getBoundingClientRect();
      var zeigen = !!(r && r.height > 0 && !handy() && !wert(store.menuOpen) && !wert(store.preloaderActive));
      nav.hidden = striche.hidden = !zeigen;
      if (!zeigen) return;
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight), jetzt = 0;
      nav.style.top = striche.style.top = r.top + 'px';
      nav.style.height = striche.style.height = r.height + 'px';
      KAP.forEach(function (k, i) {
        var el = document.querySelector(k[1]); if (!el) return;
        var t = absTop(el), y = Math.max(0, Math.min(1, t / max)) * r.height;
        knoepfe[i].style.top = y + 'px'; marken[i].style.top = y + 'px';
        if (scrollY >= t - innerHeight * 0.4) jetzt = i;
      });
      for (var i = 0; i < namen.length; i++) namen[i].classList.toggle('is-jetzt', i === jetzt);
      striche.classList.toggle('is-schwarz', wert(store.finYellow));
    });
  }

  // Warten, bis Framer die Seite gezeichnet hat (gemeinsamer Zustand und die Kopfzeile sind da)
  (function warte() {
    var g = window.__griffner;
    if (!(g && g.store && document.getElementById('top') && document.querySelector('a[data-framer-name="Projekt starten"]'))) return setTimeout(warte, 100);
    if (bis >= 1) schritt1(g.store);
    if (bis >= 2) schritt2(g.store);
    if (bis >= 3) schritt3(g.store);
    plane();
  })();
})();
