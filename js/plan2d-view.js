/* Grundriss als 2D Zeichnung zeigen (free-fokus.html, free-fokus-v2.html, free-v3.html). Aus js/free-fokus.js herausgelöst
   (2026-12-01), damit alle Fassungen dieselbe Zeichnung nutzen. Lädt das SVG aus tools/plan2d.mjs, schreibt die Räume in die
   Listen, hält die Schrift in festen Pixeln (--s = Pixel je Planpunkt), zeigt am Telefon ein Geschoß nach dem anderen und hebt
   einen Raum in Liste und Plan zusammen hervor.
   root: Abschnitt mit [data-ff-draw], [data-ff-list="eg|og"] ol, [data-ff-floor] Knöpfen und .ff-rooms li. */
import { $, $$ } from './core.js';
import { planRooms, fmtM2 } from './plan2d-rooms.js';

const N2 = n => String(n).padStart(2, '0');

/* pick: true (free-v3.html) macht jeden Raum der Liste zu einem Knopf. Gewählt bleibt er im Plan markiert, [data-ff-pick] nennt
   ihn (für Screenreader über aria-live), am Telefon springt der Plan aufs richtige Geschoß. Zeigen mit der Maus zeigt nur kurz. */
export async function initPlan(F, { root = document, src = 'assets/img/plan2d-free.svg', phoneAt = 809, pick = false } = {}) {
  const host = $('[data-ff-draw]', root);
  if (!host) return;
  host.innerHTML = await fetch(src).then(r => r.text());
  const svg = $('svg', host), V = JSON.parse(svg.dataset.views);
  const rooms = planRooms(F).filter(r => !r.part);
  const row = r => `<span class="info">${N2(r.i)}</span><b>${r.list}</b><span>${fmtM2(r.area)}</span>`;
  ['eg', 'og'].forEach(fl => {
    const ol = $(`[data-ff-list="${fl}"] ol`, root);
    if (ol) ol.innerHTML = rooms.filter(r => r.floor === fl)
      .map(r => `<li data-i="${r.i}"${r.out ? ' class="is-out"' : ''}>${pick ? `<button type="button" aria-pressed="false">${row(r)}</button>` : row(r)}</li>`).join('');
  });
  const setS = () => { const w = svg.getBoundingClientRect().width, vb = svg.viewBox.baseVal; if (w && vb.width) svg.style.setProperty('--s', (w / vb.width).toFixed(4)); };
  new ResizeObserver(setS).observe(svg);

  const phone = matchMedia(`(max-width: ${phoneAt}px)`);
  let cur = 'eg';
  const view = () => {
    const k = phone.matches ? cur : 'all';
    svg.setAttribute('viewBox', V[k].join(' '));
    if (k === 'all') svg.removeAttribute('data-show'); else svg.dataset.show = k;
    $$('[data-ff-list]', root).forEach(l => l.classList.toggle('is-on', l.dataset.ffList === cur));
    $$('[data-ff-floor]', root).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ffFloor === cur)));
    setS();
  };
  $$('[data-ff-floor]', root).forEach(b => b.addEventListener('click', () => { cur = b.dataset.ffFloor; view(); }));
  phone.addEventListener('change', view);
  view();

  let sel = null;
  const hl = i => {
    i = i || sel;
    $$('.p2-rm rect', svg).forEach(r => r.classList.toggle('is-on', !!i && r.dataset.i === i));
    $$('.ff-rooms li', root).forEach(l => l.classList.toggle('is-on', !!i && l.dataset.i === i));
  };
  [...$$('.ff-rooms li', root), ...$$('.p2-rm rect', svg)].forEach(el => {
    el.addEventListener('pointerenter', () => hl(el.dataset.i));
    el.addEventListener('pointerleave', () => hl(null));
  });
  if (pick) {
    const out = $('[data-ff-pick]', root), hint = out ? out.innerHTML : '';
    const FL = { eg: 'Erdgeschoß', og: 'Obergeschoß' };
    const choose = i => {
      sel = sel === i ? null : i;
      $$('.ff-rooms li', root).forEach(l => $('button', l).setAttribute('aria-pressed', String(l.dataset.i === sel)));
      const r = rooms.find(x => String(x.i) === sel);
      if (r && phone.matches && r.floor !== cur) { cur = r.floor; view(); }
      if (out) out.innerHTML = r ? `<span class="info">${FL[r.floor]}</span><b>${r.list}</b><span>${fmtM2(r.area)}</span>` : hint;
      root.classList.toggle('has-pick', !!r);
      hl(null);
    };
    $$('.ff-rooms li', root).forEach(l => $('button', l).addEventListener('click', () => choose(l.dataset.i)));
    $$('.p2-rm rect', svg).forEach(r => r.addEventListener('click', () => choose(r.dataset.i)));
  }
  return svg;
}
