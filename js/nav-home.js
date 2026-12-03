/* Navigation der Startseite, drei Varianten (navigation-home.html, 2026-12-03, Runde 2: echte HTML-Seite statt Bildschirmfotos).
   Aktueller Abschnitt: der letzte, dessen Anfang höher als 35 % der Fensterhöhe liegt. Farbe der Leisten (02, 03) folgt dem
   Block mit data-tone unter der Fenstermitte. Springen: eigenes Scrollen mit fester Dauer, damit lange Wege nicht ewig dauern.
   01 Spalte  Desktop: feste Spalte mit Symbol + Name, Seite rückt nach rechts. Telefon: Symbolleiste unten.
   02 Leiste  Desktop: Symbole im linken Rand, Namen klappen beim Darüberfahren auf. Telefon: Leiste rechts beim Hochscrollen.
   03 Linie   Desktop: Fortschrittslinie mit den Abschnitten an ihrer Stelle auf der Seite. Telefon: Knopf unten rechts + Raster.
   Dazu die Seite selbst: Erscheinen der Blöcke, Filme nur im Bild, Gregor mit Ton, Projects-Bild, Journey-Läufer, Formular. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const pad2 = n => String(n).padStart(2, '0');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 900px)');
const PROBE = .35;
document.documentElement.classList.add('nh-js');

const ICON = {
  start: 'M5 4.5h14M12 20V9M7.5 13.5 12 9l4.5 4.5',
  haltung: 'M3.5 6.5h10v9h-10zM10.5 9.5h10v9h-10z',
  gregor: 'M3 5h18v14H3zM10 9.2v5.6l4.6-2.8z',
  kapitel: 'M4 4h4v7H4zM10 4h4v7h-4zM16 4h4v7h-4zM4 13h4v7H4zM10 13h4v7h-4zM16 13h4v7h-4z',
  concepts: 'M3 11 12 4l9 7M5.5 9.2V20h13V9.2M10 20v-5h4v5',
  projects: 'M3 5h18v14H3zM3 16l5-5 4.5 4.5 3-3L21 18',
  services: 'M12 3.5 21 8l-9 4.5L3 8zM3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5',
  journey: 'M3.5 17.5h3v3h-3zM17.5 3.5h3v3h-3zM6.5 19h7a3.25 3.25 0 0 0 0-6.5h-3a3.25 3.25 0 0 1 0-6.5h7',
  news: 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5',
  visit: 'M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11zM10.5 8.5h3v3h-3z',
  contact: 'M3 4h18v12H10l-5 4v-4H3zM7 8.5h10M7 11.5h6',
  x: 'M6 6l12 12M18 6 6 18',
};
const svg = id => `<svg class="nh-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[id]}"/></svg>`;

/* Abschnitte = ids in navigation-home.html. Finale und Fuß zählen zu Contact. */
const ABSCHNITTE = [
  { id: 'start', name: 'Start' }, { id: 'haltung', name: 'Haltung' }, { id: 'gregor', name: 'Gregor' },
  { id: 'kapitel', name: 'Kapitel' }, { id: 'concepts', name: 'Concepts' }, { id: 'projects', name: 'Projects' },
  { id: 'services', name: 'Services' }, { id: 'journey', name: 'Journey' }, { id: 'news', name: 'News' },
  { id: 'visit', name: 'Visit' }, { id: 'contact', name: 'Contact' },
];
const N = ABSCHNITTE.length;
const SECS = ABSCHNITTE.map(a => document.getElementById(a.id));
const TONES = $$('[data-tone]');

const NOTES = {
  1: '<b>01 Spalte.</b> Symbol und Name jedes Abschnitts sind immer sichtbar, die Seite rückt dafür nach rechts. Am Telefon eine Leiste mit Symbolen unten.',
  2: '<b>02 Leiste.</b> Nur Symbole im linken Rand, unter dem Menü. Beim Darüberfahren klappen die Namen auf. Am Telefon kommt die Leiste rechts beim Hochscrollen.',
  3: '<b>03 Linie.</b> Eine Fortschrittslinie als Karte der Seite: jeder Abschnitt sitzt dort, wo er auf der Seite liegt. Am Telefon ein Knopf unten rechts, der alle Abschnitte zeigt.',
};

/* ---------- Navigationen bauen ---------- */
const n1 = $('[data-n1]'), n1p = $('[data-n1p]'), n1tag = $('[data-n1tag]');
const n2 = $('[data-n2]'), n2p = $('[data-n2p]'), n2tab = $('[data-n2tab]');
const n3 = $('[data-n3]'), n3btn = $('[data-n3btn]'), n3sheet = $('[data-n3sheet]'), n3dim = $('[data-n3dim]');

n1.innerHTML = `<p class="n1__k">Auf dieser Seite</p><ol class="n1__l">${ABSCHNITTE.map((a, k) =>
  `<li><a href="#${a.id}" data-k="${k}"><span class="nh-box"></span>${svg(a.id)}<span class="n1__n">${a.name}</span><span class="n1__nr">${pad2(k + 1)}</span><span class="n1__bar"><i></i></span></a></li>`).join('')}</ol>
  <p class="n1__ft"><span>Startseite</span><span><span data-n1cur>01</span> / ${pad2(N)}</span></p>`;
n1p.innerHTML = `<ol>${ABSCHNITTE.map((a, k) => `<li><a href="#${a.id}" data-k="${k}" aria-label="${a.name}">${svg(a.id)}<span class="nh-box"></span></a></li>`).join('')}</ol>`;
n2.innerHTML = `<ol>${ABSCHNITTE.map((a, k) => `<li style="--k:${k}"><a href="#${a.id}" data-k="${k}"><span class="n2__t">${svg(a.id)}</span><span class="n2__n"><b>${pad2(k + 1)}</b>${a.name}</span></a></li>`).join('')}</ol><p class="n2__flash" data-n2flash aria-hidden="true"></p>`;
n2p.innerHTML = `<ol>${ABSCHNITTE.map((a, k) => `<li><a href="#${a.id}" data-k="${k}" aria-label="${a.name}">${svg(a.id)}</a></li>`).join('')}</ol><p class="n2p__name" data-n2pname aria-hidden="true"></p>`;
n3.innerHTML = `<div class="n3__line"><span class="n3__fill"></span></div><ol>${ABSCHNITTE.map((a, k) => `<li><a href="#${a.id}" data-k="${k}"><span class="n3__t">${svg(a.id)}</span><span class="n3__n"><b>${pad2(k + 1)}</b>${a.name}</span></a></li>`).join('')}</ol>`;
n3btn.innerHTML = `<svg class="n3p__ring" viewBox="0 0 56 56" aria-hidden="true"><rect x="1.5" y="1.5" width="53" height="53" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><span data-n3ic></span>`;
n3sheet.innerHTML = `<div class="n3p__hd"><p>Auf dieser Seite</p><button type="button" class="n3p__x" data-n3x aria-label="Schließen">${svg('x')}</button></div>
  <ol class="n3p__g">${ABSCHNITTE.map((a, k) => `<li><a href="#${a.id}" data-k="${k}">${svg(a.id)}<span>${a.name}<b>${pad2(k + 1)}</b></span></a></li>`).join('')}</ol>`;

const n2flash = $('[data-n2flash]'), n2pname = $('[data-n2pname]'), n1cur = $('[data-n1cur]');
const n3ring = $('rect', n3btn), n3ic = $('[data-n3ic]', n3btn);
const n3fill = $('.n3__fill', n3), n3items = $$('li', n3), n3links = $$('a', n3);
const n1bars = $$('.n1__bar i', n1);

/* ---------- Lage der Abschnitte ---------- */
let v = 1, tops = [], docEnd = 0;
function measure() {
  tops = SECS.map((s, k) => (k === 0 ? 0 : Math.round(s.getBoundingClientRect().top + scrollY)));
  docEnd = document.documentElement.scrollHeight - innerHeight * (1 - PROBE);
  layoutN3();
}
const endOf = k => (k < N - 1 ? tops[k + 1] : docEnd);

/* 03: Abschnitte auf der Linie nach ihrer Lage auf der Seite, mit Mindestabstand */
const N3_TOP = 120, N3_T0 = 16, N3_B0 = 28, N3_GAP = 30;
let n3y = [], n3h = 1;
function layoutN3() {
  n3h = innerHeight - N3_TOP - N3_T0 - N3_B0;
  n3.style.top = `${N3_TOP}px`; n3.style.setProperty('--t0', `${N3_T0}px`); n3.style.setProperty('--b0', `${N3_B0}px`);
  n3y = tops.map(t => N3_T0 + t / docEnd * n3h);
  for (let k = 1; k < N; k++) n3y[k] = Math.max(n3y[k], n3y[k - 1] + N3_GAP);
  for (let k = N - 1; k >= 0; k--) n3y[k] = Math.min(n3y[k], k === N - 1 ? N3_T0 + n3h - 12 : n3y[k + 1] - N3_GAP);
  n3items.forEach((li, k) => li.style.setProperty('--y', `${n3y[k].toFixed(1)}px`));
}
const toneAt = y => { for (const el of TONES) { const r = el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) return el.dataset.tone; } return 'dunkel'; };

/* ---------- Zeichnen ---------- */
let cur = -1, raf = 0;
const hd = $('[data-hd]');
function render() {
  raf = 0;
  const Yp = scrollY + innerHeight * PROBE;
  let k = 0; tops.forEach((t, j) => { if (t <= Yp) k = j; });
  const sp = cl((Yp - tops[k]) / (endOf(k) - tops[k]));
  const pageP = cl(scrollY / (document.documentElement.scrollHeight - innerHeight));
  const tone = toneAt(innerHeight / 2);
  n2.dataset.tone = tone; n3.dataset.tone = tone;
  hd.classList.toggle('is-solid', scrollY > innerHeight * .6);
  n1bars.forEach((bar, j) => bar.style.setProperty('--p', j === k ? sp.toFixed(3) : 0));
  const fillY = k < N - 1 ? n3y[k] + sp * (n3y[k + 1] - n3y[k]) : n3y[k] + sp * (n3h + N3_T0 - n3y[k]);
  n3fill.style.setProperty('--p', cl((fillY - N3_T0) / n3h).toFixed(4));
  n3links.forEach((a, j) => a.classList.toggle('is-past', j < k));
  n3ring.style.strokeDashoffset = (100 - pageP * 100).toFixed(2);
  if (k !== cur) changed(k);
  brett();
}
const ask = () => { if (!raf) raf = requestAnimationFrame(render); };

function changed(k) {
  const first = cur < 0; cur = k;
  $$('a[data-k]').forEach(a => { if (+a.dataset.k === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  const a = ABSCHNITTE[k], nr = pad2(k + 1);
  n1cur.textContent = nr;
  n1tag.innerHTML = `<b>${nr}</b>${a.name}`;
  n2flash.textContent = `${nr}  ${a.name}`; n2flash.style.top = `${k * 40 + 20}px`;
  n2pname.innerHTML = `<b>${nr}</b>${a.name}`; n2pname.style.top = `${6 + k * 44 + 22}px`;
  n3ic.innerHTML = svg(a.id); n3btn.setAttribute('aria-label', `Abschnitte zeigen, jetzt ${a.name}`);
  const ol = $('ol', n1p), li = ol.children[k];
  if (li && getComputedStyle(n1p).display !== 'none') ol.scrollTo({ left: li.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2, behavior: first || reduce.matches ? 'auto' : 'smooth' });
  if (!first) { flash(n1tag, 'is-on', 1600); flash(n2flash, 'is-on', 1600); flash(n3links[k], 'is-flash', 1600); }
}
const timers = new WeakMap();
function flash(el, cls, ms) { if (!el) return; el.classList.add(cls); clearTimeout(timers.get(el)); timers.set(el, setTimeout(() => el.classList.remove(cls), ms)); }

/* ---------- Springen ---------- */
let anim = 0, jumping = false;
const stop = () => { if (anim) cancelAnimationFrame(anim); anim = 0; jumping = false; };
const maxY = () => document.documentElement.scrollHeight - innerHeight;
const secY = k => Math.min(maxY(), k === 0 ? 0 : Math.round(SECS[k].getBoundingClientRect().top + scrollY));
function jump(k) {
  stop(); measure();
  const yT = secY(k), y0 = scrollY, d = yT - y0;
  if (reduce.matches || Math.abs(d) < 2) { scrollTo(0, yT); return; }
  const dur = Math.min(1500, 600 + Math.abs(d) / innerHeight * 70), t0 = performance.now();
  jumping = true;
  const step = now => {
    const t = cl((now - t0) / dur); scrollTo(0, y0 + d * ease(t));
    if (t < 1) anim = requestAnimationFrame(step);
    else { anim = 0; jumping = false; const yR = secY(k); if (Math.abs(yR - scrollY) > 2) scrollTo(0, yR); } // falls Bilder unterwegs die Lage verschoben haben
  };
  anim = requestAnimationFrame(step);
}
addEventListener('wheel', stop, { passive: true });
addEventListener('touchstart', stop, { passive: true });
addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) stop(); });

document.addEventListener('click', e => {
  const a = e.target.closest('a[data-k], a[data-jump]'); if (!a) return;
  e.preventDefault();
  if (e.detail) a.blur(); // Maus/Tippen: Fokus nicht stehen lassen, sonst bleibt die aufgeklappte Leiste offen
  const k = +(a.dataset.k ?? a.dataset.jump);
  if (n3sheet.contains(a)) closeSheet(false);
  if (n2p.contains(a)) showN2p(2600);
  jump(k);
});

/* ---------- 02 Telefon: Leiste rechts ---------- */
let n2pT = 0, lastY = scrollY;
function showN2p(ms = 3000) { n2p.classList.add('is-on'); clearTimeout(n2pT); n2pT = setTimeout(() => n2p.classList.remove('is-on'), ms); }
n2tab.addEventListener('click', () => showN2p(4000));
n2p.addEventListener('touchstart', () => showN2p(3500), { passive: true });

/* ---------- 03 Telefon: Raster ---------- */
let sheetT = 0;
function openSheet() {
  clearTimeout(sheetT); n3sheet.hidden = false; n3dim.hidden = false; n3btn.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => requestAnimationFrame(() => { n3sheet.classList.add('is-on'); n3dim.classList.add('is-on'); }));
  const a = $('a[aria-current="true"]', n3sheet) || $('a', n3sheet); a.focus({ preventScroll: true });
}
function closeSheet(focusBtn = true) {
  n3sheet.classList.remove('is-on'); n3dim.classList.remove('is-on'); n3btn.setAttribute('aria-expanded', 'false');
  sheetT = setTimeout(() => { n3sheet.hidden = true; n3dim.hidden = true; }, 430);
  if (focusBtn) n3btn.focus({ preventScroll: true });
}
n3btn.addEventListener('click', () => (n3sheet.classList.contains('is-on') ? closeSheet() : openSheet()));
n3dim.addEventListener('click', () => closeSheet());
$('[data-n3x]').addEventListener('click', () => closeSheet());
addEventListener('keydown', e => { if (e.key === 'Escape' && n3sheet.classList.contains('is-on')) closeSheet(); });

/* ---------- Schalter und Hinweis ---------- */
const note = $('[data-note]'); let noteT = 0, noteY = 0;
function showNote() { note.innerHTML = NOTES[v]; note.classList.remove('is-off'); noteY = scrollY; clearTimeout(noteT); noteT = setTimeout(() => note.classList.add('is-off'), 9000); }
function pick(nv, keep = true) {
  // an derselben Stelle bleiben: Abschnitt + Anteil merken, nach dem Umbau (01 macht die Seite schmaler) zurück
  let at = null;
  if (keep) { const Yp = scrollY + innerHeight * PROBE; let k = 0; tops.forEach((t, j) => { if (t <= Yp) k = j; }); at = { k, p: cl((Yp - tops[k]) / (endOf(k) - tops[k])) }; }
  v = nv; document.body.dataset.v = String(v);
  $$('[data-pick]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.pick === v)));
  const u = new URL(location.href); u.searchParams.set('v', v); history.replaceState(null, '', u);
  if (v !== 3 && n3sheet.classList.contains('is-on')) closeSheet(false);
  n2p.classList.remove('is-on');
  measure();
  if (at) { scrollTo(0, Math.max(0, tops[at.k] + at.p * (endOf(at.k) - tops[at.k]) - innerHeight * PROBE)); measure(); }
  cur = -1; render(); showNote();
}
$$('[data-pick]').forEach(b => b.addEventListener('click', () => pick(+b.dataset.pick)));

/* ---------- Scrollen, Größe ---------- */
let idleT = 0;
addEventListener('scroll', () => {
  ask();
  const y = scrollY, dy = y - lastY; lastY = y;
  if (!note.classList.contains('is-off') && Math.abs(y - noteY) > innerHeight * .6) note.classList.add('is-off');
  if (!wide.matches && v === 2 && !jumping) { if (dy < -6) showN2p(3000); else if (dy > 10) { n2p.classList.remove('is-on'); clearTimeout(n2pT); } }
  if (wide.matches && v === 3 && cur >= 0) { n3links[cur].classList.add('is-flash'); clearTimeout(idleT); idleT = setTimeout(() => n3links[cur] && n3links[cur].classList.remove('is-flash'), 1200); }
}, { passive: true });
let rsT = 0;
addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { bLast = -1; measure(); ask(); }, 120); });
new ResizeObserver(() => { measure(); ask(); }).observe(document.body);

/* ================= Die Seite selbst ================= */
/* Erscheinen */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => io.observe(el));

/* Filme spielen nur, solange sie im Bild sind */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const vd = e.target;
  if (vd.dataset.mode === 'ton') { if (!e.isIntersecting) leaveTon(vd); return; }
  if (e.isIntersecting && !reduce.matches) { if (vd.preload === 'none') vd.preload = 'auto'; vd.play().catch(() => {}); } else vd.pause();
}), { threshold: .2 });
$$('video[data-auto]').forEach(vd => vio.observe(vd));

/* Gregor: Film mit Ton (der ganze Film von griffner.com/gregor), zurück zur stummen Vorschau beim Weiterscrollen oder am Ende */
const gSec = $('#gregor'), gVid = $('[data-gregor]'), gPrev = gVid ? $('source', gVid).src : '';
function leaveTon(vd) {
  vd.dataset.mode = ''; vd.controls = false; vd.muted = true; vd.loop = true; vd.src = gPrev; gSec.classList.remove('is-ton');
  vd.play().catch(() => {});
}
$('[data-ton]', gSec)?.addEventListener('click', () => {
  gVid.dataset.mode = 'ton'; gVid.loop = false; gVid.src = gVid.dataset.ton; gVid.muted = false; gVid.controls = true;
  gSec.classList.add('is-ton'); gVid.play().catch(() => {});
});
gVid?.addEventListener('ended', () => { if (gVid.dataset.mode === 'ton') leaveTon(gVid); });

/* Projects: Bild zur Zeile */
const pRows = $$('.h-liste__l a'), pImgs = $$('.h-liste__bilder img');
const showP = i => { pImgs.forEach((im, j) => im.classList.toggle('is-on', j === i)); pRows.forEach((a, j) => a.classList.toggle('is-on', j === i)); };
pRows.forEach((a, i) => { a.addEventListener('mouseenter', () => showP(i)); a.addEventListener('focus', () => showP(i)); });
showP(0);

/* Journey: der gelbe Läufer geht beim Scrollen von Tag 01 bis zum Einzug */
const bEl = $('[data-brett]'), bTage = $$('.h-brett__tage li'), bRun = $('.h-brett__laeufer'), bPh = $$('.h-phasen li'), jSec = $('#journey'), bTipp = $('[data-tag-jetzt]');
let bLast = -1;
function brett() {
  if (!bEl) return;
  const r = jSec.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  // die Bühne steht (sticky), solange der Abschnitt durchläuft: Tag 1 oben, Tag 15 kurz vor dem Ende
  const p = cl(-r.top / Math.max(1, (r.height - innerHeight) * .9));
  const day = Math.min(15, 1 + Math.floor(p * 15));
  if (day === bLast) return; bLast = day;
  if (bTipp) bTipp.textContent = String(day).padStart(2, '0');
  jSec.classList.toggle('is-fertig', day === 15);
  const li = bTage[day - 1], br = bEl.getBoundingClientRect(), lr = li.getBoundingClientRect();
  bRun.style.transform = `translateX(${(lr.left - br.left + lr.width / 2).toFixed(1)}px)`;
  bTage.forEach((t, j) => { t.classList.toggle('is-weg', j < day - 1); t.classList.toggle('is-jetzt', j === day - 1); });
  bPh.forEach(ph => ph.classList.toggle('is-on', day >= +ph.dataset.von && day <= +ph.dataset.bis));
}

/* Formular: Vorschau, sendet nichts */
$('[data-form]')?.addEventListener('submit', e => { e.preventDefault(); $('[data-hinweis]').hidden = false; });

/* ---------- Start ---------- */
const q = new URLSearchParams(location.search), qv = +q.get('v');
v = [1, 2, 3].includes(qv) ? qv : 1;
pick(v, false);
const target = ABSCHNITTE.findIndex(a => `#${a.id}` === location.hash);
if (target > 0) requestAnimationFrame(() => jump(target));
