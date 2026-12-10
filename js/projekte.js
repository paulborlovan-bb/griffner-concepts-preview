// /projects neu gedacht (Paul, 10.12.2026): fünf ganze Seiten projekte-1 … 5.html (body data-v), je mit Scroll- und
// Statisch-Modus (?m=statisch; bei „weniger Bewegung“ immer statisch). Gleiche Inhalte wie live, ruhig und mit viel Luft.
// 1 Galerie · 2 Bühne · 3 Kapitel · 4 Zoom · 5 Archiv; Runde 2 (Paul mag 02 und 04): 6 Blende · 7 Raster · 8 Lamellen. Gestaltung css/projekte.css (auf css/dez.css).
import { HAEUSER, img } from '../data/dez-projekte.js';
import { HERO, ZEILE, EXTRA, VISION, FLOATING, MEHR, BUILDING, BAUHERREN, KONTAKT } from '../data/projekte-seite.js';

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

// Bild mit srcset; große Bilder bis 2048
const pic = (m, sizes, cls = '', eager = false) => {
  const set = [512, 1024].concat(m.w >= 1300 ? [2048] : []).map((x) => `${img(m.s, x)} ${x}w`).join(', ');
  return `<img${cls ? ` class="${cls}"` : ''} src="${img(m.s, 1024)}" srcset="${set}" sizes="${sizes}" alt="${esc(m.alt)}"${eager ? '' : ' loading="lazy"'} decoding="async" width="${m.w}" height="${m.h}">`;
};

// ---------- Bildfenster (alle Bilder eines Projekts) ----------
const itemHaus = (p) => ({ name: p.name, label: p.label, text: p.zeile, extra: p.extra, href: url(p), imgs: p.img });
const itemBau = (b) => ({ name: b.name, label: `${b.kat} / ${b.region}`, text: b.txt, imgs: [b] });
const itemWand = () => ({ name: 'Weitere Häuser', label: MEHR.info, text: MEHR.txt, imgs: WALL });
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
const secKontakt = () => `<section class="s sko on-weiss"><div class="wrap sko__g">
  <div><h2 class="s__h dsp">${esc(KONTAKT.h)}</h2><p class="s__p">${esc(KONTAKT.txt)}</p></div>
  <form class="sko__f on-gelb" novalidate>${KONTAKT.felder.map(([l, a]) => `<label><span class="inf">${esc(l)}</span><input name="${a}" autocomplete="${a}" placeholder="${esc(l)}"></label>`).join('')}
    <label class="sko__w"><span class="inf">Nachricht</span><textarea rows="3" placeholder="Grundstück, Zeitplan, Fragen"></textarea></label>
    <button type="submit" class="btn inf sko__s">Anfrage senden</button><p class="sko__n inf" role="status" hidden>Vorschau: Hier sendet das echte Formular von griffner.com.</p></form>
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

// Leiste: Modus anzeigen, Varianten-Links behalten den Modus
$$('.vb__m a').forEach((a) => { if ((a.dataset.m === 'statisch') === STATIC) a.setAttribute('aria-current', 'true'); });
if (STATIC) $$('.vb__nav a[href^="projekte-"]').forEach((a) => { a.href += '?m=statisch'; });
if (reduce) $('.vb__m')?.setAttribute('title', 'Weniger Bewegung ist eingestellt, darum statisch');

({ 1: v1, 2: v2, 3: v3, 4: v4, 5: v5, 6: v6, 7: v7, 8: v8 })[V]?.();
bindOpen(app);
bindForm();
