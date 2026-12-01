/* Gemeinsame Teile der einfachen Seiten (concepts-fokus.html, free-fokus.html): Aufruf im Header, Formular mit vorgewählten
   Concepts, weiches Springen, der mitlaufende Knopf am Telefon und das Einblenden. Es wird nichts gesendet. */
import { loop, $, $$, reduce, vhs } from './core.js';
import { CONCEPTS } from '../data/content.js';

export const run = (name, fn) => { try { fn(); } catch (e) { console.error(name, e); } };
export const NAME = Object.fromEntries(CONCEPTS.map(c => [c.id, c.name]));
const fine = matchMedia('(pointer: fine)').matches;

/* Header: statt „Contact“ führt der Aufruf oben rechts zum Formular auf dieser Seite */
export function initHeaderCta() {
  const c = $('.hd__cta'); if (!c) return;
  c.href = '#anfrage'; c.innerHTML = '<span class="fo-wide">Gespräch </span>anfragen'; c.dataset.foCta = 'header';
}

/* Formular. Concepts zum Ankreuzen; die Nachricht schreibt sich aus dem, was wir schon wissen (lead: Sätze davor, z. B. aus den
   drei Fragen), solange du sie nicht selbst änderst. */
const picked = new Set();
let msg, auto = '', lead = () => [];
export function prefill() {
  if (!msg) return;
  const l = lead().slice();
  const names = [...picked].map(id => NAME[id]);
  if (names.length) l.push(`Mich interessiert Concept ${names.length > 1 ? names.slice(0, -1).join(', ') + ' und ' + names[names.length - 1] : names[0]}.`);
  const t = l.join(' ');
  if (msg.value === auto || !msg.value.trim()) { msg.value = t; auto = t; }
}
export function pick(id, on = true) {
  if (!NAME[id]) return;
  on ? picked.add(id) : picked.delete(id);
  const box = $(`[data-fo-picks] input[value="${id}"]`); if (box) box.checked = on;
  prefill();
}
export function initForm(opts = {}) {
  if (opts.lead) lead = opts.lead;
  const form = $('[data-fo-form]'), host = $('[data-fo-picks]'), err = $('.kf__err', form), ok = $('.fo-done');
  msg = $('textarea', form);
  /* Runde 4: ohne Concepts zum Ankreuzen (zu voll); steht die Liste noch in einer Seite, wird sie gefüllt */
  if (host) {
    host.innerHTML = CONCEPTS.map(c => `<label><input type="checkbox" name="concept" value="${c.id}"><span class="info">${c.name}</span></label>`).join('');
    host.addEventListener('change', e => { const i = e.target; if (i.name === 'concept') pick(i.value, i.checked); });
  }
  form.addEventListener('input', e => e.target.closest('.kf__f, .kf__ok')?.classList.remove('is-bad'));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('[required]', form).filter(i => i.type === 'checkbox' ? !i.checked : i.type === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()) : !i.value.trim());
    $$('.is-bad', form).forEach(x => x.classList.remove('is-bad'));
    bad.forEach(i => i.closest('.kf__f, .kf__ok').classList.add('is-bad'));
    if (bad.length) { err.textContent = bad.length === 1 && bad[0].type === 'checkbox' ? 'Bitte bestätige noch den Datenschutz.' : 'Bitte fülle die markierten Felder aus.'; bad[0].focus(); return; }
    err.textContent = ''; form.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true });
  });
  (opts.picks || []).forEach(id => pick(id));
  prefill();
}

/* Sprungmarken: weich scrollen; data-fo-pick wählt ein Concept im Formular vor, onLink darf mehr tun (die drei Fragen) */
export function initLinks(onLink) {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1), t = id && document.getElementById(id); if (!t) return;
    e.preventDefault();
    if (a.dataset.foPick) pick(a.dataset.foPick);
    if (onLink) onLink(a);
    const box = $('#fo-box');
    const y = id === 'anfrage' && box && innerWidth < 1200 ? box.getBoundingClientRect().top + scrollY - 88 : t.getBoundingClientRect().top + scrollY;
    scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    if (id === 'anfrage' && fine) setTimeout(() => $('[data-fo-form] input[name="vorname"]')?.focus({ preventScroll: true }), reduce ? 0 : 900);
  });
}

/* Am Formular braucht es den Aufruf oben rechts nicht (body.fo-at-form). Der mitlaufende Knopf (data-fo-sticky) ist seit
   Runde 4 von den Seiten genommen; steht er noch in einer Seite, zeigt er sich wie zuvor nach dem Einstieg. */
export function initSticky() {
  const s = $('[data-fo-sticky]'), f = $('#anfrage'), btns = $$('.fo-main .fo-btn:not(.fo-btn--ink)');
  if (!f) return;
  loop.add({ tick() {
    const vh = vhs(), r = f.getBoundingClientRect();
    if (s) {
      const other = btns.some(b => { const q = b.getBoundingClientRect(); return q.height && q.top > 0 && q.bottom < vh; });
      s.classList.toggle('is-on', scrollY > vh * .7 && r.top > vh * .85 && !other);
    }
    document.body.classList.toggle('fo-at-form', r.top < vh * .5 && r.bottom > vh * .3);
  } });
}

/* Einblenden: wie reveal() in core.js, aber ohne den unteren Rand von 14 %. Sonst bleibt Text, der beim Anhalten ganz unten steht,
   unsichtbar, bis man weiterscrollt. */
export function initReveal() {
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

/* Liste der Concepts: eine ruhige Zeile je Haus, ein Bild daneben wechselt mit der Zeile, über der du bist (Maus, Tastatur).
   Am Telefon steht ein kleines Bild in jeder Zeile. href: Concept → Seite (die einfache Free-Seite, sobald es sie gibt). */
export const HREF = { free: 'free-fokus.html' };
/* opts.href / opts.img: eigene Ziele und Bilder je Concept (v2: Free-Seite v2 und die Visualisierung von griffner.com) */
export function initIndex(host, ids = CONCEPTS.map(c => c.id), opts = {}) {
  if (!host) return;
  const hrefs = { ...HREF, ...(opts.href || {}) }, pics = opts.img || {};
  const list = CONCEPTS.filter(c => ids.includes(c.id)).map(c => pics[c.id] ? { ...c, img: pics[c.id], pos: '50% 50%' } : c);
  host.innerHTML = `
    <figure class="fo-ix__fig" aria-hidden="true">${list.map((c, i) => `<img src="${c.img}" alt="" loading="lazy" decoding="async" style="object-position:${c.pos || '50% 50%'}"${i ? '' : ' class="is-on"'}>`).join('')}</figure>
    <ol class="fo-ix__list">${list.map((c, i) => `
      <li class="fo-ix__row${i ? '' : ' is-on'}" data-reveal="${i * 80}">
        <a class="fo-ix__a" href="${hrefs[c.id] || c.href}" data-i="${i}">
          <span class="info fo-ix__nr">${c.nr}</span>
          <span class="fo-ix__thumb"><img src="${c.img}" alt="" loading="lazy" decoding="async" style="object-position:${c.pos || '50% 50%'}"></span>
          <span class="fo-ix__name">${c.name}.</span>
          <span class="fo-ix__fuer">${c.fuer}</span>
          <span class="fo-ix__go" aria-hidden="true">→</span>
        </a>
      </li>`).join('')}
    </ol>`;
  const imgs = $$('.fo-ix__fig img', host), rows = $$('.fo-ix__row', host);
  const show = i => { imgs.forEach((m, j) => m.classList.toggle('is-on', j === i)); rows.forEach((r, j) => r.classList.toggle('is-on', j === i)); };
  $$('.fo-ix__a', host).forEach(a => {
    const i = +a.dataset.i;
    a.addEventListener('pointerenter', () => show(i));
    a.addEventListener('focus', () => show(i));
  });
}

/* Footer: Services und Journey sind auf griffner.com längst online, im Prototyp aber noch blass und ohne Link (zu wenig Kontrast).
   Auf den v2 und v3 Seiten werden sie echte Links. */
export function fixFooter() {
  $$('.ft .is-dim').forEach(s => {
    const a = document.createElement('a');
    a.href = 'https://griffner.com/' + s.textContent.trim().toLowerCase();
    a.textContent = s.textContent;
    s.replaceWith(a);
  });
}
