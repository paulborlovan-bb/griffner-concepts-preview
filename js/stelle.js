/* Stellenseite /careers/:slug, fünf Varianten (stelle-1.html bis stelle-5.html, Runde 1, 2026-12-02).
   Gleiche Texte und CMS-Felder wie heute (data/stellen.js), neu sind nur Aufbau und kleine Effekte beim Scrollen:
   01 Klar   Überschrift bleibt links stehen, Zähler und Linie laufen mit, Haarlinien ziehen sich, Bewerben-Knopf unten
   02 Bild   Foto zum Einstieg zoomt leicht zurück, der Text schiebt sich darüber, Fotos öffnen sich, ein Bild bleibt stehen
   03 Weg    hell mit Planlinien, das gelbe Feld gleitet aus dem Logo ins Feld der Seite, Aufgaben auf einer Linie, die sich füllt
   04 Räume  Hintergrund wechselt je Abschnitt sanft die Farbe, große Schrift driftet, Aufgaben laufen seitlich durch
   05 Satz   nur Schrift: Wörter hellen sich beim Scrollen auf, die Liste stellt scharf, Vorteile stapeln sich als Karten
   ?job=sales-manager zeigt dieselbe Variante mit der zweiten Stelle (prüft, dass sie für jede Stelle im CMS passt).
   Das Formular sendet nichts. Bei „Bewegung reduzieren“ stehen alle Effekte still. */
import { loop, reveal, $, $$, clamp, reduce } from './core.js';
import { initChrome, frame } from './chrome.js';
import { STELLEN, AUSWAHL, WEITERE, VARIANTEN, MAIL_JOBS } from '../data/stellen.js';

const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pad = n => String(n).padStart(2, '0');
const run = (name, fn) => { try { fn(); } catch (e) { console.error(name, e); } };
const G = 'https://griffner.com';
const V = document.body.dataset.v || '1';
const JOB = STELLEN[new URLSearchParams(location.search).get('job')] || STELLEN['project-manager'];
const jq = slug => (slug === 'project-manager' ? '' : '?job=' + slug);
const vh = () => document.documentElement.clientHeight || innerHeight;

/* Gelber Schlusspunkt wie auf griffner.com (withRevealYellowDot) */
const dot = s => esc(s).replace(/\.$/, '<span class="st-dot">.</span>');
const mail = s => esc(s).replace(MAIL_JOBS, `<a href="mailto:${MAIL_JOBS}">${MAIL_JOBS}</a>`);
const meta = () => `${esc(JOB.bereich)} / ${esc(JOB.ort)} / ${esc(JOB.art)} / m/w/d`;
const [FAKTEN_T, ABS] = ['Das Wichtigste zuerst.', JOB.abschnitte];

/* ---------- gemeinsame Teile ---------- */
const kopfzeile = () => `<div class="st-top"><a class="st-back info" href="${G}/careers">← Alle Stellen</a><p class="st-meta info">${meta()}</p></div>`;
const zumFormular = (txt = 'Bewerbung senden') => `<a class="st-link info" href="#bewerben">${txt}<span aria-hidden="true">↓</span></a>`;

function formular(ton) {
  const opt = AUSWAHL.map(o => `<option${o === JOB.titel ? ' selected' : ''}>${esc(o)}</option>`).join('');
  return `
  <section class="st-form st-${ton}" id="bewerben" data-room="st-${ton}" data-s4bg="${ton}">
    <div class="st-form__in">
      <div class="st-form__kopf"><p class="info">Bewerbung</p><h2 class="st-h2">Bewerben<span class="st-dot">.</span></h2></div>
      <form class="st-f" novalidate data-st-form>
        <label class="st-fld st-fld--full"><span class="info">Name</span><input name="Name" autocomplete="name" required></label>
        <label class="st-fld"><span class="info">E-Mail</span><input type="email" name="E-Mail" autocomplete="email" required></label>
        <label class="st-fld"><span class="info">Telefon</span><input type="tel" name="Telefon" autocomplete="tel"></label>
        <label class="st-fld st-fld--full st-sel"><span class="info">Stelle</span><select name="Stelle">${opt}</select></label>
        <div class="st-fld st-fld--full"><span class="info">Lebenslauf</span><label class="st-file"><input type="file" name="Lebenslauf" accept=".pdf,.doc,.docx"><span data-file>Datei wählen</span><span aria-hidden="true">+</span></label></div>
        <label class="st-check st-fld--full"><input type="checkbox" name="Einverstanden" required><span>Ich bin einverstanden, dass GRIFFNER meine Daten zur Bearbeitung meiner Bewerbung speichert. <a href="${G}/privacy">Datenschutz</a></span></label>
        <p class="st-err st-fld--full" data-err aria-live="polite"></p>
        <div class="st-fld--full"><button class="st-btn" type="submit">Bewerbung senden</button></div>
      </form>
      <div class="st-danke" data-danke hidden><p class="st-h2">Danke, wir melden uns<span class="st-dot">.</span></p><p class="st-p">Vorschau: Es wurde nichts gesendet.</p><button class="st-link info" type="button" data-nochmal>Nochmal ausfüllen</button></div>
    </div>
  </section>`;
}

function weitere(ton) {
  const li = WEITERE.filter(w => w.slug !== JOB.slug).slice(0, 3).map(w => {
    const href = STELLEN[w.slug] ? `stelle-${V}.html${jq(w.slug)}` : `${G}/careers/${w.slug}`;
    return `<li><a href="${href}"><span class="st-more__t">${esc(w.titel)}</span><span class="info">m/w/d</span><span class="info">${esc(w.bereich)}</span><span class="info">${esc(w.art)}</span><span class="st-more__p" aria-hidden="true">→</span></a></li>`;
  }).join('');
  return `
  <section class="st-more st-${ton}" data-room="st-${ton}" data-s4bg="${ton}">
    <h2 class="st-h3">Weitere Stellen<span class="st-dot">.</span></h2>
    <ul class="st-more__list">${li}</ul>
    <a class="st-link info" href="${G}/careers#jobs">Alle Stellen<span aria-hidden="true">→</span></a>
  </section>`;
}

/* Liste der Punkte eines Abschnitts als Titel + Text */
const punkte = (items, cls, extra = () => '') => items.map(([t, x], i) =>
  `<li class="${cls}" ${extra(i)}><span class="info ${cls}__nr">${pad(i + 1)}</span><h3 class="${cls}__t">${esc(t)}</h3><p class="${cls}__x">${esc(x)}</p></li>`).join('');

/* ---------- 01 Klar ---------- */
function v1() {
  const sec = (titel, rows, fakt) => `
  <section class="s1-sec st-schwarz" data-room="st-schwarz" data-s1>
    <div class="s1-side"><div class="s1-side__in">
      <h2 class="st-h3">${dot(titel)}</h2>
      <p class="s1-count info"><b data-s1-n>01</b> / ${pad(rows.length)}</p>
      <span class="s1-bar" aria-hidden="true"><i data-s1-bar></i></span>
    </div></div>
    <ol class="s1-rows">${rows.map(([a, b], i) => `
      <li class="s1-row${fakt ? ' s1-row--fakt' : ''}" data-reveal data-s1-row>
        <span class="info s1-nr">${pad(i + 1)}</span>
        ${fakt ? `<p class="info s1-lab">${esc(a)}</p>` : `<h3 class="s1-t">${esc(a)}</h3>`}
        <p class="s1-x">${esc(b)}</p>
      </li>`).join('')}
    </ol>
  </section>`;
  const words = JOB.titel.split(' ').map((w, i) => `<span class="s1-w"><span style="--d:${120 + i * 110}ms">${esc(w)}</span></span>`).join(' ');
  return `
  <section class="s1-hero st-schwarz" data-room="st-schwarz">
    ${kopfzeile()}
    <div class="s1-hero__g">
      <h1 class="s1-title" aria-label="${esc(JOB.titel)}"><span aria-hidden="true">${words}</span></h1>
      <div class="s1-hero__txt" data-reveal="300">
        <p class="st-claim">${esc(JOB.claim)}</p>
        ${JOB.intro.map(p => `<p class="st-p">${esc(p)}</p>`).join('')}
        ${zumFormular()}
      </div>
    </div>
  </section>
  ${sec(FAKTEN_T, JOB.fakten, true)}
  ${ABS.map(a => sec(a.titel, a.items, false)).join('')}
  <section class="s1-outro st-schwarz" data-room="st-schwarz">
    <h2 class="st-h1" data-reveal>${dot(JOB.outroTitel)}</h2>
    <p class="st-p" data-reveal="120">${mail(JOB.outro)}</p>
  </section>
  ${formular('schwarz')}
  ${weitere('schwarz')}
  <a class="s1-chip" href="#bewerben" data-s1-chip>Jetzt bewerben<span aria-hidden="true">→</span></a>`;
}
function fx1() {
  const secs = $$('[data-s1]').map(s => ({ s, rows: $$('[data-s1-row]', s), n: $('[data-s1-n]', s), bar: $('[data-s1-bar]', s), cur: -1 }));
  const chip = $('[data-s1-chip]'), hero = $('.s1-hero'), form = $('#bewerben'), wide = matchMedia('(min-width:900px)');
  loop.add({ tick() {
    const h = vh(), line = h * .55;
    secs.forEach(o => {
      const a = o.rows[0].getBoundingClientRect(), b = o.rows[o.rows.length - 1].getBoundingClientRect();
      if (a.top > h * 1.2 || b.bottom < -h * .2) return;
      let k = 0; o.rows.forEach((r, i) => { if (r.getBoundingClientRect().top < line) k = i; });
      if (k !== o.cur) { o.cur = k; o.n.textContent = pad(k + 1); }
      o.bar.style.transform = `scaleX(${clamp((line - a.top) / Math.max(1, b.bottom - a.top)).toFixed(3)})`;
    });
    /* Am Telefon teilt sich der Knopf den unteren Rand mit der Leiste der Varianten: nur einer ist zu sehen */
    const sw = !wide.matches && $('.st-sw.is-on');
    const on = hero.getBoundingClientRect().bottom < h * .3 && form.getBoundingClientRect().top > h * .9 && !sw;
    chip.classList.toggle('is-on', on);
  } });
}

/* ---------- 02 Bild ---------- */
function v2() {
  const band = (src, alt, cap) => `
  <figure class="s2-band st-schwarz" data-s2-band><div class="s2-band__img"><img src="${src}" alt="${esc(alt)}" loading="lazy"></div>${cap ? `<figcaption class="tag">${esc(cap)}</figcaption>` : ''}</figure>`;
  const [a1, a2, a3] = ABS;
  return `
  <div class="s2-wrap">
    <div class="s2-media" aria-hidden="true"><img src="assets/img/team-05.jpg" alt="" data-s2-zoom><i class="s2-shade" data-s2-shade></i></div>
    <section class="s2-hero" data-room="st-schwarz">
      ${kopfzeile()}
      <div class="s2-cap" data-s2-cap>
        <h1 class="st-hero">${esc(JOB.titel)}</h1>
        <p class="st-claim">${esc(JOB.claim)}</p>
      </div>
      <span class="s2-hint" aria-hidden="true"></span>
    </section>
    <section class="s2-sheet st-schwarz" data-room="st-schwarz">
      <div class="s2-intro">
        <p class="st-lead" data-reveal>${esc(JOB.intro[0])}</p>
        <div class="s2-intro__cols">${JOB.intro.slice(1).map((p, i) => `<p class="st-p" data-reveal="${80 + i * 60}">${esc(p)}</p>`).join('')}</div>
        ${zumFormular()}
      </div>
      <div class="s2-fakten">
        <h2 class="st-h3" data-reveal>${dot(FAKTEN_T)}</h2>
        <ul class="s2-tiles">${JOB.fakten.map(([l, t], i) => `<li class="s2-tile" data-reveal="${i * 70}"><p class="info">${esc(l)}</p><p class="s2-tile__x">${esc(t)}</p></li>`).join('')}</ul>
      </div>
    </section>
  </div>
  ${band('assets/img/manufaktur.jpg', 'Die Halle der Manufaktur in Griffen', 'Campus Griffen')}
  <section class="s2-split st-schwarz" data-room="st-schwarz">
    <div class="s2-split__fig"><div class="s2-split__pin"><img src="assets/img/team-07.jpg" alt="Kollege von GRIFFNER am Schreibtisch mit Plänen" loading="lazy" data-s2-par></div></div>
    <div class="s2-split__txt">
      <h2 class="st-h2" data-reveal>${dot(a1.titel)}</h2>
      <ol class="s2-list">${punkte(a1.items, 's2-li', () => 'data-reveal')}</ol>
    </div>
  </section>
  <section class="s2-grid st-weiss" data-room="st-weiss">
    <h2 class="st-h2" data-reveal>${dot(a2.titel)}</h2>
    <ol class="s2-cards">${punkte(a2.items, 's2-card', i => `data-reveal="${(i % 3) * 80}"`)}</ol>
  </section>
  ${band('assets/img/jh/weg-griffen.jpg', 'Ein Mann geht über den Campus von GRIFFNER', '')}
  <section class="s2-grid s2-grid--list st-schwarz" data-room="st-schwarz">
    <h2 class="st-h2" data-reveal>${dot(a3.titel)}</h2>
    <ol class="s2-cards">${punkte(a3.items, 's2-card', i => `data-reveal="${(i % 2) * 80}"`)}</ol>
  </section>
  <section class="s2-outro st-schwarz" data-room="st-schwarz">
    <h2 class="st-h1" data-reveal>${dot(JOB.outroTitel)}</h2>
    <p class="st-p" data-reveal="120">${mail(JOB.outro)}</p>
  </section>
  ${formular('weiss')}
  ${weitere('weiss')}`;
}
function fx2() {
  const img = $('[data-s2-zoom]'), shade = $('[data-s2-shade]'), cap = $('[data-s2-cap]'), hint = $('.s2-hint');
  const bands = $$('[data-s2-band]').map(b => ({ b, img: $('img', b) }));
  const par = $('[data-s2-par]');
  if (reduce) return;
  loop.add({ tick() {
    const h = vh(), y = scrollY, p = clamp(y / h);
    img.style.transform = `scale(${(1.12 - .12 * p).toFixed(4)})`;
    shade.style.opacity = (.24 + p * .46).toFixed(3);
    cap.style.transform = `translateY(${(-p * 60).toFixed(1)}px)`; cap.style.opacity = (1 - clamp(p * 1.6)).toFixed(3);
    hint.style.opacity = (1 - clamp(p * 6)).toFixed(3);
    bands.forEach(o => {
      const r = o.b.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return;
      const t = clamp((h - r.top) / (h * .75)), k = 1 - t, ease = k * k;
      o.b.style.clipPath = `inset(${(ease * 14).toFixed(2)}% ${(ease * 12).toFixed(2)}% ${(ease * 14).toFixed(2)}% ${(ease * 12).toFixed(2)}%)`;
      const q = clamp((h - r.top) / (h + r.height));
      o.img.style.transform = `translateY(${((q - .5) * -12).toFixed(2)}%) scale(1.18)`;
    });
    if (par) {
      const r = par.closest('.s2-split').getBoundingClientRect();
      const q = clamp(-r.top / Math.max(1, r.height - h));
      par.style.transform = `translateY(${(-q * 8).toFixed(2)}%) scale(1.12)`;
    }
  } });
}

/* ---------- 03 Weg ---------- */
const ecken = () => `<svg class="s3-corners" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true">
  <path pathLength="1" d="M-6 0H22M0 -6V20"/><path pathLength="1" d="M78 0H106M100 -6V20"/><path pathLength="1" d="M-6 80H22M0 86V60"/><path pathLength="1" d="M78 80H106M100 86V60"/></svg>`;
function v3() {
  const [a1, a2, a3] = ABS;
  return `
  <section class="s3-hero st-weiss" data-room="st-weiss" data-s3-hero>
    <div class="s3-lines" aria-hidden="true"><i class="s3-l s3-l--t"></i><i class="s3-l s3-l--b"></i><i class="s3-l s3-l--l"></i><i class="s3-l s3-l--r"></i></div>
    ${kopfzeile()}
    <div class="s3-hero__g">
      <div class="s3-hero__txt">
        <h1 class="st-hero" data-reveal>${esc(JOB.titel)}</h1>
        <p class="st-claim" data-reveal="100">${esc(JOB.claim)}</p>
        <div class="s3-intro">${JOB.intro.map((p, i) => `<p class="st-p" data-reveal="${160 + i * 50}">${esc(p)}</p>`).join('')}</div>
        ${zumFormular()}
      </div>
      <div class="s3-feld-wrap">
        <div class="s3-feld" data-dock data-dock-solid="1" data-s3-feld>${ecken()}<i class="s3-mid"></i></div>
        <p class="info s3-geo">Griffen / AT / 46.70 N / 14.73 E</p>
      </div>
    </div>
  </section>
  <section class="s3-fakten st-weiss" data-room="st-weiss">
    <h2 class="st-h3" data-reveal>${dot(FAKTEN_T)}</h2>
    <dl class="s3-tab">${JOB.fakten.map(([l, t], i) => `<div class="s3-tab__r" data-reveal="${i * 60}"><dt class="info">${esc(l)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
  </section>
  <section class="s3-weg st-weiss" data-room="st-weiss">
    <div class="s3-weg__kopf"><h2 class="st-h2" data-reveal>${dot(a1.titel)}</h2><p class="info" data-reveal="80">01 / ${pad(a1.items.length)}</p></div>
    <div class="s3-path" data-s3-path>
      <span class="s3-rail" aria-hidden="true"><i data-s3-fill></i></span>
      <ol>${punkte(a1.items, 's3-step', () => 'data-s3-step')}</ol>
    </div>
  </section>
  <section class="s3-mit st-weiss" data-room="st-weiss">
    <h2 class="st-h2" data-reveal>${dot(a2.titel)}</h2>
    <ol class="s3-cards">${punkte(a2.items, 's3-card', i => `data-reveal="${(i % 3) * 90}"`)}</ol>
  </section>
  <section class="s3-bek st-schwarz" data-room="st-schwarz">
    <h2 class="st-h2" data-reveal>${dot(a3.titel)}</h2>
    <ol class="s3-tab s3-tab--dark">${punkte(a3.items, 's3-row', i => `data-reveal="${i * 40}"`)}</ol>
  </section>
  <section class="s3-outro st-weiss" data-room="st-weiss">
    <div class="s3-outro__txt">
      <h2 class="st-h1" data-reveal>${dot(JOB.outroTitel)}</h2>
      <p class="st-p" data-reveal="120">${mail(JOB.outro)}</p>
    </div>
    <div class="s3-feld s3-feld--klein" data-dock data-dock-solid="1">${ecken()}</div>
  </section>
  ${formular('weiss')}
  ${weitere('weiss')}`;
}
function fx3() {
  const hero = $('[data-s3-hero]'), feld = $('[data-s3-feld]');
  /* Hilfslinien laufen durch die Kanten des Feldes über die ganze Bühne */
  const lines = () => {
    const H = hero.getBoundingClientRect(), f = feld.getBoundingClientRect();
    const s = hero.style;
    s.setProperty('--fx', (f.left - H.left) + 'px'); s.setProperty('--fy', (f.top - H.top) + 'px');
    s.setProperty('--fw', f.width + 'px'); s.setProperty('--fh', f.height + 'px');
  };
  lines(); addEventListener('resize', lines);
  if (document.fonts) document.fonts.ready.then(lines);
  requestAnimationFrame(() => hero.classList.add('is-drawn'));
  const path = $('[data-s3-path]'), fill = $('[data-s3-fill]'), steps = $$('[data-s3-step]');
  loop.add({ tick() {
    const h = vh(), line = h * .6, r = path.getBoundingClientRect();
    if (r.top > h * 1.3 || r.bottom < -h * .3) return;
    fill.style.transform = `scaleY(${(reduce ? 1 : clamp((line - r.top) / Math.max(1, r.height))).toFixed(4)})`;
    steps.forEach(s => s.classList.toggle('is-on', reduce || s.getBoundingClientRect().top < line));
  } });
}

/* ---------- 04 Räume ---------- */
const FARBE = { schwarz: ['#000000', '#FFFFFF'], weiss: ['#FFFFFF', '#000000'], sand: ['#CFC3B3', '#000000'], anthrazit: ['#444442', '#FFFFFF'] };
function v4() {
  const [a1, a2, a3] = ABS;
  const zeilen = JOB.titel.split(' ').map((w, i) => `<span class="s4-z" data-s4-z="${i}">${esc(w)}</span>`).join('');
  return `
  <div class="s4" data-ink-bg="#000000" data-s4-main>
  <section class="s4-hero" data-s4bg="schwarz">
    ${kopfzeile()}
    <h1 class="s4-title" aria-label="${esc(JOB.titel)}"><span aria-hidden="true">${zeilen}</span></h1>
    <div class="s4-hero__g">
      <p class="st-claim" data-reveal>${esc(JOB.claim)}</p>
      <div class="s4-hero__txt">${JOB.intro.map((p, i) => `<p class="st-p" data-reveal="${80 + i * 50}">${esc(p)}</p>`).join('')}${zumFormular()}</div>
    </div>
  </section>
  <section class="s4-fakten" data-s4bg="sand">
    <h2 class="st-h2" data-reveal>${dot(FAKTEN_T)}</h2>
    <ul class="s4-tiles">${JOB.fakten.map(([l, t], i) => `<li class="s4-tile" data-reveal="${i * 70}"><p class="info">${esc(l)}</p><p class="s4-tile__x">${esc(t)}</p></li>`).join('')}</ul>
  </section>
  <section class="s4-track" data-s4bg="weiss" data-s4-track>
    <div class="s4-stage" data-s4-stage>
      <div class="s4-track__kopf">
        <h2 class="st-h2">${dot(a1.titel)}</h2>
        <div class="s4-track__stand"><p class="info"><b data-s4-n>01</b> / ${pad(a1.items.length)}</p><span class="s4-line" aria-hidden="true"><i data-s4-line></i></span></div>
      </div>
      <ol class="s4-cards" data-s4-cards>${punkte(a1.items, 's4-card')}</ol>
    </div>
  </section>
  <section class="s4-list" data-s4bg="anthrazit">
    <h2 class="st-h2" data-reveal>${dot(a2.titel)}</h2>
    <ol class="s4-rows">${punkte(a2.items, 's4-row', i => `data-reveal="${(i % 2) * 70}"`)}</ol>
  </section>
  <section class="s4-list" data-s4bg="sand">
    <h2 class="st-h2" data-reveal>${dot(a3.titel)}</h2>
    <ol class="s4-rows">${punkte(a3.items, 's4-row', i => `data-reveal="${(i % 2) * 70}"`)}</ol>
  </section>
  <section class="s4-outro" data-s4bg="schwarz">
    <h2 class="st-h1" data-reveal>${dot(JOB.outroTitel)}</h2>
    <p class="st-p" data-reveal="120">${mail(JOB.outro)}</p>
  </section>
  ${formular('schwarz')}
  ${weitere('schwarz')}
  </div>`;
}
function fx4() {
  const main = $('[data-s4-main]'), secs = $$('[data-s4bg]', main), z = $$('[data-s4-z]');
  const track = $('[data-s4-track]'), stage = $('[data-s4-stage]'), cards = $('[data-s4-cards]');
  const n = $('[data-s4-n]'), line = $('[data-s4-line]'), count = cards.children.length;
  const pinMq = matchMedia('(min-width:900px)');
  let dist = 0, cur = '', curN = -1;
  const size = () => {
    const pin = pinMq.matches && !reduce;
    track.classList.toggle('is-pin', pin);
    cards.style.transform = '';
    if (!pin) { track.style.height = ''; dist = 0; return; }
    dist = Math.max(0, cards.scrollWidth - stage.clientWidth);
    track.style.height = (vh() + dist) + 'px';
  };
  /* Große Schrift: so groß wie möglich, aber jedes Wort passt in eine Zeile (auch bei langen Stellentiteln) */
  const title = $('.s4-title');
  const fit = () => {
    title.style.fontSize = '';
    const w = Math.max(...z.map(el => el.scrollWidth)), room = title.clientWidth;
    if (w > room) title.style.fontSize = (parseFloat(getComputedStyle(title).fontSize) * room / w * .98) + 'px';
  };
  const all = () => { fit(); size(); };
  all(); addEventListener('resize', all);
  if (document.fonts) document.fonts.ready.then(all);
  loop.add({ tick() {
    const h = vh();
    /* Farbe des Abschnitts, der gerade die Mitte des Fensters kreuzt */
    let k = secs[0].dataset.s4bg; secs.forEach(s => { if (s.getBoundingClientRect().top <= h * .5) k = s.dataset.s4bg; });
    if (k !== cur) {
      cur = k; const [bg, ink] = FARBE[k] || FARBE.schwarz;
      main.style.setProperty('--s4-bg', bg); main.style.setProperty('--s4-ink', ink); main.dataset.inkBg = bg;
      main.dataset.ton = k;
    }
    if (!reduce) {
      const p = clamp(scrollY / h);
      z.forEach((el, i) => { el.style.transform = `translate3d(${((i % 2 ? 1 : -1) * p * 5).toFixed(3)}vw,0,0)`; });
    }
    let p = 0;
    if (dist) {
      const r = track.getBoundingClientRect(); p = clamp(-r.top / Math.max(1, r.height - h));
      cards.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
    } else {
      p = clamp(cards.scrollLeft / Math.max(1, cards.scrollWidth - cards.clientWidth));
    }
    const i = Math.min(count - 1, Math.round(p * (count - 1)));
    if (i !== curN) { curN = i; n.textContent = pad(i + 1); }
    line.style.transform = `scaleX(${p.toFixed(4)})`;
  } });
  cards.addEventListener('scroll', () => loop.poke(), { passive: true });
}

/* ---------- 05 Satz ---------- */
const woerter = s => esc(s).split(' ').map(w => `<span class="s5-w">${w}</span>`).join(' ');
function v5() {
  const [a1, a2, a3] = ABS;
  return `
  <section class="s5-hero st-schwarz" data-room="st-schwarz">
    ${kopfzeile()}
    <h1 class="st-hero" data-reveal>${esc(JOB.titel)}</h1>
    <p class="st-claim" data-reveal="100">${esc(JOB.claim)}</p>
  </section>
  <section class="s5-read st-schwarz" data-room="st-schwarz">
    ${JOB.intro.map(p => `<p class="s5-lese" data-s5-lese>${woerter(p)}</p>`).join('')}
    ${zumFormular()}
  </section>
  <section class="s5-fakten st-schwarz" data-room="st-schwarz">
    <h2 class="st-h3" data-reveal>${dot(FAKTEN_T)}</h2>
    <dl class="s5-tab">${JOB.fakten.map(([l, t], i) => `<div class="s5-tab__r" data-reveal="${i * 50}"><dt class="info">${esc(l)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
  </section>
  <section class="s5-fokus st-schwarz" data-room="st-schwarz">
    <h2 class="st-h3" data-reveal>${dot(a1.titel)}</h2>
    <ol class="s5-list">${punkte(a1.items, 's5-f', () => 'data-s5-f')}</ol>
  </section>
  <section class="s5-mit st-weiss" data-room="st-weiss">
    <h2 class="st-h2" data-reveal>${dot(a2.titel)}</h2>
    <ol class="s5-cols">${punkte(a2.items, 's5-c', i => `data-reveal="${(i % 2) * 80}"`)}</ol>
  </section>
  <section class="s5-stack st-schwarz" data-room="st-schwarz">
    <h2 class="st-h2" data-reveal>${dot(a3.titel)}</h2>
    <div class="s5-cards">${a3.items.map(([t, x], i) => `
      <article class="s5-card${i % 2 ? ' is-hell' : ''}" style="--i:${i}" data-s5-card>
        <span class="info">${pad(i + 1)} / ${pad(a3.items.length)}</span><h3 class="s5-card__t">${esc(t)}</h3><p class="s5-card__x">${esc(x)}</p>
      </article>`).join('')}
    </div>
  </section>
  <section class="s5-outro st-schwarz" data-room="st-schwarz">
    <h2 class="s5-big" data-s5-lese>${woerter(JOB.outroTitel).replace(/\.<\/span>$/, '<span class="st-dot">.</span></span>')}</h2>
    <p class="st-p" data-reveal>${mail(JOB.outro)}</p>
  </section>
  ${formular('schwarz')}
  ${weitere('schwarz')}`;
}
function fx5() {
  const lese = $$('[data-s5-lese]').map(el => ({ el, w: $$('.s5-w', el), last: -1 }));
  const fok = $$('[data-s5-f]'), cards = $$('[data-s5-card]');
  if (reduce) { lese.forEach(o => o.w.forEach(w => w.classList.add('is-an'))); fok.forEach(f => f.style.setProperty('--fo', 1)); return; }
  loop.add({ tick() {
    const h = vh();
    /* Wörter hellen sich auf, während der Absatz von 85 % bis 45 % der Fensterhöhe wandert */
    lese.forEach(o => {
      const r = o.el.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return;
      const p = clamp((h * .85 - r.top) / Math.max(1, r.height + h * .4));
      const k = Math.round(p * o.w.length);
      if (k === o.last) return; o.last = k;
      o.w.forEach((w, i) => w.classList.toggle('is-an', i < k));
    });
    /* Die Liste stellt scharf: der Punkt in der Mitte ganz hell, die anderen leiser */
    fok.forEach(f => {
      const r = f.getBoundingClientRect(); if (r.top > h * 1.2 || r.bottom < -h * .2) return;
      const d = Math.abs((r.top + r.height / 2) - h * .5) / (h * .5);
      f.style.setProperty('--fo', (1 - clamp(d) * .78).toFixed(3));
    });
    /* Karten unter der obersten werden ein wenig kleiner */
    cards.forEach((c, i) => {
      const nx = cards[i + 1]; if (!nx) return;
      const a = c.getBoundingClientRect(), b = nx.getBoundingClientRect();
      const f = clamp(1 - (b.top - a.top) / Math.max(1, a.height));
      c.style.transform = `scale(${(1 - f * .05).toFixed(4)})`;
      c.style.setProperty('--dim', (f * .35).toFixed(3));
    });
  } });
}

/* ---------- Formular (sendet nichts) ---------- */
function formFx() {
  $$('[data-st-form]').forEach(form => {
    const wrap = form.parentElement, danke = $('[data-danke]', wrap), err = $('[data-err]', form);
    const file = $('input[type=file]', form), fname = $('[data-file]', form);
    file.addEventListener('change', () => { fname.textContent = file.files[0] ? file.files[0].name : 'Datei wählen'; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const fehlt = [];
      const name = form.elements.Name, mailF = form.elements['E-Mail'], ok = form.elements.Einverstanden;
      [name, mailF].forEach(f => f.closest('.st-fld').classList.remove('is-fehlt')); ok.closest('.st-check').classList.remove('is-fehlt');
      if (!name.value.trim()) { fehlt.push('Name'); name.closest('.st-fld').classList.add('is-fehlt'); }
      if (!/^\S+@\S+\.\S+$/.test(mailF.value.trim())) { fehlt.push('E-Mail'); mailF.closest('.st-fld').classList.add('is-fehlt'); }
      if (!ok.checked) { fehlt.push('Einverständnis'); ok.closest('.st-check').classList.add('is-fehlt'); }
      if (fehlt.length) { err.textContent = 'Bitte noch ausfüllen: ' + fehlt.join(', ') + '.'; return; }
      err.textContent = ''; form.hidden = true; danke.hidden = false;
    });
    $('[data-nochmal]', wrap).addEventListener('click', () => { form.reset(); fname.textContent = 'Datei wählen'; danke.hidden = true; form.hidden = false; });
  });
}

/* ---------- Leiste der Varianten (rechts im Rand, am Telefon unten beim Zurückscrollen) ---------- */
function leiste() {
  const nav = document.createElement('nav');
  nav.className = 'st-sw'; nav.setAttribute('aria-label', 'Varianten der Stellenseite');
  nav.innerHTML = `<a href="stelle.html" title="Übersicht">Alle</a>`
    + VARIANTEN.map(([nr, name]) => `<a href="stelle-${nr}.html${jq(JOB.slug)}" title="${nr}, ${esc(name)}"${nr === V ? ' class="is-cur" aria-current="page"' : ''}>0${nr}</a>`).join('')
    + `<i></i>`
    + Object.values(STELLEN).map(s => `<a href="stelle-${V}.html${jq(s.slug)}" title="${esc(s.titel)}"${s === JOB ? ' class="is-cur"' : ''}>${s.titel.split(' ').map(w => w[0]).join('')}</a>`).join('');
  document.body.appendChild(nav);
  const wide = matchMedia('(min-width:900px)'); let y0 = scrollY, up = true;
  loop.add({ tick() {
    const y = scrollY; if (Math.abs(y - y0) > 6) { up = y < y0; y0 = y; }
    nav.classList.toggle('is-on', wide.matches || up || y < 40);
  } });
}

const RENDER = { 1: [v1, fx1], 2: [v2, fx2], 3: [v3, fx3], 4: [v4, fx4], 5: [v5, fx5] };
const [render, fx] = RENDER[V] || RENDER[1];
const main = $('[data-stelle]');
main.innerHTML = render();
document.title = `${JOB.titel}, Variante 0${V} ${VARIANTEN[+V - 1][1]} / GRIFFNER Jobs`;
run('chrome', initChrome);
run('fx', fx);
run('form', formFx);
run('leiste', leiste);
reveal(document);
loop.start(frame);
if (document.fonts) document.fonts.ready.then(() => loop.poke());
addEventListener('load', () => loop.poke());
