/* GRIFFNER Concepts, einfache Fassung (concepts-fokus.html, Entwurf 2026-12-01, nur lokal).
   Paul: „based on the actual concept page create a new more simplified layout where we keep all those animation but somewhere
   in the background and have the page simplified for the users, and optimized for conversion“.

   Die Geschichte aus dem Hero (js/hero.js, unverändert, mit dem Paar) steht fest hinter der ganzen Seite. Abschnitte mit data-story
   sind Fenster: durchsichtig, und sie schalten die Geschichte weiter. data-story="a0 a1 a2 a3" heißt: beim Hereinkommen läuft sie
   von a0 bis a1, solange der Abschnitt den Bildschirm füllt von a1 bis a2, beim Hinausgehen von a2 bis a3. Volle Abschnitte
   decken die Bühne ab, dann rechnet sie nicht. Dazu wie auf der Seite: der gelbe Connector (chrome.js), der Einzug-Film mit seinen
   Momenten und das Formular, das sich aus den drei Fragen und der Wahl eines Concepts füllt. Es wird nichts gesendet. */
import { loop, $, $$, clamp, lerp, reduce, vhs, h } from './core.js';
import { initChrome, frame } from './chrome.js';
import { initHero } from './hero.js';
import { CONCEPTS, QUESTIONS, program, sentence, FILM } from '../data/content.js';

const run = (name, fn) => { try { fn(); } catch (e) { console.error(name, e); } };
const NAME = Object.fromEntries(CONCEPTS.map(c => [c.id, c.name]));
const N2 = n => String(n).padStart(2, '0');
const fine = matchMedia('(pointer: fine)').matches;

/* 1. Die Geschichte im Hintergrund. hero.js misst seinen Fortschritt an #k-hero; hier bekommt es ein gedachtes, zehn Bildschirme
   hohes Rechteck, dessen Lage aus dem sichtbarsten Fenster kommt. Kein Fenster im Bild: das Rechteck liegt weit unten, die Szene ruht. */
function initStory() {
  const bg = $('#k-hero');
  const wins = $$('[data-story]').map(el => {
    const sh = (el.dataset.shift || '0').trim().split(/\s+/).map(Number);
    return { el, k: el.dataset.story.trim().split(/\s+/).map(Number), x: sh[0] || 0, xs: sh[1] ?? sh[0] ?? 0, y: parseFloat(el.dataset.lift) || 0 };
  });
  /* Breite der Verschiebung: auf schmalen Querformaten (Tablet quer, kleiner Laptop) braucht die Textspalte anteilig mehr Platz,
     also rückt die Bühne weiter nach rechts (bis +0,2 der Breite). Hochformat ab Tablet: keine Verschiebung, Text läuft darüber (CSS).
     Zweiter Wert von data-shift gilt für flache Bildschirme (Telefon quer, unter 560 hoch). */
  const shiftOf = w => {
    const W = innerWidth, H = innerHeight;
    if (W < 810 || H > W) return 0;
    if (H < 560) return w.xs;
    return w.x ? w.x + w.x * clamp((1440 - W) / 200, 0, 2) : 0;
  };
  const rect = (top, H) => ({ top, bottom: top + H, height: H, left: 0, right: innerWidth, width: innerWidth, x: 0, y: top });
  let sx = '', sy = '';
  bg.getBoundingClientRect = () => {
    const vh = vhs(), H = vh * 10;
    let best = null, area = 0;
    for (const w of wins) {
      const r = w.el.getBoundingClientRect(), a = Math.min(vh, r.bottom) - Math.max(0, r.top);
      if (a > area) { area = a; best = { w, r }; }
    }
    if (!best) return rect(vh * 3, H);
    /* data-shift: die ganze Bühne (Bild und Wörter) rückt in diesem Fenster um einen Anteil der Breite nach rechts, damit Text links frei bleibt */
    const x = String(Math.round(shiftOf(best.w) * 1000) / 1000);
    if (x !== sx) { sx = x; bg.style.setProperty('--fo-x', x); }
    /* data-lift: am Telefon rückt die Bühne um einen Anteil der Höhe nach oben, damit das Modell über dem Text steht */
    const y = innerWidth < 810 ? String(best.w.y) : '0';
    if (y !== sy) { sy = y; bg.style.setProperty('--fo-y', y); }
    const { r } = best, [a0, a1, a2, a3] = best.w.k;
    const p = r.top > 0 ? lerp(a0, a1, clamp(1 - r.top / vh))
      : r.bottom > vh ? lerp(a1, a2, clamp(-r.top / Math.max(1, r.height - vh)))
      : lerp(a2, a3, clamp(1 - r.bottom / vh));
    return rect(-p * (H - vh), H);
  };
}

/* Header: statt „Contact“ führt der Aufruf oben rechts zum Formular auf dieser Seite */
function initHeaderCta() {
  const c = $('.hd__cta'); if (!c) return;
  c.href = '#anfrage'; c.innerHTML = '<span class="fo-wide">Gespräch </span>anfragen'; c.dataset.foCta = 'header';
}

/* 2. Vier Karten aus CONCEPTS: Bild (beim Darüberfahren das zweite), Name, für wen, drei Fakten, ansehen oder anfragen */
function initCards() {
  $('[data-fo-cards]').innerHTML = CONCEPTS.map((c, i) => `
    <article class="fo-card" data-reveal="${i * 90}">
      <a class="fo-card__img" href="${c.href}" aria-label="Concept ${c.name} ansehen">
        <img src="${c.img}" alt="" loading="lazy" decoding="async" style="object-position:${c.pos || '50% 50%'}">${c.views && c.views[0] ? `<img src="${c.views[0].img}" alt="" loading="lazy" decoding="async">` : ''}
        <span class="fo-card__nr info">${c.nr}</span>
      </a>
      <div class="fo-card__body">
        <h3 class="fo-card__name">${c.name}.</h3>
        <p class="fo-card__fuer">${c.fuer}</p>
        <ul class="fo-card__facts info">${c.facts.map(f => `<li>${f}</li>`).join('')}</ul>
        <div class="fo-card__acts info">
          <a class="fo-link" href="${c.href}">Ansehen</a>
          <a class="fo-link fo-card__ask" href="#anfrage" data-fo-pick="${c.id}" data-fo-cta="karte-${c.id}">Anfragen</a>
        </div>
      </div>
    </article>`).join('');
}

/* 3. Drei Fragen (wie Kennenlernen auf der Seite, Fragen vom Kunden). Antworten bleiben nur im Speicher dieser Seite. */
const A = { who: null, live: [], wichtig: null };
const WHY = {
  who: { allein: 'allein wohnst', zwei: 'zu zweit wohnst', kinder: 'mit Kindern wohnst', generationen: 'mit mehreren Generationen wohnst' },
  live: { arbeiten: 'zuhause arbeitest', gaeste: 'gerne Gäste hast', sport: 'Platz für Sport brauchst', draussen: 'am liebsten draußen bist' },
  wichtig: { offen: 'einen offenen Raum willst', rueckzug: 'Rückzugsorte für alle willst', ebene: 'alles auf einer Ebene willst', licht: 'viel Licht willst' }
};
const done = () => !!(A.who && A.wichtig);
function fit(c) {
  const r = [];
  if (c.fits.who.includes(A.who)) r.push(WHY.who[A.who]);
  A.live.filter(k => c.fits.live.includes(k)).forEach(k => r.push(WHY.live[k]));
  if (c.fits.wichtig.includes(A.wichtig)) r.push(WHY.wichtig[A.wichtig]);
  return { score: r.length, reasons: r.slice(0, 2) };
}
const best = () => done() ? CONCEPTS.map(c => ({ c, ...fit(c) })).sort((x, y) => y.score - x.score)[0] : null;

let lastBest = '';
function initQuiz() {
  const form = $('[data-fo-ask]');
  QUESTIONS.forEach((q, qi) => {
    const fs = h('fieldset', { class: 'fo-q' });
    fs.innerHTML = `<legend><span class="info">${qi + 1} / ${QUESTIONS.length}</span>${q.label}${q.multi ? '<em class="info">mehrere möglich</em>' : ''}</legend>`;
    const chips = h('div', { class: 'chips' });
    q.opts.forEach(([v, l]) => {
      const b = h('button', { type: 'button', class: 'chip', 'data-k': q.key, 'data-v': v, 'aria-pressed': 'false' }, l);
      b.addEventListener('click', () => {
        if (q.multi) { const i = A.live.indexOf(v); i < 0 ? A.live.push(v) : A.live.splice(i, 1); }
        else A[q.key] = A[q.key] === v ? null : v;
        renderQuiz(); prefill();
      });
      chips.appendChild(b);
    });
    fs.appendChild(chips); form.appendChild(fs);
  });
  renderQuiz();
}
function renderQuiz() {
  $$('[data-fo-ask] .chip').forEach(b => {
    const cur = A[b.dataset.k];
    b.setAttribute('aria-pressed', String(Array.isArray(cur) ? cur.includes(b.dataset.v) : cur === b.dataset.v));
  });
  const res = $('[data-fo-res]'), b = best(), cta = $('[data-fo-quiz]');
  res.classList.toggle('is-on', !!b);
  if (!b) {
    $('[data-fo-res-k]').textContent = 'Dein Concept';
    $('[data-fo-res-name]').textContent = 'Noch offen';
    $('[data-fo-res-why]').textContent = A.who || A.wichtig ? 'Noch eine Frage, dann siehst du, welches Concept am nächsten ist.' : 'Beantworte die Fragen, dann zeigen wir dir, welches Concept am nächsten ist.';
    cta.textContent = 'Gespräch anfragen'; lastBest = ''; fitLayout(); return;
  }
  const P = program({ ...A, live: A.live.slice() }), m2 = Math.round(P.total / 5) * 5;
  const why = b.reasons.length ? `Weil du ${b.reasons.join(' und ')}.` : 'Ein guter Anfang zum Weiterdenken.';
  $('[data-fo-res-img]').src = b.c.views && b.c.views[0] ? b.c.views[0].img : b.c.img;
  $('[data-fo-res-k]').textContent = `Am nächsten / rund ${m2} m²`;
  $('[data-fo-res-name]').textContent = `${b.c.name}.`;
  $('[data-fo-res-why]').textContent = why;
  cta.textContent = `Mit Concept ${b.c.name} anfragen`;
  if (lastBest !== b.c.id) { res.classList.remove('is-new'); void res.offsetWidth; res.classList.add('is-new'); lastBest = b.c.id; }
  fitLayout();
}

/* 4. Drei Schritte: der Schritt, der dran ist, steht hell, sein Strich läuft mit (Telefon: alle hell, CSS) */
function initSteps() {
  const sec = $('#weg'), steps = $$('.fo-step', sec), bars = steps.map(s => $('i', s));
  loop.add({ tick() {
    const r = sec.getBoundingClientRect(), vh = vhs();
    if (r.bottom < 0 || r.top > vh) return;
    const p = clamp(-r.top / Math.max(1, r.height - vh)) * steps.length, i = Math.min(steps.length - 1, Math.floor(p));
    steps.forEach((s, j) => s.classList.toggle('is-on', j <= i));
    bars.forEach((b, j) => { b.style.transform = `scaleX(${clamp(p - j).toFixed(3)})`; });
  } });
}

/* 5. Film: läuft stumm, sobald er im Bild ist. Die Momente aus FILM wechseln mit der Filmzeit, darunter die Laufleiste. */
function initFilm() {
  const v = $('[data-fo-video]'), cap = $('[data-fo-cap]'), bar = $('[data-fo-bar]'), now = $('[data-fo-now]');
  let cur = -1;
  const sync = () => {
    const t = v.currentTime;
    bar.style.transform = `scaleX(${(t / (v.duration || 31)).toFixed(4)})`;
    const i = FILM.findIndex(([a, b]) => t >= a && t < b);
    if (i < 0 || i === cur) return;
    cur = i; now.textContent = `${N2(i + 1)} / ${N2(FILM.length)}`;
    cap.classList.add('is-out');
    setTimeout(() => { cap.textContent = FILM[i][2]; cap.classList.remove('is-out'); }, reduce ? 0 : 260);
  };
  v.addEventListener('timeupdate', sync);
  const raf = () => { if (!v.paused) sync(); requestAnimationFrame(raf); }; raf();
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause();
  }), { threshold: .2 }).observe(v);
}

/* 6. Formular. Concepts zum Ankreuzen (aus Karte und Fragen vorgewählt), die Nachricht schreibt sich aus dem, was wir schon wissen,
   solange du sie nicht selbst änderst. */
const picked = new Set();
let msg, auto = '';
function prefill() {
  if (!msg) return;
  const l = [];
  if (done()) l.push(sentence({ ...A, live: A.live.slice() }));
  const names = [...picked].map(id => NAME[id]);
  if (names.length) l.push(`Mich interessiert Concept ${names.length > 1 ? names.slice(0, -1).join(', ') + ' und ' + names[names.length - 1] : names[0]}.`);
  const t = l.join(' ');
  if (msg.value === auto || !msg.value.trim()) { msg.value = t; auto = t; }
}
function pick(id, on = true) {
  if (!NAME[id]) return;
  on ? picked.add(id) : picked.delete(id);
  const box = $(`[data-fo-picks] input[value="${id}"]`); if (box) box.checked = on;
  prefill();
}
function initForm() {
  const form = $('[data-fo-form]'), host = $('[data-fo-picks]'), err = $('.kf__err', form), ok = $('.fo-done');
  msg = $('textarea', form);
  host.innerHTML = CONCEPTS.map(c => `<label><input type="checkbox" name="concept" value="${c.id}"><span class="info">${c.name}</span></label>`).join('');
  host.addEventListener('change', e => { const i = e.target; if (i.name === 'concept') pick(i.value, i.checked); });
  form.addEventListener('input', e => e.target.closest('.kf__f, .kf__ok')?.classList.remove('is-bad'));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('[required]', form).filter(i => i.type === 'checkbox' ? !i.checked : i.type === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()) : !i.value.trim());
    $$('.is-bad', form).forEach(x => x.classList.remove('is-bad'));
    bad.forEach(i => i.closest('.kf__f, .kf__ok').classList.add('is-bad'));
    if (bad.length) { err.textContent = bad.length === 1 && bad[0].type === 'checkbox' ? 'Bitte bestätige noch den Datenschutz.' : 'Bitte fülle die markierten Felder aus.'; bad[0].focus(); return; }
    err.textContent = ''; form.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true });
  });
  prefill();
}

/* Sprungmarken: weich scrollen; „Anfragen“ an einer Karte und der Knopf unter den Fragen wählen das Concept im Formular vor */
function initLinks() {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1), t = id && document.getElementById(id); if (!t) return;
    e.preventDefault();
    if (a.dataset.foPick) pick(a.dataset.foPick);
    if (a.hasAttribute('data-fo-quiz')) { const b = best(); if (b) pick(b.c.id); }
    const y = id === 'anfrage' && innerWidth < 1200 ? $('#fo-box').getBoundingClientRect().top + scrollY - 88 : t.getBoundingClientRect().top + scrollY;
    scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    if (id === 'anfrage' && fine) setTimeout(() => $('[data-fo-form] input[name="vorname"]')?.focus({ preventScroll: true }), reduce ? 0 : 900);
  });
}

/* Mitlaufender Aufruf: nach dem Einstieg sichtbar; weg, solange ein anderer gelber Knopf ganz im Bild ist oder das Formular kommt */
function initSticky() {
  const s = $('[data-fo-sticky]'), f = $('#anfrage'), btns = $$('.fo-main .fo-btn:not(.fo-btn--ink)');
  loop.add({ tick() {
    const vh = vhs(), r = f.getBoundingClientRect();
    const other = btns.some(b => { const q = b.getBoundingClientRect(); return q.height && q.top > 0 && q.bottom < vh; });
    s.classList.toggle('is-on', scrollY > vh * .7 && r.top > vh * .85 && !other);
    /* Am Formular braucht es den Aufruf oben rechts nicht mehr (er läge sonst gelb auf dem gelben Kasten) */
    document.body.classList.toggle('fo-at-form', r.top < vh * .5 && r.bottom > vh * .3);
  } });
}

/* Angeheftet nur, wenn es passt: sind der Kasten mit den Fragen oder die drei Schritte höher als der Bildschirm (niedrige Laptops,
   Tablet quer, Telefon quer), laufen sie normal mit der Seite (is-flow) statt abgeschnitten zu kleben. Am Telefon regelt das CSS. */
let fitEls = null;
function fitLayout() {
  if (!fitEls) fitEls = [[$('#finder'), $('.fo-panel'), 104], [$('#weg'), $('.fo-weg__in'), 140]];
  const vh = vhs(), wide = innerWidth >= 810;
  fitEls.forEach(([sec, box, pad]) => sec && box && sec.classList.toggle('is-flow', wide && box.offsetHeight > vh - pad));
  loop.poke();
}
function initFit() {
  fitLayout();
  addEventListener('resize', fitLayout);
  if (document.fonts) document.fonts.ready.then(fitLayout);
}

/* Einblenden: wie reveal() in core.js, aber ohne den unteren Rand von 14 %. Sonst bleibt Text, der beim Anhalten ganz unten steht
   (Ende der Karten, Film), unsichtbar, bis man weiterscrollt. */
function initReveal() {
  const els = $$('[data-reveal]:not([data-rv])');
  els.forEach(el => { el.dataset.rv = '1'; });
  if (reduce || typeof IntersectionObserver !== 'function') { els.forEach(el => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.style.transitionDelay = (parseFloat(e.target.dataset.reveal) || 0) + 'ms';
    e.target.classList.add('is-in'); io.unobserve(e.target);
  }));
  els.forEach(el => io.observe(el));
}

run('chrome', initChrome);
run('header', initHeaderCta);
run('story', initStory);
run('hero', initHero);
run('cards', initCards);
run('quiz', initQuiz);
run('steps', initSteps);
run('film', initFilm);
run('form', initForm);
run('links', initLinks);
run('sticky', initSticky);
run('fit', initFit);
run('reveal', initReveal);
loop.start(frame);
if (document.fonts) document.fonts.ready.then(() => loop.poke());
addEventListener('load', () => loop.poke());
