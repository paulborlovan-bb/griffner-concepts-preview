// Startseite kompakt (Vorschlag 2026-12-04): Kopf, Menü, Notizen, Filme, Projects-Reihe, Leiste am Telefon.
// Bewusst ohne Scroll-Effekte: nichts hängt fest, nichts erscheint erst beim Scrollen.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// Länge der Live-Seite in Bildschirmhöhen, gemessen auf griffner.com am 2026-12-04 (Desktop 1440×900, Telefon 390×844)
const LIVE = { desktop: '32,4', telefon: '35,7' };

/* ---------- Kopf: durchsichtig über dem Bild, danach schwarz ---------- */
const hd = $('[data-hd]'), mock = $('.sk-mock'), hero = $('#start'), leiste = $('[data-leiste]'), kontakt = $('#kontakt');
let kontaktSichtbar = false;
function onScroll() {
  const y = scrollY, h = hero.offsetHeight;
  hd.classList.toggle('is-solid', y > h * 0.55 - 72);
  leiste.classList.toggle('is-on', y > h * 0.7 && !kontaktSichtbar);
  mock.classList.toggle('is-oben', y < h * 0.6); // auf dem ersten Bildschirm oben, sonst verdeckt er die Belege
}
addEventListener('scroll', onScroll, { passive: true });
new IntersectionObserver(([e]) => { kontaktSichtbar = e.isIntersecting; onScroll(); }, { threshold: 0.15 }).observe(kontakt);
onScroll();

/* ---------- Menü (Telefon) ---------- */
const mBtn = $('[data-menu]'), mPanel = $('[data-menupanel]');
function menu(auf) {
  mPanel.hidden = !auf; mBtn.setAttribute('aria-expanded', String(auf));
  hd.classList.toggle('is-offen', auf); document.documentElement.style.overflow = auf ? 'hidden' : '';
}
mBtn.addEventListener('click', () => menu(mPanel.hidden));
mPanel.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !mPanel.hidden) { menu(false); mBtn.focus(); } });
$$('[data-jump]').forEach(a => a.addEventListener('click', e => {
  const z = $(a.getAttribute('href')); if (!z) return;
  e.preventDefault(); menu(false); z.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
}));

/* ---------- Notizen und Länge (gehören nur zum Vorschlag) ---------- */
const nBtn = $('[data-notizen]'), laenge = $('[data-laenge]');
function notizen(an) {
  document.body.classList.toggle('zeigt-notizen', an); nBtn.setAttribute('aria-pressed', String(an));
  const u = new URL(location.href); an ? u.searchParams.set('notizen', '1') : u.searchParams.delete('notizen'); history.replaceState(null, '', u);
  messen();
}
nBtn.addEventListener('click', () => notizen(nBtn.getAttribute('aria-pressed') !== 'true'));
const fmt = n => n.toLocaleString('de-AT', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
function messen() {
  // Länge ohne die Notizen-Streifen, damit der Vergleich mit der Live-Seite fair bleibt
  const notizH = $$('.sk-notiz').filter(n => getComputedStyle(n).position === 'static' || getComputedStyle(n).position === 'relative').reduce((h, n) => h + n.offsetHeight + parseFloat(getComputedStyle(n).marginBottom || 0), 0);
  const tel = innerWidth < 900, jetzt = (document.documentElement.scrollHeight - notizH) / innerHeight;
  laenge.textContent = `${fmt(jetzt)} statt ${LIVE[tel ? 'telefon' : 'desktop']}${tel ? '' : ' Bildschirme'}`;
  laenge.title = `Seitenlänge: ${fmt(jetzt)} Bildschirmhöhen, die Live-Seite hat ${LIVE[tel ? 'telefon' : 'desktop']}`;
}
addEventListener('resize', messen);
new ResizeObserver(messen).observe(document.body);
notizen(new URLSearchParams(location.search).get('notizen') === '1');

/* ---------- Filme: laden und laufen nur, wenn sie zu sehen sind ---------- */
const filmIO = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  if (v.dataset.laut) return;
  if (isIntersecting && !reduce.matches) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); }
  else v.pause();
}), { rootMargin: '120px 0px' });
$$('video[data-auto]').forEach(v => filmIO.observe(v));

/* Gregor: Ton-Fassung auf Klick, mit Bedienleiste; beim Wegscrollen wieder stumm */
const gFilm = $('[data-gregor]'), gBox = $('[data-film]'), gKnopf = $('.sk-play[data-ton]');
const gStumm = gFilm.querySelector('source').src;
gKnopf.addEventListener('click', () => {
  gFilm.dataset.laut = '1'; gBox.classList.add('is-ton');
  gFilm.loop = false; gFilm.muted = false; gFilm.controls = true;
  gFilm.src = gFilm.getAttribute('data-ton'); gFilm.play().catch(() => {});
});
function gZurueck() {
  if (!gFilm.dataset.laut) return;
  delete gFilm.dataset.laut; gBox.classList.remove('is-ton');
  gFilm.controls = false; gFilm.muted = true; gFilm.loop = true; gFilm.src = gStumm;
}
new IntersectionObserver(([e]) => { if (!e.isIntersecting) { gZurueck(); gFilm.pause(); } }, { threshold: 0 }).observe(gFilm);
gFilm.addEventListener('ended', () => { gZurueck(); gFilm.play().catch(() => {}); });

/* ---------- Projects: Pfeile für die Reihe ---------- */
const reihe = $('[data-reihe]'), pfeile = $$('[data-scroll]');
function pfeilStand() {
  const max = reihe.scrollWidth - reihe.clientWidth - 2;
  pfeile[0].disabled = reihe.scrollLeft <= 2; pfeile[1].disabled = reihe.scrollLeft >= max;
}
pfeile.forEach(b => b.addEventListener('click', () => {
  const karte = reihe.querySelector('li'), schritt = (karte.offsetWidth + parseFloat(getComputedStyle(reihe).columnGap || 0)) * 2;
  reihe.scrollBy({ left: +b.dataset.scroll * schritt, behavior: reduce.matches ? 'auto' : 'smooth' });
}));
reihe.addEventListener('scroll', pfeilStand, { passive: true });
addEventListener('resize', pfeilStand); pfeilStand();

/* ---------- Formular: Vorschau, sendet nichts ---------- */
$('[data-form]').addEventListener('submit', e => { e.preventDefault(); $('[data-hinweis]').hidden = false; });
