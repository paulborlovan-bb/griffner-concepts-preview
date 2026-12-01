/* Drei Fragen, eine nach der anderen, als eigenes Modul (für concepts-fokus-v2.html und concepts-v3.html, 2026-12-01).
   Gleiche Logik wie in js/fokus.js (Runde 4), dazu: Fokus und Ansage für Screenreader, das Raumprogramm (program() aus
   data/content.js) und ein Haken für das Ergebnis. Antworten bleiben nur im Speicher dieser Seite.
   Markup im Kasten #fo-panel: [data-fo-ask] (leer, wird gefüllt), [data-fo-res] hidden mit [data-fo-res-img|-name|-why|-go|-ask],
   optional [data-fo-res-m2], Zeile mit [data-fo-n], [data-fo-back], [data-fo-next], [data-fo-again]. */
import { $, $$, reduce, h } from './core.js';
import { CONCEPTS, QUESTIONS, program, sentence } from '../data/content.js';

export const A = { who: null, live: [], wichtig: null };
const WHY = {
  who: { allein: 'allein wohnst', zwei: 'zu zweit wohnst', kinder: 'mit Kindern wohnst', generationen: 'mit mehreren Generationen wohnst' },
  live: { arbeiten: 'zuhause arbeitest', gaeste: 'gerne Gäste hast', sport: 'Platz für Sport brauchst', draussen: 'am liebsten draußen bist' },
  wichtig: { offen: 'einen offenen Raum willst', rueckzug: 'Rückzugsorte für alle willst', ebene: 'alles auf einer Ebene willst', licht: 'viel Licht willst' }
};
export const done = () => !!(A.who && A.wichtig);
function fit(c) {
  const r = [];
  if (c.fits.who.includes(A.who)) r.push(WHY.who[A.who]);
  A.live.filter(k => c.fits.live.includes(k)).forEach(k => r.push(WHY.live[k]));
  if (c.fits.wichtig.includes(A.wichtig)) r.push(WHY.wichtig[A.wichtig]);
  return { score: r.length, reasons: r.slice(0, 2) };
}
export const best = () => done() ? CONCEPTS.map(c => ({ c, ...fit(c) })).sort((x, y) => y.score - x.score)[0] : null;
/* Satz für die Nachricht im Formular */
export const lead = () => done() ? [sentence({ ...A, live: A.live.slice() })] : [];

/* opts.href(c): Ziel von „Concept ansehen“, opts.img(c): Bild im Ergebnis, opts.change(): nach jeder Antwort (Formular füllen),
   opts.step(): nach jedem Wechsel der Frage (Layout) */
export function initQuiz(opts = {}) {
  const panel = $('#fo-panel'), form = $('[data-fo-ask]', panel);
  if (!panel || !form) return;
  let step = 0;
  const next = $('[data-fo-next]', panel), back = $('[data-fo-back]', panel), again = $('[data-fo-again]', panel);
  QUESTIONS.forEach((q, qi) => {
    const fs = h('fieldset', { class: 'fo-q' });
    fs.innerHTML = `<legend>${q.label}${q.multi ? '<em class="info">Mehrere Antworten möglich</em>' : ''}</legend>`;
    const chips = h('div', { class: 'chips' });
    q.opts.forEach(([v, l]) => {
      const b = h('button', { type: 'button', class: 'chip', 'data-k': q.key, 'data-v': v, 'aria-pressed': 'false' }, l);
      b.addEventListener('click', () => {
        if (q.multi) { const i = A.live.indexOf(v); i < 0 ? A.live.push(v) : A.live.splice(i, 1); }
        else A[q.key] = A[q.key] === v ? null : v;
        render(); opts.change && opts.change();
        /* Einfachauswahl geht von selbst weiter, mit kurzer Pause, damit man die Wahl sieht */
        if (!q.multi && A[q.key]) { const s = step; setTimeout(() => { if (step === s) go(s + 1, true); }, reduce ? 150 : 420); }
      });
      chips.appendChild(b);
    });
    fs.appendChild(chips); form.appendChild(fs);
  });
  back.addEventListener('click', () => go(step - 1, true));
  next.addEventListener('click', () => go(step + 1, true));
  again.addEventListener('click', () => { A.who = null; A.live = []; A.wichtig = null; render(); opts.change && opts.change(); go(0, true); });

  function go(n, moved) {
    const max = QUESTIONS.length, end = n >= max;
    step = Math.max(0, Math.min(max, n));
    const qs = $$('.fo-q', form);
    qs.forEach((f, i) => { f.hidden = i !== step; });
    form.hidden = end;
    $('[data-fo-res]', panel).hidden = !end;
    $('[data-fo-n]', panel).textContent = end ? 'Dein Ergebnis' : `Frage ${step + 1} von ${max}`;
    back.hidden = step === 0 || end;
    next.hidden = end;
    again.hidden = !end;
    render();
    /* Tastatur und Screenreader: der Fokus geht mit zur nächsten Frage oder zum Ergebnis */
    if (moved && panel.contains(document.activeElement) || moved && document.activeElement === document.body) {
      const t = end ? $('[data-fo-res-name]', panel) : ($('.chip[aria-pressed="true"]', qs[step]) || $('.chip', qs[step]));
      if (t) t.focus({ preventScroll: true });
    }
    opts.step && opts.step(step, end);
  }
  function render() {
    $$('.chip', form).forEach(b => {
      const cur = A[b.dataset.k];
      b.setAttribute('aria-pressed', String(Array.isArray(cur) ? cur.includes(b.dataset.v) : cur === b.dataset.v));
    });
    const q = QUESTIONS[step];
    next.disabled = !!q && !q.multi && !A[q.key];
    const b = best(); if (!b) return;
    const img = $('[data-fo-res-img]', panel);
    img.src = opts.img ? opts.img(b.c) : (b.c.views && b.c.views[0] ? b.c.views[0].img : b.c.img);
    img.alt = `Concept ${b.c.name}, Visualisierung`;
    $('[data-fo-res-name]', panel).textContent = `${b.c.name}.`;
    $('[data-fo-res-why]', panel).textContent = b.reasons.length ? `Weil du ${b.reasons.join(' und ')}.` : 'Ein guter Anfang zum Weiterdenken.';
    const go = $('[data-fo-res-go]', panel);
    go.href = opts.href ? opts.href(b.c) : b.c.href;
    go.setAttribute('aria-label', `Concept ${b.c.name} ansehen`);
    $('[data-fo-res-ask]', panel).dataset.foPick = b.c.id;
    const m2 = $('[data-fo-res-m2]', panel);
    if (m2) m2.textContent = `rund ${Math.round(program({ ...A, live: A.live.slice() }).total / 5) * 5} m²`;
  }
  go(0);
}
