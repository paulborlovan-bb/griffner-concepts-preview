/* Concept Free, einfache Fassung (free-fokus.html, Runde 3 der einfachen Seiten, 2026-12-01).
   Paul: „make also the free house page in this idea of simplified, even the plans make them more 2D and architecture plans
   cause people feels that all is too ai“. Kein 3D mehr auf dieser Seite: der Grundriss ist eine 2D Zeichnung aus den CAD Linien
   (assets/img/plan2d-free.svg, erzeugt von tools/plan2d.mjs). Formular, Header und Knöpfe wie auf concepts-fokus.html. */
import { loop, $, $$ } from './core.js';
import { initChrome, frame } from './chrome.js';
import F from '../data/grundriss-free.js';
import { planRooms, fmtM2 } from './plan2d-rooms.js';
import { run, initHeaderCta, initForm, initLinks, initSticky, initReveal, initIndex } from './fokus-base.js';

const N2 = n => String(n).padStart(2, '0');

/* Grundriss: Zeichnung laden, Räume daneben auflisten, Schrift in festen Pixeln (--s = Pixel je Planpunkt),
   am Telefon ein Geschoß nach dem anderen, Raum in Liste und Plan zusammen hervorheben */
async function initPlan() {
  const host = $('[data-ff-draw]');
  host.innerHTML = await fetch('assets/img/plan2d-free.svg').then(r => r.text());
  const svg = $('svg', host), V = JSON.parse(svg.dataset.views);
  const rooms = planRooms(F).filter(r => !r.part);
  ['eg', 'og'].forEach(fl => {
    $(`[data-ff-list="${fl}"] ol`).innerHTML = rooms.filter(r => r.floor === fl)
      .map(r => `<li data-i="${r.i}"${r.out ? ' class="is-out"' : ''}><span class="info">${N2(r.i)}</span><b>${r.list}</b><span>${fmtM2(r.area)}</span></li>`).join('');
  });
  const setS = () => { const w = svg.getBoundingClientRect().width, vb = svg.viewBox.baseVal; if (w && vb.width) svg.style.setProperty('--s', (w / vb.width).toFixed(4)); };
  new ResizeObserver(setS).observe(svg);

  const phone = matchMedia('(max-width: 809px)');
  let cur = 'eg';
  const view = () => {
    const k = phone.matches ? cur : 'all';
    svg.setAttribute('viewBox', V[k].join(' '));
    if (k === 'all') svg.removeAttribute('data-show'); else svg.dataset.show = k;
    $$('[data-ff-list]').forEach(l => l.classList.toggle('is-on', l.dataset.ffList === cur));
    $$('[data-ff-floor]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ffFloor === cur)));
    setS();
  };
  $$('[data-ff-floor]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.ffFloor; view(); }));
  phone.addEventListener('change', view);
  view();

  const hl = i => {
    $$('.p2-rm rect', svg).forEach(r => r.classList.toggle('is-on', !!i && r.dataset.i === i));
    $$('.ff-rooms li').forEach(l => l.classList.toggle('is-on', !!i && l.dataset.i === i));
  };
  [...$$('.ff-rooms li'), ...$$('.p2-rm rect', svg)].forEach(el => {
    el.addEventListener('pointerenter', () => hl(el.dataset.i));
    el.addEventListener('pointerleave', () => hl(null));
  });
}

run('chrome', initChrome);
run('header', initHeaderCta);
run('plan', () => initPlan().catch(e => console.error('plan', e)));
run('form', () => initForm({ picks: ['free'] }));
run('next', () => initIndex($('[data-fo-index]'), ['bold', 'calm', 'light']));
run('links', () => initLinks());
run('sticky', initSticky);
run('reveal', initReveal);
loop.start(frame);
if (document.fonts) document.fonts.ready.then(() => loop.poke());
addEventListener('load', () => loop.poke());
