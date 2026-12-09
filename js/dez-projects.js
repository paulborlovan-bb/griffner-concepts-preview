// /projects als Galerie, fünf Varianten (projects-1 … 5.html, body data-v). Daten von den Live-Seiten (data/dez-projekte.js),
// Gestaltung css/dez.css. Klick auf ein Projekt öffnet das Bildfenster (alle Bilder, Zahlen, Link zur Live-Projektseite).
// 1 Streuung (lose gesetzt, Raster/Liste) · 2 Mosaik (dicht, Sand) · 3 Namen (Bild folgt dem Zeiger) · 4 Index und Bühne · 5 Reihe und Bildwand
import { HAEUSER, WEITERE, img } from '../data/dez-projekte.js';

const ALL = [
  ...HAEUSER.map((h) => ({ ...h, typ: 'haus', kat: 'Haus' })),
  ...WEITERE.map((w, i) => ({ ...w, typ: 'bau', nr: 'B' + (i + 1), facts: [], key: null })),
];
// Alt-Text im CMS passt nicht zum Bild (zeigt die Villen, nicht ein Atrium)
const park = ALL.find((p) => p.name === 'Wohnen im Park'); if (park) park.img[0].alt = 'Weiße Villen mit Balkonen im Park am Rosenhain in Graz';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const key = (p) => (p.key ? `${p.key[0]} ${p.key[1]}` : p.kat);
const url = (p) => (p.slug ? `https://griffner.com/projects/${p.slug}` : '');
const pic = (p, i = 0, w = 1024, cls = '', sizes = '') => {
  const m = p.img[i]; if (!m) return '';
  const set = [512, 1024, 2048].filter((x) => x <= Math.max(1024, m.w * 1.5)).map((x) => `${img(m.s, x)} ${x}w`).join(', ');
  return `<img${cls ? ` class="${cls}"` : ''} src="${img(m.s, w)}" srcset="${set}" sizes="${sizes || '50vw'}" alt="${esc(m.alt)}" loading="lazy" decoding="async" width="${m.w}" height="${m.h}">`;
};
const V = document.body.dataset.v;
const app = $('#app');

// ---------- Kopf mit Filter ----------
const N = { alle: ALL.length, haus: HAEUSER.length, bau: WEITERE.length };
function kopf(titel = 'Projects') {
  return `<header class="ph wrap">
  <div><p class="inf dim" style="margin:0 0 18px">Das hier ist kein Rendering.</p><h1 class="ph__h dsp">${titel}<sup>(${N.alle})</sup></h1></div>
  <div class="pf" role="group" aria-label="Filter">
    <button type="button" class="inf" data-f="alle" aria-pressed="true">Alle ${N.alle}</button>
    <button type="button" class="inf" data-f="haus" aria-pressed="false">Häuser ${N.haus}</button>
    <button type="button" class="inf" data-f="bau" aria-pressed="false">Wohnbau und Büro ${N.bau}</button>
  </div>
</header>`;
}
const ENDE = `<section class="pp-end wrap"><h2 class="dsp">Dein Haus könnte das nächste sein.</h2><div class="pp-end__b"><a class="btn btn--g inf" href="https://griffner.com/catalogue">Katalog anfordern</a><a class="btn inf" href="https://griffner.com/visit">Besuch anfragen</a></div></section>`;
let onFilter = () => {};
function filter() {
  $$('.pf button').forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.f;
    $$('.pf button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-typ]').forEach((el) => { el.hidden = f !== 'alle' && el.dataset.typ !== f; });
    onFilter(f);
  }));
}

// ---------- Bildfenster ----------
let lb, lbP, lbI = 0, lbBack = null;
function lbBuild() {
  lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Projektbilder');
  lb.innerHTML = `<div class="lb__top"><span class="lb__t inf" data-lb-t></span><span class="lb__c inf" data-lb-c></span><button type="button" class="lb__x" data-lb-x aria-label="Schließen"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1l14 14M15 1L1 15" stroke="currentColor" stroke-width="1.2"/></svg></button></div>
  <div class="lb__st" data-lb-st><div class="lb__nav"><button type="button" class="ar" data-lb-d="-1" aria-label="Vorheriges Bild">←</button><button type="button" class="ar" data-lb-d="1" aria-label="Nächstes Bild">→</button></div></div>
  <div class="lb__th" data-lb-th></div>
  <aside class="lb__in"><p class="inf dim" data-lb-r style="margin:0"></p><h2 class="lb__n dsp" data-lb-n></h2><p class="lb__l" data-lb-l></p><div class="lb__fk" data-lb-fk></div><a class="btn inf" data-lb-go target="_blank" rel="noopener">Projekt ansehen</a></aside>`;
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
function lbOpen(p, i = 0) {
  if (!lb) lbBuild();
  lbP = p; lbBack = document.activeElement;
  $('[data-lb-t]', lb).textContent = p.name;
  $('[data-lb-r]', lb).textContent = [p.nr && p.typ === 'haus' && p.nr !== 'FH' ? 'Projects / ' + p.nr : p.kat, p.region].filter(Boolean).join(' · ');
  $('[data-lb-n]', lb).textContent = p.name;
  $('[data-lb-l]', lb).textContent = p.lead || '';
  $('[data-lb-fk]', lb).innerHTML = (p.facts || []).slice(0, 3).map((f) => `<div><b>${esc(f[0])}${f[1] ? ' ' + esc(f[1]) : ''}</b><span>${esc(f[2])}</span></div>`).join('');
  const go = $('[data-lb-go]', lb); go.hidden = !p.slug; if (p.slug) go.href = url(p);
  $('[data-lb-st]', lb).querySelectorAll('img').forEach((x) => x.remove());
  $('[data-lb-st]', lb).insertAdjacentHTML('afterbegin', p.img.map((m, k) => `<img src="${img(m.s, 2048)}" alt="${esc(m.alt)}" decoding="async"${k === i ? '' : ' loading="lazy"'} hidden>`).join(''));
  $('[data-lb-th]', lb).innerHTML = p.img.length > 1 ? p.img.map((m, k) => `<button type="button" data-k="${k}" aria-label="Bild ${k + 1}"><img src="${img(m.s, 512)}" alt="" loading="lazy"></button>`).join('') : '';
  $$('[data-lb-th] button', lb).forEach((b) => b.addEventListener('click', () => lbShow(+b.dataset.k)));
  $$('.lb__nav .ar', lb).forEach((b) => { b.hidden = p.img.length < 2; });
  document.documentElement.classList.add('is-lb');
  lb.classList.add('is-open');
  lbShow(i, true);
  $('[data-lb-x]', lb).focus();
}
function lbShow(i, now) {
  const n = lbP.img.length; lbI = (i + n) % n;
  $$('[data-lb-st] img', lb).forEach((x, k) => { const on = k === lbI; x.hidden = !on; x.classList.remove('is-on'); if (on) requestAnimationFrame(() => x.classList.add('is-on')); });
  [lbI + 1, lbI - 1].forEach((k) => { const m = lbP.img[(k + n) % n]; if (m) new Image().src = img(m.s, 2048); });
  $('[data-lb-c]', lb).textContent = `${String(lbI + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  $$('[data-lb-th] button', lb).forEach((b, k) => { b.setAttribute('aria-current', String(k === lbI)); if (k === lbI) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: now || reduce ? 'auto' : 'smooth' }); });
}
function lbClose() { lb.classList.remove('is-open'); document.documentElement.classList.remove('is-lb'); lbBack?.focus?.(); }
const opener = (p) => (e) => { e.preventDefault(); lbOpen(p, 0); };

// ---------- 1 Streuung ----------
// Lose gesetzt: Spalte, Breite, Versatz nach unten und Format wechseln im Muster (wie ein Skizzenbuch), zwei je Zeile
const SPOT = [
  { c: 1, s: 5, t: 0, r: '3/2' }, { c: 7, s: 6, t: 10, r: '3/2' },
  { c: 3, s: 3, t: 0, r: '4/5' }, { c: 8, s: 4, t: 7, r: '4/3' },
  { c: 1, s: 6, t: 4, r: '3/2' }, { c: 9, s: 3, t: 0, r: '4/5' },
  { c: 2, s: 4, t: 0, r: '4/3' }, { c: 7, s: 5, t: 12, r: '3/2' },
];
function v1() {
  app.innerHTML = kopf() + `<div class="wrap"><div class="p1"></div><div class="p1l" role="list"></div></div>
  <div class="p1t inf" role="group" aria-label="Ansicht"><button type="button" aria-pressed="true" data-t="raster">Raster</button><button type="button" aria-pressed="false" data-t="liste">Liste</button></div>
  <div class="p1h" aria-hidden="true"><img alt=""></div>` + ENDE;
  const grid = $('.p1'), list = $('.p1l'), hov = $('.p1h'), hovImg = $('img', hov);
  const draw = (f = 'alle') => {
    const vis = ALL.filter((p) => f === 'alle' || p.typ === f);
    grid.innerHTML = vis.map((p, i) => { const s = SPOT[i % SPOT.length]; return `<a class="p1__it" href="${url(p) || '#'}" data-p="${ALL.indexOf(p)}" style="grid-column:${s.c} / span ${s.s};margin-top:${s.t}vw">
      <figure class="p1__f" style="aspect-ratio:${s.r}">${pic(p, 0, 1024, '', `(max-width:760px) 90vw, ${Math.round(s.s / 12 * 100)}vw`)}</figure>
      <div class="p1__c"><span class="p1__n">${esc(p.name)}</span><span class="p1__k">${esc(key(p))}</span><span class="p1__r inf">${esc(p.region)}</span></div></a>`; }).join('');
    $$('.p1__it', grid).forEach((a) => a.addEventListener('click', opener(ALL[+a.dataset.p])));
  };
  list.innerHTML = ALL.map((p, i) => `<button type="button" role="listitem" data-typ="${p.typ}" data-p="${i}"><span class="inf dim">${esc(p.nr)}</span><span class="dsp">${esc(p.name)}</span><span class="p1l__r">${esc(p.region)}</span><span class="p1l__t inf dim">${esc(p.kat)}</span><span class="p1l__k">${esc(key(p))}</span></button>`).join('');
  $$('button', list).forEach((b) => {
    const p = ALL[+b.dataset.p];
    b.addEventListener('click', opener(p));
    if (fine) { b.addEventListener('mouseenter', () => { hovImg.src = img(p.img[0].s, 512); hov.classList.add('is-on'); }); b.addEventListener('mouseleave', () => hov.classList.remove('is-on')); }
  });
  if (fine) addEventListener('mousemove', (e) => { hov.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 60}px)`; }, { passive: true });
  $$('.p1t button').forEach((b) => b.addEventListener('click', () => {
    $$('.p1t button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    app.classList.toggle('is-liste', b.dataset.t === 'liste');
  }));
  onFilter = draw; draw();
}

// ---------- 2 Mosaik ----------
// Kachelgrößen in Spalten × Reihen (12er Raster); dense füllt die Lücken, kleine Kacheln bleiben als Luft
const TILE = [[5, 5], [4, 3], [3, 4], [4, 4], [4, 3], [5, 4], [3, 3], [4, 5], [5, 3], [3, 4], [4, 3], [4, 4], [5, 4]];
function v2() {
  app.innerHTML = kopf() + `<div class="wrap"><div class="p2">${ALL.map((p, i) => {
    const [c, r] = TILE[i % TILE.length];
    return `<a class="p2__it" href="${url(p) || '#'}" data-p="${i}" data-typ="${p.typ}" style="--c:${c};--r:${r};grid-column:span ${c};grid-row:span ${r}">
      ${pic(p, 0, 1024, '', `(max-width:760px) 90vw, ${Math.round(c / 12 * 100)}vw`)}
      <span class="p2__o"><span class="inf">${esc(p.name)}</span><span>${esc(p.region)}${p.key ? ' · ' + esc(key(p)) : ''}</span></span>
      <span class="p2__tag inf">${esc(p.name)}</span></a>`;
  }).join('')}</div></div>` + ENDE;
  $$('.p2__it').forEach((a) => a.addEventListener('click', opener(ALL[+a.dataset.p])));
  // Telefon: 6er Raster, Kacheln halb so breit (mindestens 3), Reihen wie Spalten
  const mq = matchMedia('(max-width:760px)');
  const fit = () => $$('.p2__it').forEach((a) => {
    const c = +a.style.getPropertyValue('--c'), r = +a.style.getPropertyValue('--r');
    a.style.gridColumn = `span ${mq.matches ? (c >= 5 ? 6 : 3) : c}`; a.style.gridRow = `span ${mq.matches ? (c >= 5 ? 3 : r >= 4 ? 3 : 2) : r}`;
  });
  mq.addEventListener('change', fit); fit();
}

// ---------- 3 Namen ----------
function v3() {
  const row = (p) => `<a class="p3__r" href="${url(p) || '#'}" data-p="${ALL.indexOf(p)}" data-typ="${p.typ}"><span class="inf">${esc(p.nr)}</span><span class="p3__n dsp">${esc(p.name)}</span><span class="p3__m inf"><span>${esc(p.region)}</span><span>${esc(key(p))}</span></span></a>`;
  app.innerHTML = kopf() + `<div class="wrap p3"><div class="p3__img" aria-hidden="true">${ALL.map((p, i) => `<img src="${img(p.img[0].s, 1024)}" alt="" data-i="${i}" loading="lazy" decoding="async" hidden>`).join('')}</div>
  <div class="p3__l">${HAEUSER.map((h) => row(ALL.find((p) => p.slug === h.slug))).join('')}<p class="p3__sep inf" data-typ="bau">Wohnbau und Büro</p>${ALL.filter((p) => p.typ === 'bau').map(row).join('')}</div></div>` + ENDE;
  const box = $('.p3__img'), pics = $$('img', box), rows = $$('.p3__r');
  let on = -1, tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, raf = 0;
  const show = (i) => { if (i === on) return; on = i; pics.forEach((p, k) => { p.hidden = k !== i; }); box.classList.toggle('is-on', i >= 0); rows.forEach((r) => r.classList.toggle('is-mid', +r.dataset.p === i)); };
  rows.forEach((r) => r.addEventListener('click', opener(ALL[+r.dataset.p])));
  const touch = !fine || matchMedia('(max-width:760px)').matches;
  if (!touch) {
    rows.forEach((r) => { r.addEventListener('mouseenter', () => show(+r.dataset.p)); });
    $('.p3__l').addEventListener('mouseleave', () => show(-1));
    const tick = () => { x += (tx - x) * (reduce ? 1 : 0.14); y += (ty - y) * (reduce ? 1 : 0.14); box.style.transform = `translate(${x - box.offsetWidth / 2}px, ${y - box.offsetHeight / 2}px)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0; };
    addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  } else {
    // Telefon: die Zeile auf Höhe der Bildschirmmitte ist aktiv, ihr Bild steht in der Mitte hinter der Schrift
    const pick = () => { const mid = innerHeight * 0.4; let best = -1, d = 1e9; rows.forEach((r) => { if (r.hidden) return; const b = r.getBoundingClientRect(); const c = Math.abs(b.top + b.height / 2 - mid); if (c < d && b.bottom > 0 && b.top < innerHeight) { d = c; best = +r.dataset.p; } }); const l = $('.p3__l').getBoundingClientRect(); show(l.top < mid && l.bottom > mid ? best : -1); };
    addEventListener('scroll', () => requestAnimationFrame(pick), { passive: true }); pick();
  }
}

// ---------- 4 Index und Bühne ----------
function v4() {
  app.innerHTML = kopf() + `<div class="wrap p4"><nav class="p4__l" aria-label="Projekte"><ul role="tablist">${ALL.map((p, i) => `<li data-typ="${p.typ}"><button type="button" class="p4__b" role="tab" aria-selected="${!i}" data-p="${i}"><span class="inf">${esc(p.nr)}</span><span class="dsp">${esc(p.name)}</span><small>${esc(p.region)}</small></button></li>`).join('')}</ul></nav>
  <div class="p4__st" role="tabpanel" aria-live="polite"><div class="p4__big" data-big></div><div class="p4__th" data-th></div>
  <div class="p4__i"><div><p class="inf dim" data-r style="margin:0 0 12px"></p><h2 class="p4__name dsp" data-n></h2><p class="p4__lead" data-l></p></div><div class="p4__fk" data-fk></div></div></div></div>` + ENDE;
  const big = $('[data-big]'), th = $('[data-th]');
  let cur = -1, k = 0, hovT = 0;
  const pickImg = (j) => { k = j; $$('img', big).forEach((x, n) => x.classList.toggle('is-on', n === j)); $$('button', th).forEach((b, n) => b.setAttribute('aria-current', String(n === j))); };
  const go = (i) => {
    if (i === cur) return; cur = i; const p = ALL[i];
    $$('.p4__b').forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.p === i)));
    big.innerHTML = p.img.map((m, n) => `<img src="${img(m.s, 2048)}" alt="${esc(m.alt)}"${n ? ' loading="lazy"' : ''} decoding="async">`).join('') + `<button type="button" aria-label="${esc(p.name)}: alle Bilder groß ansehen"></button>`;
    th.innerHTML = p.img.length > 1 ? p.img.map((m, n) => `<button type="button" aria-label="Bild ${n + 1}"><img src="${img(m.s, 512)}" alt="" loading="lazy"></button>`).join('') : '';
    $$('button', th).forEach((b, n) => { b.addEventListener('click', () => pickImg(n)); if (fine) b.addEventListener('mouseenter', () => pickImg(n)); });
    $('button', big).addEventListener('click', () => lbOpen(p, k));
    $('[data-r]').textContent = [p.typ === 'haus' ? (p.nr === 'FH' ? 'Campus' : 'Projects / ' + p.nr) : p.kat, p.region].join(' · ');
    $('[data-n]').textContent = p.name; $('[data-l]').textContent = p.lead || '';
    $('[data-fk]').innerHTML = (p.facts || []).slice(0, 3).map((f) => `<div><b>${esc(f[0])}${f[1] ? ' ' + esc(f[1]) : ''}</b><span>${esc(f[2])}</span></div>`).join('') + (p.slug ? `<a class="btn inf p4__go" href="${url(p)}" target="_blank" rel="noopener">Projekt ansehen</a>` : '');
    requestAnimationFrame(() => pickImg(0));
    const b = $(`.p4__b[data-p="${i}"]`); if (matchMedia('(max-width:900px)').matches) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
  };
  $$('.p4__b').forEach((b) => {
    const i = +b.dataset.p;
    b.addEventListener('click', () => go(i));
    if (fine) { b.addEventListener('mouseenter', () => { clearTimeout(hovT); hovT = setTimeout(() => go(i), 110); }); b.addEventListener('mouseleave', () => clearTimeout(hovT)); }
    b.addEventListener('keydown', (e) => { const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const vis = $$('.p4__b').filter((x) => !x.closest('li').hidden); const n = vis[(vis.findIndex((x) => +x.dataset.p === cur) + d + vis.length) % vis.length]; go(+n.dataset.p); n.focus(); });
  });
  onFilter = (f) => { const first = ALL.findIndex((p) => f === 'alle' || p.typ === f); if (f !== 'alle' && ALL[cur].typ !== f) go(first); };
  go(0);
}

// ---------- 5 Reihe und Bildwand ----------
function v5() {
  const bilder = ALL.flatMap((p, i) => p.img.map((m, k) => ({ p: i, k, m })));
  app.innerHTML = kopf() + `<section class="wrap p5r" aria-label="Alle Projekte in einer Reihe">
    <div class="p5r__ctl"><button type="button" class="ar" data-d="-1" aria-label="Zurück">←</button><button type="button" class="ar" data-d="1" aria-label="Weiter">→</button><div class="p5r__bar" aria-hidden="true"><span></span></div><span class="inf dim" data-cnt></span></div>
    <div class="p5r__row" tabindex="0" aria-label="Projekte, zum Blättern ziehen oder wischen">${ALL.map((p, i) => `<a class="p5c" href="${url(p) || '#'}" data-p="${i}" data-typ="${p.typ}" draggable="false"><figure class="p5c__f">${pic(p, 0, 1024, '', '(max-width:760px) 70vw, 24vw')}</figure><div class="p5c__c"><span class="p5c__nr inf">${esc(p.nr)}</span><span class="dsp">${esc(p.name)}</span><span class="inf dim">${esc(key(p))}</span><small>${esc(p.region)}</small></div></a>`).join('')}</div>
  </section>
  <section class="wrap p5w" aria-label="Alle Bilder"><div class="p5w__h"><h2 class="dsp">Alle Bilder<sup class="inf" style="font-size:.25em;vertical-align:top;margin-left:.4em" data-bn>(${bilder.length})</sup></h2><p class="inf dim" style="margin:0">Klick öffnet das Bild groß</p></div>
    <div class="p5w__c" role="group" aria-label="Nach Projekt filtern"><button type="button" class="inf" aria-pressed="true" data-h="-1">Alle</button>${ALL.map((p, i) => `<button type="button" class="inf" aria-pressed="false" data-h="${i}" data-typ="${p.typ}">${esc(p.name)}</button>`).join('')}</div>
    <div class="p5w__g">${bilder.map((b, n) => `<button type="button" class="p5w__it" data-p="${b.p}" data-k="${b.k}" data-typ="${ALL[b.p].typ}"><img src="${img(b.m.s, 512)}" srcset="${img(b.m.s, 512)} 512w, ${img(b.m.s, 1024)} 1024w" sizes="(max-width:760px) 50vw, 25vw" alt="${esc(b.m.alt)}" width="${b.m.w}" height="${b.m.h}" loading="lazy" decoding="async"><span class="inf">${esc(ALL[b.p].name)}</span></button>`).join('')}</div>
  </section><div class="p5cur inf" aria-hidden="true">Ziehen</div>` + ENDE;
  // Reihe: ziehen mit der Maus, Pfeile, Balken zeigt die Stelle
  const row = $('.p5r__row'), bar = $('.p5r__bar span'), cnt = $('[data-cnt]'), cur = $('.p5cur');
  const upd = () => { const max = row.scrollWidth - row.clientWidth; const w = row.clientWidth / row.scrollWidth; bar.style.setProperty('--w', (w * 100).toFixed(1) + '%'); bar.style.setProperty('--x', (max ? (row.scrollLeft / max) * (1 / w - 1) * 100 : 0).toFixed(1) + '%'); const vis = $$('.p5c', row).filter((c) => !c.hidden); const first = vis.findIndex((c) => c.offsetLeft + c.offsetWidth / 2 > row.scrollLeft + 1); cnt.textContent = `${String(Math.max(1, first + 1)).padStart(2, '0')} / ${String(vis.length).padStart(2, '0')}`; $('[data-d="-1"]').disabled = row.scrollLeft < 4; $('[data-d="1"]').disabled = row.scrollLeft > max - 4; };
  row.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); addEventListener('resize', upd); upd();
  $$('.p5r__ctl .ar').forEach((b) => b.addEventListener('click', () => row.scrollBy({ left: +b.dataset.d * row.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' })));
  let down = null, moved = 0;
  row.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: row.scrollLeft }; moved = 0; });
  addEventListener('pointermove', (e) => { if (fine) { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; } if (!down) return; const d = e.clientX - down.x; moved = Math.max(moved, Math.abs(d)); if (moved > 6) row.classList.add('is-drag'); row.scrollLeft = down.s - d; });
  addEventListener('pointerup', () => { if (!down) return; down = null; setTimeout(() => row.classList.remove('is-drag'), 0); });
  if (fine) { row.addEventListener('mouseenter', () => cur.classList.add('is-on')); row.addEventListener('mouseleave', () => cur.classList.remove('is-on')); }
  $$('.p5c').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); if (moved > 6) return; lbOpen(ALL[+a.dataset.p], 0); }));
  // Bildwand: Filter nach Haus, Klick öffnet das Bildfenster beim angeklickten Bild
  $$('.p5w__it').forEach((b) => b.addEventListener('click', () => lbOpen(ALL[+b.dataset.p], +b.dataset.k)));
  let typ = 'alle';
  const wall = (h) => { $$('.p5w__c button').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.h === h))); let n = 0; $$('.p5w__it').forEach((b) => { const ok = (h < 0 ? typ === 'alle' || b.dataset.typ === typ : +b.dataset.p === h); b.hidden = !ok; n += ok; }); $('[data-bn]').textContent = `(${n})`; };
  $$('.p5w__c button').forEach((b) => b.addEventListener('click', () => wall(+b.dataset.h)));
  onFilter = (f) => { typ = f; row.scrollLeft = 0; upd(); wall(-1); };
}

// ---------- Runde 2 (09.12., Paul: „scroll based, simpler, clean, modern“): 6 Folge · 7 Querfahrt · 8 Geteilt ----------
// Nur die neun Häuser groß; Wohnbau und Büro (kleine Bilder im CMS) als ruhige Reihe darunter. Kein Filter.
const HAUS = ALL.filter((p) => p.typ === 'haus');
const BAU = ALL.filter((p) => p.typ === 'bau');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const barH = () => $('.vb')?.offsetHeight || 0;
const TICKS = []; let tRaf = 0;
const run = () => { tRaf = 0; TICKS.forEach((f) => f()); };
const onScroll = (f) => {
  if (!TICKS.length) { const q = () => { if (!tRaf) tRaf = requestAnimationFrame(run); }; addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); }
  TICKS.push(f); f();
};
const kopfS = (sub, cls = '') => `<header class="ph wrap ${cls}"><div><p class="inf dim" style="margin:0 0 18px">Das hier ist kein Rendering.</p><h1 class="ph__h dsp">Projects<sup>(${N.alle})</sup></h1></div>${sub ? `<p class="ph__sub">${sub}</p>` : ''}</header>`;
const weitere = () => `<section class="pw wrap" aria-label="Wohnbau und Büro"><div class="pw__h"><h2 class="inf">Wohnbau und Büro</h2><span class="inf dim">(${String(BAU.length).padStart(2, '0')})</span></div>
  <div class="pw__g">${BAU.map((p) => `<a class="pw__it" href="#" data-p="${ALL.indexOf(p)}"><figure>${pic(p, 0, 1024, '', '(max-width:760px) 50vw, 25vw')}</figure><span class="dsp">${esc(p.name)}</span><small>${esc(p.region)}</small></a>`).join('')}</div></section>`;
const bindOpen = (sel) => $$(sel).forEach((a) => a.addEventListener('click', opener(ALL[+a.dataset.p])));

// 6 Folge: ein Haus nach dem anderen, groß. Das Bild öffnet sich beim Hereinscrollen (Rand geht auf, Zoom geht zurück)
function v6() {
  app.innerHTML = kopfS('Neun Häuser, eins nach dem anderen. Ein Klick zeigt alle Bilder.') + `<div class="wrap p6">${HAUS.map((p) => `<a class="p6__it" href="${url(p)}" data-p="${ALL.indexOf(p)}">
    <figure class="p6__f">${pic(p, 0, 2048, '', '(max-width:760px) 100vw, 94vw')}</figure>
    <div class="p6__c"><span class="inf dim">${esc(p.nr)}</span><h2 class="p6__n dsp">${esc(p.name)}</h2><span class="p6__r">${esc(p.region)}</span><span class="p6__k">${esc(key(p))}</span></div></a>`).join('')}</div>` + weitere() + ENDE;
  bindOpen('.p6__it'); bindOpen('.pw__it');
  if (reduce) return;
  const fs = $$('.p6__f');
  onScroll(() => { const vh = innerHeight; fs.forEach((f) => { const r = f.getBoundingClientRect(); f.style.setProperty('--q', clamp((vh - r.top) / (vh * 0.7)).toFixed(3)); }); });
}

// 7 Querfahrt: die Seite bleibt stehen, Scrollen fährt die Reihe der Häuser entlang; Bilder leicht gegenläufig
function v7() {
  app.innerHTML = `<section class="p7" aria-label="Die neun Häuser in einer Reihe"><div class="p7__pin"><div class="p7__tr">
    <div class="p7__intro"><p class="inf dim" style="margin:0 0 18px">Das hier ist kein Rendering.</p><h1 class="ph__h dsp">Projects<sup>(${N.alle})</sup></h1><p class="p7__sub">Neun Häuser von Kärnten bis Bayern. Scrollen fährt die Reihe entlang, ein Klick zeigt alle Bilder.</p></div>
    ${HAUS.map((p) => `<a class="p7__c" href="${url(p)}" data-p="${ALL.indexOf(p)}"><figure class="p7__f">${pic(p, 0, 2048, '', '(max-width:760px) 80vw, 64vw').replace(' loading="lazy"', '')}</figure><div class="p7__cap"><span class="inf dim">${esc(p.nr)}</span><span class="dsp">${esc(p.name)}</span><span class="p7__k">${esc(key(p))}</span></div></a>`).join('')}
  </div><div class="p7__foot"><span class="inf" data-cnt></span><div class="p7__bar" aria-hidden="true"><span></span></div><span class="inf dim" data-nm></span></div></div></section>` + weitere() + ENDE;
  bindOpen('.p7__c'); bindOpen('.pw__it');
  const sec = $('.p7'), pin = $('.p7__pin'), tr = $('.p7__tr'), bar = $('.p7__bar span'), cnt = $('[data-cnt]'), nm = $('[data-nm]');
  const cards = $$('.p7__c'), imgs = $$('.p7__f img');
  let over = 0, runLen = 1, pos = [];
  // höchstens etwa vier Bildschirme Scrollweg; ist die Reihe länger, fährt sie etwas schneller als der Finger
  const size = () => { over = Math.max(0, tr.scrollWidth - innerWidth); runLen = Math.max(1, over / Math.max(1, over / (innerHeight * 4))); sec.style.height = pin.offsetHeight + runLen + 'px'; pos = cards.map((c) => [c.offsetLeft, c.offsetWidth]); };
  size(); addEventListener('resize', size);
  // Tastatur: ein Haus mit Fokus wird in die Mitte gefahren
  cards.forEach((c, i) => c.addEventListener('focus', () => {
    const [l, w] = pos[i]; const p = clamp((l + w / 2 - innerWidth / 2) / Math.max(1, over));
    scrollTo({ top: scrollY + sec.getBoundingClientRect().top - barH() + p * runLen, behavior: 'auto' });
  }));
  let shown = -1;
  onScroll(() => {
    const p = clamp((barH() - sec.getBoundingClientRect().top) / runLen), x = p * over;
    tr.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`;
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
    let best = 0, d = 1e9;
    pos.forEach(([l, w], i) => {
      const c = (l + w / 2 - x - innerWidth / 2) / innerWidth;
      if (Math.abs(c) < d) { d = Math.abs(c); best = i; }
      if (!reduce && Math.abs(c) < 1.4) imgs[i].style.transform = `translate3d(${(-c * 5).toFixed(2)}%,0,0)`;
    });
    if (best !== shown) { shown = best; cnt.textContent = `${String(best + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`; nm.textContent = HAUS[best].name; }
  });
}

// 8 Geteilt: links stehen Titel, Liste und das aktuelle Haus; rechts laufen die Bilder. Das Bild in der Mitte bestimmt links
function v8() {
  app.innerHTML = kopfS('', 'p8__kopf') + `<div class="wrap p8"><aside class="p8__l"><div class="p8__st">
    <div class="p8__top"><p class="inf dim" style="margin:0 0 18px">Das hier ist kein Rendering.</p><h1 class="p8__h dsp">Projects<sup>(${N.alle})</sup></h1></div>
    <ol class="p8__nav" aria-label="Häuser">${HAUS.map((p, i) => `<li><button type="button" data-i="${i}" aria-current="${!i}"><span class="inf">${esc(p.nr)}</span><span>${esc(p.name)}</span></button></li>`).join('')}</ol>
    <div class="p8__in" aria-live="polite"><p class="p8__now"><span class="inf" data-nr></span><span class="dsp" data-n></span></p><p class="p8__r" data-r></p><p class="p8__k" data-k></p><a class="btn inf p8__go" data-go target="_blank" rel="noopener">Projekt ansehen</a></div>
  </div></aside>
  <div class="p8__list">${HAUS.map((p, i) => `<a class="p8__it" href="${url(p)}" data-p="${ALL.indexOf(p)}" data-i="${i}"><figure style="aspect-ratio:${p.img[0].w}/${p.img[0].h}">${pic(p, 0, 2048, '', '(max-width:760px) 100vw, 62vw')}</figure><p class="p8__cap"><span class="inf dim">${esc(p.nr)}</span><span>${esc(p.name)}</span></p></a>`).join('')}</div></div>` + weitere() + ENDE;
  bindOpen('.p8__it'); bindOpen('.pw__it');
  const its = $$('.p8__it'), btn = $$('.p8__nav button');
  let cur = -1;
  const go = (i) => {
    if (i === cur) return; cur = i; const p = HAUS[i];
    btn.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    its.forEach((a, k) => a.classList.toggle('is-on', k === i));
    $('[data-nr]').textContent = p.nr; $('[data-n]').textContent = p.name; $('[data-r]').textContent = p.region;
    $('[data-k]').textContent = key(p); $('[data-go]').href = url(p);
  };
  btn.forEach((b, i) => b.addEventListener('click', () => its[i].scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })));
  onScroll(() => {
    const mid = barH() + (innerHeight - barH()) * 0.5;
    let best = 0, d = 1e9;
    its.forEach((a, i) => { const b = a.getBoundingClientRect(); const m = Math.abs(b.top + b.height / 2 - mid); if (m < d) { d = m; best = i; } });
    go(best);
  });
}

({ 1: v1, 2: v2, 3: v3, 4: v4, 5: v5, 6: v6, 7: v7, 8: v8 })[V]?.();
filter();
