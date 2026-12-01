/* Concept Free, einfache Fassung (free-fokus.html, Runde 3 der einfachen Seiten, 2026-12-01).
   Paul: „make also the free house page in this idea of simplified, even the plans make them more 2D and architecture plans
   cause people feels that all is too ai“. Kein 3D mehr auf dieser Seite: der Grundriss ist eine 2D Zeichnung aus den CAD Linien
   (assets/img/plan2d-free.svg, erzeugt von tools/plan2d.mjs, gezeigt von js/plan2d-view.js). Formular, Header und Knöpfe wie auf
   concepts-fokus.html. */
import { loop } from './core.js';
import { initChrome, frame } from './chrome.js';
import F from '../data/grundriss-free.js';
import { initPlan } from './plan2d-view.js';
import { run, initHeaderCta, initForm, initLinks, initSticky, initReveal } from './fokus-base.js';

run('chrome', initChrome);
run('header', initHeaderCta);
run('plan', () => initPlan(F).catch(e => console.error('plan', e)));
run('form', () => initForm({ picks: ['free'] }));
run('links', () => initLinks());
run('at-form', initSticky);
run('reveal', initReveal);
loop.start(frame);
if (document.fonts) document.fonts.ready.then(() => loop.poke());
addEventListener('load', () => loop.poke());
