/* v3 der Concepts-Seiten (concepts-v3.html, free-v3.html, 2026-12-01). Neue Gestaltung, Texte und Reihenfolge wie griffner.com.
   Bewegung bleibt leise: Film im Einstieg und Einzug (mit Knopf zum Anhalten), sanftes Einblenden beim Scrollen, sonst nichts.
   Bei „weniger Bewegung“ laufen keine Filme von selbst und nichts blendet ein. Es wird nichts gesendet. */
import { loop, $, $$, reduce } from './core.js';
import { initChrome, frame } from './chrome.js';
import { FILM, SITES } from '../data/content.js';
import { run, initHeaderCta, initForm, initLinks, initSticky, initReveal, prefill, fixFooter } from './fokus-base.js';
import { initQuiz, lead } from './fokus-quiz.js';
import { initVideo } from './video-ctl.js';
import { sitePlans } from './site2d.js';

const page = document.body.dataset.page;
const FI = 'https://framerusercontent.com/images/';
const HREF = { free: 'free-v3.html' };
const IMG = {
  bold: 'assets/img/wald-garten-ecke-1400.jpg', calm: 'assets/img/duene-1.jpg', light: 'assets/img/light-pool.jpg',
  free: FI + 'CeaVL4WqbhmjpeHRnDFkleW0tuA.webp?scale-down-to=1024'
};
/* Film von Hannes: die vier Concepts je etwa 4 Sekunden (Schnitte bei 4,04 / 8,0 / 12,2 s) */
const HERO = [[0, 4.04, 'Bold'], [4.04, 8, 'Free'], [8, 12.2, 'Calm'], [12.2, 99, 'Light']];

function initHeroFilm() {
  const now = $('[data-v3-now]');
  let cur = '';
  initVideo($('[data-v3-video]'), $('[data-v3-play="video"]'), {
    threshold: .1,
    onTime: t => { const n = (HERO.find(([a, b]) => t >= a && t < b) || HERO[0])[2]; if (n !== cur) { cur = n; now.textContent = `Concept ${n}`; } }
  });
}

function initFilm() {
  const cap = $('[data-v3-cap]');
  let cur = -1;
  initVideo($('[data-v3-film]'), $('[data-v3-play="film"]'), {
    onTime: t => {
      const i = FILM.findIndex(([a, b]) => t >= a && t < b);
      if (i < 0 || i === cur) return;
      cur = i; cap.classList.add('is-out');
      setTimeout(() => { cap.textContent = FILM[i][2]; cap.classList.remove('is-out'); }, reduce ? 0 : 260);
    }
  });
}

/* Formular: nach dem Absenden die fehlenden Felder auch für Screenreader markieren (aria-invalid) */
function initFormA11y() {
  const form = $('[data-fo-form]'); if (!form) return;
  const mark = () => $$('input, textarea', form).forEach(i => {
    const bad = !!i.closest('.is-bad');
    if (bad) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
  });
  form.addEventListener('submit', () => setTimeout(mark, 0));
  form.addEventListener('input', () => setTimeout(mark, 0));
}

run('chrome', initChrome);
run('footer', fixFooter);
run('header', initHeaderCta);
if (page === 'v3-concepts') {
  run('hero', initHeroFilm);
  run('quiz', () => initQuiz({ change: prefill, href: c => HREF[c.id] || c.href, img: c => IMG[c.id] || c.img }));
  run('sites', () => sitePlans($('[data-v3-sites]'), SITES));
  run('film', initFilm);
  run('form', () => initForm({ lead }));
}
if (page === 'v3-free') {
  run('hero', () => initVideo($('[data-v3-video]'), $('[data-v3-play="video"]'), { threshold: .1 }));
  run('clips', () => $$('[data-v3-clip]').forEach(v => initVideo(v, $(`[data-v3-play="${v.dataset.v3Clip}"]`))));
  /* Runde 6 bis 8 (2026-12-02): Grundriss ohne Möbel, Küche und Bad (tools/plan2d.mjs free plain), ohne sichtbare Raumliste */
  run('plan', async () => {
    const [{ default: F }, { initPlan }] = await Promise.all([import('../data/grundriss-free.js'), import('./plan2d-view.js')]);
    initPlan(F, { root: $('#plan'), src: 'assets/img/plan2d-free-plain.svg' }).catch(e => console.error('plan', e));
  });
  run('form', () => initForm({ picks: ['free'] }));
}
run('form-a11y', initFormA11y);
run('links', () => initLinks());
run('at-form', initSticky);
run('reveal', initReveal);
loop.start(frame);
if (document.fonts) document.fonts.ready.then(() => loop.poke());
addEventListener('load', () => loop.poke());
