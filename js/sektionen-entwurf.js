/* Entwürfe 2 (Services, Runde 5: Satz, Knopf, drei kleine 3D-Filme im Zickzack links/rechts/links, kompakt auf einem Bildschirm) und 3 (Journey mit Gregor, langer Übergang 2 → 3) auf der 1:1-Kopie von griffner.com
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
    // gestapelt und asymmetrisch: links, rechts, links (die dritte etwas eingerückt); jede kommt von ihrer Seite herein
    SERVICES.teile.forEach(function (t, i) {
      h += '<li class="gxs__c gxs__c--' + (i % 2 ? 'r' : 'l') + '" data-n="' + (i + 1) + '"><div class="gxs__bild" aria-hidden="true" style="--py:' + t.py + '">' +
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
    // Laufstrecke (css .gxj) mit stehender Bühne: das Foto steigt langsam von unten herauf, dann Titel und Knopf
    return '<div class="gxj__stage"><div class="gxj__foto"><img class="gxj__bild" src="' + u + '?scale-down-to=2048" srcset="' + u + '?scale-down-to=1024 1024w, ' + u + '?scale-down-to=2048 2048w, ' + u + ' 2400w" sizes="100vw" alt="' + JOURNEY.alt + '" decoding="async">' +
      '<div class="gxj__schatten" aria-hidden="true"></div></div>' +
      '<div class="gxj__in"><h2 class="gxj__h">' + JOURNEY.titel + '</h2><a class="gx-cta" href="' + JOURNEY.ziel + '">' + JOURNEY.knopf + PF + '</a></div></div>';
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

  /* Bewegung beim Scrollen (nur Transform und Deckkraft, ein Durchlauf je Bild):
     - Services: jede der drei Zeilen gleitet von ihrer Seite herein (links, rechts, links), gekoppelt an die Scrollstelle
     - Übergang 2 → 3 (Paul: länger, mehr Platz, ganz weich): die Journey-Sektion ist eine Laufstrecke von 2,6 Bildschirmen mit
       stehender Bühne. Gregors Foto steigt vom Hereinkommen der Sektion an mit gut halber Scrollgeschwindigkeit von unten herauf
       (deckt nach 1,8 Bildschirmen), setzt sich dabei von 114 % auf 100 %, danach kommen Titel und Knopf hoch, dann Ruhe. */
  var ease = function (x) { return 1 - Math.pow(1 - x, 3); };
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var geplant = false;
  function sichtbarEl(e) { return e.getClientRects().length > 0; }
  function finde(sel) { return [].slice.call(document.querySelectorAll(sel)).find(sichtbarEl); }
  function setze(el, t, o) { if (el._t !== t) { el.style.transform = t; el._t = t; } if (el._o !== o) { el.style.opacity = o; el._o = o; } }
  function bewegung() {
    geplant = false;
    var vh = innerHeight, mobil = innerWidth < 810;
    var s = finde('.gxs');
    if (s) [].forEach.call(s.querySelectorAll('.gxs__c'), function (li, i) {
      var r = li.getBoundingClientRect();
      var k = ease(cl((vh - r.top) / (vh * 0.45)));
      var weit = mobil ? 48 : Math.min(innerWidth * 0.1, 160);
      setze(li, k < 1 ? 'translate3d(' + ((1 - k) * weit * (i % 2 ? 1 : -1)).toFixed(1) + 'px,0,0)' : '', k < 1 ? k.toFixed(3) : '');
    });
    var j = finde('.gxj');
    if (j) {
      var rj = j.getBoundingClientRect(), sc = vh - rj.top, S = 1.8 * vh;
      var foto = j.querySelector('.gxj__foto'), img = j.querySelector('.gxj__bild');
      var off = Math.max(0, vh * (1 - sc / S) - Math.max(0, rj.top));
      setze(foto, off > 0 ? 'translate3d(0,' + off.toFixed(1) + 'px,0)' : '', '');
      var z = ease(cl((sc - 0.35 * S) / (0.65 * S + 0.25 * vh)));
      setze(img, z < 1 ? 'scale(' + (1.14 - 0.14 * z).toFixed(4) + ')' : '', '');
      [].forEach.call(j.querySelectorAll('.gxj__in > *'), function (el, i) {
        var q = ease(cl((sc - S - i * 0.1 * vh) / (0.4 * vh)));
        setze(el, q < 1 ? 'translate3d(0,' + ((1 - q) * 32).toFixed(1) + 'px,0)' : '', q < 1 ? q.toFixed(3) : '');
      });
    }
  }
  function plane() { if (!geplant) { geplant = true; requestAnimationFrame(bewegung); } }

  var t0 = Date.now();
  (function warte() {
    var m = document.getElementById('main');
    var da = m && Object.keys(m).some(function (k) { return k.indexOf('__reactContainer') === 0; });
    var store = window.__griffner && window.__griffner.store;
    if ((da && store && document.getElementById('top')) || Date.now() - t0 > 15000) {
      setTimeout(function () {
        pruefe(); setInterval(pruefe, 500);
        if (!still) { addEventListener('scroll', plane, { passive: true }); addEventListener('resize', plane); setInterval(plane, 400); plane(); }
      }, 300);
      return;
    }
    setTimeout(warte, 80);
  })();
})();
