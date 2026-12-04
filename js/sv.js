// Startseite Varianten 01–03 (Vorschlag 2026-12-04): ein Skript für alle drei. Jede Funktion hängt an data-Attributen.
// Bewusst ohne festgehaltenes Scrollen: nichts hängt, nichts erscheint erst beim Scrollen.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const weich = () => (reduce.matches ? 'auto' : 'smooth');
const zwei = n => String(n).padStart(2, '0');

// Länge der Live-Seite in Bildschirmhöhen (gemessen auf griffner.com am 2026-12-04, Desktop 1440×900, Telefon 390×844)
const LIVE = { desktop: '32,4', telefon: '35,7' };

/* ---------- Kopf, Leiste am Telefon ---------- */
const hd = $('[data-hd]'), erste = $('main > section'), leiste = $('[data-leiste]'), kontakt = $('#kontakt');
let kontaktSichtbar = false;
function onScroll() {
  const y = scrollY, h = erste.offsetHeight;
  hd.classList.toggle('is-solid', y > h * 0.6 - 76);
  leiste?.classList.toggle('is-on', y > h * 0.7 && !kontaktSichtbar);
}
addEventListener('scroll', onScroll, { passive: true });
if (kontakt) new IntersectionObserver(([e]) => { kontaktSichtbar = e.isIntersecting; onScroll(); }, { threshold: 0.1 }).observe(kontakt);
onScroll();

/* ---------- Menü ---------- */
const mBtn = $('[data-menu]'), mPanel = $('[data-menupanel]');
function menu(auf) {
  mPanel.hidden = !auf; mBtn.setAttribute('aria-expanded', String(auf));
  hd.classList.toggle('is-offen', auf); document.documentElement.style.overflow = auf ? 'hidden' : '';
  if (auf) $('a', mPanel)?.focus({ preventScroll: true });
}
mBtn.addEventListener('click', () => menu(mPanel.hidden));
mPanel.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !mPanel.hidden) { menu(false); mBtn.focus(); } });
const mBilder = $$('.sv-menu__bilder img');
$$('[data-bild]', mPanel).forEach(a => {
  const zeig = () => { mBilder.forEach((b, i) => b.classList.toggle('is-on', i === +a.dataset.bild)); $$('[data-bild]', mPanel).forEach(x => x.classList.toggle('is-on', x === a)); };
  a.addEventListener('mouseenter', zeig); a.addEventListener('focus', zeig);
});

/* Sprünge innerhalb der Seite */
$$('a[data-jump], a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const z = $(a.getAttribute('href')); if (!z) return;
  e.preventDefault(); menu(false);
  if (window.__s3?.springe) window.__s3.springe(z); else z.scrollIntoView({ behavior: weich() });
}));

/* ---------- Bühnen: Auswahl wechselt Bild und Text (Concepts, Visit, Projects in 02) ---------- */
$$('[data-stage]').forEach(st => {
  const setz = i => {
    st.dataset.aktiv = i;
    $$('[data-nr]', st).forEach(el => { if (!el.closest('[data-stage]') || el.closest('[data-stage]') === st) el.classList.toggle('is-on', el.dataset.nr === String(i) && etageOk(st, el)); });
    $$('[data-wahl]', st).forEach(b => b.setAttribute('aria-selected', String(b.dataset.wahl === String(i))));
    $$('[data-wahl-hover]', st).forEach(b => b.classList.toggle('is-on', b.dataset.wahlHover === String(i)));
    st.dispatchEvent(new CustomEvent('wahl'));
  };
  st._setz = setz;
  $$('[data-wahl]', st).forEach(b => b.addEventListener('click', () => setz(+b.dataset.wahl)));
  $$('[data-wahl]', st).forEach(b => b.addEventListener('keydown', e => {
    const tabs = $$('[data-wahl]', st), i = tabs.indexOf(b);
    const n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : null;
    if (n === null) return; e.preventDefault(); const z = tabs[(n + tabs.length) % tabs.length]; z.focus(); setz(+z.dataset.wahl);
  }));
  $$('[data-wahl-hover]', st).forEach(a => { const f = () => setz(+a.dataset.wahlHover); a.addEventListener('mouseenter', f); a.addEventListener('focus', f); });
});
// Variante 02: Geschoß und Foto auf der Concepts-Bühne
function etageOk(st, el) { return !st.dataset.etage || !el.dataset.e || el.dataset.e === st.dataset.etage; }
const plan = $('.s2-concepts');
if (plan) {
  const titel = $('[data-buehne-titel]', plan), namen = ['Bold', 'Calm', 'Light', 'Free'], wort = { eg: 'Erdgeschoß', og: 'Obergeschoß', foto: 'Visualisierung' };
  const knoepfe = $$('[data-etage-wahl]', plan);
  const hatOG = i => $$(`[data-nr="${i}"][data-e="og"]`, plan).length > 0;
  const stand = () => {
    const i = +plan.dataset.aktiv;
    if (plan.dataset.etage === 'og' && !hatOG(i)) plan.dataset.etage = 'eg';
    knoepfe.forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.etageWahl === plan.dataset.etage)); if (b.dataset.etageWahl === 'og') b.disabled = !hatOG(i); });
    $$('[data-e]', plan).forEach(el => el.classList.toggle('is-on', el.dataset.nr === String(i) && el.dataset.e === plan.dataset.etage));
    titel.textContent = `Concept ${namen[i]} / ${wort[plan.dataset.etage]}`;
  };
  plan.addEventListener('wahl', stand);
  knoepfe.forEach(b => b.addEventListener('click', () => { plan.dataset.etage = b.dataset.etageWahl; stand(); }));
  stand();
}

/* ---------- Reihen zum Blättern (Projects, Concepts in 03) ---------- */
$$('[data-slider]').forEach(sl => {
  const spur = $('[data-spur]', sl), z = $('[data-zaehler]', sl), vor = $('[data-vor]', sl), zur = $('[data-zurueck]', sl);
  const karten = () => $$(':scope > li', spur);
  const n = karten().filter(li => !li.matches('[class*="alle"]')).length;
  const schritt = () => { const k = karten(); return k.length > 1 ? k[1].offsetLeft - k[0].offsetLeft : spur.clientWidth; };
  const index = () => Math.round(spur.scrollLeft / Math.max(1, schritt()));
  const stand = () => {
    const i = Math.min(index(), n - 1), max = spur.scrollWidth - spur.clientWidth - 2;
    if (z) z.textContent = `${zwei(i + 1)} / ${zwei(n)}`;
    if (zur) zur.disabled = spur.scrollLeft <= 2;
    if (vor) vor.disabled = spur.scrollLeft >= max;
  };
  vor?.addEventListener('click', () => spur.scrollBy({ left: schritt(), behavior: weich() }));
  zur?.addEventListener('click', () => spur.scrollBy({ left: -schritt(), behavior: weich() }));
  spur.addEventListener('scroll', stand, { passive: true });
  addEventListener('resize', stand); stand();
  sl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); vor?.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); zur?.click(); } });
});

/* ---------- Punkte im Foto (02) ---------- */
const punkte = $$('[data-punkt]');
punkte.forEach(b => b.addEventListener('click', e => {
  e.stopPropagation(); const auf = b.getAttribute('aria-expanded') !== 'true';
  punkte.forEach(x => x.setAttribute('aria-expanded', 'false')); b.setAttribute('aria-expanded', String(auf));
}));
document.addEventListener('click', e => { if (!e.target.closest('.s2-pop')) punkte.forEach(x => x.setAttribute('aria-expanded', 'false')); });

/* ---------- Kapitel-Anzeige (02 links, 03 rechts) ---------- */
const idx = $('[data-index]');
if (idx && !idx.hasAttribute('data-index-eigen')) { // 03 führt die Anzeige selbst (js/sv3.js)
  const links = $$('a[href^="#"]', idx), nrEl = $('[data-index-nr]', idx), nameEl = $('[data-index-name]', idx);
  const teile = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const sicht = new Map();
  const io = new IntersectionObserver(es => {
    es.forEach(e => sicht.set(e.target, e.intersectionRatio));
    let best = teile[0], max = -1; teile.forEach(t => { const r = sicht.get(t) || 0; if (r > max) { max = r; best = t; } });
    const i = teile.indexOf(best);
    links.forEach((a, j) => a.toggleAttribute('aria-current', j === i));
    if (nrEl) nrEl.textContent = zwei(i + 1);
    if (nameEl) nameEl.textContent = best.dataset.kapitel || '';
    document.body.dataset.kapitel = best.id;
  }, { threshold: [0, .2, .4, .6, .8, 1] });
  teile.forEach(t => io.observe(t));
}

/* ---------- Filme: laden und laufen nur, wenn sie zu sehen sind ---------- */
const filmIO = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  if (isIntersecting && !reduce.matches && !document.documentElement.classList.contains('ruhig') && !v.closest('.is-zu')) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); }
  else v.pause();
}), { rootMargin: '80px 0px' });
$$('video[data-auto]').forEach(v => filmIO.observe(v));

/* ---------- Film mit Ton im Dialog ---------- */
const dlg = $('[data-dialog]'), dFilm = $('[data-dialogfilm]');
$$('[data-film-auf]').forEach(b => b.addEventListener('click', () => {
  if (dFilm.getAttribute('src') !== b.dataset.src) dFilm.src = b.dataset.src;
  dlg.showModal(); dFilm.currentTime = 0; dFilm.play().catch(() => {});
}));
const zu = () => { dFilm.pause(); dlg.close(); };
$('[data-dialogzu]').addEventListener('click', zu);
dlg.addEventListener('click', e => { if (e.target === dlg) zu(); });
dlg.addEventListener('close', () => dFilm.pause());

/* ---------- Formular: Vorschau, sendet nichts ---------- */
$$('[data-form]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); $('[data-hinweis]', f).hidden = false; }));

/* ---------- Länge der Seite im Schalter ---------- */
const laenge = $('[data-laenge]');
const fmt = n => n.toLocaleString('de-AT', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
function messen() {
  const tel = innerWidth < 900, jetzt = document.documentElement.scrollHeight / innerHeight;
  laenge.textContent = tel ? `${fmt(jetzt)} / ${LIVE.telefon}` : `${fmt(jetzt)} statt ${LIVE.desktop} Bildschirme`;
  laenge.title = `Seitenlänge: ${fmt(jetzt)} Bildschirmhöhen, die Live-Seite hat ${LIVE[tel ? 'telefon' : 'desktop']}`;
}
addEventListener('resize', messen);
new ResizeObserver(messen).observe(document.body);
