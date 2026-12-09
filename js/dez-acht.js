// Acht Merkmale (/services/projektumfang) in fünf Listen-Varianten statt acht Scrollschritten. Seite umfang-acht.html,
// Gestaltung css/dez.css. Texte wie live (UmfangAcht.tsx = data/leistungen.js ACHT), Fotos von griffner.com,
// Muster = Standbilder der 3D-Muster von der Live-Seite (assets/img/acht-muster-N.webp, 2026-12-09).
import { ACHT, UMFANG } from '../data/leistungen.js';

const FR = 'https://framerusercontent.com/images/';
const FOTO = {
  openspace: '4qpxQvNInA6JRXJxCekgessDmkg.jpg', wand: 'fPZt9eWXWVfoZJShUioChGWJ9o.jpg', dach: 'BGlXR4R5XKeFYFuwKSQriXZOA.jpg',
  fenster: 'gojVjlipoa2JKQuD3Q0xIZirD8.jpg', decke: 'TAA6ufrIRI1z1pZop5RCVyMPYv0.jpg', parkett: 'WcW8W101SwsD3lQncdHnnVUWl4.jpg',
  raumhoehe: 'J78tl1ZeQd6trK0Dx4YsTRgW27U.jpg', fassade: 'Myeml57tVdfmNehktAoNDwkq5s.jpg',
};
const foto = (a, w = 1024) => `${FR}${FOTO[a.key]}?scale-down-to=${w}`;
const muster = (i) => `assets/img/acht-muster-${i + 1}.webp`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const titel = (a) => esc(a.name) + '.';
const fk = (a, cls = 'fk') => `<ul class="${cls}">${a.fakten.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const KOPF = `<div class="ah">
  <p class="ah__k inf">${esc(UMFANG.acht.info)}</p>
  <h2 class="ah__h dsp">${esc(UMFANG.acht.h)}</h2>
  <p class="ah__p">${esc(UMFANG.acht.txt)}</p>
</div>`;

// 01 Liste: eine Zeile je Merkmal, eine offen (Foto, Muster, GRIFFNER-Satz, drei Zahlen)
function liste(el) {
  el.innerHTML = KOPF + `<ol class="a1">${ACHT.map((a, i) => `
  <li class="a1__it${i ? '' : ' is-open'}">
    <button type="button" class="a1__row" aria-expanded="${!i}" aria-controls="a1-${a.key}">
      <span class="inf">${a.nr}</span><span class="a1__name dsp">${titel(a)}</span><span class="a1__claim">${esc(a.claim)}</span><span class="a1__pm" aria-hidden="true"></span>
    </button>
    <div class="a1__body" id="a1-${a.key}"><div class="a1__in"><div class="a1__grid">
      <figure class="a1__ph"><img src="${foto(a)}" alt="${esc(a.alt)}" loading="lazy" decoding="async"></figure>
      <figure class="a1__mu"><img src="${muster(i)}" alt="" loading="lazy" decoding="async"></figure>
      <div class="a1__tx"><p class="gx">${esc(a.griffner)}</p>${fk(a)}</div>
    </div></div></div>
  </li>`).join('')}</ol>`;
  const items = [...el.querySelectorAll('.a1__it')];
  items.forEach((it) => it.querySelector('.a1__row').addEventListener('click', () => {
    const open = !it.classList.contains('is-open');
    items.forEach((o) => { o.classList.toggle('is-open', o === it && open); o.querySelector('.a1__row').setAttribute('aria-expanded', String(o === it && open)); });
  }));
}

// 02 Raster: alle acht auf einen Blick; Hover zeigt das Muster und die Zahlen, auf dem Telefon kompakte Zeilen
function raster(el) {
  el.innerHTML = KOPF + `<ul class="a2">${ACHT.map((a, i) => `
  <li class="a2__it">
    <figure class="a2__f"><img class="a2__ph" src="${foto(a, 512)}" srcset="${foto(a, 512)} 512w, ${foto(a, 1024)} 1024w" sizes="(max-width:620px) 92px, (max-width:1100px) 50vw, 25vw" alt="${esc(a.alt)}" loading="lazy" decoding="async"><img class="a2__mu" src="${muster(i)}" alt="" loading="lazy" decoding="async">${fk(a, 'a2__fk')}</figure>
    <p class="a2__nr inf">${a.nr}</p>
    <h3 class="a2__name dsp">${titel(a)}</h3>
    <p class="a2__claim">${esc(a.claim)}</p>
  </li>`).join('')}</ul>`;
}

// 03 Index: Namen links, Bühne rechts (Foto, Muster in der Ecke, Satz, Zahlen). Läuft von selbst weiter, bis man eingreift
function index(el) {
  el.innerHTML = KOPF + `<div class="a3 is-auto" style="--dur:5s">
  <div class="a3__nav" role="tablist" aria-label="Die acht Merkmale">${ACHT.map((a, i) => `
    <button type="button" class="a3__b" role="tab" id="a3t-${a.key}" aria-selected="${!i}" aria-controls="a3-st" data-i="${i}"><span class="inf">${a.nr}</span><span class="dsp">${titel(a)}</span><span class="a3__bar"></span></button>`).join('')}
  </div>
  <div class="a3__st" id="a3-st" role="tabpanel" aria-live="polite">
    <div class="a3__ph">${ACHT.map((a, i) => `<img src="${foto(a, i ? 1024 : 2048)}" alt="${esc(a.alt)}"${i ? ' loading="lazy"' : ' class="is-on"'} decoding="async">`).join('')}
      <div class="a3__mu" aria-hidden="true">${ACHT.map((a, i) => `<img src="${muster(i)}" alt=""${i ? '' : ' class="is-on"'}>`).join('')}</div>
    </div>
    <div class="a3__cap"><div><p class="a3__nr inf" data-a3-nr>${ACHT[0].nr} / 08</p><p class="a3__claim" data-a3-claim>${esc(ACHT[0].claim)}</p></div><div data-a3-fk>${fk(ACHT[0])}</div></div>
  </div>
</div>`;
  const box = el.querySelector('.a3'), tabs = [...el.querySelectorAll('.a3__b')];
  const ph = [...el.querySelectorAll('.a3__ph > img')], mu = [...el.querySelectorAll('.a3__mu img')];
  const nr = el.querySelector('[data-a3-nr]'), claim = el.querySelector('[data-a3-claim]'), fkb = el.querySelector('[data-a3-fk]');
  let cur = 0, timer = 0, hovT = 0;
  const go = (i) => {
    if (i === cur) return;
    cur = i;
    tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === i)));
    ph.forEach((p, k) => p.classList.toggle('is-on', k === i));
    mu.forEach((p, k) => p.classList.toggle('is-on', k === i));
    nr.textContent = `${ACHT[i].nr} / 08`; claim.textContent = ACHT[i].claim; fkb.innerHTML = fk(ACHT[i]);
  };
  const stop = () => { box.classList.remove('is-auto'); clearInterval(timer); timer = 0; };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { stop(); go(i); });
    t.addEventListener('mouseenter', () => { clearTimeout(hovT); hovT = setTimeout(() => { stop(); go(i); }, 90); });
    t.addEventListener('mouseleave', () => clearTimeout(hovT));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault(); stop(); const n = (cur + d + 8) % 8; go(n); tabs[n].focus();
    });
  });
  if (reduce) { stop(); return; }
  // erst laufen, wenn der Abschnitt im Bild ist; neu starten, damit der Balken beim ersten Merkmal anfängt
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting || !box.classList.contains('is-auto')) return;
    io.disconnect();
    const bar = tabs[0].querySelector('.a3__bar'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    timer = setInterval(() => { if (!box.classList.contains('is-auto')) return; const n = (cur + 1) % 8; go(n); const b = tabs[n].querySelector('.a3__bar'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }, 5000);
  }, { threshold: 0.45 }).observe(box);
}

// 04 Vergleich: GRIFFNER gegen üblich (Texte aus der Vergleichsansicht der Live-Seite)
function vergleich(el) {
  el.innerHTML = KOPF + `<div class="a4">
  <div class="a4__hd inf" aria-hidden="true"><span>Merkmal</span><span>Bei GRIFFNER</span><span>Üblich</span></div>
  ${ACHT.map((a, i) => `<div class="a4__r">
    <div class="a4__m"><figure class="a4__mu"><img src="${muster(i)}" alt="" loading="lazy" decoding="async"></figure><div><p class="inf dim" style="margin:0">${a.nr}</p><h3 class="a4__name dsp">${titel(a)}</h3></div></div>
    <div class="a4__g"><p class="a4__lab inf">Bei GRIFFNER</p><p>${esc(a.griffner)}</p><ul>${a.fakten.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
    <div><p class="a4__lab inf">Üblich</p><p class="a4__u">${esc(a.ueblich)}</p></div>
  </div>`).join('')}
</div>`;
}

// 05 Steckbrief: Muster und Text in zwei Spalten, Hover legt das Foto über das Muster
function steckbrief(el) {
  el.innerHTML = KOPF + `<ul class="a5">${ACHT.map((a, i) => `
  <li class="a5__it">
    <figure class="a5__f"><img src="${muster(i)}" alt="" loading="lazy" decoding="async"><img class="a5__ph" src="${foto(a, 512)}" alt="${esc(a.alt)}" loading="lazy" decoding="async"></figure>
    <div><p class="a5__nr inf">${a.nr}</p><h3 class="a5__name dsp">${titel(a)}</h3><p class="a5__claim">${esc(a.claim)}</p><p class="a5__fk inf">${a.fakten.map(esc).join(' / ')}</p></div>
  </li>`).join('')}</ul>`;
}

// ---------- Runde 2 (09.12., Paul: „scroll based, simpler, clean, modern“): 06 Bühne, 07 Querfahrt, 08 Zeilen ----------
// Ein Takt für alle: ein requestAnimationFrame je Scroll, jede Variante meldet ihre Funktion an
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const barH = () => document.querySelector('.vb')?.offsetHeight || 0;
const TICKS = []; let tRaf = 0;
const run = () => { tRaf = 0; TICKS.forEach((f) => f()); };
const onScroll = (f) => {
  if (!TICKS.length) { const q = () => { if (!tRaf) tRaf = requestAnimationFrame(run); }; addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); }
  TICKS.push(f); f();
};
const fz = (a) => a.fakten.map(esc).join('<i aria-hidden="true"> / </i>');

// 06 Bühne: die Seite bleibt stehen, Scrollen schaltet die acht Merkmale weiter (Liste links, Bild rechts)
function buehne(el) {
  el.innerHTML = `<div class="a6"><div class="a6__pin">
  <div class="a6__l">
    <p class="a6__k inf dim">${esc(UMFANG.acht.info)}</p>
    <h2 class="a6__h dsp">${esc(UMFANG.acht.h)}</h2>
    <ol class="a6__nav" aria-label="Die acht Merkmale">${ACHT.map((a, i) => `<li><button type="button" data-i="${i}" aria-current="${!i}"><span class="inf">${a.nr}</span><span class="dsp">${titel(a)}</span></button></li>`).join('')}</ol>
  </div>
  <div class="a6__r">
    <div class="a6__ph">${ACHT.map((a, i) => `<img src="${foto(a, 2048)}" alt="${esc(a.alt)}"${i ? ' loading="lazy"' : ' class="is-on"'} decoding="async">`).join('')}</div>
    <div class="a6__cap" aria-live="polite"><p class="a6__nr inf"><span data-nr>01</span> / 08</p><div><p class="a6__nm dsp" data-nm>${titel(ACHT[0])}</p><p class="a6__claim" data-claim>${esc(ACHT[0].claim)}</p></div><p class="a6__fk" data-fk>${fz(ACHT[0])}</p></div>
    <div class="a6__bar" aria-hidden="true"><span></span></div>
  </div>
</div></div>`;
  const sec = el.querySelector('.a6'), pin = el.querySelector('.a6__pin'), btn = [...el.querySelectorAll('.a6__nav button')];
  const ph = [...el.querySelectorAll('.a6__ph img')], bar = el.querySelector('.a6__bar span');
  const nr = el.querySelector('[data-nr]'), nm = el.querySelector('[data-nm]'), claim = el.querySelector('[data-claim]'), fkb = el.querySelector('[data-fk]');
  const runLen = () => sec.offsetHeight - pin.offsetHeight;
  let cur = 0;
  const go = (i) => {
    if (i === cur) return; cur = i; const a = ACHT[i];
    btn.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    ph.forEach((p, k) => { p.classList.toggle('is-on', k === i); if (Math.abs(k - i) === 1) p.loading = 'eager'; });
    nr.textContent = a.nr; nm.textContent = a.name + '.'; claim.textContent = a.claim; fkb.innerHTML = fz(a);
  };
  btn.forEach((b, i) => b.addEventListener('click', () => {
    const top = scrollY + sec.getBoundingClientRect().top - barH();
    scrollTo({ top: top + ((i + 0.5) / 8) * runLen(), behavior: reduce ? 'auto' : 'smooth' });
  }));
  onScroll(() => {
    const p = clamp((barH() - sec.getBoundingClientRect().top) / Math.max(1, runLen()));
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
    go(Math.min(7, Math.floor(p * 8)));
  });
}

// 07 Querfahrt: die Seite bleibt stehen, Scrollen schiebt eine Reihe aus acht Karten nach links
function quer(el) {
  el.innerHTML = `<div class="a7"><div class="a7__pin">
  <div class="a7__tr">
    <div class="a7__intro"><p class="inf dim">${esc(UMFANG.acht.info)}</p><h2 class="dsp">${esc(UMFANG.acht.h)}</h2><p>${esc(UMFANG.acht.txt)}</p></div>
    ${ACHT.map((a) => `<article class="a7__c"><figure><img src="${foto(a, 1024)}" srcset="${foto(a, 512)} 512w, ${foto(a, 1024)} 1024w" sizes="(max-width:760px) 72vw, 24vw" alt="${esc(a.alt)}" decoding="async"></figure><p class="inf">${a.nr}</p><h3 class="dsp">${titel(a)}</h3><p class="a7__cl">${esc(a.claim)}</p></article>`).join('')}
  </div>
  <div class="a7__foot"><span class="inf" data-cnt>01 / 08</span><div class="a7__bar" aria-hidden="true"><span></span></div></div>
</div></div>`;
  const sec = el.querySelector('.a7'), pin = el.querySelector('.a7__pin'), tr = el.querySelector('.a7__tr'), bar = el.querySelector('.a7__bar span'), cnt = el.querySelector('[data-cnt]');
  const cards = [...el.querySelectorAll('.a7__c')];
  let over = 0, pos = [];
  const size = () => { over = Math.max(0, tr.scrollWidth - innerWidth); sec.style.height = pin.offsetHeight + over + 'px'; pos = cards.map((c) => c.offsetLeft + c.offsetWidth / 2); };
  size(); addEventListener('resize', size);
  onScroll(() => {
    const p = clamp((barH() - sec.getBoundingClientRect().top) / Math.max(1, over));
    tr.style.transform = `translate3d(${(-p * over).toFixed(1)}px,0,0)`;
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
    // Zähler: die Karte, die der Bildmitte am nächsten ist (am Anfang die erste)
    let best = 0, d = 1e9; pos.forEach((x, i) => { const m = Math.abs(x - p * over - innerWidth * 0.55); if (m < d) { d = m; best = i; } });
    cnt.textContent = `${ACHT[best].nr} / 08`;
  });
}

// 08 Zeilen: acht große Namen untereinander; die Zeile in der Bildmitte füllt sich, zeigt ihren Satz und ihr Bild
function zeilen(el) {
  el.innerHTML = `<div class="a8">${KOPF}<div class="a8__g">
  <ol class="a8__l">${ACHT.map((a, i) => `<li class="a8__r${i ? '' : ' is-on'}"><span class="a8__nr inf">${a.nr}</span><div><h3 class="a8__n dsp">${titel(a)}</h3><p class="a8__c">${esc(a.claim)}</p></div><img class="a8__th" src="${foto(a, 512)}" alt="" loading="lazy" decoding="async"></li>`).join('')}</ol>
  <div class="a8__side" aria-hidden="true"><div class="a8__ph">${ACHT.map((a, i) => `<img src="${foto(a, 1024)}" alt=""${i ? '' : ' class="is-on"'} decoding="async">`).join('')}</div></div>
</div></div>`;
  const rows = [...el.querySelectorAll('.a8__r')], ph = [...el.querySelectorAll('.a8__ph img')];
  let cur = 0;
  onScroll(() => {
    const mid = barH() + (innerHeight - barH()) * 0.5;
    let best = cur, d = 1e9;
    rows.forEach((r, i) => {
      const b = r.getBoundingClientRect(), c = b.top + b.height / 2, dist = Math.abs(c - mid);
      r.style.setProperty('--o', (0.16 + 0.84 * clamp(1 - dist / (innerHeight * 0.32))).toFixed(3));
      if (dist < d) { d = dist; best = i; }
    });
    if (best === cur) return; cur = best;
    rows.forEach((r, i) => r.classList.toggle('is-on', i === best));
    ph.forEach((p, i) => p.classList.toggle('is-on', i === best));
  });
}

const V = { liste, raster, index, vergleich, steckbrief, buehne, quer, zeilen };
document.querySelectorAll('[data-acht]').forEach((el) => V[el.dataset.acht]?.(el));
