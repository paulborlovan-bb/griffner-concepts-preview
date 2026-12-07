/* Entwürfe 2 (Services, Runde 7: Satz und Knopf links, rechts das Haus aus dem Services-Film als Explosionszeichnung, die sich beim Scrollen dreht) und 3 (Journey mit Gregor, langer Übergang 2 → 3) auf der 1:1-Kopie von griffner.com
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
  var IMG = 'https://framerusercontent.com/images/';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Texte von heute (Services Band und Journey Brett auf griffner.com) */
  var SERVICES = {
    titel: 'Hausbau ist komplex. Wir nehmen dir das ab.',
    knopf: 'Services entdecken', ziel: './services',
  };
  var JOURNEY = { titel: 'Das ist die GRIFFNER Journey.', knopf: 'Journey entdecken', ziel: './journey', bild: 'OnyU0vHMXRCLs7597ROVJY7K9A.jpg', alt: 'Gregor auf dem Weg bei GRIFFNER' };

  /* Runde 7: Explosionszeichnung wie im Film der Services Seite (js/sektionen-haus3d.js), dreht sich beim Scrollen.
     Die Schilder sind die Ebenen des Films, ohne Nebentexte (Paul: Titel ja, Subtext nein). */
  var EBENEN = ['Planung', 'Projektsteuerung', 'Holzbau', 'Innenarchitektur', 'Außenanlagen', 'Projektmanager'];
  function servicesHtml() {
    var h = '<div class="gxs__stage"><div class="gxs__gl" aria-hidden="true"></div><svg class="gxs__linien" aria-hidden="true">';
    EBENEN.forEach(function () { h += '<line></line><circle r="2.5"></circle>'; });
    h += '</svg><header class="gxs__head"><h2 class="gxs__h">' + SERVICES.titel + '</h2>' +
      '<a class="gx-cta" href="' + SERVICES.ziel + '">' + SERVICES.knopf + PF + '</a></header><ol class="gxs__lab" aria-label="Unsere Services">';
    EBENEN.forEach(function (w, i) { h += '<li><i>' + String(i + 1).padStart(2, '0') + '</i><span>' + w + '</span></li>'; });
    return h + '</ol></div>';
  }

  /* 3D erst laden, wenn die Sektion naht; ohne WebGL bleibt eine stille Liste */
  var haus = null, laedt = false, flach = false;
  function bereich(W, H, stage) {
    var hd = stage.querySelector('.gxs__head').getBoundingClientRect(), st = stage.getBoundingClientRect();
    // x1a: rechter Rand, solange das Haus noch ganz ist (noch keine Schilder): das Haus darf breiter sein
    // Spalte der Schilder so weit rechts wie das längste Schild erlaubt
    var lw = 0; [].forEach.call(stage.querySelectorAll('.gxs__lab li'), function (li) { lw = Math.max(lw, li.offsetWidth); });
    if (W < 810) { var y0 = hd.bottom - st.top + 18, col = Math.min(W * .64, W - lw - 10); return { x0: 2, x1: col - 14, x1a: W - 4, y0: y0, y1: H - 22, col: col, rad: 19.5 }; }
    if (H > W * 1.2) { var c2 = Math.min(W * .7, W - lw - 44); return { x0: W * .08, x1: c2 - 24, x1a: W * .9, y0: hd.bottom - st.top + 40, y1: H * .95, col: c2, rad: 21 }; }
    var x0 = Math.max(hd.right - st.left + 24, W * .3);
    return { x0: x0, x1: W * .73, x1a: W * .8, y0: H * .11, y1: H * .95, col: W * .73 + 18 };
  }
  function lade() {
    laedt = true;
    var echt = location.origin + ((window.__g1 && window.__g1.echt) || location.pathname);
    import(new URL('js/sektionen-haus3d.js', echt).href).then(function (m) {
      try { haus = m.createHaus({ bereich: bereich }); window.__gxHaus = haus; } catch (er) { console.warn('gx 3d', er); macheFlach(); return; }
      plane();
    }).catch(function (er) { console.warn('gx 3d', er); macheFlach(); });
  }
  function macheFlach() { flach = true; [].forEach.call(document.querySelectorAll('.gxs'), function (s) { s.classList.add('gxs--flach'); s.classList.remove('gxs--still'); }); }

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
          if (t.name === 'Services Band') { if (still) neu.classList.add('gxs--still'); if (flach) neu.classList.add('gxs--flach'); }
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
    var vh = innerHeight;
    var s = finde('.gxs');
    if (s && !flach) {
      var rs = s.getBoundingClientRect();
      var nah = rs.top < vh * 2.2 && rs.bottom > -vh;
      if (nah && !haus && !laedt) lade();
      if (haus && nah) {
        var st = s.querySelector('.gxs__stage');
        if (haus._st !== st) { haus.attach(st); haus._st = st; }
        if (still) haus.draw(0.8, 1);
        else haus.draw(cl(-rs.top / Math.max(1, rs.height - vh)), cl((vh - rs.top) / vh));
      }
    }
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
        if (!still) { addEventListener('scroll', plane, { passive: true }); setInterval(plane, 400); }
        addEventListener('resize', function () { if (haus) haus.resize(); plane(); });
        if (still) setInterval(plane, 1000);
        plane();
      }, 300);
      return;
    }
    setTimeout(warte, 80);
  })();
})();
