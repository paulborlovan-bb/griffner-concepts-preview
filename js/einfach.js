// Startseite einfacher (Vorschlag 2026-12-04), ein Skript für die drei Fassungen startseite-einfach-1/2/3.html.
// Die Bewegung der Live-Seite bleibt, nur hält sie niemanden mehr fest: der Start öffnet sich von selbst, die Journey läuft
// von selbst, Bilder bewegen sich leicht beim Scrollen. „Bewegung reduzieren“ im System schaltet das alles ab.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
root.classList.add('e-js');

/* ---------- Kopfzeile und Leiste am Telefon ---------- */
const hd = $('[data-hd]'), hero = $('[data-hero]'), leiste = $('[data-leiste]'), kontakt = $('[data-kontakt]');
let kontaktSicht = false;
function kopf() {
  const y = scrollY, h = hero.offsetHeight;
  hd.classList.toggle('is-solid', y > h - 100);
  leiste.classList.toggle('is-on', y > h * 0.6 && !kontaktSicht);
}
new IntersectionObserver(([e]) => { kontaktSicht = e.isIntersecting; kopf(); }, { threshold: 0.05 }).observe(kontakt);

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
  z.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
}));

/* ---------- Erscheinen ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => io.observe(el));

/* ---------- Filme spielen nur, solange sie im Bild sind ---------- */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const vd = e.target;
  if (vd.dataset.mode === 'ton') { if (!e.isIntersecting) leaveTon(vd); return; }
  if (e.isIntersecting && !reduce.matches) { if (vd.preload === 'none') vd.preload = 'auto'; vd.play().catch(() => {}); } else vd.pause();
}), { threshold: 0.2 });
$$('video[data-auto]').forEach(vd => vio.observe(vd));

/* ---------- Gregor: Film mit Ton, zurück zur stummen Vorschau beim Weiterscrollen oder am Ende ---------- */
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

/* ---------- Projects: Bild zur Zeile (03: zuerst das Floating House) ---------- */
const pRows = $$('.h-liste__l a'), pBox = $('.h-liste__bilder');
if (pBox) {
  const teile = [...pBox.children], off = $('[data-erstes]', pBox) ? 1 : 0;
  const zeig = k => { teile.forEach((t, j) => t.classList.toggle('is-on', j === k)); pRows.forEach((a, j) => a.classList.toggle('is-on', j + off === k)); };
  pRows.forEach((a, i) => { a.addEventListener('mouseenter', () => zeig(i + off)); a.addEventListener('focus', () => zeig(i + off)); });
  if (off) $('.h-liste__l').addEventListener('mouseleave', () => zeig(0));
  zeig(0);
}

/* ---------- Journey: der gelbe Läufer geht von selbst von Tag 01 bis zum Einzug, sobald das Brett zu sehen ist ---------- */
const jSec = $('[data-journey]');
if (jSec) {
  const bEl = $('[data-brett]', jSec), tage = $$('.h-brett__tage li', jSec), run = $('.h-brett__laeufer', jSec), ph = $$('[data-von]', jSec);
  let uhr = 0, tag = 1;
  const setz = d => {
    tag = d;
    const li = tage[d - 1], br = bEl.getBoundingClientRect(), lr = li.getBoundingClientRect();
    run.style.transform = `translateX(${(lr.left - br.left + lr.width / 2).toFixed(1)}px)`;
    tage.forEach((t, j) => { t.classList.toggle('is-weg', j < d - 1); t.classList.toggle('is-jetzt', j === d - 1); });
    ph.forEach(p => p.classList.toggle('is-on', d >= +p.dataset.von && d <= +p.dataset.bis));
  };
  const fertig = () => { jSec.classList.remove('is-laeuft'); jSec.classList.add('is-fertig'); };
  function spielen() {
    clearInterval(uhr);
    if (reduce.matches) { setz(15); fertig(); return; }
    jSec.classList.remove('is-fertig'); jSec.classList.add('is-laeuft');
    let d = 1; setz(1);
    uhr = setInterval(() => { d += 1; setz(d); if (d >= 15) { clearInterval(uhr); setTimeout(fertig, 1200); } }, 430);
  }
  new IntersectionObserver(([e]) => { if (e.isIntersecting) spielen(); }, { threshold: 1, rootMargin: '0px 0px -18% 0px' }).observe(bEl);
  $('[data-nochmal]', jSec)?.addEventListener('click', spielen);
  addEventListener('resize', () => setz(tag));
  requestAnimationFrame(() => setz(1));
}

/* ---------- Leichte Bewegung beim Scrollen ---------- */
const built = $('[data-built]'), maske = $('.e-built__maske'), zooms = $$('.e-zoom'), box = $('[data-box]'), kat = $('.e-katalog__bild'), fin = $('[data-finale]');
const heroBild = $('.e-hero__bild');
// Fortschritt eines Elements beim Durchlaufen des Fensters: 0 = kommt unten herein, 1 = geht oben hinaus
const lauf = el => { const r = el.getBoundingClientRect(); return cl((innerHeight - r.top) / (innerHeight + r.height)); };
const sicht = el => { const r = el.getBoundingClientRect(); return r.bottom > -100 && r.top < innerHeight + 100; };
let geplant = false;
function bewegen() {
  geplant = false;
  kopf();
  if (reduce.matches) return;
  if (sicht(hero)) heroBild.style.setProperty('--hy', `${(scrollY * 0.22).toFixed(1)}px`);
  if (built && sicht(built)) maske.style.setProperty('--s', (0.78 + lauf(built) * 0.44).toFixed(3));
  zooms.forEach(z => { const f = z.closest('figure'); if (sicht(f)) z.style.setProperty('--z', (1.14 - lauf(f) * 0.14).toFixed(3)); });
  if (box && sicht(box)) box.style.setProperty('--by', `${((0.5 - lauf(box)) * 90).toFixed(1)}px`);
  if (kat && sicht(kat)) { const p = lauf(kat); kat.style.setProperty('--ky', `${((0.5 - p) * 50).toFixed(1)}px`); kat.style.setProperty('--kr', `${((0.5 - p) * -5).toFixed(2)}deg`); }
  if (fin && sicht(fin)) fin.style.setProperty('--fy', `${((0.5 - lauf(fin)) * 60).toFixed(1)}px`);
}
addEventListener('scroll', () => { if (!geplant) { geplant = true; requestAnimationFrame(bewegen); } }, { passive: true });
addEventListener('resize', bewegen);
bewegen();

/* ---------- Formular: Vorschau, sendet nichts ---------- */
$('[data-form]')?.addEventListener('submit', e => { e.preventDefault(); $('[data-hinweis]').hidden = false; });

/* ---------- Schalter: Länge der Seite, „Was ist anders?“ ---------- */
const laenge = $('[data-laenge]'), info = $('[data-sw-info]'), anders = $('#sw-anders');
const fmt = n => n.toLocaleString('de-AT', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
function messen() {
  const tel = innerWidth < 900, jetzt = root.scrollHeight / innerHeight;
  const live = document.body.dataset[tel ? 'liveT' : 'liveD'];
  laenge.textContent = tel ? `${fmt(jetzt)} / ${live}` : `${fmt(jetzt)} statt ${live} Bildschirme`;
  laenge.title = `Seitenlänge ${fmt(jetzt)} Bildschirmhöhen, die Startseite heute hat ${live}`;
}
addEventListener('resize', messen);
new ResizeObserver(messen).observe(document.body);
info.addEventListener('click', () => { const auf = anders.hidden; anders.hidden = !auf; info.setAttribute('aria-expanded', String(auf)); });
