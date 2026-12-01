/* GRIFFNER Concepts, einfache Fassung v2 (concepts-fokus-v2.html, 2026-12-01).
   Paul: „I got from hannes a video with the beggining for the hero section, so I think we swap the animation with it. and let's
   also keep some small effects with the scroll, or appearing elements but keep it low so we have a very high accessibillity score.“
   Kein 3D: oben der Film von Hannes, darunter ruhige Abschnitte. Bewegung nur als leises Einblenden (fokus-base.js initReveal),
   alles aus bei „weniger Bewegung“. Filme mit Knopf zum Anhalten (js/video-ctl.js). */
import { loop, $, reduce } from './core.js';
import { initChrome, frame } from './chrome.js';
import { FILM } from '../data/content.js';
import { run, initHeaderCta, initForm, initLinks, initSticky, initReveal, initIndex, prefill, fixFooter } from './fokus-base.js';
import { initQuiz, lead } from './fokus-quiz.js';
import { initVideo } from './video-ctl.js';

/* Free hat auf griffner.com neue Visualisierungen, die anderen Concepts nutzen die Bilder aus data/content.js */
const FI = 'https://framerusercontent.com/images/';
export const V2 = {
  href: { free: 'free-fokus-v2.html' },
  img: { free: FI + 'CeaVL4WqbhmjpeHRnDFkleW0tuA.webp?scale-down-to=1024' }
};
/* Der Film von Hannes zeigt die vier Concepts je etwa 4 Sekunden (Schnitte bei 4,04 / 8,0 / 12,2 s) */
const HERO = [[0, 4.04, 'Bold'], [4.04, 8, 'Free'], [8, 12.2, 'Calm'], [12.2, 99, 'Light']];

function initHeroFilm() {
  const now = $('[data-fo2-now]');
  let cur = '';
  initVideo($('[data-fo2-video]'), $('[data-fo2-play][data-for="video"]'), {
    threshold: .1,
    onTime: t => { const n = (HERO.find(([a, b]) => t >= a && t < b) || HERO[0])[2]; if (n !== cur) { cur = n; now.textContent = `Concept ${n}`; } }
  });
}

/* Einzug-Film: die Momente aus FILM als Untertitel, mit Knopf zum Anhalten */
function initFilm() {
  const cap = $('[data-fo-cap]');
  let cur = -1;
  initVideo($('[data-fo-video]'), $('[data-fo2-play][data-for="film"]'), {
    onTime: t => {
      const i = FILM.findIndex(([a, b]) => t >= a && t < b);
      if (i < 0 || i === cur) return;
      cur = i; cap.classList.add('is-out');
      setTimeout(() => { cap.textContent = FILM[i][2]; cap.classList.remove('is-out'); }, reduce ? 0 : 260);
    }
  });
}

run('chrome', initChrome);
run('footer', fixFooter);
run('header', initHeaderCta);
run('hero', initHeroFilm);
run('cards', () => initIndex($('[data-fo-index]'), undefined, V2));
run('quiz', () => initQuiz({ change: prefill, href: c => V2.href[c.id] || c.href, img: c => V2.img[c.id] || (c.views && c.views[0] ? c.views[0].img : c.img) }));
run('film', initFilm);
run('form', () => initForm({ lead }));
run('links', () => initLinks());
run('at-form', initSticky);
run('reveal', initReveal);
loop.start(frame);
if (document.fonts) document.fonts.ready.then(() => loop.poke());
addEventListener('load', () => loop.poke());
