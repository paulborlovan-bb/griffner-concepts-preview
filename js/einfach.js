// Startseite einfacher (Vorschlag 2026-12-04), ein Skript für die drei Fassungen startseite-einfach-1/2/3.html.
// Runde 2: die Bewegungen der Live-Seite kommen als kurze Szenen zurück. Das Scrollen selbst bleibt normal (nichts
// wird abgefangen oder umgelenkt); nur die Bilder folgen dem Scrollen leicht gedämpft. Keine Szene hält länger als etwa
// einen Bildschirm fest. „Bewegung reduzieren“ im System oder der Knopf im Menü schalten alles ab (html.ruhig).
window.__e = true;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (v, a, b) => cl((v - a) / (b - a));
const sanft = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const aus = t => 1 - Math.pow(1 - t, 3);
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const SPEICHER = 'griffner-ruhig';
root.classList.add('e-js');
const ruhig = () => root.classList.contains('ruhig');

/* ---------- Kopfzeile, Leiste am Telefon ---------- */
const hd = $('[data-hd]'), hero = $('[data-szene="hero"]'), leiste = $('[data-leiste]'), kontakt = $('[data-kontakt]');
let kontaktSicht = false;
new IntersectionObserver(([e]) => { kontaktSicht = e.isIntersecting; }, { threshold: 0.05 }).observe(kontakt);

/* ---------- Menü ---------- */
const mBtn = $('[data-menu]'), mPanel = $('[data-menuepanel]');
function menu(auf) {
  mPanel.hidden = !auf; mBtn.setAttribute('aria-expanded', String(auf));
  hd.classList.toggle('is-offen', auf); root.style.overflow = auf ? 'hidden' : '';
  if (auf) $('a', mPanel)?.focus({ preventScroll: true });
}
mBtn.addEventListener('click', () => menu(mPanel.hidden));
mPanel.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !mPanel.hidden) { menu(false); mBtn.focus(); } });

/* ---------- Sprünge auf der Seite ---------- */
$$('a[data-jump]').forEach(a => a.addEventListener('click', e => {
  const z = $(a.getAttribute('href')); if (!z) return;
  e.preventDefault(); menu(false);
  z.scrollIntoView({ behavior: ruhig() ? 'auto' : 'smooth' });
}));

/* ---------- Text erscheint ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
$$('.rv').forEach(el => io.observe(el));

/* ---------- Filme spielen nur, solange sie zu sehen sind (ohne Bewegung: stehen still) ---------- */
const sichtbar = new Set();
function filmStand(vd) {
  if (vd.dataset.mode === 'ton') return;
  if (sichtbar.has(vd) && !ruhig()) { if (vd.preload === 'none') vd.preload = 'auto'; vd.play().catch(() => {}); } else vd.pause();
}
const vio = new IntersectionObserver(es => es.forEach(e => {
  const vd = e.target;
  if (e.isIntersecting) sichtbar.add(vd); else { sichtbar.delete(vd); if (vd.dataset.mode === 'ton') leaveTon(vd); }
  filmStand(vd);
}), { threshold: 0.15 });
$$('video[data-auto]').forEach(vd => vio.observe(vd));

/* ---------- Gregor: Film mit Ton, zurück zur stummen Vorschau beim Weiterscrollen oder am Ende ---------- */
const gSec = $('#gregor'), gVid = $('[data-gregor]'), gPrev = $('source', gVid).src;
function leaveTon(vd) {
  vd.dataset.mode = ''; vd.controls = false; vd.muted = true; vd.loop = true; vd.src = gPrev; gSec.classList.remove('is-ton');
  filmStand(vd);
}
$('[data-ton]', gSec).addEventListener('click', () => {
  gVid.dataset.mode = 'ton'; gVid.loop = false; gVid.src = gVid.dataset.ton; gVid.muted = false; gVid.controls = true;
  gSec.classList.add('is-ton'); gVid.play().catch(() => {});
});
gVid.addEventListener('ended', () => { if (gVid.dataset.mode === 'ton') leaveTon(gVid); });

/* ---------- Projects: Bild zur Zeile ---------- */
const pRows = $$('.h-liste__l a'), pBox = $('.h-liste__bilder');
if (pBox) {
  const teile = [...pBox.children];
  const zeig = k => { teile.forEach((t, j) => t.classList.toggle('is-on', j === k)); pRows.forEach((a, j) => a.classList.toggle('is-on', j === k)); };
  pRows.forEach((a, i) => { a.addEventListener('mouseenter', () => zeig(i)); a.addEventListener('focus', () => zeig(i)); });
  zeig(0);
}

/* ---------- Journey: der gelbe Läufer steht auf dem Tag, der zum Scroll-Stand passt ---------- */
const jSec = $('[data-journey]');
const bEl = $('[data-brett]', jSec), tage = $$('.h-brett__tage li', jSec), run = $('.h-brett__laeufer', jSec), phasen = $$('[data-von]', jSec);
let tag = 0;
function tagSetzen(d) {
  tag = d;
  const li = tage[d - 1], br = bEl.getBoundingClientRect(), lr = li.getBoundingClientRect();
  run.style.transform = `translateX(${(lr.left - br.left + lr.width / 2).toFixed(1)}px)`;
  tage.forEach((t, j) => { t.classList.toggle('is-weg', j < d - 1); t.classList.toggle('is-jetzt', j === d - 1); });
  phasen.forEach(p => p.classList.toggle('is-on', ruhig() || (d >= +p.dataset.von && d <= +p.dataset.bis)));
}

/* =====================================================================================================================
   Szenen und Effekte. Jeder Teil meldet sich mit einer Art an:
     stage  Fortschritt durch die klebende Szene (0 = Szene beginnt oben, 1 = Szene ist zu Ende)
     enter  0 = Oberkante unten am Bildschirm, 1 = Oberkante oben
     view   0 = kommt unten herein, 1 = geht oben hinaus
   Der Wert läuft dem Scrollen gedämpft nach (weich, aber ohne das Scrollen selbst zu verändern).
   ===================================================================================================================== */
const teile = [];
const geaendert = new Set();
function stil(el, name, wert) {
  if (!('_orig' in el)) el._orig = el.getAttribute('style');
  geaendert.add(el);
  if (name === 'transform' || name === 'opacity') el.style[name] = wert; else el.style.setProperty(name, wert);
}
const reg = (el, art, setz, opt = {}) => { if (el) teile.push({ el, art, setz, jetzt: opt.start ?? null, k: opt.k ?? null }); };
const k = el => +(el.dataset.k || 0);

// Start: der Rahmen öffnet sich; beim Laden öffnet er sich ein Stück von selbst
reg(hero, 'stage', p => {
  const o = p < 0 ? p : aus(cl(p / 0.72));
  stil(hero, '--f', (1 - o).toFixed(4));
  stil(hero, '--hp', cl(p).toFixed(4));
}, { start: -0.55, k: 0.045 });

const builtSz = $('[data-szene="built"]');
reg(builtSz, 'stage', p => {
  stil(builtSz, '--s', (0.62 + Math.pow(p, 1.7) * 2.7).toFixed(4));
  stil(builtSz, '--w', seg(p, 0.8, 1).toFixed(4));
  builtSz._ton = p > 0.9 ? 'hell' : 'dunkel';
});

const halt = $('[data-szene="haltung"]');
reg(halt, 'stage', p => {
  stil(halt, '--ein', aus(seg(p, -0.3, 0.12)).toFixed(4));
  stil(halt, '--c', seg(p, 0.16, 0.4).toFixed(4));
  stil(halt, '--mx', sanft(seg(p, 0.26, 0.72)).toFixed(4));
  stil(halt, '--sz', aus(seg(p, 0.62, 0.9)).toFixed(4));
});

reg(gSec, 'stage', p => {
  const gt = aus(seg(p, 0.42, 0.78));
  stil(gSec, '--g', sanft(seg(p, -0.4, 0.5)).toFixed(4));
  stil(gSec, '--gt', gt.toFixed(4));
  gSec.classList.toggle('is-leer', gt < 0.04);
});

const fh = $('[data-szene="fh"]');
reg(fh, 'stage', p => {
  const o = sanft(seg(p, 0, 0.62));
  stil(fh, '--o', o.toFixed(4));
  stil(fh, '--fq', seg(p, 0, 0.5).toFixed(4));
  stil(fh, '--cap', aus(seg(p, 0.6, 0.88)).toFixed(4));
  fh._ton = o > 0.55 ? 'bild' : 'hell';
});

const journey = $('[data-szene="journey"]');
reg(journey, 'stage', p => {
  const d = Math.max(1, Math.min(15, 1 + Math.floor(seg(p, 0.06, 0.86) * 15)));
  if (d !== tag) tagSetzen(d);
});

const fin = $('[data-szene="finale"]');
reg(fin, 'stage', p => {
  const g = sanft(seg(p, -0.4, 0.5));
  stil(fin, '--g', g.toFixed(4));
  stil(fin, '--gt', aus(seg(p, 0.4, 0.75)).toFixed(4));
  fin._ton = g > 0.97 ? 'gelb' : 'dunkel';
});

// Einzelne Effekte
$$('[data-fx="steigen"]').forEach(el => reg(el, 'enter', e => {
  const t = aus(seg(e, 0.04 + k(el) * 0.05, 0.62 + k(el) * 0.05));
  stil(el, 'transform', `translate3d(0,${((1 - t) * (70 + k(el) * 26)).toFixed(1)}px,0)`);
  stil(el, 'opacity', (0.15 + t * 0.85).toFixed(3));
}));
$$('[data-fx="karte"]').forEach(el => reg(el, 'enter', e => {
  const t = aus(seg(e, 0.08 + k(el) * 0.06, 0.78 + k(el) * 0.06));
  stil(el, 'transform', `translate3d(0,${((1 - t) * innerHeight * (k(el) % 2 ? 0.2 : 0.11)).toFixed(1)}px,0)`);
  stil(el, '--zs', (1.14 - t * 0.14).toFixed(4));
}));
$$('[data-fx="linie"]').forEach(el => reg(el, 'view', v => stil(el, '--lv', sanft(seg(v, 0.12, 0.72)).toFixed(4))));
$$('[data-fx="zeile-ein"]').forEach(el => reg(el, 'enter', e => {
  const t = aus(seg(e, 0.02 + k(el) * 0.035, 0.42 + k(el) * 0.035));
  stil(el, 'transform', `translate3d(${((1 - t) * -48).toFixed(1)}px,0,0)`);
  stil(el, 'opacity', (0.1 + t * 0.9).toFixed(3));
}));
$$('[data-fx="zeile"]').forEach(el => reg(el, 'view', v => stil(el, '--zc', aus(seg(v, 0.1, 0.5)).toFixed(4))));
$$('[data-fx="schweben"]').forEach(el => reg(el, 'view', v => {
  stil(el, 'transform', `translate3d(0,${((0.5 - v) * (k(el) ? 150 : 50)).toFixed(1)}px,0)`);
  stil(el, '--py', `${((v - 0.5) * -40).toFixed(1)}px`);
}));
$$('[data-fx="box"]').forEach(el => reg(el, 'view', v => stil(el, '--qy', `${((0.5 - v) * 220).toFixed(1)}px`)));
$$('[data-fx="kippen"]').forEach(el => reg(el, 'enter', e => {
  const t = aus(seg(e, 0.05, 0.9));
  stil(el, 'transform', `translate3d(0,${((1 - t) * innerHeight * 0.16).toFixed(1)}px,0) rotate(${((1 - t) * -9).toFixed(2)}deg)`);
}));
$$('[data-fx="schieben"]').forEach(el => reg(el, 'enter', e => {
  const t = aus(seg(e, 0.04 + k(el) * 0.06, 0.5 + k(el) * 0.06));
  stil(el, 'transform', `translate3d(${((1 - t) * innerWidth * (0.08 + k(el) * 0.03)).toFixed(1)}px,0,0)`);
  stil(el, 'opacity', (0.1 + t * 0.9).toFixed(3));
}));
$$('[data-fx="parallax"]').forEach(el => reg(el, 'view', v => stil(el, '--py', `${((v - 0.5) * -(50 + k(el) * 30)).toFixed(1)}px`)));
$$('[data-fx="heben"]').forEach(el => reg(el, 'enter', e => {
  const t = aus(seg(e, 0, 0.7));
  stil(el, 'transform', `translate3d(0,${((1 - t) * innerHeight * 0.14).toFixed(1)}px,0)`);
}));

/* ---------- Maße: feste Lage jedes Teils (unabhängig von Verschiebungen) ---------- */
let vh = innerHeight, tonTeile = [];
const absTop = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
function messen() {
  vh = innerHeight;
  teile.forEach(t => { t.top = absTop(t.el); t.h = t.el.offsetHeight; });
  tonTeile = $$('.h-main > section, .h-main > div, .h-main > footer, .h-main > section [data-tone]').map(el => ({ el, top: absTop(el), h: el.offsetHeight }));
  tonTeile.sort((a, b) => a.top - b.top);
  wecken();
}
function ziel(t, y) {
  if (t.art === 'stage') return cl((y - t.top) / Math.max(1, t.h - vh));
  if (t.art === 'enter') return cl((y + vh - t.top) / vh);
  return cl((y + vh - t.top) / (vh + t.h));
}

/* ---------- Kopfzeile in der Farbe des Abschnitts darunter ---------- */
function kopf(y) {
  const punkt = y + 34;
  let ton = 'bild';
  for (const t of tonTeile) if (t.top <= punkt && t.top + t.h > punkt) ton = t.el._ton || t.el.dataset.tone || ton;
  if (hd.dataset.ton !== ton) hd.dataset.ton = ton;
  const h = hero.offsetHeight;
  leiste.classList.toggle('is-on', y > h * 0.45 && !kontaktSicht);
  root.style.setProperty('--fp', cl(y / Math.max(1, root.scrollHeight - vh)).toFixed(4));
}

/* ---------- Schleife: läuft nur, solange sich etwas bewegt ---------- */
let laeuft = false, zuletzt = 0;
function tick(jetzt) {
  const dt = Math.min(64, zuletzt ? jetzt - zuletzt : 16.7); zuletzt = jetzt;
  const y = scrollY, still = ruhig();
  let weiter = false;
  for (const t of teile) {
    const z = ziel(t, y);
    if (still) continue;
    if (t.jetzt === null) t.jetzt = z;
    const d = z - t.jetzt;
    if (Math.abs(d) > 0.0005) {
      const f = 1 - Math.pow(1 - (t.k ?? 0.16), dt / 16.7);
      t.jetzt += d * f; weiter = true;
      if (t.k && Math.abs(d) < 0.02) t.k = null; // Einstiegs-Bewegung vorbei, ab jetzt normal
    } else t.jetzt = z;
    if (t.jetzt !== t.alt) { t.alt = t.jetzt; t.setz(t.jetzt); }
  }
  kopf(y);
  if (weiter) requestAnimationFrame(tick); else { laeuft = false; zuletzt = 0; }
}
function wecken() { if (!laeuft) { laeuft = true; requestAnimationFrame(tick); } }
addEventListener('scroll', wecken, { passive: true });
addEventListener('resize', () => { messen(); if (tag) tagSetzen(tag); });
new ResizeObserver(() => messen()).observe(document.body);

/* ---------- Bewegung an/aus (System oder Knopf im Menü) ---------- */
const ruheKnopf = $('[data-ruhe]'), ruheText = $('[data-ruhe-text]');
function ruheStand() {
  const r = ruhig();
  ruheKnopf.setAttribute('aria-pressed', String(r));
  ruheText.textContent = r ? 'Bewegung einschalten' : 'Bewegung ausschalten';
  if (r) {
    geaendert.forEach(el => { if (el._orig === null) el.removeAttribute('style'); else el.setAttribute('style', el._orig); });
    geaendert.clear();
    teile.forEach(t => { t.jetzt = null; t.alt = undefined; });
    [fh, fin, builtSz].forEach(el => { if (el) el._ton = null; });
    gSec.classList.remove('is-leer');
    tagSetzen(15);
  }
  $$('video[data-auto]').forEach(filmStand);
  messen();
}
ruheKnopf.addEventListener('click', () => {
  root.classList.toggle('ruhig', !ruhig());
  try { localStorage.setItem(SPEICHER, ruhig() ? '1' : '0'); } catch { /* privat */ }
  ruheStand();
});
reduce.addEventListener('change', () => { root.classList.toggle('ruhig', reduce.matches); ruheStand(); });

/* ---------- Formular: Vorschau, sendet nichts ---------- */
$('[data-form]').addEventListener('submit', e => { e.preventDefault(); $('[data-hinweis]').hidden = false; });

/* ---------- Schalter: Länge der Seite, „Was ist anders?“ ---------- */
const laenge = $('[data-laenge]'), info = $('[data-sw-info]'), anders = $('#sw-anders');
const fmt = n => n.toLocaleString('de-AT', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
function laengeMessen() {
  const tel = innerWidth < 900, jetzt = root.scrollHeight / innerHeight;
  const live = document.body.dataset[tel ? 'liveT' : 'liveD'];
  laenge.textContent = `· ${fmt(jetzt)} statt ${live} Bildschirme`;
}
addEventListener('resize', laengeMessen);
new ResizeObserver(laengeMessen).observe(document.body);
info.addEventListener('click', () => { const auf = anders.hidden; anders.hidden = !auf; info.setAttribute('aria-expanded', String(auf)); });

/* ---------- Start ---------- */
messen();
tagSetzen(1);
ruheStand();
