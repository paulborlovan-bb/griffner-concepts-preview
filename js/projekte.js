// /projects neu gedacht (Paul, 10.12.2026): fünf ganze Seiten projekte-1 … 5.html (body data-v), je mit Scroll- und
// Statisch-Modus (?m=statisch; bei „weniger Bewegung“ immer statisch). Gleiche Inhalte wie live, ruhig und mit viel Luft.
// 1 Galerie · 2 Bühne · 3 Kapitel · 4 Zoom · 5 Archiv; Runde 2 (Paul mag 02 und 04): 6 Blende · 7 Raster · 8 Lamellen.
// Runde 3 (Vorlagen gemischt): 9 Monolith · 10 Wortbild · 11 Ruhe · 12 Horizont · 13 Studio. Runde 4: 14 Auswahl (Pauls Lieblingsteile), 15 + 16 Slider wie Minotti.
// Gestaltung css/projekte.css (auf css/dez.css).
import { HAEUSER, img as imgF } from '../data/dez-projekte.js';
import { KUNDENHAEUSER } from '../data/kundenhaeuser.js';
import { HERO, ZEILE, EXTRA, VISION, FLOATING, MEHR, BUILDING, BAUHERREN, KONTAKT } from '../data/projekte-seite.js';
import { BENTO_HAEUSER, BENTO } from '../data/projekte-bento.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const phone = () => matchMedia('(max-width:760px)').matches;
const STATIC = new URLSearchParams(location.search).get('m') === 'statisch' || reduce;
document.documentElement.dataset.m = STATIC ? 'statisch' : 'scroll';
const V = document.body.dataset.v;
const app = $('#app');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const barH = () => $('.vb')?.offsetHeight || 0;
const TICKS = []; let tRaf = 0;
const run = () => { tRaf = 0; TICKS.forEach((f) => f()); };
const onScroll = (f) => {
  if (!TICKS.length) { const q = () => { if (!tRaf) tRaf = requestAnimationFrame(run); }; addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); }
  TICKS.push(f); f();
};

// ---------- Daten ----------
// Kundenhäuser liegen lokal (assets/kh/…-s 800 px, -l 1600 px), alle anderen Bilder bei Framer
const LOK = (s) => s.startsWith('assets/');
const img = (s, w = 1024) => (LOK(s) ? `${s}-${w && w <= 1024 ? 's' : 'l'}.jpg` : imgF(s, w));
const KH = KUNDENHAEUSER.map((h, ki) => ({ ...h, ki, imgs: h.b.map(([s, w, hh], k) => ({ s, w, h: hh, alt: `${h.n}, Bild ${k + 1}` })) }));
const url = (p) => `https://griffner.com/projects/${p.slug}`;
const H = HAEUSER.map((p, i) => ({
  ...p, i,
  label: `${p.nr} / ${p.region}`,
  zeile: ZEILE[p.slug] || p.lead,
  extra: EXTRA[p.slug] || '',
  qm: (p.facts.find((f) => f[1] === 'm²' && /Wohnfläche|Ebene/.test(f[2])) || p.facts.find((f) => f[1] === 'm²'))?.[0] || '',
}));
const qmZahl = (p) => (p.qm ? parseFloat(p.qm.replace('.', '').replace(',', '.')) : -1);
const WALL = MEHR.bilder.map(([s, w, h], k) => ({ s, w, h, alt: `Weiteres Haus von GRIFFNER, Bild ${k + 1}` }));
const FHP = FLOATING.punkte.map(([t, s, w, h, alt]) => ({ t, s, w, h, alt }));
// Floating House: Vertragslogo (GRIFFNER + Studio F. A. Porsche) statt Textschild (Paul, 11.12.: „we need to use the right logo (contract agreement)“);
// oben steht die heutige GRIFFNER-Wortmarke von griffner.com statt der alten kleinen Schrift. Quelle: assets/fh-logo.svg, bei Framer hochgeladen.
const FHLOGO = 'https://framerusercontent.com/images/gCrDejcg7c2n3ULnSHxn2JpM.svg';
const fhLogo = () => `<img class="fhlogo" src="${FHLOGO}" width="301" height="119" alt="GRIFFNER Floating House, Design by Studio F. A. Porsche" draggable="false" decoding="async">`;
// Slider: das PNG-Logo der Seite /projects/floating-house (Paul, 11.12.: „use this logo, the svg are broken“), weiß, ohne Feld, oben mittig;
// hinter dem Porsche-Feld liegt Schwarz (CSS), damit die Schrift wie auf der schwarzen FH-Seite aussieht und kein Foto durchscheint
const FHLOGO_W = 'https://framerusercontent.com/images/pb9kZ3FHlr5Zbfv8NufSQ3rF1us.png';
const fhLogoW = () => `<img class="fhlogo fhlogo--w" src="${FHLOGO_W}?scale-down-to=1024" srcset="${FHLOGO_W}?scale-down-to=512 512w, ${FHLOGO_W}?scale-down-to=1024 1024w, ${FHLOGO_W} 2080w" sizes="(max-width:760px) 124px, 230px" width="208" height="65" alt="GRIFFNER Floating House, Design by Studio F. A. Porsche" draggable="false" decoding="async">`;

// Bild mit srcset; große Bilder bis 2048
const pic = (m, sizes, cls = '', eager = false) => {
  if (LOK(m.s)) return `<img${cls ? ` class="${cls}"` : ''} src="${m.s}-s.jpg" srcset="${m.s}-s.jpg 800w, ${m.s}-l.jpg 1600w" sizes="${sizes}" alt="${esc(m.alt)}"${eager ? '' : ' loading="lazy"'} decoding="async" width="${m.w}" height="${m.h}">`;
  const set = [512, 1024].concat(m.w >= 1300 ? [2048] : []).map((x) => `${img(m.s, x)} ${x}w`).join(', ');
  return `<img${cls ? ` class="${cls}"` : ''} src="${img(m.s, 1024)}" srcset="${set}" sizes="${sizes}" alt="${esc(m.alt)}"${eager ? '' : ' loading="lazy"'} decoding="async" width="${m.w}" height="${m.h}">`;
};

// ---------- Bildfenster (alle Bilder eines Projekts) ----------
const itemHaus = (p) => ({ name: p.name, label: p.label, text: p.zeile, extra: p.extra, href: url(p), imgs: p.img });
const itemBau = (b) => ({ name: b.name, label: `${b.kat} / ${b.region}`, text: b.txt, imgs: [b] });
const itemWand = () => ({ name: 'Weitere Häuser', label: MEHR.info, text: MEHR.txt, imgs: WALL });
const itemGal = (pi) => { const h = BENTO_HAEUSER[pi]; return { name: h.n, label: MEHR.info, text: '', imgs: h.b.map((m) => ({ s: m.s, alt: m.a })) }; };
const itemKunde = (ki) => ({ name: KH[ki].n, label: 'GRIFFNER Living / Kundenhaus', text: '', imgs: KH[ki].imgs });
const itemFH = () => ({ name: 'Floating House', label: H[0].label, text: FLOATING.txt, extra: H[0].extra, href: url(H[0]), imgs: FHP });
let lb, lbIt, lbI = 0, lbBack = null;
function lbBuild() {
  lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Projektbilder');
  lb.innerHTML = `<div class="lb__top"><span class="lb__t inf" data-lb-t></span><span class="lb__c inf" data-lb-c></span><button type="button" class="lb__x" data-lb-x aria-label="Schließen"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1l14 14M15 1L1 15" stroke="currentColor" stroke-width="1.2"/></svg></button></div>
  <div class="lb__st" data-lb-st><div class="lb__nav"><button type="button" class="ar" data-lb-d="-1" aria-label="Vorheriges Bild">←</button><button type="button" class="ar" data-lb-d="1" aria-label="Nächstes Bild">→</button></div></div>
  <div class="lb__th" data-lb-th></div>
  <aside class="lb__in"><p class="inf dim" data-lb-r style="margin:0"></p><h2 class="lb__n dsp" data-lb-n></h2><p class="lb__l" data-lb-l></p><p class="inf dim" data-lb-e style="margin:0"></p><a class="btn inf" data-lb-go target="_blank" rel="noopener">Project ansehen</a></aside>`;
  document.body.appendChild(lb);
  $('[data-lb-x]', lb).addEventListener('click', lbClose);
  $$('[data-lb-d]', lb).forEach((b) => b.addEventListener('click', () => lbShow(lbI + +b.dataset.lbD)));
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') lbClose();
    else if (e.key === 'ArrowRight') lbShow(lbI + 1);
    else if (e.key === 'ArrowLeft') lbShow(lbI - 1);
    else if (e.key === 'Tab') { const f = $$('button, a[href]', lb).filter((x) => x.offsetParent); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  let x0 = null; const st = $('[data-lb-st]', lb);
  st.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  st.addEventListener('touchend', (e) => { if (x0 == null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) lbShow(lbI + (d < 0 ? 1 : -1)); x0 = null; });
}
function lbOpen(it, i = 0) {
  if (!lb) lbBuild();
  lbIt = it; lbBack = document.activeElement;
  $('[data-lb-t]', lb).textContent = it.name;
  $('[data-lb-r]', lb).textContent = it.label || '';
  $('[data-lb-n]', lb).textContent = it.name;
  $('[data-lb-l]', lb).textContent = it.text || '';
  $('[data-lb-e]', lb).textContent = it.extra || '';
  const go = $('[data-lb-go]', lb); go.hidden = !it.href; if (it.href) go.href = it.href;
  const st = $('[data-lb-st]', lb); st.querySelectorAll('img').forEach((x) => x.remove());
  st.insertAdjacentHTML('afterbegin', it.imgs.map((m, k) => `<img src="${img(m.s, 2048)}" alt="${esc(m.alt)}" decoding="async"${k === i ? '' : ' loading="lazy"'} hidden>`).join(''));
  $('[data-lb-th]', lb).innerHTML = it.imgs.length > 1 ? it.imgs.map((m, k) => `<button type="button" data-k="${k}" aria-label="Bild ${k + 1}"><img src="${img(m.s, 512)}" alt="" loading="lazy"></button>`).join('') : '';
  $$('[data-lb-th] button', lb).forEach((b) => b.addEventListener('click', () => lbShow(+b.dataset.k)));
  $$('.lb__nav .ar', lb).forEach((b) => { b.hidden = it.imgs.length < 2; });
  document.documentElement.classList.add('is-lb'); lb.classList.add('is-open');
  lbShow(i, true); $('[data-lb-x]', lb).focus();
}
function lbShow(i, now) {
  const n = lbIt.imgs.length; lbI = (i + n) % n;
  $$('[data-lb-st] img', lb).forEach((x, k) => { const on = k === lbI; x.hidden = !on; x.classList.remove('is-on'); if (on) requestAnimationFrame(() => x.classList.add('is-on')); });
  [lbI + 1, lbI - 1].forEach((k) => { const m = lbIt.imgs[(k + n) % n]; if (m) new Image().src = img(m.s, 2048); });
  $('[data-lb-c]', lb).textContent = `${String(lbI + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  $$('[data-lb-th] button', lb).forEach((b, k) => { b.setAttribute('aria-current', String(k === lbI)); if (k === lbI) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: now || reduce ? 'auto' : 'smooth' }); });
}
function lbClose() { lb.classList.remove('is-open'); document.documentElement.classList.remove('is-lb'); lbBack?.focus?.(); }
// data-open="h3" (Haus), "b2" (Building), "w5" (Bildwand ab Bild 5), "fh2" (Floating House Punkt 2)
function bindOpen(root = document) {
  $$('[data-open]', root).forEach((a) => a.addEventListener('click', (e) => {
    if (a.closest('.is-drag')) return;
    e.preventDefault();
    const o = a.dataset.open, n = parseInt(o.replace(/\D/g, '') || '0', 10);
    if (o[0] === 'g') { const [pi, k] = o.slice(1).split('.').map(Number); lbOpen(itemGal(pi), k); return; }
    if (o[0] === 'k') { const [ki, k] = o.slice(1).split('.').map(Number); lbOpen(itemKunde(ki), k); return; }
    if (o[0] === 'h') lbOpen(itemHaus(H[n]), 0);
    else if (o[0] === 'b') lbOpen(itemBau(BUILDING.liste[n]), 0);
    else if (o[0] === 'w') lbOpen(itemWand(), n);
    else if (o.startsWith('fh')) lbOpen(itemFH(), n);
  }));
}

// ---------- gemeinsame Abschnitte ----------
const kopf = (info, h, txt = '', tag = 'h2') => `<div class="s__k"><p class="inf dim">${esc(info)}</p><${tag} class="s__h dsp">${esc(h)}</${tag}>${txt ? `<p class="s__p">${esc(txt)}</p>` : ''}</div>`;
const mehrLink = (p, txt = 'Project ansehen') => `<a class="lk inf" href="${url(p)}" data-open="h${p.i}">${txt}</a>`;

// Floating House: ein Bild, ein Satz, Besuch anfragen
const secFloating = (cls = 'on-weiss') => `<section class="s sfh ${cls}"><div class="wrap sfh__g">
  <a class="sfh__f" href="${url(H[0])}" data-open="fh5"><figure>${pic(FHP[5], '(max-width:760px) 100vw, 58vw')}</figure></a>
  <div class="sfh__t"><p class="inf dim">Floating House / Griffen / Kärnten / AT</p><h2 class="s__h dsp">${esc(FLOATING.h)}</h2><p class="s__p">${esc(FLOATING.txt)}</p>
    <div class="s__b"><a class="btn btn--g inf" href="https://griffner.com/visit">Besuch anfragen</a><a class="btn inf" href="${url(H[0])}" data-open="fh0">Alle Bilder</a></div></div>
</div></section>`;

// Weitere Häuser: sechs Bilder mit viel Luft, der Rest im Bildfenster
const secMehrRaster = (cls = 'on-weiss') => `<section class="s smr ${cls}"><div class="wrap">${kopf(MEHR.info, MEHR.h, MEHR.txt)}
  <div class="smr__g">${WALL.slice(0, 6).map((m, k) => `<a class="smr__it" href="#" data-open="w${k}"><figure>${pic(m, '(max-width:760px) 50vw, 30vw')}</figure></a>`).join('')}</div>
  <p class="smr__more"><a class="lk inf" href="#" data-open="w6">Alle ${WALL.length} Bilder ansehen</a></p></div></section>`;

// Weitere Häuser als Reihe zum Ziehen/Wischen (02, 06)
const secMehrReihe = (cls = 'on-schwarz') => `<section class="s v2m ${cls}"><div class="wrap">${kopf(MEHR.info, MEHR.h, MEHR.txt)}</div>
    <div class="v2m__row" tabindex="0" aria-label="Weitere Häuser, zum Blättern wischen">${WALL.map((m, k) => `<a class="v2m__it" href="#" data-open="w${k}" draggable="false"><figure>${pic(m, '(max-width:760px) 70vw, 28vw')}</figure></a>`).join('')}</div></section>`;

// Building: ruhige Zeilen ohne Bilder, Klick zeigt das Bild
const secBuilding = (cls = 'on-weiss') => `<section class="s sbu ${cls}"><div class="wrap">${kopf(BUILDING.info, BUILDING.h, BUILDING.txt)}
  <ul class="sbu__l">${BUILDING.liste.map((b, k) => `<li><a href="#" data-open="b${k}"><span class="inf dim">${esc(b.kat)} / ${esc(b.region)}</span><span class="dsp">${esc(b.name)}</span><span class="sbu__t">${esc(b.txt)}</span></a></li>`).join('')}</ul></div></section>`;

// Bauherren: nur Schrift
const secBauherren = (cls = 'on-weiss') => `<section class="s sbh ${cls}"><div class="wrap">
  <h2 class="sbh__h dsp"><span>${esc(BAUHERREN.h[0])}</span><span>${esc(BAUHERREN.h[1])}</span></h2>
  <ul class="sbh__l">${BAUHERREN.liste.map(([k, n]) => `<li><span class="inf dim">${esc(k)}</span><span>${esc(n)}</span></li>`).join('')}</ul>
  <p class="sbh__u dsp">${esc(BAUHERREN.und)} <span>${esc(BAUHERREN.du)}</span></p></div></section>`;

// Kontakt: wie live (gelbes Feld); in der Vorschau sendet es nichts
const formKontakt = () => `<form class="sko__f on-gelb" novalidate>${KONTAKT.felder.map(([l, a]) => `<label><span class="inf">${esc(l)}</span><input name="${a}" autocomplete="${a}" placeholder="${esc(l)}"></label>`).join('')}
    <label class="sko__w"><span class="inf">Nachricht</span><textarea rows="3" placeholder="Grundstück, Zeitplan, Fragen"></textarea></label>
    <button type="submit" class="btn inf sko__s">Anfrage senden</button><p class="sko__n inf" role="status" hidden>Vorschau: Hier sendet das echte Formular von griffner.com.</p></form>`;
const secKontakt = (cls = 'on-weiss') => `<section class="s sko ${cls}"><div class="wrap sko__g">
  <div><h2 class="s__h dsp">${esc(KONTAKT.h)}</h2><p class="s__p">${esc(KONTAKT.txt)}</p></div>
  ${formKontakt()}
</div></section>`;
const bindForm = () => $$('.sko__f').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); $('.sko__n', f).hidden = false; }));

// Eingeblendet beim Hereinscrollen (nur im Scroll-Modus)
function reveal(sel) {
  if (STATIC) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$(sel).forEach((el) => { el.classList.add('rv'); io.observe(el); });
}

// ---------- 1 Galerie ----------
// Hell und ruhig. Scroll: das Titelbild öffnet sich vom Rahmen zur vollen Breite. Häuser in zwei versetzten Spalten.
const card1 = (p) => `<a class="v1c${p.i ? '' : ' v1c--top'}" href="${url(p)}" data-open="h${p.i}" style="order:${p.i}">
  <figure class="v1c__f">${pic(p.img[0], p.i ? '(max-width:760px) 100vw, 40vw' : '(max-width:760px) 100vw, 92vw')}${fine ? pic(p.img[1], p.i ? '40vw' : '92vw', 'v1c__b') : ''}</figure>
  <p class="inf dim">${esc(p.label)}</p><h3 class="v1c__n dsp">${esc(p.name)}</h3><span class="lk inf">Project ansehen</span></a>`;
function v1() {
  app.innerHTML = `<section class="v1h on-schwarz"><div class="wrap v1h__t"><p class="inf dim">${esc(HERO.info)} / GRIFFNER</p><h1 class="v1h__h dsp"><span>Das hier ist</span><span>kein Rendering.</span></h1></div>
    <div class="v1h__run"><div class="v1h__pin"><figure class="v1h__f">${pic(HERO.bild, '100vw', '', true)}</figure></div></div></section>
  <section class="s v1i on-weiss"><div class="wrap v1i__g"><p class="v1i__z dsp">${HERO.zahl}</p><div><p class="inf">${esc(HERO.zahlTxt)}</p><p class="v1i__p">${esc(HERO.txt)}</p></div></div></section>
  <section class="s v1g on-weiss"><div class="wrap">${kopf('Projects / GRIFFNER Living', 'Kein Haus gleicht dem anderen.', 'Eine Auswahl aus über 10.000 Projekten. Jedes frei geplant, keines zweimal gebaut.')}
    ${card1(H[0])}<div class="v1g__cols">${[0, 1].map((c) => `<div>${H.slice(1).filter((_, k) => k % 2 === c).map(card1).join('')}</div>`).join('')}</div></div></section>
  ${secFloating('on-sand')}${secMehrRaster()}${secBuilding()}${secBauherren('on-schwarz')}${secKontakt()}`;
  reveal('.v1c, .smr__it');
  if (STATIC) return;
  const run = $('.v1h__run'), f = $('.v1h__f');
  onScroll(() => {
    const r = run.getBoundingClientRect(), len = Math.max(1, r.height - (innerHeight - barH()));
    f.style.setProperty('--q', clamp((barH() - r.top) / len).toFixed(4));
  });
}

// ---------- 2 Bühne ----------
// Schwarz, wie Kino. Scroll: „Deine Vision“, je ein Wort und ein Haus auf der ganzen Fläche. Danach alle Häuser als Liste mit Vorschau.
function v2() {
  const VS = VISION.map(([w, slug]) => ({ w, p: H.find((h) => h.slug === slug) }));
  app.innerHTML = `<section class="v2h on-schwarz"><figure class="v2h__f">${pic(HERO.bild, '100vw', '', true)}</figure>
    <div class="wrap v2h__t"><p class="inf">${esc(HERO.info)} / ${esc(HERO.zahl)} ${esc(HERO.zahlTxt)}</p><h1 class="v2h__h dsp">${esc(HERO.h)}</h1></div></section>
  <section class="v2v on-schwarz" aria-label="Deine Vision"><div class="v2v__pin">
    <div class="wrap v2v__t"><p class="inf dim">Deine Vision.</p><div class="v2v__w" aria-live="polite">${VS.map((v, k) => `<p class="dsp${k ? '' : ' is-on'}">${esc(v.w)}</p>`).join('')}</div>
      <div class="v2v__c">${VS.map((v, k) => `<p class="${k ? '' : 'is-on'}"><span class="inf dim">${esc(v.p.label)}</span><a class="lk inf" href="${url(v.p)}" data-open="h${v.p.i}">${esc(v.p.name)}</a></p>`).join('')}</div>
      <div class="v2v__bar" aria-hidden="true">${VS.map(() => '<i></i>').join('')}</div></div>
    <div class="v2v__ph">${VS.map((v, k) => `<figure class="${k ? '' : 'is-on'}">${pic(v.p.img[0], '(max-width:760px) 100vw, 60vw', '', k < 2)}</figure>`).join('')}</div>
  </div></section>
  <section class="s v2l on-schwarz"><div class="wrap">${kopf('Projects / GRIFFNER Living', 'Kein Haus gleicht dem anderen.', 'Eine Auswahl aus über 10.000 Projekten. Jedes frei geplant, keines zweimal gebaut.')}
    <div class="v2l__g"><ol class="v2l__l">${H.map((p) => `<li><a href="${url(p)}" data-open="h${p.i}" data-k="${p.i}"${p.i ? '' : ' class="is-on"'}><span class="inf dim">${esc(p.label)}</span><span class="dsp">${esc(p.name)}</span><img class="v2l__th" src="${img(p.img[0].s, 512)}" alt="" loading="lazy"></a></li>`).join('')}</ol>
    <div class="v2l__side" aria-hidden="true"><div class="v2l__pv">${H.map((p) => `<img src="${img(p.img[0].s, 1024)}" alt=""${p.i ? ' loading="lazy"' : ' class="is-on"'} decoding="async">`).join('')}</div><p class="v2l__z">${H.map((p) => `<span${p.i ? '' : ' class="is-on"'}>${esc(p.zeile)}</span>`).join('')}</p></div></div></div></section>
  <section class="s v2f on-schwarz"><div class="wrap">${kopf('Floating House / Griffen / Kärnten / AT', FLOATING.h, FLOATING.txt)}
    <div class="v2f__g"><div class="v2f__ph" aria-hidden="true">${FHP.map((m, k) => `<img src="${img(m.s, 1024)}" alt="" loading="lazy" decoding="async"${k ? '' : ' class="is-on"'}>`).join('')}</div>
    <ol class="v2f__l">${FHP.map((m, k) => `<li${k ? '' : ' class="is-on"'}><button type="button" data-k="${k}"><span class="inf">0${k + 1}</span><span>${esc(m.t)}</span></button></li>`).join('')}</ol></div>
    <div class="s__b"><a class="btn btn--g inf" href="https://griffner.com/visit">Besuch anfragen</a><a class="btn inf" href="${url(H[0])}" data-open="fh0">Alle Bilder</a></div></div></section>
  ${secMehrReihe()}
  ${secBuilding('on-schwarz')}${secBauherren('on-schwarz')}${secKontakt()}`;

  // Vision: Scroll schaltet Wort und Bild; statisch wird daraus ein ruhiges Raster (CSS)
  const sec = $('.v2v'), pin = $('.v2v__pin'), ws = $$('.v2v__w p'), cs = $$('.v2v__c p'), ph = $$('.v2v__ph figure'), bars = $$('.v2v__bar i');
  if (STATIC) {
    $('.v2v__pin').insertAdjacentHTML('afterend', `<div class="wrap">${kopf('Projects / Deine Vision', 'Klein. Groß. Weit. Hoch. Offen. Schwebend. Gebaut.')}</div><div class="wrap v2v__s">${VS.map((v) => `<a href="${url(v.p)}" data-open="h${v.p.i}"><figure>${pic(v.p.img[0], '(max-width:760px) 100vw, 45vw')}</figure><p class="dsp">${esc(v.w)}</p><span class="inf dim">${esc(v.p.name)}</span></a>`).join('')}</div>`);
  } else {
    let cur = 0;
    const go = (k) => { if (k === cur) return; cur = k; [ws, cs, ph].forEach((a) => a.forEach((x, n) => x.classList.toggle('is-on', n === k))); bars.forEach((b, n) => b.classList.toggle('is-on', n <= k)); const nx = ph[k + 1]?.querySelector('img'); if (nx) nx.loading = 'eager'; };
    bars[0].classList.add('is-on');
    onScroll(() => { const r = sec.getBoundingClientRect(); const len = Math.max(1, r.height - pin.offsetHeight); go(Math.min(VS.length - 1, Math.floor(clamp((barH() - r.top) / len) * VS.length))); });
  }

  // Liste: Hover (statisch) oder die Zeile in der Bildmitte (Scroll) zeigt ihr Bild und ihren Satz
  const rows = $$('.v2l__l a'), pv = $$('.v2l__pv img'), zs = $$('.v2l__z span');
  let on = 0;
  const show = (k) => { if (k === on) return; on = k; rows.forEach((r, n) => r.classList.toggle('is-on', n === k)); pv.forEach((x, n) => x.classList.toggle('is-on', n === k)); zs.forEach((x, n) => x.classList.toggle('is-on', n === k)); };
  if (fine) rows.forEach((r) => r.addEventListener('mouseenter', () => show(+r.dataset.k)));
  if (!STATIC) onScroll(() => { if (fine && $('.v2l__l:hover')) return; const mid = innerHeight * 0.5; let b = on, d = 1e9; rows.forEach((r, n) => { const x = r.getBoundingClientRect(); const m = Math.abs(x.top + x.height / 2 - mid); if (m < d) { d = m; b = n; } }); show(b); });

  // Floating House: Punkt wählen (Klick, Hover) oder im Scroll-Modus der Punkt in der Mitte
  const fl = $$('.v2f__l li'), fp = $$('.v2f__ph img');
  let fo = 0;
  const fshow = (k) => { if (k === fo) return; fo = k; fl.forEach((x, n) => x.classList.toggle('is-on', n === k)); fp.forEach((x, n) => x.classList.toggle('is-on', n === k)); };
  fl.forEach((li, k) => { const b = $('button', li); b.addEventListener('click', () => fshow(k)); if (fine) b.addEventListener('mouseenter', () => fshow(k)); });
  if (!STATIC) onScroll(() => { if (fine && $('.v2f__l:hover')) return; const mid = innerHeight * 0.55; let b = fo, d = 1e9; fl.forEach((x, n) => { const r = x.getBoundingClientRect(); const m = Math.abs(r.top + r.height / 2 - mid); if (m < d) { d = m; b = n; } }); fshow(b); });

  dragRow($('.v2m__row'));
}

// Reihe mit der Maus ziehen (Touch wischt von selbst)
function dragRow(row) {
  let down = null, moved = 0;
  row.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: row.scrollLeft }; moved = 0; });
  addEventListener('pointermove', (e) => { if (!down) return; const d = e.clientX - down.x; moved = Math.max(moved, Math.abs(d)); if (moved > 6) row.classList.add('is-drag'); row.scrollLeft = down.s - d; });
  addEventListener('pointerup', () => { if (!down) return; down = null; setTimeout(() => row.classList.remove('is-drag'), 0); });
}

// ---------- 3 Kapitel ----------
// Sand und Weiß, wie ein Buch. Jedes Haus ein Kapitel: Text links (im Scroll-Modus klebt er), drei Bilder rechts.
function v3() {
  const quer = (p) => p.img.map((m, k) => ({ m, k })).filter(({ m, k }) => k > 0 && m.w / m.h > 1.3 && m.w / m.h < 1.8).slice(0, 2);
  app.innerHTML = `<section class="v3h on-sand"><div class="wrap v3h__g">
      <div><p class="inf dim">${esc(HERO.info)} / GRIFFNER</p><h1 class="v3h__h dsp">${esc(HERO.h)}</h1></div>
      <div class="v3h__r"><p class="s__p">${esc(HERO.txt)}</p><ol class="v3h__i" aria-label="Kapitel">${H.map((p) => `<li><a href="#k-${p.slug}"><span class="inf dim">${esc(p.nr)}</span><span>${esc(p.name)}</span></a></li>`).join('')}</ol></div>
    </div><figure class="v3h__f">${pic(HERO.bild, '100vw', '', true)}</figure></section>
  <div class="v3k">${H.map((p) => { const q = quer(p); return `<section class="v3c on-weiss" id="k-${p.slug}" aria-label="${esc(p.name)}"><div class="wrap v3c__g">
      <div class="v3c__t"><div class="v3c__st"><p class="inf dim">${esc(p.label)}</p><h2 class="v3c__n dsp">${esc(p.name)}</h2><p class="v3c__z">${esc(p.zeile)}</p>${p.extra ? `<p class="inf dim v3c__e">${esc(p.extra)}</p>` : ''}
        <div class="v3c__b"><a class="lk inf" href="${url(p)}" target="_blank" rel="noopener">Project ansehen</a><a class="lk inf" href="${url(p)}" data-open="h${p.i}">Alle ${p.img.length} Bilder</a>${p.i ? '' : '<a class="lk inf" href="https://griffner.com/visit">Es steht in Griffen. Komm vorbei.</a>'}</div></div></div>
      <div class="v3c__ph"><a class="v3c__a" href="${url(p)}" data-open="h${p.i}"><figure>${pic(p.img[0], '(max-width:760px) 100vw, 62vw')}</figure></a>
        <div class="v3c__2">${q.map(({ m, k }) => `<a href="${url(p)}" data-open="h${p.i}" data-k="${k}"><figure>${pic(m, '(max-width:760px) 50vw, 30vw')}</figure></a>`).join('')}</div></div>
    </div></section>`; }).join('')}</div>
  <nav class="v3n inf" aria-label="Kapitel"><span data-n>FH</span> / ${String(H.length).padStart(2, '0')}</nav>
  ${secMehrRaster('on-sand')}${secBuilding()}${secBauherren('on-schwarz')}${secKontakt()}`;
  // Klick auf ein kleines Bild öffnet das Bildfenster bei genau diesem Bild
  $$('.v3c__2 a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); lbOpen(itemHaus(H[+a.dataset.open.slice(1)]), +a.dataset.k); }, true));
  reveal('.v3c__ph figure');
  if (STATIC) return;
  const cs = $$('.v3c'), n = $('[data-n]'), nav = $('.v3n');
  onScroll(() => {
    const mid = innerHeight * 0.5; let k = -1;
    cs.forEach((c, i) => { const r = c.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) k = i; });
    nav.classList.toggle('is-on', k >= 0); if (k >= 0) n.textContent = H[k].nr;
  });
}

// ---------- 4 Zoom ----------
// Scroll: eine Collage aus neun Häusern, das mittlere Bild wächst auf die ganze Fläche, dann der Titel. Danach eine klare Liste.
const COL = [ // Lage in % der Bühne (links, oben, Breite) um die Mitte
  [4, 8, 17], [27, 2, 14], [70, 4, 15], [86, 26, 12], [2, 46, 13], [79, 60, 17], [8, 76, 15], [33, 80, 13], [58, 84, 12],
];
const COL_M = [[4, 6, 40], [52, 10, 44], [-6, 26, 30], [72, 28, 34], [2, 66, 36], [60, 68, 42], [20, 84, 34], [70, 88, 30]];
function v4() {
  const um = H.filter((p) => p.i).slice(0, 8), P = phone() ? COL_M : COL;
  app.innerHTML = `<section class="v4z on-schwarz"><div class="v4z__pin">
      <div class="v4z__c">${um.map((p, k) => `<figure style="left:${P[k][0]}%;top:${P[k][1]}%;width:${P[k][2]}%">${pic(p.img[0], '20vw', '', true)}</figure>`).join('')}
        <figure class="v4z__m">${pic(HERO.bild, '(max-width:760px) 300vw, 104vw', '', true)}</figure></div>
      <p class="v4z__k inf">${esc(HERO.info)} / GRIFFNER</p>
      <div class="wrap v4z__t"><p class="inf">${esc(HERO.zahl)} ${esc(HERO.zahlTxt)}</p><h1 class="v4z__h dsp">${esc(HERO.h)}</h1></div>
    </div></section>
  <section class="s v4l on-weiss"><div class="wrap">${kopf('Projects / GRIFFNER Living', 'Kein Haus gleicht dem anderen.', HERO.txt)}
    <div class="v4l__tg inf" role="group" aria-label="Ansicht"><button type="button" aria-pressed="true" data-t="liste">Liste</button><button type="button" aria-pressed="false" data-t="raster">Raster</button></div>
    <ol class="v4l__l">${H.map((p) => `<li><a href="${url(p)}" data-open="h${p.i}"><span class="inf dim v4l__nr">${esc(p.nr)}</span><figure>${pic(p.img[0], '(max-width:760px) 40vw, 30vw')}</figure><span class="v4l__n dsp">${esc(p.name)}</span><span class="v4l__r">${esc(p.region)}</span><span class="v4l__go" aria-hidden="true">→</span></a></li>`).join('')}</ol></div></section>
  ${secFloating('on-sand')}
  <section class="s v4m on-weiss"><div class="wrap">${kopf(MEHR.info, MEHR.h, MEHR.txt)}
    <div class="v4m__c">${[0, 1, 2].map((c) => `<div class="v4m__col" data-c="${c}">${WALL.filter((_, k) => k % 3 === c).slice(0, 4).map((m) => { const k = WALL.indexOf(m); return `<a href="#" data-open="w${k}"><figure>${pic(m, '(max-width:760px) 50vw, 30vw')}</figure></a>`; }).join('')}</div>`).join('')}</div>
    <p class="smr__more"><a class="lk inf" href="#" data-open="w0">Alle ${WALL.length} Bilder ansehen</a></p></div></section>
  ${secBuilding()}${secBauherren('on-schwarz')}${secKontakt()}`;
  $$('.v4l__tg button').forEach((b) => b.addEventListener('click', () => { $$('.v4l__tg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); $('.v4l').classList.toggle('is-raster', b.dataset.t === 'raster'); }));
  reveal('.v4l__l li');
  if (STATIC) return;
  // Collage: die ganze Bühne wächst um ihre Mitte, bis das mittlere Bild den Bildschirm füllt
  const sec = $('.v4z'), pin = $('.v4z__pin'), c = $('.v4z__c'), m = $('.v4z__m'), t = $('.v4z__t'), kl = $('.v4z__k');
  onScroll(() => {
    const r = sec.getBoundingClientRect(), len = Math.max(1, r.height - pin.offsetHeight), p = clamp((barH() - r.top) / len);
    const k = Math.max(pin.offsetWidth / m.offsetWidth, pin.offsetHeight / m.offsetHeight) * 1.02;
    const e = 1 - Math.pow(1 - clamp(p / 0.8), 3);
    c.style.transform = `scale(${(1 + (k - 1) * e).toFixed(4)})`;
    const o = clamp((p - 0.62) / 0.25); t.style.opacity = o.toFixed(3); kl.style.opacity = (0.7 * (1 - o)).toFixed(3);
  });
  // Bildwand: drei Spalten laufen verschieden schnell
  const cols = $$('.v4m__col'), wall = $('.v4m__c');
  if (!phone()) onScroll(() => { const r = wall.getBoundingClientRect(); const q = (innerHeight - r.top) / (innerHeight + r.height) - 0.5; cols.forEach((col, i) => { col.style.transform = `translate3d(0,${(q * [-60, 80, -20][i]).toFixed(1)}px,0)`; }); });
}

// ---------- 5 Archiv ----------
// Zum Suchen: oben drei Reiter (Häuser, Building, Bilder), sortieren und umschalten. Scroll: Leiste klebt, Zahl zählt hoch.
function v5() {
  app.innerHTML = `<section class="v5h on-weiss"><div class="wrap v5h__g"><div><p class="inf dim">${esc(HERO.info)} / GRIFFNER</p><h1 class="v5h__h dsp">${esc(HERO.h)}</h1></div>
    <div class="v5h__z"><p class="dsp" data-zahl>${esc(HERO.zahl)}</p><p class="inf">${esc(HERO.zahlTxt)}</p></div></div></section>
  <div class="v5x"><div class="v5t on-weiss"><div class="wrap v5t__g">
    <div class="v5t__tabs" role="tablist" aria-label="Bereiche">${[['haeuser', 'Häuser', H.length], ['building', 'Building', BUILDING.liste.length], ['bilder', 'Bilder', WALL.length]].map(([k, l, n], i) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${!i}" data-t="${k}" class="inf">${l} <sup>${n}</sup></button>`).join('')}</div>
    <div class="v5t__o inf" data-nur="haeuser"><span class="dim">Sortieren</span>${[['nr', 'Nummer'], ['qm', 'Fläche'], ['name', 'Name']].map(([k, l], i) => `<button type="button" aria-pressed="${!i}" data-s="${k}">${l}</button>`).join('')}<span class="dim v5t__sep">Ansicht</span>${[['raster', 'Raster'], ['liste', 'Liste']].map(([k, l], i) => `<button type="button" aria-pressed="${!i}" data-a="${k}">${l}</button>`).join('')}</div>
  </div></div>
  <section class="s v5p on-weiss"><div class="wrap">
    <div id="p-haeuser" role="tabpanel" aria-labelledby="t-haeuser"><div class="v5g">${H.map((p) => `<a class="v5c" href="${url(p)}" data-open="h${p.i}" data-h="${p.i}">
      <figure>${pic(p.img[0], '(max-width:760px) 100vw, 30vw')}</figure>
      <span class="inf dim v5c__l">${esc(p.label)}</span><span class="v5c__n dsp">${esc(p.name)}</span><span class="v5c__q">${p.qm ? `${esc(p.qm)} m² Wohnfläche` : esc((p.facts.find((f) => /Ebenen|Wohnetagen/.test(f[1])) || p.facts[0])?.slice(0, 2).join(' ') || '')}</span></a>`).join('')}</div></div>
    <div id="p-building" role="tabpanel" aria-labelledby="t-building" hidden><div class="v5g">${BUILDING.liste.map((b, k) => `<a class="v5c" href="#" data-open="b${k}"><figure>${pic(b, '(max-width:760px) 100vw, 30vw')}</figure><span class="inf dim v5c__l">${esc(b.kat)} / ${esc(b.region)}</span><span class="v5c__n dsp">${esc(b.name)}</span></a>`).join('')}</div></div>
    <div id="p-bilder" role="tabpanel" aria-labelledby="t-bilder" hidden><div class="v5w">${WALL.map((m, k) => `<a href="#" data-open="w${k}"><figure>${pic(m, '(max-width:760px) 50vw, 24vw')}</figure></a>`).join('')}</div></div>
  </div></section></div>
  ${secFloating('on-sand')}${secBauherren('on-schwarz')}${secKontakt()}`;
  const tabs = $$('.v5t__tabs button'), opt = $('.v5t__o');
  tabs.forEach((t) => t.addEventListener('click', () => { tabs.forEach((x) => x.setAttribute('aria-selected', String(x === t))); ['haeuser', 'building', 'bilder'].forEach((k) => { $('#p-' + k).hidden = k !== t.dataset.t; }); opt.style.visibility = t.dataset.t === 'haeuser' ? '' : 'hidden'; }));
  const grid = $('#p-haeuser .v5g'), cards = $$('.v5c', grid);
  $$('[data-s]', opt).forEach((b) => b.addEventListener('click', () => {
    $$('[data-s]', opt).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const s = b.dataset.s, by = { nr: (p) => p.i, qm: (p) => -qmZahl(p), name: (p) => p.name };
    [...cards].sort((a, c) => { const x = by[s](H[+a.dataset.h]), y = by[s](H[+c.dataset.h]); return x < y ? -1 : x > y ? 1 : 0; }).forEach((c) => grid.appendChild(c));
  }));
  $$('[data-a]', opt).forEach((b) => b.addEventListener('click', () => { $$('[data-a]', opt).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); $('.v5p').classList.toggle('is-liste', b.dataset.a === 'liste'); }));
  reveal('.v5c');
  if (STATIC) return;
  $('.v5t').classList.add('is-stick');
  // Zahl zählt hoch, sobald sie im Bild ist
  const z = $('[data-zahl]');
  new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now(); const f = (t) => { const q = clamp((t - t0) / 1400); z.textContent = Math.round(10000 * (1 - Math.pow(1 - q, 3))).toLocaleString('de-DE'); if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: 0.6 }).observe(z);
}

// ---------- 6 Blende ----------
// Schwarz. Scroll: ein schmaler Spalt öffnet sich zum ganzen Bild und schiebt die beiden Titelzeilen auseinander.
// Danach die Häuser als große Namen; das Haus in der Bildmitte liegt groß und dunkel hinter der Liste.
function v6() {
  app.innerHTML = `<section class="v6h on-schwarz"><div class="v6h__pin">
      <figure class="v6h__f">${pic(HERO.bild, '100vw', '', true)}</figure>
      <p class="v6h__k inf">${esc(HERO.info)} / ${esc(HERO.zahl)} ${esc(HERO.zahlTxt)}</p>
      <h1 class="v6h__h dsp"><span class="v6h__a">Das hier ist</span> <span class="v6h__b">kein Rendering.</span></h1>
    </div></section>
  <section class="v6s on-schwarz">
    <div class="v6s__bg" aria-hidden="true">${H.map((p) => `<img src="${img(p.img[0].s, 1024)}" srcset="${img(p.img[0].s, 1024)} 1024w, ${img(p.img[0].s, 2048)} 2048w" sizes="100vw" alt="" loading="lazy" decoding="async">`).join('')}</div>
    <div class="s wrap v6s__in">${kopf('Projects / GRIFFNER Living', 'Kein Haus gleicht dem anderen.', HERO.txt)}
      <ol class="v6s__l">${H.map((p) => `<li><a href="${url(p)}" data-open="h${p.i}" data-k="${p.i}"><span class="inf v6s__nr">${esc(p.nr)}</span><figure class="v6s__th">${pic(p.img[0], '(max-width:760px) 30vw, 18vw')}</figure><span class="v6s__n dsp">${esc(p.name)}</span><span class="v6s__r inf">${esc(p.region)}</span><span class="v6s__go" aria-hidden="true">→</span></a></li>`).join('')}</ol></div>
  </section>
  ${secFloating('on-schwarz')}${secMehrReihe()}${secBuilding('on-schwarz')}${secBauherren('on-schwarz')}${secKontakt()}`;
  dragRow($('.v2m__row'));

  // Titel: wie weit die Zeilen auseinandergehen (bis knapp an Ober- und Unterkante)
  const sec = $('.v6h'), pin = $('.v6h__pin'), a = $('.v6h__a'), b = $('.v6h__b');
  const lay = () => { const h = pin.offsetHeight; pin.style.setProperty('--d', `${Math.max(0, h / 2 - Math.max(a.offsetHeight, b.offsetHeight) - h * 0.07).toFixed(0)}px`); };
  lay(); addEventListener('resize', lay); document.fonts?.ready.then(lay);
  if (STATIC) return;
  onScroll(() => { const r = sec.getBoundingClientRect(), len = Math.max(1, r.height - pin.offsetHeight); pin.style.setProperty('--q', clamp((barH() - r.top) / len / 0.85).toFixed(4)); });

  // Liste: die Zeile in der Bildmitte (oder unter der Maus) zeigt ihr Haus dahinter
  const S = $('.v6s'), rows = $$('.v6s__l a'), bgs = $$('.v6s__bg img');
  let on = -2;
  const show = (k) => { if (k === on) return; on = k; rows.forEach((r, n) => r.classList.toggle('is-on', n === k)); bgs.forEach((x, n) => x.classList.toggle('is-on', n === k)); S.classList.toggle('is-bg', k >= 0); if (bgs[k + 1]) bgs[k + 1].loading = 'eager'; };
  if (fine) rows.forEach((r) => r.addEventListener('mouseenter', () => show(+r.dataset.k)));
  onScroll(() => { if (fine && $('.v6s__l:hover')) return; const mid = innerHeight * 0.5; let k = -1, d = 1e9; rows.forEach((r, n) => { const x = r.getBoundingClientRect(); const m = Math.abs(x.top + x.height / 2 - mid); if (m < d) { d = m; k = n; } }); show(d < innerHeight * 0.3 ? k : -1); });
}

// ---------- 7 Raster ----------
// Scroll: neun Bilder als ruhiges Raster, das mittlere wächst auf die ganze Fläche. Danach jedes Haus einzeln auf dem
// ganzen Bildschirm, mit Zähler und Leiste (Klick springt zum Haus).
function v7() {
  const um = H.filter((p) => p.i).slice(0, 8);
  const cells = [...um.slice(0, 4), null, ...um.slice(4)];
  app.innerHTML = `<section class="v7z on-schwarz"><div class="v7z__pin">
      <div class="v7z__g">${cells.map((p) => (p ? `<figure>${pic(p.img[0], '(max-width:760px) 34vw, 32vw', '', true)}</figure>` : `<figure class="v7z__m">${pic(HERO.bild, '100vw', '', true)}</figure>`)).join('')}</div>
      <p class="v7z__k inf">${esc(HERO.info)} / GRIFFNER</p>
      <div class="wrap v7z__t"><p class="inf">${esc(HERO.zahl)} ${esc(HERO.zahlTxt)}</p><h1 class="v7z__h dsp">${esc(HERO.h)}</h1></div>
    </div></section>
  <section class="s on-schwarz v7i"><div class="wrap">${kopf('Projects / GRIFFNER Living', 'Kein Haus gleicht dem anderen.', HERO.txt)}</div></section>
  <section class="v7b on-schwarz" aria-label="Häuser"><div class="v7b__pin">
      <div class="v7b__ph">${H.map((p, k) => `<figure${k ? '' : ' class="is-on"'}>${pic(p.img[0], '100vw', '', k < 2)}</figure>`).join('')}</div>
      <p class="v7b__c inf"><span data-c>01</span> / ${String(H.length).padStart(2, '0')}</p>
      <div class="wrap v7b__t">
        <div class="v7b__n" aria-live="polite">${H.map((p, k) => `<div class="v7b__it${k ? '' : ' is-on'}"><p class="inf">${esc(p.label)}</p><h2 class="v7b__h dsp">${esc(p.name)}</h2>
          <div class="v7b__a"><a class="lk inf" href="${url(p)}" target="_blank" rel="noopener">Project ansehen</a><a class="lk inf" href="${url(p)}" data-open="h${p.i}">Alle ${p.img.length} Bilder</a></div></div>`).join('')}</div>
        <div class="v7b__bar">${H.map((p, k) => `<button type="button" data-k="${k}" aria-label="${esc(p.name)}"${k ? '' : ' class="is-on"'}><i></i></button>`).join('')}</div>
      </div>
    </div></section>
  ${secFloating('on-sand')}${secMehrRaster()}${secBuilding()}${secBauherren('on-schwarz')}${secKontakt()}`;

  const bs = $('.v7b'), bp = $('.v7b__pin');
  if (STATIC) {
    bp.insertAdjacentHTML('afterend', `<div class="wrap v7b__s">${H.map((p) => `<a href="${url(p)}" data-open="h${p.i}"><figure>${pic(p.img[0], '(max-width:760px) 100vw, 45vw')}</figure><p class="inf dim">${esc(p.label)}</p><p class="dsp">${esc(p.name)}</p></a>`).join('')}</div>`);
    reveal('.v7b__s a');
    return;
  }
  // Raster: wächst um seine Mitte, bis das mittlere Bild den Bildschirm füllt
  const zs = $('.v7z'), zp = $('.v7z__pin'), g = $('.v7z__g'), m = $('.v7z__m'), t = $('.v7z__t'), kl = $('.v7z__k');
  onScroll(() => {
    const r = zs.getBoundingClientRect(), len = Math.max(1, r.height - zp.offsetHeight), p = clamp((barH() - r.top) / len);
    const k = Math.max(zp.offsetWidth / m.offsetWidth, zp.offsetHeight / m.offsetHeight) * 1.02;
    const e = 1 - Math.pow(1 - clamp(p / 0.8), 3);
    g.style.transform = `scale(${(1 + (k - 1) * e).toFixed(4)})`;
    const o = clamp((p - 0.62) / 0.25); t.style.opacity = o.toFixed(3); kl.style.opacity = (0.7 * (1 - clamp(p / 0.2))).toFixed(3);
  });
  // Häuser: Scroll schaltet Bild, Name und Zähler; die Leiste springt
  const ph = $$('.v7b__ph figure'), its = $$('.v7b__it'), bars = $$('.v7b__bar button'), c = $('[data-c]');
  let cur = 0;
  const go = (k) => { if (k === cur) return; cur = k; ph.forEach((x, n) => x.classList.toggle('is-on', n === k)); its.forEach((x, n) => x.classList.toggle('is-on', n === k)); bars.forEach((x, n) => x.classList.toggle('is-on', n <= k)); c.textContent = String(k + 1).padStart(2, '0'); const nx = ph[k + 1]?.querySelector('img'); if (nx) nx.loading = 'eager'; };
  const len = () => Math.max(1, bs.offsetHeight - bp.offsetHeight);
  onScroll(() => { const r = bs.getBoundingClientRect(); go(Math.min(H.length - 1, Math.floor(clamp((barH() - r.top) / len()) * H.length))); });
  bars.forEach((b) => b.addEventListener('click', () => { const top = bs.getBoundingClientRect().top + scrollY - barH(); scrollTo({ top: top + ((+b.dataset.k + 0.5) / H.length) * len(), behavior: reduce ? 'auto' : 'smooth' }); }));
}

// ---------- 8 Lamellen ----------
// Alle Häuser nebeneinander als schmale Streifen. Scroll: einer nach dem anderen öffnet sich (Telefon: übereinander).
// Statisch: Maus oder Klick öffnet. Klick auf das offene Haus zeigt alle Bilder. Dazu „Deine Vision“ als Wortzeile.
function v8() {
  const VS = VISION.map(([w, slug]) => ({ w, p: H.find((h) => h.slug === slug) }));
  app.innerHTML = `<section class="v8h on-schwarz"><div class="wrap v8h__g"><div><p class="inf dim">${esc(HERO.info)} / GRIFFNER</p><h1 class="v8h__h dsp">${esc(HERO.h)}</h1></div><p class="s__p">${esc(HERO.txt)}</p></div></section>
  <section class="v8l on-schwarz" aria-label="Häuser"><div class="v8l__pin"><div class="v8l__g">${H.map((p, k) => `<a class="v8l__it${k ? '' : ' is-on'}" href="${url(p)}" data-k="${k}" aria-label="${esc(p.name)}, ${esc(p.region)}">
      <figure>${pic(p.img[0], '(max-width:760px) 100vw, 66vw', '', k < 3)}</figure>
      <span class="v8l__nr inf" aria-hidden="true">${esc(p.nr)}</span><span class="v8l__v inf" aria-hidden="true">${esc(p.name)}</span>
      <span class="v8l__t" aria-hidden="true"><span class="inf">${esc(p.label)}</span><span class="v8l__n dsp">${esc(p.name)}</span><span class="lk inf">Alle ${p.img.length} Bilder</span></span></a>`).join('')}</div></div></section>
  <section class="s v8v on-weiss"><div class="wrap"><p class="inf dim">Deine Vision.</p>
    <p class="v8v__w dsp">${VS.map((v) => `<a href="${url(v.p)}" data-open="h${v.p.i}" title="${esc(v.p.name)}">${esc(v.w)}</a>`).join(' ')}</p>
    <p class="s__p v8v__p">Sieben Wörter, sieben Häuser. Ein Klick zeigt das Haus dazu.</p></div></section>
  ${secFloating('on-sand')}${secMehrRaster()}${secBuilding()}${secBauherren('on-schwarz')}${secKontakt()}`;

  const sec = $('.v8l'), pin = $('.v8l__pin'), its = $$('.v8l__it');
  let cur = 0;
  const go = (k) => { if (k === cur) return; cur = k; its.forEach((x, n) => x.classList.toggle('is-on', n === k)); its.slice(k, k + 2).forEach((x) => { const i = $('img', x); if (i) i.loading = 'eager'; }); };
  const len = () => Math.max(1, sec.offsetHeight - pin.offsetHeight);
  const jump = (k) => { const top = sec.getBoundingClientRect().top + scrollY - barH(); scrollTo({ top: top + ((k + 0.5) / H.length) * len(), behavior: reduce ? 'auto' : 'smooth' }); };
  its.forEach((a, k) => {
    a.addEventListener('click', (e) => { e.preventDefault(); if (k === cur) lbOpen(itemHaus(H[k]), 0); else if (STATIC) go(k); else jump(k); });
    a.addEventListener('focus', () => { if (STATIC) go(k); else if (k !== cur) jump(k); });
    if (fine && STATIC) a.addEventListener('mouseenter', () => go(k));
  });
  if (STATIC) return;
  onScroll(() => { const r = sec.getBoundingClientRect(); go(Math.min(H.length - 1, Math.floor(clamp((barH() - r.top) / len()) * H.length))); });
  // Vision: die Wörter leuchten nacheinander auf, während die Zeile durch die Bildmitte läuft
  const vw = $('.v8v__w'), ws = $$('a', vw);
  onScroll(() => { const r = vw.getBoundingClientRect(); const q = clamp((innerHeight * 0.78 - r.top) / (r.height + innerHeight * 0.3)); ws.forEach((w, n) => w.classList.toggle('is-on', q * ws.length > n + 0.15)); });
}

// ---------- Runde 3 (Paul, 10.12.: Vorlagen SILVA, vela armon, LUMIN, Haven, Aera, STUDIO 8 mischen, nah an griffner.com) ----------
const by = (slug) => H.find((h) => h.slug === slug);
// kleines Bild mitten im Satz (vela armon, Haven); im Scroll-Modus wächst es auf, sobald die Zeile im Bild ist
const ii = (m) => `<span class="ii" aria-hidden="true"><img src="${img(m.s, 512)}" alt="" loading="lazy" decoding="async"></span>`;
function growInline(sel) {
  if (STATIC) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); $$('.ii', e.target).forEach((x, k) => setTimeout(() => x.classList.add('is-in'), 160 * k)); }), { rootMargin: '0px 0px -18% 0px' });
  $$(sel).forEach((el) => { el.classList.add('ii-wait'); io.observe(el); });
}
// Reihe mit Pfeilen, Linie und Zähler; Maus zieht, Touch wischt
function rowCtl(row, root, opt = {}) {
  const prev = $('[data-p]', root), next = $('[data-n]', root), fill = $('[data-f]', root), cnt = $('[data-c]', root), dots = $$('[data-dot]', root);
  const n = row.children.length;
  const step = () => { const a = row.children[0], b = row.children[1]; return a && b ? b.getBoundingClientRect().left - a.getBoundingClientRect().left : 300; };
  const toK = opt.toK || ((k) => row.scrollTo({ left: clamp(k, 0, n - 1) * step(), behavior: reduce ? 'auto' : 'smooth' }));
  const at = () => Math.round(row.scrollLeft / step());
  prev?.addEventListener('click', () => toK(Math.max(0, at() - 1))); next?.addEventListener('click', () => toK(Math.min(n - 1, at() + 1)));
  dots.forEach((d) => d.addEventListener('click', () => toK(+d.dataset.dot)));
  if (opt.toK) row.addEventListener('focusin', (e) => { const it = e.target.closest('.rw > *'); if (it) toK([...row.children].indexOf(it)); });
  const upd = () => {
    const max = row.scrollWidth - row.clientWidth, x = row.scrollLeft, q = max > 0 ? x / max : 0;
    const k = x > max - 4 ? n - 1 : Math.min(n - 1, Math.round(x / step()));
    if (fill) fill.style.transform = `scaleX(${(1 / n + (1 - 1 / n) * q).toFixed(3)})`;
    if (prev) prev.disabled = x < 4; if (next) next.disabled = x > max - 4;
    if (cnt) cnt.textContent = `${String(k + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === k)));
  };
  row.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  if (!opt.noDrag) dragRow(row);
  return { step, n };
}
// Bild im Satz wächst mit dem Scrollen (nicht mit der Zeit), eines nach dem anderen
function growScroll(sel) {
  if (STATIC) return;
  const L = $$(sel).map((el) => ({ el, ii: $$('.ii', el), last: -1 }));
  L.forEach((o) => o.el.classList.add('ii-s'));
  onScroll(() => {
    const vh = innerHeight;
    L.forEach((o) => {
      const r = o.el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
      const q = Math.round(clamp((vh * 0.94 - r.top) / (vh * 0.45)) * 200) / 200; if (q === o.last) return; o.last = q;
      const n = o.ii.length, st = n > 1 ? 0.5 / n : 0, den = 1 - (n - 1) * st;
      o.ii.forEach((x, k) => x.style.setProperty('--g', clamp((q - k * st) / den).toFixed(3)));
    });
  });
}
// Riesenwort steigt beim Scrollen aus seiner Linie
function riseWord(el) {
  if (STATIC) return;
  const sp = el.firstElementChild;
  onScroll(() => { const r = el.getBoundingClientRect(); const q = clamp((innerHeight * 0.98 - r.top) / (innerHeight * 0.55)); sp.style.transform = `translate3d(0,${((1 - (1 - Math.pow(1 - q, 3))) * 68).toFixed(2)}%,0)`; });
}
// Reihe hängt am Scrollen: die Seite steht kurz, die Reihe fährt seitwärts (09)
function pinRow(sec, row, run, pin, f = 0.75) {
  const max = () => row.scrollWidth - row.clientWidth;
  const size = () => { run.style.height = `${Math.round(max() * f + pin.offsetHeight)}px`; };
  size(); addEventListener('resize', size); document.fonts?.ready.then(size);
  const span = () => Math.max(1, run.offsetHeight - pin.offsetHeight);
  const top = () => run.getBoundingClientRect().top + scrollY - barH();
  let ctl;
  const toK = (k) => { const q = clamp((k * ctl.step()) / max()); scrollTo({ top: top() + q * span(), behavior: reduce ? 'auto' : 'smooth' }); };
  ctl = rowCtl(row, sec, { noDrag: true, toK });
  onScroll(() => { const q = clamp((barH() - run.getBoundingClientRect().top) / span()); row.scrollLeft = q * max(); });
}
const ctl = (extra = '') => `<div class="ctl"><div class="ctl__ar"><button type="button" class="ar" data-p aria-label="Zurück">←</button><button type="button" class="ar" data-n aria-label="Weiter">→</button></div>${extra}</div>`;
// Zahl zählt beim Hereinscrollen hoch (nur Scroll-Modus)
function countUp(sel) {
  if (STATIC) return;
  $$(sel).forEach((z) => {
    const ziel = parseFloat(z.dataset.z), dez = z.dataset.z.includes('.') ? 0 : 0, suf = z.dataset.suf || '';
    z.textContent = '0' + suf;
    new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now(); const f = (t) => { const q = clamp((t - t0) / 1500); z.textContent = Math.round(ziel * (1 - Math.pow(1 - q, 3))).toLocaleString('de-DE', { maximumFractionDigits: dez }) + suf; if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: 0.6 }).observe(z);
  });
}
// Riesenwort genau auf die Breite setzen
function fitWord(el, pad = 0) {
  const f = () => { const sp = el.firstElementChild; el.style.fontSize = '100px'; const w = sp.getBoundingClientRect().width; el.style.fontSize = `${(100 * (el.clientWidth - pad) / w).toFixed(2)}px`; };
  f(); addEventListener('resize', f); document.fonts?.ready.then(f);
}

// ---------- 9 Monolith (SILVA) ----------
// Schwarz. Oben Titel links und ein Bildfenster rechts, das durch die Häuser läuft. Dann GRIFFNER riesig über dem Bild,
// ein Satz, der beim Scrollen Wort für Wort hell wird, und alle Häuser als Reihe mit Pfeilen.
function v9() {
  const W = HERO.txt.split(' ');
  app.innerHTML = `<section class="v9h on-schwarz"><div class="wrap">
    <div class="v9h__top inf"><span class="dim">${esc(HERO.info)} / GRIFFNER</span><span>${esc(HERO.zahl)} ${esc(HERO.zahlTxt)}</span><span class="dim">Gefertigt in Griffen</span></div>
    <div class="v9h__g">
      <div class="v9h__t"><h1 class="v9h__h dsp">${esc(HERO.h)}</h1><p class="s__p">Keines gleicht dem anderen, und jedes wurde in Griffen gefertigt.</p><a class="lk inf" href="#haeuser">Alle Häuser ansehen</a></div>
      <div class="v9h__k"><a class="v9h__ph" href="${url(H[0])}" data-open="h0">${H.map((p, k) => `<figure${k ? '' : ' class="is-on"'}>${pic(p.img[0], '(max-width:760px) 100vw, 56vw', '', k < 2)}</figure>`).join('')}</a>
        <div class="v9h__cap"><div><p class="inf dim" data-sl-l>${esc(H[0].label)}</p><p class="v9h__n dsp" data-sl-n>${esc(H[0].name)}</p></div>
          <div class="v9h__ar"><button type="button" class="ar" data-sl-d="-1" aria-label="Vorheriges Haus">←</button><button type="button" class="ar" data-sl-d="1" aria-label="Nächstes Haus">→</button></div></div></div>
    </div>
    <div class="v9h__bar">${H.map((p, k) => `<button type="button" data-sl-k="${k}" aria-label="${esc(p.name)}"${k ? '' : ' class="is-on"'}><i></i></button>`).join('')}</div>
  </div></section>
  <section class="v9w on-schwarz" aria-hidden="true"><p class="v9w__w dsp"><span>GRIFFNER</span></p><figure class="v9w__f">${pic(HERO.bild, '100vw')}</figure></section>
  <section class="s v9s on-schwarz"><div class="wrap v9s__g"><p class="inf dim">Projects / Über uns</p><p class="v9s__t dsp">${W.map((w, k) => `<span${k < 5 ? ' class="is-a"' : ''}>${esc(w)}</span>`).join(' ')}</p></div></section>
  <section class="s v9c on-schwarz" id="haeuser"><div class="wrap">${kopf('Projects / GRIFFNER Living', 'Kein Haus gleicht dem anderen.', 'Eine Auswahl aus über 10.000 Projekten. Jedes frei geplant, keines zweimal gebaut.')}</div>
    <div class="v9c__run"><div class="v9c__pin"><div class="v9c__row rw" tabindex="0" aria-label="Häuser, zum Blättern wischen">${H.map((p) => `<a class="v9c__it" href="${url(p)}" data-open="h${p.i}" draggable="false"><figure>${pic(p.img[0], '(max-width:760px) 82vw, 36vw')}</figure><p class="inf dim">${esc(p.label)}</p><p class="v9c__n dsp">${esc(p.name)}</p><p class="v9c__z">${esc(p.zeile)}</p></a>`).join('')}</div>
    <div class="wrap">${ctl('<span class="ctl__ln"><i data-f></i></span><span class="inf ctl__c" data-c>01 / 09</span>')}</div></div></div></section>
  ${secFloating('on-schwarz')}${secMehrRaster('on-schwarz')}${secBuilding('on-schwarz')}${secBauherren('on-schwarz')}${secKontakt('on-schwarz')}`;
  // Scroll: die Häuser-Reihe hängt am Scrollen; Statisch: Pfeile und Ziehen
  if (STATIC) rowCtl($('.v9c__row'), $('.v9c')); else pinRow($('.v9c'), $('.v9c__row'), $('.v9c__run'), $('.v9c__pin'));
  fitWord($('.v9w__w'));

  // Bildfenster: Pfeile und Leiste; im Scroll-Modus läuft es alle 5 Sekunden weiter (Pause bei Maus oder Fokus)
  const ph = $$('.v9h__ph figure'), segs = $$('.v9h__bar button'), lk = $('.v9h__ph'), K = $('.v9h__k');
  let cur = 0, tm = 0;
  const show = (k) => {
    cur = (k + H.length) % H.length; const p = H[cur];
    ph.forEach((x, n) => x.classList.toggle('is-on', n === cur)); segs.forEach((x, n) => { x.classList.toggle('is-on', n === cur); x.classList.toggle('is-done', n < cur); });
    $('[data-sl-l]').textContent = p.label; $('[data-sl-n]').textContent = p.name; lk.href = url(p); lk.dataset.open = `h${p.i}`;
    const nx = ph[(cur + 1) % H.length].querySelector('img'); if (nx) nx.loading = 'eager';
    if (!STATIC) { clearTimeout(tm); tm = setTimeout(() => { if (!K.matches(':hover, :focus-within')) show(cur + 1); else show(cur); }, 5000); }
  };
  $$('[data-sl-d]').forEach((b) => b.addEventListener('click', () => show(cur + +b.dataset.slD)));
  segs.forEach((b) => b.addEventListener('click', () => show(+b.dataset.slK)));
  lk.addEventListener('click', () => clearTimeout(tm));
  if (!STATIC) { $('.v9h').classList.add('is-auto'); show(0); }
  if (STATIC) return;
  // GRIFFNER über dem Bild: Bild und Wort laufen gegeneinander
  const hs = $('.v9h'), hk = $('.v9h__ph');
  onScroll(() => { const q = clamp(-hs.getBoundingClientRect().top / hs.offsetHeight); hk.style.transform = `scale(${(1 + q * 0.08).toFixed(4)})`; });
  const ws = $('.v9w'), wi = $('.v9w__f img'), ww = $('.v9w__w');
  onScroll(() => { const r = ws.getBoundingClientRect(); const q = clamp((innerHeight - r.top) / (innerHeight + r.height)); wi.style.transform = `translate3d(0,${((q - 0.5) * -10).toFixed(2)}%,0) scale(1.14)`; ww.style.transform = `translate3d(0,${((q - 0.5) * 70).toFixed(1)}px,0)`; });
  // Satz: Wort für Wort hell
  const sp = $$('.v9s__t span'), st = $('.v9s__t');
  onScroll(() => { const r = st.getBoundingClientRect(); const q = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)); const n = Math.round(q * sp.length); sp.forEach((x, k) => x.classList.toggle('is-on', k < n)); });
}

// ---------- 10 Wortbild (vela armon) ----------
// Hell. Großes Bild im Rahmen mit GRIFFNER / PROJECTS darüber und zwei Zahlen-Kästen. 10.000 riesig und angeschnitten.
// Ein Satz mit kleinen Bildern zwischen den Wörtern, die Häuser als große Namen mit Bild. Floating House mit sechs Karten.
function v10() {
  const fhBig = H[0].img.find((m) => m.w >= 1600 && m.s !== HERO.bild.s) || H[0].img[0];
  app.innerHTML = `<section class="v10h on-schwarz"><div class="v10h__f on-schwarz">
      <figure>${pic(HERO.bild, '100vw', '', true)}</figure>
      <p class="v10h__w dsp" aria-hidden="true"><span>GRIFFNER</span><span>Projects</span></p>
      <div class="v10h__t"><p class="inf">${esc(HERO.info)} / GRIFFNER</p><h1 class="v10h__h dsp">${esc(HERO.h)}</h1></div>
      <ul class="v10h__z">${[['Seit', '1950'], ['Bis auf', '1.966 m']].map(([a, b]) => `<li><span class="inf">${a}</span><span class="dsp">${b}</span></li>`).join('')}</ul>
    </div></section>
  <section class="v10a on-schwarz"><p class="v10a__w dsp" aria-hidden="true"><span>10.000</span></p><div class="wrap v10a__l inf dim"><span>Projekte</span><span>seit 1950</span></div></section>
  <section class="s v10t on-schwarz"><div class="wrap">
    <p class="v10t__p dsp"><span class="dim">Jedes Haus frei geplant, keines zweimal gebaut.</span> Am See ${ii(by('grundlsee').img[0])} und am Hang ${ii(by('hang').img[0])}, auf 1.966 Metern ${ii(BUILDING.liste[0])} und mitten in der Stadt ${ii(by('wien').img[0])}.</p>
    <div class="v10t__s"><p>Einfamilienhäuser, Wohnbauten, Büros und Berghütten.</p><p>Keines gleicht dem anderen, und jedes wurde in Griffen gefertigt.</p></div></div></section>
  <section class="s v10l on-schwarz"><div class="wrap">${kopf('Projects / GRIFFNER Living', 'Kein Haus gleicht dem anderen.')}
    <ol class="v10l__l">${H.map((p) => `<li><a href="${url(p)}" data-open="h${p.i}"><span class="inf dim">${esc(p.nr)}</span><span class="v10l__n dsp">${esc(p.name)} ${ii(p.img[0])}</span><span class="v10l__r inf dim">${esc(p.region)}</span></a></li>`).join('')}</ol></div></section>
  <section class="v10f on-schwarz"><figure class="v10f__f">${pic(fhBig, '100vw')}</figure>
    <div class="wrap v10f__g"><div class="v10f__t"><p class="inf">Floating House / Griffen / Kärnten / AT</p><h2 class="s__h dsp">${esc(FLOATING.h)}</h2>
      <div class="s__b"><a class="btn btn--g inf" href="https://griffner.com/visit">Besuch anfragen</a><a class="btn inf" href="${url(H[0])}" data-open="fh0">Alle Bilder</a></div></div>
      <ol class="v10f__c">${FHP.map((m, k) => `<li class="on-schwarz"><span class="inf">0${k + 1}</span><p>${esc(m.t)}</p></li>`).join('')}</ol></div></section>
  ${secMehrRaster('on-schwarz')}${secBuilding('on-schwarz')}${secBauherren('on-schwarz')}${secKontakt('on-schwarz')}`;
  fitWord($('.v10a__w'));
  growScroll('.v10t__p, .v10l__l li');
  if (STATIC) return;
  riseWord($('.v10a__w'));
  const sec = $('.v10h'), w = $$('.v10h__w span'), im = $('.v10h__f img');
  onScroll(() => { const q = clamp(-sec.getBoundingClientRect().top / innerHeight); w[0].style.transform = `translate3d(${(-q * 9).toFixed(2)}vw,0,0)`; w[1].style.transform = `translate3d(${(q * 9).toFixed(2)}vw,0,0)`; im.style.transform = `scale(${(1 + q * 0.08).toFixed(4)})`; });
  // Floating House: Bild wird ruhiger, die sechs Karten kommen in drei Tempi an ihren Platz
  const fs = $('.v10f'), fi = $('.v10f__f img'), fc = $$('.v10f__c li');
  onScroll(() => { const r = fs.getBoundingClientRect(); const q = clamp((innerHeight - r.top) / (innerHeight * 0.95)); const e = 1 - Math.pow(1 - q, 3);
    fi.style.transform = `scale(${(1.12 - 0.12 * e).toFixed(4)})`;
    fc.forEach((c, k) => { const z = clamp(e * 1.25 - (k % 3) * 0.12); c.style.transform = `translate3d(0,${((1 - z) * (90 + 70 * (k % 3))).toFixed(1)}px,0)`; c.style.opacity = (0.15 + 0.85 * z).toFixed(3); }); });
}

// ---------- 11 Ruhe (LUMIN) ----------
// Weiß und still. Titel klein oben, das Bild darunter wird beim Scrollen ruhiger. Drei Zahlen neben einem Bild,
// die Häuser als großer Bildwechsler mit Pfeilen und Punkten, die weiteren Häuser als Reihe mit einem großen Bild vorn.
function v11() {
  app.innerHTML = `<section class="v11h on-schwarz"><div class="wrap v11h__top"><h1 class="v11h__h dsp">${esc(HERO.h)}</h1><p class="s__p">${esc(HERO.txt)}</p></div>
    <figure class="v11h__f">${pic(HERO.bild, '100vw', '', true)}</figure></section>
  <section class="s v11z on-schwarz"><div class="v11z__g"><figure class="v11z__f">${pic(by('grundlsee').img[0], '(max-width:760px) 100vw, 46vw')}</figure>
    <div class="v11z__t"><p class="inf dim">GRIFFNER / in Zahlen</p><h2 class="s__h dsp">Am See und am Hang.</h2><p class="s__p">Einfamilienhäuser, Wohnbauten, Büros und Berghütten. Keines gleicht dem anderen, und jedes wurde in Griffen gefertigt.</p>
      <ul class="v11z__n">${[['10000', '', 'Projekte'], ['1950', '', 'Seit'], ['1966', ' m', 'Schutzhaus Koralpe']].map(([z, suf, l], k) => `<li><span class="dsp"${k === 1 ? '' : ` data-z="${z}" data-suf="${suf}"`}>${Number(z).toLocaleString('de-DE', { useGrouping: k !== 1 })}${suf}</span><span class="inf dim">${l}</span></li>`).join('')}</ul></div></div></section>
  <section class="s v11s on-schwarz"><div class="wrap">${kopf('Projects / GRIFFNER Living', 'Kein Haus gleicht dem anderen.', 'Eine Auswahl aus über 10.000 Projekten. Jedes frei geplant, keines zweimal gebaut.')}</div>
    <div class="v11s__row rw" tabindex="0" aria-label="Häuser, zum Blättern wischen">${H.map((p) => `<a class="v11s__it" href="${url(p)}" data-open="h${p.i}" draggable="false"><figure>${pic(p.img[0], '(max-width:760px) 88vw, 64vw')}</figure><div class="v11s__c"><p class="inf dim">${esc(p.label)}</p><p class="v11s__n dsp">${esc(p.name)}</p><p class="v11s__z">${esc(p.zeile)}</p></div></a>`).join('')}</div>
    <div class="wrap">${ctl(`<div class="ctl__dots">${H.map((p, k) => `<button type="button" data-dot="${k}" aria-label="${esc(p.name)}"><i></i></button>`).join('')}</div>`)}</div></section>
  ${secFloating('on-schwarz')}
  <section class="s v11m on-schwarz"><div class="wrap">${kopf(MEHR.info, MEHR.h, MEHR.txt)}</div>
    <div class="v11m__row rw" tabindex="0" aria-label="Weitere Häuser, zum Blättern wischen">${WALL.slice(0, 12).map((m, k) => `<a class="v11m__it${k % 4 === 0 ? ' is-g' : ''}" href="#" data-open="w${k}" draggable="false"><figure>${pic(m, '(max-width:760px) 60vw, 24vw')}</figure></a>`).join('')}</div>
    <div class="wrap">${ctl(`<span class="ctl__ln"><i data-f></i></span><a class="lk inf" href="#" data-open="w12">Alle ${WALL.length} Bilder ansehen</a>`)}</div></section>
  ${secBuilding('on-schwarz')}${secBauherren('on-schwarz')}${secKontakt('on-schwarz')}`;
  rowCtl($('.v11s__row'), $('.v11s')); const mr = rowCtl($('.v11m__row'), $('.v11m'), STATIC ? {} : { noDrag: true });
  if (STATIC) return;
  const f = $('.v11h__f'), fi = $('.v11h__f img');
  onScroll(() => { const r = f.getBoundingClientRect(); const q = clamp((innerHeight - r.top) / (innerHeight + r.height * 0.5)); fi.style.transform = `scale(${(1.16 - 0.16 * q).toFixed(4)})`; });
  // Zahlen zählen mit dem Scrollen hoch, das Bild daneben öffnet sich mit
  const zs = $('.v11z__g'), zf = $('.v11z__f'), zn = $$('.v11z__n [data-z]').map((z) => ({ z, ziel: +z.dataset.z, suf: z.dataset.suf || '' }));
  onScroll(() => { const r = zs.getBoundingClientRect(); const q = clamp((innerHeight * 0.95 - r.top) / (innerHeight * 0.6)); const e = 1 - Math.pow(1 - q, 3);
    zf.style.clipPath = `inset(0 ${((1 - e) * 100).toFixed(2)}% 0 0)`;
    zn.forEach(({ z, ziel, suf }) => { z.textContent = Math.round(ziel * e).toLocaleString('de-DE') + suf; }); });
  // Weitere Häuser: die Reihe fährt beim Vorbeiscrollen seitwärts
  const ms = $('.v11m'), mrow = $('.v11m__row');
  onScroll(() => { const r = ms.getBoundingClientRect(); const q = clamp((innerHeight * 0.9 - r.top) / (r.height + innerHeight * 0.3)); mrow.scrollLeft = q * (mrow.scrollWidth - mrow.clientWidth); });
}

// ---------- 12 Horizont (Haven + Aera) ----------
// Weiß, mittig. Titel mittig über dem Bild, dann ein Satz mit Bild im Satz und zwei Knöpfen, „Alle Häuser 09“ als ruhiges Raster,
// Floating House mit zwei versetzten Bildern, am Ende Kontakt über einem Bild.
function v12() {
  app.innerHTML = `<section class="v12h on-schwarz"><figure class="v12h__f">${pic(HERO.bild, '100vw', '', true)}</figure>
    <div class="wrap v12h__t"><p class="inf">${esc(HERO.zahl)} ${esc(HERO.zahlTxt)}</p><h1 class="v12h__h dsp">${esc(HERO.h)}</h1></div></section>
  <section class="s v12a on-schwarz"><div class="wrap v12a__c"><h2 class="v12a__h dsp">Kein Haus gleicht ${ii(by('waldviertel').img[0])} dem anderen.</h2><p class="s__p">${esc(HERO.txt)}</p>
    <div class="s__b"><a class="btn btn--g inf" href="https://griffner.com/visit">Besuch anfragen</a><a class="btn inf" href="#alle">Alle Häuser</a></div></div></section>
  <section class="s v12g on-schwarz" id="alle"><div class="wrap"><div class="v12g__k"><h2 class="v12g__h dsp">Alle Häuser<sup class="inf">${String(H.length).padStart(2, '0')}</sup></h2><p class="s__p">Eine Auswahl aus über 10.000 Projekten. Jedes frei geplant, keines zweimal gebaut.</p></div>
    <div class="v12g__g">${H.map((p) => `<a class="v12g__it" href="${url(p)}" data-open="h${p.i}"><figure>${pic(p.img[0], '(max-width:760px) 100vw, 30vw')}</figure><span class="inf dim">${esc(p.label)}</span><span class="v12g__n dsp">${esc(p.name)}</span></a>`).join('')}</div></div></section>
  <section class="s v12f on-schwarz"><div class="wrap v12f__g">
    <a class="v12f__a" href="${url(H[0])}" data-open="h0"><figure>${pic(H[0].img[2], '(max-width:760px) 60vw, 24vw')}</figure><span class="v12f__l inf">Design by Studio F. A. Porsche</span></a>
    <div class="v12f__c"><p class="inf dim">Floating House / Griffen / Kärnten / AT</p><h2 class="s__h dsp">${esc(FLOATING.h)}</h2><p class="s__p">${esc(FLOATING.txt)}</p>
      <div class="s__b"><a class="btn btn--g inf" href="https://griffner.com/visit">Besuch anfragen</a><a class="btn inf" href="${url(H[0])}" data-open="fh0">Alle Bilder</a></div></div>
    <a class="v12f__b" href="${url(H[0])}" data-open="h0"><figure>${pic(H[0].img[3], '(max-width:760px) 70vw, 28vw')}</figure><span class="v12f__l inf">Gefertigt in Griffen</span></a>
  </div></section>
  ${secMehrRaster('on-schwarz')}${secBuilding('on-schwarz')}${secBauherren('on-schwarz')}
  <section class="v12k on-schwarz"><figure class="v12k__f">${pic(by('grundlsee').img[0], '100vw')}</figure><div class="wrap v12k__g">
    <div class="v12k__t"><h2 class="s__h dsp">${esc(KONTAKT.h)}</h2><p class="s__p">${esc(KONTAKT.txt)}</p></div>${formKontakt()}</div></section>`;
  growScroll('.v12a__h');
  if (STATIC) return;
  // Alle Häuser: die mittlere Spalte läuft langsamer; Kontakt: Bild läuft gegen
  const gs = $('.v12g__g'), mid = $$('.v12g__it').filter((_, k) => k % 3 === 1), ks = $('.v12k'), ki = $('.v12k__f img'), wide = matchMedia('(min-width:861px)');
  onScroll(() => {
    const r = gs.getBoundingClientRect(), q = clamp((innerHeight - r.top) / (innerHeight + r.height));
    mid.forEach((x) => { x.style.transform = wide.matches ? `translate3d(0,${((0.5 - q) * 220).toFixed(1)}px,0)` : ''; });
    const kr = ks.getBoundingClientRect(), kq = clamp((innerHeight - kr.top) / (innerHeight + kr.height));
    ki.style.transform = `translate3d(0,${((kq - 0.5) * -12).toFixed(2)}%,0) scale(1.16)`;
  });
  const h = $('.v12h'), t = $('.v12h__t'), im = $('.v12h__f img'), fa = $('.v12f__a'), fb = $('.v12f__b');
  onScroll(() => {
    const q = clamp(-h.getBoundingClientRect().top / h.offsetHeight);
    t.style.transform = `translate3d(0,${(-q * 120).toFixed(1)}px,0)`; t.style.opacity = (1 - q * 0.9).toFixed(3); im.style.transform = `scale(${(1.08 - 0.08 * q).toFixed(4)})`;
    const r = $('.v12f').getBoundingClientRect(), z = clamp((innerHeight - r.top) / (innerHeight + r.height)) - 0.5;
    fa.style.transform = `translate3d(0,${(z * -80).toFixed(1)}px,0)`; fb.style.transform = `translate3d(0,${(z * 80).toFixed(1)}px,0)`;
  });
}

// ---------- 13 Studio (STUDIO 8 + Aera) ----------
// Weiß. Oben geteilt: links Titel, kleines Bild und Link, rechts das große Bild mit drei Zahlen. Danach alle Häuser im Wechsel
// links und rechts; im Scroll-Modus wischt jedes Bild beim Hereinkommen auf. „Mehr.“ riesig und angeschnitten.
function v13() {
  app.innerHTML = `<section class="v13h on-schwarz"><div class="v13h__run"><div class="v13h__g">
      <div class="v13h__t"><p class="inf dim">${esc(HERO.info)} / GRIFFNER</p><h1 class="v13h__h dsp">${esc(HERO.h)}</h1>
        <div class="v13h__s"><a class="lk inf" href="#auswahl">Häuser ansehen</a><a class="v13h__sm" href="${url(H[0])}" data-open="h0"><figure>${pic(H[0].img[2], '(max-width:760px) 40vw, 16vw')}</figure></a></div></div>
      <div class="v13h__r on-schwarz"><figure class="v13h__f">${pic(HERO.bild, '(max-width:760px) 100vw, 60vw', '', true)}</figure>
        <ul class="v13h__z">${[['10.000', 'Projekte'], ['1950', 'Seit'], ['1.966 m', 'Schutzhaus Koralpe']].map(([z, l]) => `<li><span class="dsp">${z}</span><span class="inf">${l}</span></li>`).join('')}</ul></div>
    </div></div></section>
  <section class="s v13z on-schwarz" id="auswahl"><div class="wrap">${kopf('Projects / GRIFFNER Living', 'Kein Haus gleicht dem anderen.', HERO.txt)}
    <div class="v13z__l">${H.map((p, k) => `<article class="v13z__r${k % 2 ? ' is-r' : ''}"><a class="v13z__f" href="${url(p)}" data-open="h${p.i}"><figure>${pic(p.img[0], '(max-width:760px) 100vw, 46vw')}</figure></a>
      <div class="v13z__t"><p class="inf dim">${esc(p.label)}</p><h3 class="v13z__n dsp">${esc(p.name)}</h3><p class="v13z__p">${esc(p.zeile)}</p><a class="lk inf" href="${url(p)}" target="_blank" rel="noopener">Project ansehen</a></div></article>`).join('')}</div></div></section>
  ${secFloating('on-schwarz')}
  <section class="v13m on-schwarz"><p class="v10a__w dsp" aria-hidden="true"><span>Mehr.</span></p></section>
  ${secMehrRaster('on-schwarz').replace('class="s smr on-schwarz"', 'class="s smr on-schwarz v13mr"')}${secBuilding('on-schwarz')}${secBauherren('on-schwarz')}${secKontakt('on-schwarz')}`;
  fitWord($('.v13m .v10a__w'));
  if (STATIC) return;
  riseWord($('.v13m .v10a__w'));
  // Oben (breite Fenster): die Seite steht kurz, das Bild schiebt sich über die ganze Breite
  const run = $('.v13h__run'), g = $('.v13h__g'), wide = matchMedia('(min-width:861px)');
  onScroll(() => { const sp = Math.max(1, run.offsetHeight - g.offsetHeight); const q = wide.matches ? clamp((barH() - run.getBoundingClientRect().top) / sp) : 0; const e = q * q * (3 - 2 * q); g.style.setProperty('--q', e.toFixed(4)); });
  // Bilder wischen auf (Seite je nach Zeile)
  const rs = $$('.v13z__r');
  onScroll(() => { rs.forEach((r) => { const b = r.getBoundingClientRect(); const q = clamp((innerHeight - b.top) / (innerHeight * 0.55)); r.style.setProperty('--w', (1 - q).toFixed(4)); }); });
}

// ---------- 14 Auswahl (Paul, 10.12.: seine Lieblingsteile aus 01 und 12, dazu Teile der Live-Seite) ----------
// Titel aus 01 (Bild öffnet sich vom Rahmen zur vollen Breite), Satz mit Bild aus 12, „Alle Häuser“ aus 12 mit großem
// Floating House, Floating House wie im Bild aus 12 plus die sechs Details der Live-Seite als Reihe, Galerie wie live
// (Bento je Haus) mit „Mehr laden“, Building als kompakte Liste mit kleinen Bildern, Bauherren aus 12, Kontakt wie live.
// Galerie: Felder je Haus wie live (ProjekteBento.tsx), jedes zweite Haus gespiegelt, Hochformate in hohe Felder
function slots(pi, all) {
  const ims = all.slice(0, 8);
  const S = (BENTO[ims.length] || BENTO[1]).map((x) => [...x]);
  if (pi % 2) S.forEach((x) => { x[0] = 6 - x[0] - x[2]; });
  const free = S.map((_, k) => k), put = [];
  const take = (...tests) => { for (const t of tests) { const j = free.findIndex((k) => t(S[k])); if (j >= 0) return free.splice(j, 1)[0]; } return free.shift(); };
  ims.forEach((m, k) => { if (m.r < 1) put[take((x) => x[3] > x[2], (x) => x[2] === 1 && x[3] === 1)] = k; });
  ims.forEach((m, k) => { if (m.r >= 1) put[take(() => true)] = k; });
  return S.map((x, k) => ({ x, k: put[k] }));
}
const gHaus = (pi) => { const h = BENTO_HAEUSER[pi]; return `<div class="pb__h">${slots(pi, h.b).map(({ x, k }) => { const m = h.b[k]; return `<a class="pb__c" href="#" data-open="g${pi}.${k}" aria-label="${esc(h.n)}, Bild ${k + 1} von ${h.b.length}" style="grid-column:${x[0]} / span ${x[2]};grid-row:${x[1]} / span ${x[3]}" draggable="false"><img src="${img(m.s, 1024)}" srcset="${img(m.s, 512)} 512w, ${img(m.s, 1024)} 1024w, ${img(m.s, 0)} 1920w" sizes="(max-width:760px) ${x[2] * 25}vw, ${x[2] * 260}px" alt="" loading="lazy" decoding="async"${m.p ? ` style="object-position:${m.p}"` : ''}></a>`; }).join('')}</div>`; };
// Knöpfe wie auf griffner.com (Paul, 10.12.): gelb als Fläche ohne Pfeil, sonst Textlink mit Linie und Pfeil, Absenden schwarz
const PF = '<svg class="cta__p" viewBox="0 0 14 10" aria-hidden="true"><path d="M0 5h12.5M8.5 1l4 4-4 4"/></svg>'; // Pfeil wie live (StartseiteJourney.tsx)
// Kontakt wie live: Titel links, gelbes Formular bis zum Rand, alle Felder und beide Häkchen; sendet in der Vorschau nichts.
// Schwarz (Paul, 10.12.); die gelbe Fläche entsteht aus dem gelben Feld (connector), wie auf den anderen Seiten.
const LIVE_FELDER = [['Vorname', 'Vorname', 'given-name'], ['Nachname', 'Nachname', 'family-name'], ['E-Mail', 'name@mail.at', 'email', 'email'], ['Telefon', '+43 664 123 45 67', 'tel', 'tel'], ['Postleitzahl', 'z. B. 9112', 'postal-code'], ['Wohnort', 'z. B. Griffen', 'address-level2'], ['Land', 'z. B. Österreich', 'country-name']];
const secKontaktLive = () => `<section class="s v14k on-schwarz"><div class="wrap v14k__g">
  <div class="v14k__t"><h2 class="s__h dsp">${esc(KONTAKT.h)}</h2><p class="s__p">${esc(KONTAKT.txt)}</p></div>
  <form class="sko__f v14k__f on-gelb" novalidate>${LIVE_FELDER.map(([l, ph, a, t]) => `<label><span class="inf">${esc(l)}</span><input name="${esc(l)}" type="${t || 'text'}" autocomplete="${a}" placeholder="${esc(ph)}" required></label>`).join('')}
    <label class="sko__w"><span class="inf">Nachricht</span><textarea name="Nachricht" rows="3" placeholder="Grundstück, Zeitplan, Fragen, Besichtigungstermine anfragen" required></textarea></label>
    <label class="v14k__c"><input type="checkbox" name="Einwilligung" required><span>Ich bin einverstanden, dass GRIFFNER meine Angaben verwendet, um mich zu kontaktieren. <a href="https://griffner.com/privacy" target="_blank" rel="noopener">Datenschutz</a></span></label>
    <label class="v14k__c"><input type="checkbox" name="Newsletter"><span>Ich möchte den GRIFFNER Newsletter mit Projekten, Angeboten und Terminen erhalten. Abmeldung jederzeit möglich.</span></label>
    <button type="submit" class="cta cta--s inf v14k__s">Anfrage senden${PF}</button><p class="sko__n inf" role="status" hidden>Vorschau: Hier sendet das echte Formular von griffner.com.</p></form>
</div></section>`;
// Gelbes Feld wie live (framer-code/Connector.tsx): oben ruht es im Logo, beim Scrollen gleitet es von Bildkante zu Bildkante
// (5:4, obere Hälfte halb durchsichtig, 1,3 s), an der Formularfläche wird es ganz gelb und füllt sie aus (schneller, 0,55 × 1,3 s).
// Erst wenn es ganz angekommen ist, übernimmt die Fläche (gelb) und das Formular blendet ein; gelb bleibt sie, bis sie aus dem Bild ist.
function connector(docks, stage) {
  const el = document.createElement('div'); el.className = 'cn'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<span></span><span></span>';
  document.body.appendChild(el); document.documentElement.classList.add('has-cn');
  const tp = el.firstElementChild, logo = $('.vb__sq'), GLIDE = 1300, ease = (t) => 1 - Math.pow(1 - t, 4);
  let cur = null, from = null, t0 = 0, mode = '', latched = false, lastF = null;
  const pick = () => { if (scrollY < innerHeight * 0.2) return null; let act = null; for (const d of docks) if (d.trg.getBoundingClientRect().top <= innerHeight * (d.lim || 0.5)) act = d; return act; };
  const frame = () => {
    requestAnimationFrame(frame);
    if (document.documentElement.classList.contains('is-lb')) return;
    const act = pick(); let tgt, key;
    if (!act) { const r = logo.getBoundingClientRect(); tgt = { x: r.left, y: r.top, w: r.width, h: r.height, top: 1 }; key = 'logo'; }
    else { tgt = act.rect(); key = act.id + (act.key ? act.key() : ''); }
    const now = performance.now();
    if (key !== mode) { from = cur || tgt; t0 = now; mode = key; }
    const k = ease(Math.min(1, (now - t0) / (act && act.stage ? GLIDE * 0.55 : GLIDE))), L = (a, b) => a + (b - a) * k;
    cur = { x: L(from.x, tgt.x), y: L(from.y, tgt.y), w: L(from.w, tgt.w), h: L(from.h, tgt.h), top: L(from.top, tgt.top) };
    const filledNow = !!act && !!act.stage && k >= 0.995;
    if (filledNow) latched = true;
    if (latched) { const r = stage.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) latched = false; }
    el.style.transform = `translate3d(${cur.x.toFixed(2)}px,${cur.y.toFixed(2)}px,0)`;
    el.style.width = `${cur.w.toFixed(2)}px`; el.style.height = `${cur.h.toFixed(2)}px`;
    tp.style.opacity = cur.top.toFixed(3);
    el.style.opacity = filledNow ? '0' : '1';
    const f = filledNow || latched; if (f !== lastF) { lastF = f; stage.classList.toggle('is-filled', f); }
  };
  requestAnimationFrame(frame);
}
// Andockpunkt an der Unterkante eines Bildes (wie live: 14 % der Bildbreite, zwischen 1/12 und 1/5, Mitte bei 72 %)
const edgeOf = (r, x = 0.72) => { const w = Math.min(Math.max(r.width * 0.14, r.width / 12), r.width / 5, innerWidth / 5), h = w * 0.8, cx = r.left + r.width * x; return { x: cx - w / 2, y: r.bottom - h / 2, w, h, top: 0.5 }; };
// Teile von 14, die 15 und 16 wiederverwenden (gleiches Markup)
const pad2 = (n) => String(n).padStart(2, '0');
const s14Hero = () => `<section class="v1h on-schwarz"><div class="wrap v1h__t"><p class="inf dim">${esc(HERO.info)} / GRIFFNER</p><h1 class="v1h__h dsp"><span>Das hier ist</span><span>kein Rendering.</span></h1></div>
    <div class="v1h__run"><div class="v1h__pin"><figure class="v1h__f">${pic(HERO.bild, '100vw', '', true)}</figure></div></div></section>`;
const s14Intro = (knoepfe = true) => `<section class="s v12a on-schwarz"><div class="wrap v12a__c"><h2 class="v12a__h v14a__h dsp"><span>Kein Haus gleicht</span> <span>${ii(by('waldviertel').img[0])}dem anderen.</span></h2><p class="s__p">${esc(HERO.txt)}</p>
    ${knoepfe ? `<div class="s__b"><a class="cta cta--g inf" href="https://griffner.com/visit">Besuch anfragen</a><a class="cta cta--l inf" href="#alle">Alle Häuser${PF}</a></div>` : ''}</div></section>`;
const s14FH = () => `<section class="s v14f on-schwarz"><div class="wrap v12f__g">
    <a class="v12f__a" href="${url(H[0])}" data-open="fh0"><figure>${pic(H[0].img[2], '(max-width:760px) 60vw, 24vw')}</figure>${fhLogo()}</a>
    <div class="v12f__c"><p class="inf dim">Floating House / Griffen / Kärnten / AT</p><h2 class="s__h dsp">${esc(FLOATING.h)}</h2><p class="s__p">${esc(FLOATING.txt)}</p>
      <div class="s__b"><a class="cta cta--g inf" href="https://griffner.com/visit">Besuch anfragen</a><a class="cta cta--l inf" href="${url(H[0])}" data-open="fh0">Alle Bilder${PF}</a></div></div>
    <a class="v12f__b" href="${url(H[0])}" data-open="fh0"><figure>${pic(H[0].img[3], '(max-width:760px) 70vw, 28vw')}</figure><span class="v12f__l inf">Gefertigt in Griffen</span></a></div>
    <div class="v14d__run"><div class="v14d__pin"><div class="v14d__row rw" tabindex="0" aria-label="Floating House, sechs Details, zum Blättern wischen">${FHP.map((m, k) => `<a class="v14d__it" href="${url(H[0])}" data-open="fh${k}" draggable="false"><figure>${pic(m, '(max-width:760px) 80vw, 34vw')}</figure><p class="v14d__c"><span class="inf dim">${pad2(k + 1)} / ${pad2(FHP.length)}</span><span>${esc(m.t)}</span></p></a>`).join('')}</div>
      <div class="wrap">${ctl('<div class="ctl__ln"><i data-f></i></div><span class="ctl__c inf" data-c>01 / 06</span>')}</div></div></div></section>`;
const s14Bau = () => `<section class="s v14b on-schwarz"><div class="wrap">${kopf(BUILDING.info, BUILDING.h, BUILDING.txt)}
    <ul class="v14b__l">${BUILDING.liste.map((b, k) => `<li><a href="#" data-open="b${k}"><figure class="v14b__f">${pic(b, '(max-width:760px) 28vw, 12vw')}</figure><span class="inf dim">${esc(b.kat)} / ${esc(b.region)}</span><span class="v14b__n dsp">${esc(b.name)}</span><span class="v14b__t">${esc(b.txt)}</span><span class="v14b__ar" aria-hidden="true">→</span></a></li>`).join('')}</ul></div></section>`;
function v14() {
  const G0 = 2, GN = BENTO_HAEUSER.length, pad = (n) => String(n).padStart(2, '0');
  const rest = H.slice(1);
  app.innerHTML = `${s14Hero()}
  ${s14Intro()}
  <section class="s v14g on-schwarz" id="alle"><div class="wrap"><div class="v12g__k"><h2 class="v12g__h dsp">Alle Häuser<sup class="inf">${pad(H.length)}</sup></h2><p class="s__p">Eine Auswahl aus über 10.000 Projekten. Jedes frei geplant, keines zweimal gebaut.</p></div>
    <div class="v14g__g">
      <a class="v14g__fh" href="${url(H[0])}" data-open="h0"><figure>${pic(H[0].img[0], '(max-width:860px) 100vw, 64vw')}<span class="v12f__l inf">${esc(H[0].extra)}</span></figure>
        <span class="inf dim">${esc(H[0].label)}</span><span class="v14g__fn dsp">${esc(H[0].name)}</span><span class="v14g__z">${esc(H[0].zeile)}</span></a>
      ${rest.map((p, k) => `<a class="v12g__it${[0, 1, 4, 7].includes(k) ? ' is-r' : ''}" href="${url(p)}" data-open="h${p.i}"><figure>${pic(p.img[0], '(max-width:860px) 100vw, 30vw')}</figure><span class="inf dim">${esc(p.label)}</span><span class="v12g__n dsp">${esc(p.name)}</span></a>`).join('')}
    </div></div></section>
  ${s14FH()}
  <section class="s v14m on-schwarz"><div class="wrap">${kopf(MEHR.info, MEHR.h, MEHR.txt)}
    <div class="pb"><div class="pb__g">${BENTO_HAEUSER.slice(0, G0).map((_, pi) => gHaus(pi)).join('')}</div>
      <div class="pb-more"><span class="pb-more__bar" aria-hidden="true"><i></i></span><span class="pb-more__n inf" aria-live="polite"></span><button type="button" class="cta cta--l inf pb-more__b">Mehr laden${PF}</button></div></div></div></section>
  ${s14Bau()}
  ${secBauherren('on-schwarz')}${secKontaktLive()}`;
  growScroll('.v14a__h');
  // Galerie: „Mehr laden“ hängt je zwei Häuser an, die neuen Felder steigen auf
  let shown = G0;
  const gg = $('.v14m .pb__g'), more = $('.pb-more'), mb = $('.pb-more__b'), mn = $('.pb-more__n'), bar = $('.pb-more__bar i');
  const updMore = () => { bar.style.transform = `scaleX(${(shown / GN).toFixed(3)})`; mn.textContent = shown < GN ? `${pad(shown)} / ${pad(GN)} Häuser` : `Alle ${pad(GN)} Häuser`; mb.hidden = shown >= GN; more.classList.toggle('is-end', shown >= GN); };
  mb.addEventListener('click', () => {
    const from = shown; shown = Math.min(GN, shown + 2);
    const tmp = document.createElement('div'); tmp.innerHTML = BENTO_HAEUSER.slice(from, shown).map((_, k) => gHaus(from + k)).join('');
    const neu = [...tmp.children]; neu.forEach((h) => { gg.appendChild(h); bindOpen(h); });
    const tiles = neu.flatMap((h) => $$('.pb__c', h));
    if (!reduce) tiles.slice(0, 18).forEach((el, k) => el.animate([{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: k * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    tiles[0]?.focus({ preventScroll: true });
    updMore();
  });
  updMore();
  reveal('.v14b__l li');
  // Floating House: sechs Details als Reihe (Scroll: Seite steht, Reihe fährt seitwärts; Statisch: Pfeile und Wischen)
  if (STATIC) { $('.v14k__f').classList.add('is-filled'); rowCtl($('.v14d__row'), $('.v14d__run')); return; }
  // Gelbes Feld: Titelbild (sichtbarer Ausschnitt), Floating House groß, Bild rechts im Floating House, das Detail vorne in der Reihe,
  // erstes Galeriebild, am Ende die Formularfläche
  const heroF = $('.v1h__f'), dIts = $$('.v14d__it figure'), dRow = $('.v14d__row');
  const dFirst = () => { let best = 0, bv = -1; dIts.forEach((f, k) => { const r = f.getBoundingClientRect(), v = Math.min(r.right, innerWidth) - Math.max(r.left, 0); if (v > bv + 1) { bv = v; best = k; } }); return best; };
  connector([
    { id: 'hero', trg: $('.v1h'), rect: () => { const r = heroF.getBoundingClientRect(), q = parseFloat(heroF.style.getPropertyValue('--q')) || 0, ix = r.width * (1 - q) * 0.21, iy = r.height * (1 - q) * 0.13; return edgeOf({ left: r.left + ix, width: r.width - 2 * ix, bottom: r.bottom - iy }); } },
    { id: 'fh', trg: $('.v14g'), rect: () => edgeOf($('.v14g__fh figure').getBoundingClientRect()) },
    { id: 'fhb', trg: $('.v14f'), rect: () => edgeOf($('.v14f .v12f__b figure').getBoundingClientRect(), 0.8) },
    { id: 'd', trg: $('.v14d__run'), key: dFirst, rect: () => edgeOf(dIts[dFirst()].getBoundingClientRect()) },
    { id: 'g', trg: $('.v14m'), rect: () => edgeOf($('.v14m .pb__c').getBoundingClientRect()) },
    { id: 'form', trg: $('.v14k'), lim: 0.85, stage: true, rect: () => { const r = $('.v14k__f').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, top: 1 }; } },
  ], $('.v14k__f'));
  pinRow($('.v14d__run'), $('.v14d__row'), $('.v14d__run'), $('.v14d__pin'));
  const run = $('.v1h__run'), f = $('.v1h__f');
  onScroll(() => { const r = run.getBoundingClientRect(), len = Math.max(1, r.height - (innerHeight - barH())); f.style.setProperty('--q', clamp((barH() - r.top) / len).toFixed(4)); });
  // Alle Häuser: rechte Spalte läuft langsamer, das Floating House zoomt beim Durchscrollen leicht heran
  const gs = $('.v14g__g'), right = $$('.v14g__g .is-r'), fhi = $('.v14g__fh img'), wide = matchMedia('(min-width:861px)');
  onScroll(() => {
    const r = gs.getBoundingClientRect(), q = clamp((innerHeight - r.top) / (innerHeight + r.height));
    right.forEach((x) => { x.style.transform = wide.matches ? `translate3d(0,${((0.5 - q) * 200).toFixed(1)}px,0)` : ''; });
    const fr = fhi.parentElement.getBoundingClientRect(), fq = clamp((innerHeight - fr.top) / (innerHeight + fr.height));
    fhi.style.transform = `scale(${(1.12 - 0.12 * fq).toFixed(4)})`;
  });
  // Floating House: die beiden Bilder laufen gegeneinander
  const fs = $('.v14f .v12f__g'), fa = $('.v14f .v12f__a'), fb = $('.v14f .v12f__b');
  onScroll(() => { const r = fs.getBoundingClientRect(), z = clamp((innerHeight - r.top) / (innerHeight + r.height)) - 0.5; fa.style.transform = `translate3d(0,${(z * -80).toFixed(1)}px,0)`; fb.style.transform = `translate3d(0,${(z * 80).toFixed(1)}px,0)`; });
}

// ---------- 15 / 16 Slider (Paul, 10.12.: „similar to minotti.com/en/projects_2“) ----------
// 16 (Paul, 11.12.: „take numbers out slider … make the slider clickable just on button and have it optimized for swipe“): ohne Nummern
// und Zähler, das Bild ist kein Link mehr (nur „Project ansehen“), Wischen mit Schwung (schneller Wisch reicht).
// Oben ein Slider: ein großes Bild in der Mitte, die Nachbarn schauen links und rechts mit ihrer Nummer herein (Klick oder
// Wischen blättert). Darunter jedes Haus mit nur einem Bild in einem ruhigen Raster mit „Mehr laden“; die Galerie mit allen
// Innenbildern fällt weg. Klick aufs Bild = alle Bilder im Bildfenster, „Project ansehen“ = Projektseite auf griffner.com.
// 15: Slider = Große Projekte (Building), Raster = alle 17 Häuser (Floating House groß). 16: Slider = die neun Häuser mit
// eigener Seite, Raster = die acht weiteren Häuser; Building bleibt als Liste.
const galPic = (pi) => { const b = BENTO_HAEUSER[pi].b[0]; return { s: b.s, w: 1920, h: Math.round(1920 / (b.r || 1.5)), alt: b.a || BENTO_HAEUSER[pi].n }; };
const sItemBau = (b, k) => ({ m: b, label: `${b.kat} / ${b.region}`, name: b.name, txt: b.txt, open: `b${k}` });
const sItemHaus = (p) => ({ m: p.img[0], label: p.region, name: p.name, txt: p.zeile, open: `h${p.i}`, href: url(p), extra: p.extra, fh: p.i === 0 });
const gItemHaus = (p) => ({ m: p.img[0], label: p.label, name: p.name, txt: p.i === 0 ? p.zeile : '', open: `h${p.i}`, href: url(p), extra: p.i === 0 ? p.extra : '', big: p.i === 0 });
const gItemGal = (pi) => ({ m: galPic(pi), label: `Weiteres Haus / ${pad2(BENTO_HAEUSER[pi].b.length)} Bilder`, name: BENTO_HAEUSER[pi].n, open: `g${pi}.0` });
// over: Name und „Project ansehen“ liegen unten mittig im Bild (16, Paul 10.12.: „add the text in the image like in this image“, Minotti)
const secSlider = (items, head, id, aria, over = false) => `<section class="s v15s${over ? ' v15s--ov' : ''}${head ? '' : ' s--nl'} on-schwarz" id="${id}">${head ? `<div class="wrap">${head}</div>` : ''}
  <div class="v15s__vp" role="region" aria-roledescription="Karussell" aria-label="${esc(aria)}">
    <div class="v15s__tr">${items.map((it, k) => `<div class="v15s__sl" role="group" aria-roledescription="Folie" aria-label="${k + 1} von ${items.length}: ${esc(it.name)}" data-o="${k === 0 ? 0 : 'x'}">
      ${over ? `<div class="v15s__f"><figure>${pic(it.m, '(max-width:760px) 86vw, 66vw', '', k < 2 || k === items.length - 1)}</figure>${it.fh ? fhLogoW() : it.extra ? `<span class="v12f__l inf">${esc(it.extra)}</span>` : ''}</div>` : `<a class="v15s__f" href="${it.href || '#'}" data-open="${it.open}" draggable="false"><figure>${pic(it.m, '(max-width:760px) 86vw, 66vw', '', k < 2 || k === items.length - 1)}${it.extra ? `<span class="v12f__l inf">${esc(it.extra)}</span>` : ''}</figure><span class="v15s__nb inf" aria-hidden="true"><i></i>${pad2(k + 1)}</span></a>`}
      ${over ? `<div class="v15s__ov"><h3 class="v15s__n dsp">${esc(it.name)}</h3>${it.href ? `<a class="cta cta--l inf" href="${it.href}">Project ansehen${PF}</a>` : ''}</div>` : `<div class="v15s__cap"><p class="inf dim">${esc(it.label)}</p><h3 class="v15s__n dsp">${esc(it.name)}</h3>${it.txt ? `<p class="v15s__t">${esc(it.txt)}</p>` : ''}${it.href ? `<a class="cta cta--l inf" href="${it.href}">Project ansehen${PF}</a>` : ''}</div>`}
    </div>`).join('')}</div></div>
  <div class="wrap v15s__ctl">${ctl(`<div class="ctl__ln"><i data-f></i></div>${over ? '' : `<span class="ctl__c inf" data-c aria-live="polite">01 / ${pad2(items.length)}</span>`}`)}</div></section>`;
const secGrid = (items, head, id, cls = '', zahl = true) => `<section class="s v15h on-schwarz${cls}${head ? '' : ' s--nl'}" id="${id}"><div class="wrap">${head}
  <ul class="v15h__g">${items.map((t) => `<li class="v15h__it${t.big ? ' is-fh' : ''}"><a class="v15h__f" href="${t.href || '#'}" data-open="${t.open}" aria-label="${esc(t.name)}, alle Bilder" draggable="false"><figure>${pic(t.m, t.big ? '(max-width:860px) 100vw, 64vw' : '(max-width:860px) 100vw, 30vw')}${t.extra ? `<span class="v12f__l inf">${esc(t.extra)}</span>` : ''}</figure></a>
    ${t.label ? `<p class="inf dim">${esc(t.label)}</p>` : ''}<h3 class="v15h__n dsp">${esc(t.name)}</h3>${t.txt ? `<p class="v15h__z">${esc(t.txt)}</p>` : ''}${t.href ? `<a class="cta cta--l inf" href="${t.href}">Project ansehen${PF}</a>` : `<a class="cta cta--l inf" href="#" data-open="${t.open}">Alle Bilder${PF}</a>`}</li>`).join('')}</ul>
  <div class="pb-more"><span class="pb-more__bar" aria-hidden="true"><i></i></span>${zahl ? '<span class="pb-more__n inf" aria-live="polite"></span>' : ''}<button type="button" class="cta cta--l inf pb-more__b">Mehr laden${PF}</button></div></div></section>`;
const headK = (info, h, txt, sup = '') => `<div class="v15k"><div><p class="inf dim">${esc(info)}</p><h2 class="v15k__h dsp">${esc(h)}${sup ? `<sup class="inf">${sup}</sup>` : ''}</h2></div>${txt ? `<p class="s__p">${esc(txt)}</p>` : ''}</div>`;
// 16 (Paul, 10.12.): Raster ohne Kopf, beginnt mit dem Floating House (anderes Bild als im Slider, gleich groß wie alle); die acht anderen Häuser
// mit eigener Seite (je ein anderes Bild als oben, nicht in Slider-Reihenfolge) stehen verstreut zwischen den Galerie-Häusern
// und den Kundenhäusern aus der GRIFFNER-Fotogalerie, damit nichts nach Wiederholung aussieht. Keine Zeile über dem Namen.
const ALT16 = { 1: 1, 2: 1, 3: 1, 4: 3, 5: 1, 6: 3, 7: 1, 8: 3 };
const mix16 = () => {
  const fh = { m: H[0].img[4], label: '', name: H[0].name, open: 'h0', href: url(H[0]) }; // gleich groß wie die anderen (Paul, 10.12.)
  const hs = [3, 6, 1, 8, 4, 7, 2, 5].map((i) => ({ m: H[i].img[ALT16[i]], label: '', name: H[i].name, open: `h${i}`, href: url(H[i]) }));
  const gs = [0, 4, 1, 6, 2, 3, 5, 7].map((pi) => ({ ...gItemGal(pi), label: '' }));
  // Kundenhäuser nach Bauart gleichmäßig verteilt (Reihenfolge der Daten: Pult 0–2, Classic 3–17, Box 18–30, Bungalow 31–38, Square 39–41, Freie Architektur 42)
  const T = [[0, 3], [3, 18], [18, 31], [31, 39], [39, 42], [42, 43]];
  const ks = T.flatMap(([a, z], t) => KH.slice(a, z).map((h, j) => ({ h, key: (j + 0.5) / (z - a), t }))).sort((x, y) => x.key - y.key || x.t - y.t)
    .map(({ h }) => ({ m: h.imgs[0], label: '', name: h.n, open: `k${h.ki}.0` }));
  const HP = [1, 5, 10, 14, 19, 24, 30, 36], GP = [3, 8, 12, 17, 22, 27, 33, 40], out = [];
  let hi = 0, gi = 0, ki = 0;
  for (let q = 1; q <= hs.length + gs.length + ks.length; q++) out.push(HP.includes(q) ? hs[hi++] : GP.includes(q) ? gs[gi++] : ks[ki++]);
  return [fh, ...out];
};
// 16: Große Projekte kompakter, das Bild nimmt gut ein Drittel der Zeile ein (Paul, 10.12.: „image more bigger, like 30-40% of the row“)
const s16Bau = () => `<section class="s v16b on-schwarz"><div class="wrap">${headK(BUILDING.info, BUILDING.h, BUILDING.txt)}
  <ul class="v16b__l">${BUILDING.liste.map((b, k) => `<li><a href="#" data-open="b${k}" aria-label="${esc(b.name)}, Bild ansehen" draggable="false"><figure class="v16b__f">${pic({ ...b, w: 1600, h: Math.round((1600 * b.h) / b.w) }, '(max-width:760px) 100vw, 34vw')}</figure>
    <div class="v16b__c"><p class="inf dim">${esc(b.kat)} / ${esc(b.region)}</p><h3 class="v16b__n dsp">${esc(b.name)}</h3><p class="v16b__t">${esc(b.txt)}</p></div><span class="v16b__ar" aria-hidden="true">${PF}</span></a></li>`).join('')}</ul></div></section>`;
// Slider: Lage je Folie als --o (-1 links, 0 Mitte, 1 rechts, weiter weg außerhalb), endlos; wer über das Ende springt, springt ohne Fahrt
function initSlider(root) {
  const vp = $('.v15s__vp', root), sl = $$('.v15s__sl', root), n = sl.length, c = $('[data-c]', root), f = $('[data-f]', root);
  let a = 0; const prev = sl.map(() => null);
  const off = (k) => { let o = (((k - a) % n) + n) % n; if (o > n / 2) o -= n; return o; };
  const set = () => {
    sl.forEach((s, k) => {
      const o = off(k), jump = prev[k] === null || Math.abs(o - prev[k]) > 1;
      s.style.transition = jump ? 'none' : '';
      s.style.setProperty('--o', o); s.dataset.o = Math.abs(o) > 1 ? 'x' : String(o);
      const on = o === 0; s.setAttribute('aria-hidden', String(!on)); $$('a', s).forEach((x) => { x.tabIndex = on ? 0 : -1; });
      prev[k] = o;
    });
    root.dataset.a = a;
    if (c) c.textContent = `${pad2(a + 1)} / ${pad2(n)}`; f.style.transform = `scaleX(${((a + 1) / n).toFixed(3)})`;
  };
  const go = (d) => { a = (a + d + n) % n; set(); };
  const pk = () => { const w = sl[0].offsetWidth, g = parseFloat(getComputedStyle(root).getPropertyValue('--gap')) || 24; root.style.setProperty('--pk', `${Math.max(0, (vp.clientWidth - w) / 2 - g)}px`); };
  pk(); addEventListener('resize', pk);
  $('[data-p]', root).addEventListener('click', () => go(-1));
  $('[data-n]', root).addEventListener('click', () => go(1));
  root.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } });
  // Nachbar angeklickt: dorthin blättern (statt Bildfenster)
  sl.forEach((s) => s.addEventListener('click', (e) => { const o = +s.style.getPropertyValue('--o'); if (o) { e.preventDefault(); e.stopPropagation(); go(o); } }, true));
  // Wischen und Ziehen (mit der Maus auch); kurz danach kein Klick. Folgt dem Finger 1:1; weiter blättert ein Zug über 15 % der
  // Bildbreite oder ein schneller Wisch (Tempo der letzten Bewegungen); danach gleitet es kürzer aus (is-snap). Senkrecht = Seite scrollt.
  const tr = $('.v15s__tr', root);
  let x0 = null, y0 = 0, dx = 0, drag = false, pid = 0, pts = [], snapT = 0, t0 = 0;
  vp.addEventListener('pointerdown', (e) => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; dx = 0; drag = false; pid = e.pointerId; pts = [[e.clientX, e.timeStamp]]; t0 = e.timeStamp; });
  vp.addEventListener('pointermove', (e) => {
    if (x0 === null || e.pointerId !== pid) return; dx = e.clientX - x0; const dy = e.clientY - y0;
    pts.push([e.clientX, e.timeStamp]); if (pts.length > 5) pts.shift();
    if (!drag) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { x0 = null; return; }
      if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) { drag = true; clearTimeout(snapT); vp.classList.remove('is-snap'); vp.classList.add('is-dragging'); root.classList.add('is-drag'); vp.setPointerCapture?.(pid); }
    }
    if (drag) tr.style.setProperty('--dx', `${dx}px`);
  });
  const up = (e) => {
    if (x0 === null) return; x0 = null;
    if (!drag) return;
    const a0 = pts[0], a1 = pts[pts.length - 1], v = a1[1] > a0[1] ? (a1[0] - a0[0]) / (a1[1] - a0[1]) : 0;
    const w = sl[0].offsetWidth, flick = Math.abs(v) > 0.3 && Math.sign(v) === Math.sign(dx) && Math.abs(dx) > 12, quick = e.timeStamp - t0 < 260 && Math.abs(dx) > 20;
    vp.classList.remove('is-dragging'); vp.classList.add('is-snap'); tr.style.setProperty('--dx', '0px');
    if (Math.abs(dx) > w * 0.15 || flick || quick) go(dx < 0 ? 1 : -1);
    snapT = setTimeout(() => vp.classList.remove('is-snap'), 700);
    setTimeout(() => root.classList.remove('is-drag'), 60);
  };
  vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
  vp.addEventListener('click', (e) => { if (root.classList.contains('is-drag')) { e.preventDefault(); e.stopPropagation(); } }, true);
  set(); requestAnimationFrame(() => sl.forEach((s) => { s.style.transition = ''; }));
  // Scroll: beim Hereinkommen rücken die Nachbarn von außen heran, das Bild in der Mitte setzt sich (1,08 → 1)
  if (!STATIC) onScroll(() => { const r = vp.getBoundingClientRect(), q = clamp((innerHeight - r.top) / (innerHeight * 0.85)); root.style.setProperty('--in', (1 - Math.pow(1 - q, 3)).toFixed(4)); });
  return { fig: () => $('figure', sl[a]) };
}
// Raster: zuerst `first` Häuser, „Mehr laden“ zeigt je `step` weitere, die neuen steigen auf
function initGrid(sec, first, step) {
  const its = $$('.v15h__it', sec), N = its.length, more = $('.pb-more', sec), mb = $('.pb-more__b', sec), mn = $('.pb-more__n', sec), bar = $('.pb-more__bar i', sec);
  let shown = Math.min(first, N);
  // ohne Zähler (16, Paul 10.12.: „delete … the text with all 60 houses“): sind alle Häuser da, verschwindet die ganze Zeile
  const upd = () => { its.forEach((x, k) => { x.hidden = k >= shown; }); bar.style.transform = `scaleX(${(shown / N).toFixed(3)})`; if (mn) mn.textContent = shown < N ? `${pad2(shown)} / ${pad2(N)} Häuser` : `Alle ${pad2(N)} Häuser`; mb.hidden = shown >= N; more.classList.toggle('is-end', shown >= N); if (!mn) more.hidden = shown >= N; };
  mb.addEventListener('click', () => {
    const from = shown; shown = Math.min(N, shown + step); upd();
    const neu = its.slice(from, shown);
    if (!reduce) neu.forEach((el, k) => el.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: k * 90, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    $('a', neu[0])?.focus({ preventScroll: true });
  });
  upd();
  reveal(`#${sec.id} .v15h__it:not([hidden])`);
}
function vSlider(nr) {
  const big = nr === 15;
  const sItems = big ? BUILDING.liste.map(sItemBau) : H.map(sItemHaus);
  const gItems = big ? H.map(gItemHaus).concat(BENTO_HAEUSER.map((_, pi) => gItemGal(pi))) : mix16();
  const slider = big
    ? secSlider(sItems, headK(BUILDING.info, BUILDING.h, BUILDING.txt), 'gross', 'Große Projekte')
    : secSlider(sItems, '', 'alle', 'Alle Häuser', true); // 16: ohne Kopf und Linie (Paul, 10.12.)
  const grid = big
    ? secGrid(gItems, headK('GRIFFNER Living / Häuser', 'Alle Häuser', 'Eine Auswahl aus über 10.000 Projekten. Jedes frei geplant, keines zweimal gebaut.', pad2(gItems.length)), 'alle', ' v15h--fh')
    : secGrid(gItems, '', 'mehr', '', false); // 16: Raster schließt ohne Kopf direkt an den Slider an, ohne Zähler unten
  app.innerHTML = s14Hero() + s14Intro(big) + slider + grid + s14FH() + (big ? '' : s16Bau()) + secBauherren('on-schwarz') + secKontaktLive(); // 16: Intro ohne Knöpfe
  growScroll('.v14a__h');
  const S = initSlider($('.v15s'));
  initGrid($('.v15h'), big ? 6 : 12, big ? 6 : 12);
  if (!big) reveal('.v16b__l li');
  if (STATIC) { $('.v14k__f').classList.add('is-filled'); rowCtl($('.v14d__row'), $('.v14d__run')); return; }
  const heroF = $('.v1h__f'), dIts = $$('.v14d__it figure');
  const dFirst = () => { let best = 0, bv = -1; dIts.forEach((f, k) => { const r = f.getBoundingClientRect(), v = Math.min(r.right, innerWidth) - Math.max(r.left, 0); if (v > bv + 1) { bv = v; best = k; } }); return best; };
  const docks = [
    { id: 'hero', trg: $('.v1h'), rect: () => { const r = heroF.getBoundingClientRect(), q = parseFloat(heroF.style.getPropertyValue('--q')) || 0, ix = r.width * (1 - q) * 0.21, iy = r.height * (1 - q) * 0.13; return edgeOf({ left: r.left + ix, width: r.width - 2 * ix, bottom: r.bottom - iy }); } },
    { id: 's', trg: $('.v15s__vp'), lim: 0.75, key: () => $('.v15s').dataset.a, rect: () => edgeOf(S.fig().getBoundingClientRect(), 0.86) },
    { id: 'g', trg: $('.v15h__g'), lim: 0.7, rect: () => edgeOf($('.v15h__f figure').getBoundingClientRect(), 0.86) }, // rechts, neben der mittigen Zeile
    { id: 'fhb', trg: $('.v14f'), rect: () => edgeOf($('.v14f .v12f__b figure').getBoundingClientRect(), 0.8) },
    { id: 'd', trg: $('.v14d__run'), key: dFirst, rect: () => edgeOf(dIts[dFirst()].getBoundingClientRect()) },
    { id: 'form', trg: $('.v14k'), lim: 0.85, stage: true, rect: () => { const r = $('.v14k__f').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, top: 1 }; } },
  ];
  // Reihenfolge wie auf der Seite: Titel, Slider, Raster, Floating House, Details, Formular.
  // 16 ohne wanderndes gelbes Feld (Paul, 10.12.: „remove the yellow box moving along“): Logo-Quadrat bleibt, Formular ist gleich gelb
  if (big) connector(docks, $('.v14k__f')); else $('.v14k__f').classList.add('is-filled');
  pinRow($('.v14d__run'), $('.v14d__row'), $('.v14d__run'), $('.v14d__pin'));
  const run = $('.v1h__run'), f = $('.v1h__f');
  onScroll(() => { const r = run.getBoundingClientRect(), len = Math.max(1, r.height - (innerHeight - barH())); f.style.setProperty('--q', clamp((barH() - r.top) / len).toFixed(4)); });
  const fhi = $('.v15h__it.is-fh img'); if (fhi) { onScroll(() => { const fr = fhi.parentElement.getBoundingClientRect(), fq = clamp((innerHeight - fr.top) / (innerHeight + fr.height)); fhi.style.transform = `scale(${(1.12 - 0.12 * fq).toFixed(4)})`; }); }
  const fs = $('.v14f .v12f__g'), fa = $('.v14f .v12f__a'), fb = $('.v14f .v12f__b');
  onScroll(() => { const r = fs.getBoundingClientRect(), z = clamp((innerHeight - r.top) / (innerHeight + r.height)) - 0.5; fa.style.transform = `translate3d(0,${(z * -80).toFixed(1)}px,0)`; fb.style.transform = `translate3d(0,${(z * 80).toFixed(1)}px,0)`; });
}
const v15 = () => vSlider(15);
const v16 = () => vSlider(16);

// Leiste: Modus anzeigen, Varianten-Links behalten den Modus
$$('.vb__m a').forEach((a) => { if ((a.dataset.m === 'statisch') === STATIC) a.setAttribute('aria-current', 'true'); });
if (STATIC) $$('.vb__nav a[href^="projekte-"]').forEach((a) => { a.href += '?m=statisch'; });
if (reduce) $('.vb__m')?.setAttribute('title', 'Weniger Bewegung ist eingestellt, darum statisch');

({ 1: v1, 2: v2, 3: v3, 4: v4, 5: v5, 6: v6, 7: v7, 8: v8, 9: v9, 10: v10, 11: v11, 12: v12, 13: v13, 14: v14, 15: v15, 16: v16 })[V]?.();
bindOpen(app);
bindForm();
