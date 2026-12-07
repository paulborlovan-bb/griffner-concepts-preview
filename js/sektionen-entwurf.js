/* Entwürfe 2 (Services auf einem Bildschirm, Runde 3: Satz, Knopf, drei kleine 3D-Filme mit Titel, kein Nebentext) und 3 (Journey mit Gregor, Übergang 2 → 3) auf der 1:1-Kopie von griffner.com
   (startseite-sektionen.html; tools/startseite-1zu1.mjs sektionen schreibt diese Datei in die Seite). Aussehen: css/sektionen-entwurf.css.
   Die Entwürfe kommen in die bestehenden Framer-Sektionen „Services Band“ und „Journey Brett“ (deren alter Inhalt ist per CSS aus).
   Framers gemeinsamer Zustand (window.__griffner.store): die alten Sektionen melden ein Andockfeld für das gelbe Feld an, das bei
   ausgeblendetem Inhalt die ganze Seite übernähme. Darum nehmen wir deren Andockpunkte heraus und melden die neuen an
   (gelbes Feld gleitet unten hinaus, Kopfzeile weiß), wie es ServicesBand.tsx und GregorVollbild.tsx tun. Framer kann eine Sektion
   neu zeichnen (Breakpoint-Wechsel): ein Takt prüft, ob unsere Teile noch da sind. */
(function () {
  var bis = (window.__g1 && window.__g1.schritt) || 0;
  if (!bis) return;
  var PF = '<svg viewBox="0 0 14 10" aria-hidden="true"><path d="M0 5h12.5M8.5 1l4 4-4 4"/></svg>';
  var IMG = 'https://framerusercontent.com/images/', FILM = 'https://framerusercontent.com/assets/';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Texte von heute (Services Band und Journey Brett auf griffner.com) */
  var SERVICES = {
    titel: 'Hausbau ist komplex. Wir nehmen dir das ab.',
    lead: 'Nicht nur für dein Haus, sondern für dein ganzes Projekt.',
    knopf: 'Services entdecken', ziel: './services',
    teile: [
      { wort: 'Besser planen.', film: 'ZJdT6FFnRy77UrjqsXZBAyOXB2o.mp4', bild: 'Nkso7TsZqomSvh7BBpUuI5ei1I.jpg', py: '14%', pym: '12%' },
      { wort: 'Besser bauen.', film: 'ykwwwLvnp30SaExr6UrOC87jA.mp4', bild: 'RmMh3KQ2YSn3JUMcnwLi3YMnt0.jpg', py: '2%', pym: '0%' },
      { wort: 'Besser leben.', film: 'gqSv81ui39uSxjBjVkYdvZGUlPk.mp4', bild: 'UTtPRwJyFAre7dEWirxBkLDwWTw.jpg', py: '24%', pym: '14%' },
    ],
  };
  var JOURNEY = { titel: 'Das ist die GRIFFNER Journey.', knopf: 'Journey entdecken', ziel: './journey', bild: 'OnyU0vHMXRCLs7597ROVJY7K9A.jpg', alt: 'Gregor auf dem Weg bei GRIFFNER' };

  function servicesHtml() {
    var h = '<div class="gxs__in"><header class="gxs__head"><h2 class="gxs__h">' + SERVICES.titel + '</h2>' +
      '<a class="gx-cta" href="' + SERVICES.ziel + '">' + SERVICES.knopf + PF + '</a></header><ol class="gxs__cols">';
    SERVICES.teile.forEach(function (t) {
      h += '<li class="gxs__c"><div class="gxs__bild" aria-hidden="true" style="--py:' + t.py + ';--pym:' + t.pym + '">' +
        '<video muted loop playsinline preload="none" poster="' + IMG + t.bild + '" data-film="' + FILM + t.film + '"></video></div>' +
        '<h3 class="gxs__w">' + t.wort + '</h3></li>';
    });
    return h + '</ol></div>';
  }

  /* Die drei Filme laufen nur, solange sie im Bild sind (laden erst dann); Bewegung reduzieren: nur Standbilder */
  var io = !still && 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src) { v.src = v.dataset.film; v.preload = 'auto'; } var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: 0.2 }) : null;
  function journeyHtml() {
    var u = IMG + JOURNEY.bild;
    return '<img class="gxj__bild" src="' + u + '?scale-down-to=2048" srcset="' + u + '?scale-down-to=1024 1024w, ' + u + '?scale-down-to=2048 2048w, ' + u + ' 2400w" sizes="100vw" alt="' + JOURNEY.alt + '" loading="lazy" decoding="async">' +
      '<div class="gxj__schatten" aria-hidden="true"></div>' +
      '<div class="gxj__in"><h2 class="gxj__h">' + JOURNEY.titel + '</h2><a class="gx-cta" href="' + JOURNEY.ziel + '">' + JOURNEY.knopf + PF + '</a></div>';
  }

  var TEILE = [];
  if (bis >= 1) TEILE.push({ name: 'Services Band', cls: 'gx-neu gxs', html: servicesHtml, id: 'services-band', dock: 'gx-services' });
  if (bis >= 2) TEILE.push({ name: 'Journey Brett', cls: 'gx-neu gxj', html: journeyHtml, id: 'journey-brett', dock: 'gx-journey' });

  function sichtbar(e) { return e.getClientRects().length > 0 || e.offsetParent !== null; }
  function pruefe() {
    var g = window.__griffner, store = g && g.store;
    if (!store || !store.docks) return;
    TEILE.forEach(function (t) {
      var secs = [].slice.call(document.querySelectorAll('section[data-framer-name="' + t.name + '"]'));
      secs.forEach(function (sec) {
        var neu = sec.querySelector(':scope > .gx-neu');
        if (!neu) {
          neu = document.createElement('div'); neu.className = t.cls; neu.setAttribute('data-gx', t.name); neu.innerHTML = t.html();
          sec.appendChild(neu);
          if (io) [].forEach.call(neu.querySelectorAll('video[data-film]'), function (v) { io.observe(v); });
        }
        if (!neu._gx && sichtbar(sec)) {
          var z = { el: neu, on: function () { return true; } };
          store.darkZones && store.darkZones.add(z);
          var d = { el: neu, kind: 'box', id: t.dock, hide: true, trigger: function () { return neu; } };
          store.docks.add(d);
          neu._gx = { z: z, d: d };
        }
      });
      // Andockpunkte der alten (ausgeblendeten) Sektion heraus, auch wenn sie sie später wieder anmeldet
      store.docks.forEach(function (d) {
        if (d.id === t.id) { store.docks.delete(d); return; }
        var trg = null; try { trg = d.trigger ? d.trigger() : null; } catch (er) {}
        if (trg && secs.some(function (s) { return s.contains(trg) && !trg.closest('.gx-neu'); })) store.docks.delete(d);
      });
    });
    // Neue Teile in Sektionen, die Framer weggeworfen hat: Anmeldungen wieder lösen
    store.docks.forEach(function (d) { if (/^gx-/.test(d.id) && !d.el.isConnected) store.docks.delete(d); });
    if (store.darkZones) store.darkZones.forEach(function (z) { if (z.el && z.el.classList && z.el.classList.contains('gx-neu') && !z.el.isConnected) store.darkZones.delete(z); });
  }

  /* Übergang 2 → 3: Gregors Foto gleitet über die Services-Seite (css/sektionen-entwurf.css, „Übergang“).
     p = wie weit die Journey-Sektion von unten hereingekommen ist (0 = Oberkante am unteren Rand, 1 = oben angekommen). */
  var ease = function (x) { return 1 - Math.pow(1 - x, 3); };
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var letzt = -1, geplant = false;
  function uebergang() {
    geplant = false;
    var j = [].slice.call(document.querySelectorAll('.gxj')).find(sichtbarEl), s = [].slice.call(document.querySelectorAll('.gxs')).find(sichtbarEl);
    if (!j) return;
    var vh = innerHeight, r = j.getBoundingClientRect();
    var p = cl((vh - r.top) / vh);
    if (p === letzt) return; letzt = p;
    document.documentElement.classList.toggle('gx-ue', p > 0 && p < 1);
    var e = ease(p);
    if (s) {
      var si = s.querySelector('.gxs__in');
      // läuft nur mit 40 % mit (bleibt fast stehen), wird etwas kleiner und dunkler
      si.style.transform = p > 0 ? 'translate3d(0,' + (p * vh * 0.6).toFixed(1) + 'px,0) scale(' + (1 - 0.06 * e).toFixed(4) + ')' : '';
      si.style.opacity = p > 0 ? (1 - 0.75 * e).toFixed(3) : '';
    }
    var img = j.querySelector('.gxj__bild');
    if (img) img.style.transform = p < 1 ? 'scale(' + (1.12 - 0.12 * e).toFixed(4) + ')' : '';
    // Titel und Knopf kommen im letzten Drittel hoch
    [].forEach.call(j.querySelectorAll('.gxj__in > *'), function (el, i) {
      var qi = ease(cl((p - 0.55 - i * 0.08) / 0.4));
      el.style.opacity = qi < 1 ? qi.toFixed(3) : '';
      el.style.transform = qi < 1 ? 'translate3d(0,' + ((1 - qi) * 28).toFixed(1) + 'px,0)' : '';
    });
  }
  function sichtbarEl(e) { return e.getClientRects().length > 0; }
  function plane() { if (!geplant) { geplant = true; requestAnimationFrame(uebergang); } }

  var t0 = Date.now();
  (function warte() {
    var m = document.getElementById('main');
    var da = m && Object.keys(m).some(function (k) { return k.indexOf('__reactContainer') === 0; });
    var store = window.__griffner && window.__griffner.store;
    if ((da && store && document.getElementById('top')) || Date.now() - t0 > 15000) {
      setTimeout(function () {
        pruefe(); setInterval(pruefe, 500);
        if (bis >= 2 && !still) { addEventListener('scroll', plane, { passive: true }); addEventListener('resize', function () { letzt = -1; plane(); }); setInterval(plane, 400); plane(); }
      }, 300);
      return;
    }
    setTimeout(warte, 80);
  })();
})();
