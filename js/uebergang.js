/* ÜBERGANG „Auf den Punkt“ zwischen Grundstück und Inspiration (Runde 15, Export „ueberleitung-auf-den-punkt“ des Kunden).
   Sektion 400vh, Bühne sticky 100vh, Weiß. Unter einer weißen Fläche liegt das erste Haus (scale 1.16 → 1).
   In der Fläche ist „CONCEPT.“ ausgestanzt (SVG-Maske), durch die Buchstaben sieht man das Haus.
   p .02–.14  „Daraus entsteht dein“ steigt über dem Wort ein
   p .06–.32  „CONCEPT.“ sperrt sich per textLength auf die volle Satzbreite
   p .34–.46  „Wie das aussehen kann?“ steigt unter dem Wort ein
   p .56–.63  beide Zeilen blenden aus
   p .60–.95  Zoom in den Punkt, exponentiell, der Punkt wandert dabei in die Bildmitte. Am Ende füllt das Haus den Screen.
   Anders als im Export ist der Punkt beim Zoom ein Kreis (gleiche Lage und Größe wie das Zeichen): stark vergrößerte Schrift
   zeichnet Chrome nicht mehr, dann wurde der Screen kurz weiß. Die Buchstaben gehen weg, sobald sie links aus dem Bild sind,
   die Maske, sobald der Kreis den Screen deckt. Kein Gelb. Mit reduzierter Bewegung: Endzustand ohne Zoom, ohne Strecke.
   Runde 16 (Kundenwunsch „transition from black to white and from image back to black“): Sektion 500vh. Die Bühne kommt
   schwarz aus dem Grundstück (keine Kante), steht sie oben, blendet die Fläche zu Weiß (P 0–.1). Dann der Ablauf oben
   (P .1–.88). Am Ende blendet das Haus ins Schwarz (P .9–1), die Concepts schließen ohne Kante an.
   Runde 19 (Kundenwunsch „get through the point and see the section with the concepts, no more image“): kein Bild, keine
   Abblende. Durch die Buchstaben ist es Schwarz (Fläche data-p-back). Die Sektion endet 100vh früher, darum fahren die Concepts
   im letzten Bildschirm unter der Bühne ein; die schwarze Fläche reicht nur bis zu ihrer Oberkante. Ablauf: P 0–.08 Schwarz zu
   Weiß, P .08–.7 Zeilen und Wort, P .72–1 Zoom durch den Punkt, am Ende stehen die Concepts genau oben. */
import { $, clamp, seg, lerp, loop, reduce, prog, mix, css, hex, vhs } from './core.js';

const eo = t => 1 - Math.pow(1 - t, 3);
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let B = null, bm = null, lw = 0, lh = 0, lx = '';

export function initUebergang() {
  const sec = $('#k-uebergang');
  if (!sec || !$('[data-p-svg]', sec)) return;
  B = {
    sec, st: $('.punkt__st', sec), back: $('[data-p-back]', sec), svg: $('[data-p-svg]', sec), g: $('[data-p-g]', sec), word: $('[data-p-word]', sec),
    plate: $('[data-p-plate]', sec), dot: $('[data-p-dot]', sec), circ: $('[data-p-circle]', sec), meas: $('[data-p-meas]', sec), l1: $('[data-p-l1]', sec), l2: $('[data-p-l2]', sec)
  };
  /* Vorleser: eine Zeile „Daraus entsteht dein Concept.“, das Wort in der Maske ist nur Bild */
  B.l1.setAttribute('aria-label', `${B.l1.textContent.trim()} Concept.`);
  if (reduce) sec.classList.add('is-still');
  const again = () => { lw = 0; loop.poke(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
  addEventListener('load', again);
  loop.add({ tick });
}

/* Maße aus der Schrift: Wortgröße 80 % der Satzbreite (höchstens 46 % der Höhe), Lage des Punkts, Zeilen über und unter dem Wort.
   Runde 29 (Telefon, Chrome und Safari): gemessen an der Bühne, nicht am Fenster. Das Fenster wird beim Scrollen höher, wenn die
   Leiste des Browsers wegfährt; dann wurde mitten im Zoom neu gerechnet und der Punkt sprang. Die Bühne ist 100lvh hoch, deckt
   also immer den ganzen Screen und ändert ihre Höhe beim Scrollen nicht. */
function build() {
  const W = B.st.clientWidth || innerWidth, H = B.st.clientHeight || innerHeight, m = B.l1.offsetLeft || W / 12;
  const t = B.meas;
  t.removeAttribute('textLength'); t.setAttribute('font-size', 100);
  const w100 = t.getComputedTextLength() || 520, avail = W - 2 * m;
  const fs = Math.min(avail / w100 * 100 * .8, H * .46), nat = w100 * fs / 100;
  const cv = document.createElement('canvas').getContext('2d');
  cv.font = `300 ${fs}px ${getComputedStyle(t).fontFamily}`;
  const cap = cv.measureText('C').actualBoundingBoxAscent || fs * .7, dot = cv.measureText('.');
  const base = H * .5 + cap / 2;
  /* Runde 29 (Safari): kein textLength mehr. Safari sperrte das Wort anders, sobald die Gruppe beim Zoom eine Transformation bekam
     (das Wort wurde breiter, das C rutschte links aus dem Bild, der Punkt stand nicht mehr am Kreis). Jetzt bekommt jeder Buchstabe
     seine eigene Lage (x-Liste), die Sperrung rechnen wir selbst: gleich viel Raum zwischen allen Zeichen, wie lengthAdjust spacing. */
  t.setAttribute('font-size', fs); t.setAttribute('x', m); t.setAttribute('y', -9999);
  const n = t.getNumberOfChars ? t.getNumberOfChars() : 8, adv = [];
  for (let i = 0; i < n; i++) { let a = 0; try { a = t.getSubStringLength(i, 1); } catch (er) { a = 0; } adv.push(a || cv.measureText(t.textContent.charAt(i)).width); }
  const natW = adv.reduce((a, b) => a + b, 0) || nat;
  const dl = dot.actualBoundingBoxLeft || 0, dr = dot.actualBoundingBoxRight || fs * .1;
  const asc = dot.actualBoundingBoxAscent || fs * .1, desc = dot.actualBoundingBoxDescent || 0;
  const pw = (dl + dr) || fs * .1, ph = (asc + desc) || fs * .1;
  const w = B.word;
  w.setAttribute('font-size', fs); w.setAttribute('y', base); w.removeAttribute('textLength'); w.removeAttribute('lengthAdjust');
  bm = { m, adv, nat: natW, avail };
  /* Lage am Ende der Sperrung: Mitte des Punkts und rechte Kante des T */
  const xe = place(avail);
  const cx = xe[n - 1] + (dr - dl) / 2, tr = xe[n - 2] + adv[n - 2];
  lx = '';
  const cy = base - (asc - desc) / 2, r = Math.min(pw, ph) / 2;
  B.circ.setAttribute('cx', cx.toFixed(2)); B.circ.setAttribute('cy', cy.toFixed(2)); B.circ.setAttribute('r', r.toFixed(2));
  const gap = Math.max(16, H * .03);
  B.l1.style.top = (base - cap - gap - B.l1.offsetHeight) + 'px';
  B.l2.style.top = (base + fs * .14 + gap) + 'px';
  /* Um so viel endet die Sektion früher (CSS 100vh, am Telefon nicht immer innerHeight) */
  const mb = -parseFloat(getComputedStyle(B.sec).marginBottom) || 0;
  bm = { W, H, m, adv, nat: natW, avail, pc: [cx, cy], r, tr, mb, S: Math.hypot(W, H) / Math.min(pw, ph) * 1.2 };
}

/* Lage jedes Zeichens bei Gesamtbreite L: natürliche Vorschübe plus gleich viel Raum in jeder Lücke */
function place(L) {
  const { m, adv, nat } = bm, n = adv.length, gx = n > 1 ? (L - nat) / (n - 1) : 0, xs = [];
  let x = m;
  for (let i = 0; i < n; i++) { xs.push(x + i * gx); x += adv[i]; }
  return xs;
}

function tick() {
  if (!B) return;
  const sw = B.st.clientWidth, sh = B.st.clientHeight;
  const { p: pr, on, r: sr } = prog(B.sec, sh);
  if (!on) return;
  if (sw !== lw || sh !== lh) { lw = sw; lh = sh; build(); }
  /* Schwarz zu Weiß, dann Zeilen und Wort, dann der Zoom durch den Punkt */
  const wIn = reduce ? 1 : eio(seg(pr, 0, .08)), p = reduce ? .5 : seg(pr, .08, .7);
  const plate = css(mix([0, 0, 0], [255, 255, 255], wIn));
  B.plate.setAttribute('fill', plate);
  /* Schwarz hinter den Buchstaben, aber nur bis zur Oberkante der Concepts, die unter der Bühne einfahren */
  const stTop = reduce ? 0 : B.st.getBoundingClientRect().top;
  B.back.style.height = reduce ? '' : clamp(sr.bottom - bm.mb - stTop, 0, bm.H + 2).toFixed(1) + 'px';
  /* 2026-12-01: die Fläche nimmt die Farbe der Folgesektion an, so wie sie selbst einblendet (Sammlung: Schwarz zu Anthrazit
     nach ihrer Oberkante). Sonst steht im Punkt eine harte Kante zwischen Schwarz und Anthrazit. Bei schwarzer Folgesektion unverändert. */
  if (!reduce) {
    if (!B.nx) {
      const all = [...(globalThis.document || document).querySelectorAll('section[data-room]')], nx = all[all.indexOf(B.sec) + 1];
      if (nx) B.nx = hex(getComputedStyle(nx).getPropertyValue('--room-' + nx.dataset.room) || '#000000');
    }
    const vh = vhs(), bc = css(mix([0, 0, 0], B.nx || [0, 0, 0], clamp((vh - (sr.bottom - bm.mb)) / vh)));
    if (bc !== B.bc) { B.bc = bc; B.back.style.background = bc; }
  }
  const xs = place(lerp(bm.nat, bm.avail, eio(seg(p, .06, .4)))), last = xs.length - 1;
  const xw = xs.slice(0, last).map(v => v.toFixed(2)).join(' ');
  if (xw !== lx) { lx = xw; B.word.setAttribute('x', xw); B.dot.setAttribute('x', xs[last].toFixed(2)); }
  const r1 = eo(seg(p, .02, .16)), r2 = eo(seg(p, .42, .56)), out = reduce ? 0 : eo(seg(p, .84, .97));
  B.l1.style.opacity = (r1 * (1 - out)).toFixed(3); B.l1.style.transform = `translate3d(0,${((1 - r1) * 24 - out * 24).toFixed(1)}px,0)`;
  B.l2.style.opacity = (r2 * (1 - out)).toFixed(3); B.l2.style.transform = `translate3d(0,${((1 - r2) * 24 - out * 24).toFixed(1)}px,0)`;
  /* Zoom in den Punkt */
  const z = reduce ? 0 : eio(seg(pr, .72, 1)), s = Math.exp(Math.log(bm.S) * z), mv = eio(seg(z, 0, .5));
  const tx = lerp(bm.pc[0], bm.W / 2, mv), ty = lerp(bm.pc[1], bm.H / 2, mv);
  B.g.setAttribute('transform', z > 0 ? `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)}) translate(${(-bm.pc[0]).toFixed(2)} ${(-bm.pc[1]).toFixed(2)})` : '');
  /* Ab dem ersten Zoomschritt trägt der Kreis den Punkt, das Zeichen geht in der Fläche auf */
  const zoom = z > 0;
  B.dot.setAttribute('fill', zoom ? '#FFFFFF' : '#000000');
  B.circ.style.display = zoom ? '' : 'none';
  /* Buchstaben weg, sobald der letzte (T) links aus dem Bild ist; Maske weg, sobald der Kreis den ganzen Screen deckt */
  B.word.style.visibility = zoom && tx + (bm.tr - bm.pc[0]) * s < 0 ? 'hidden' : '';
  const far = Math.max(Math.hypot(tx, ty), Math.hypot(bm.W - tx, ty), Math.hypot(tx, bm.H - ty), Math.hypot(bm.W - tx, bm.H - ty));
  const covered = z >= 1 || bm.r * s > far + 2;
  B.svg.style.visibility = covered ? 'hidden' : '';
  /* Prototyp: Header dunkel, solange die weiße Fläche steht (in Framer regelt das der Differenz-Modus des Headers) */
  if (covered) delete B.st.dataset.inkBg; else B.st.dataset.inkBg = plate;
}
