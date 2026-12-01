/* Concept Free, einfache Fassung v2 (free-fokus-v2.html, 2026-12-01). Wie free-fokus.html, aber mit den Bildern und Texten von
   griffner.com/concepts/free (219 m², alpine Visualisierungen), größerer Schrift und leisem Einblenden (css/fokus-v2.css). */
import { loop } from './core.js';
import { initChrome, frame } from './chrome.js';
import F from '../data/grundriss-free.js';
import { initPlan } from './plan2d-view.js';
import { run, initHeaderCta, initForm, initLinks, initSticky, initReveal, fixFooter } from './fokus-base.js';

run('chrome', initChrome);
run('footer', fixFooter);
run('header', initHeaderCta);
run('plan', () => initPlan(F).catch(e => console.error('plan', e)));
run('form', () => initForm({ picks: ['free'] }));
run('links', () => initLinks());
run('at-form', initSticky);
run('reveal', initReveal);
loop.start(frame);
if (document.fonts) document.fonts.ready.then(() => loop.poke());
addEventListener('load', () => loop.poke());
