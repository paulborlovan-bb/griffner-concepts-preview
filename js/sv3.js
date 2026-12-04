// Variante 03 Galerie, Runde 2 (2026-12-04): Übergänge zwischen den Folien, Überblenden bei Concepts und Projects,
// Kapitel-Anzeige und Sprünge. Alles Bewegte hält an mit dem Knopf rechts oder mit „Bewegung reduzieren“ im System.
window.__s3 = true;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const zwei = n => String(n).padStart(2, '0');
root.classList.add('js');

const SPEICHER = 'griffner-ruhig';
try { if (localStorage.getItem(SPEICHER) === '1') root.classList.add('ruhig'); } catch { /* privat */ }
if (reduce.matches) root.classList.add('ruhig');
const ruhig = () => root.classList.contains('ruhig');

const main = $('.s3-main');
const teile = $$(':scope > section, :scope > footer', main);
const folien = teile.filter(t => t.matches('section'));
const klebt = f => getComputedStyle(f).position === 'sticky';
folien.forEach(f => {
  f.tabIndex = -1;
  if (klebt(f)) { const d = document.createElement('i'); d.className = 's3-dunkel'; d.setAttribute('aria-hidden', 'true'); f.append(d); f._dunkel = d; }
});

// Einrasten: klebende Folien melden falsche Rastpunkte, darum stehen unsichtbare Marken an ihren festen Stellen
const marken = folien.filter(f => f._dunkel).map(f => {
  const m = document.createElement('i'); m.className = 's3-marke'; m.setAttribute('aria-hidden', 'true'); main.append(m); return [f, m];
});

/* ---------- Maße: wo jede Folie ohne Kleben stehen würde ---------- */
let oben = [], H = innerHeight;
function messen() {
  H = innerHeight;
  let y = main.offsetTop;
  oben = teile.map(t => { const o = y; y += t.offsetHeight; return o; });
  // Folien höher als der Bildschirm kleben erst, wenn ihr unteres Ende unten angekommen ist
  folien.forEach(f => { if (f._dunkel) f.style.top = `${Math.min(0, H - f.offsetHeight)}px`; });
  marken.forEach(([f, m]) => { m.style.top = `${oben[teile.indexOf(f)] - main.offsetTop}px`; m.style.height = `${f.offsetHeight}px`; });
  root.classList.add('s3-marken');
  lauf();
}

/* ---------- Beim Scrollen: abdunkeln, zurücktreten, Kapitel, Einblenden ---------- */
const links = $$('.s3-index a[href^="#"]');
let aktiv = -1, geplant = false;
function lauf() {
  geplant = false;
  const y = scrollY;
  let neuAktiv = 0, zuGeaendert = false;
  folien.forEach((f, i) => {
    const t = teile.indexOf(f), top = oben[t] - y;
    if (top <= H * 0.5) neuAktiv = i;
    if (top < H * 0.62 && !f.classList.contains('is-da')) f.classList.add('is-da');
    if (!f._dunkel) return;
    const naechst = oben[t + 1];
    const aus = naechst === undefined ? 0 : Math.min(1, Math.max(0, 1 - (naechst - y) / H));
    if (aus !== f._aus) {
      f._aus = aus;
      f._dunkel.style.opacity = (aus * 0.72).toFixed(3);
      f.style.transform = aus > 0 && !ruhig() ? `translate3d(0,${(-aus * 22).toFixed(2)}vh,0)` : '';
      const zu = aus >= 0.999;
      if (zu !== f.classList.contains('is-zu')) { f.classList.toggle('is-zu', zu); zuGeaendert = true; }
    }
  });
  if (neuAktiv !== aktiv) {
    folien[aktiv]?.classList.remove('is-aktiv');
    aktiv = neuAktiv;
    const f = folien[aktiv];
    f.classList.add('is-aktiv');
    links.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === `#${f.id}`));
    document.body.dataset.kapitel = f.id;
    blaetter.forEach(b => b.planen());
  }
  if (zuGeaendert) filme();
}
addEventListener('scroll', () => { if (!geplant) { geplant = true; requestAnimationFrame(lauf); } }, { passive: true });
addEventListener('resize', messen);
new ResizeObserver(() => messen()).observe(main);

/* ---------- Filme: nur die sichtbaren laufen ---------- */
function filme() {
  $$('video[data-auto]', main).forEach(v => {
    const r = v.getBoundingClientRect();
    const zeigen = !ruhig() && !v.closest('.is-zu') && r.bottom > -80 && r.top < H + 80;
    if (zeigen) { if (v.preload === 'none') v.preload = 'auto'; if (v.paused) v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  });
}

/* ---------- Sprünge: zur Stelle, an der die Folie ganz zu sehen ist ---------- */
window.__s3 = {
  springe(z) {
    const t = teile.findIndex(x => x === z || x.contains(z));
    if (t < 0) return z.scrollIntoView();
    scrollTo({ top: oben[t], behavior: ruhig() ? 'auto' : 'smooth' });
    teile[t].focus({ preventScroll: true });
  },
};

/* ---------- Concepts und Projects: Überblenden, Pfeile, Tasten, Wischen, langsamer Wechsel ---------- */
const TAKT = 7000;
const blaetter = $$('[data-blatt]').map(sl => {
  const lis = $$('.s3-blaetter > li', sl), n = lis.length, z = $('[data-zaehler]', sl), striche = $$('.s3-teile i', sl), steuer = $('.s3-steuer', sl);
  const liste = $('.s3-blaetter', sl);
  let i = 0, uhr = 0, vonSelbst = true, drauf = false;
  steuer.style.setProperty('--takt', `${TAKT}ms`);
  lis.forEach((li, k) => { li.inert = k !== 0; });
  const strich = () => { striche.forEach(s => s.classList.remove('is-on')); void steuer.offsetWidth; striche[i].classList.add('is-on'); };
  function setz(j, vonHand) {
    j = (j + n) % n; if (j === i) return;
    const alt = lis[i];
    alt.classList.remove('is-on'); alt.classList.add('is-war'); alt.setAttribute('aria-hidden', 'true'); alt.inert = true;
    clearTimeout(alt._weg); alt._weg = setTimeout(() => alt.classList.remove('is-war'), 1250);
    i = j;
    const neu = lis[i];
    neu.classList.remove('is-war'); neu.classList.add('is-on'); neu.removeAttribute('aria-hidden'); neu.inert = false;
    z.textContent = `${zwei(i + 1)} / ${zwei(n)}`;
    if (vonHand) { vonSelbst = false; liste.setAttribute('aria-live', 'polite'); }
    strich(); planen();
  }
  function planen() {
    clearTimeout(uhr);
    const laeuft = vonSelbst && !drauf && !ruhig() && sl.classList.contains('is-aktiv') && !sl.classList.contains('is-zu') && !document.hidden;
    if (laeuft !== steuer.classList.contains('is-lauf')) { steuer.classList.toggle('is-lauf', laeuft); strich(); }
    if (laeuft) uhr = setTimeout(() => setz(i + 1), TAKT);
  }
  $('[data-vor]', sl).addEventListener('click', () => setz(i + 1, true));
  $('[data-zurueck]', sl).addEventListener('click', () => setz(i - 1, true));
  sl.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setz(i + 1, true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setz(i - 1, true); }
  });
  // Maus darauf oder Fokus darin: der Wechsel wartet
  sl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { drauf = true; planen(); } });
  sl.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { drauf = false; planen(); } });
  sl.addEventListener('focusin', () => { drauf = true; planen(); });
  sl.addEventListener('focusout', e => { if (!sl.contains(e.relatedTarget)) { drauf = false; planen(); } });
  let x0 = 0, y0 = 0;
  sl.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  sl.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) setz(i + (dx < 0 ? 1 : -1), true);
  }, { passive: true });
  return { planen };
});
document.addEventListener('visibilitychange', () => blaetter.forEach(b => b.planen()));

/* ---------- Knopf „Bewegung anhalten“ ---------- */
const ruheKnopf = $('[data-ruhe]'), ruheText = $('[data-ruhe-text]');
function ruheStand() {
  ruheKnopf.setAttribute('aria-pressed', String(ruhig()));
  ruheText.textContent = ruhig() ? 'Bewegung abspielen' : 'Bewegung anhalten';
  ruheKnopf.title = ruheText.textContent;
}
ruheKnopf.addEventListener('click', () => {
  root.classList.toggle('ruhig', !ruhig());
  try { localStorage.setItem(SPEICHER, ruhig() ? '1' : '0'); } catch { /* privat */ }
  folien.forEach(f => { f._aus = undefined; });
  ruheStand(); lauf(); filme(); blaetter.forEach(b => b.planen());
});
reduce.addEventListener('change', () => { root.classList.toggle('ruhig', reduce.matches); ruheStand(); filme(); blaetter.forEach(b => b.planen()); });
ruheStand();

/* ---------- Start ---------- */
messen();
requestAnimationFrame(() => requestAnimationFrame(() => { folien[0].classList.add('is-da'); lauf(); filme(); }));
