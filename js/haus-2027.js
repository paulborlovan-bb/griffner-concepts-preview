/* „Can you afford a house in 2027?“, Fassung 3 (2026-12-16): Überschrift → 5 Fragen zum Haus → Kontakt → Schätzung. Keine Geldfragen.
   Jede Antwort zeichnet am Haus weiter (js/haus-2027-3d.js).
   ALLE ZAHLEN IN „STANDARD“ SIND PLATZHALTER aus öffentlichen Portalwerten, keine GRIFFNER Preise. Es wird nichts gesendet. */
const STANDARD = { ausbau: 2000, belag: 2600, schluessel: 3200, bold: 105, calm: 100, light: 103, free: 106, eigen: 105, garage: 48000, pool: 65000, sauna: 22000, keller: 90000, spanne: 6 };
const PD = [['ausbau', 'Ausbaufertig je m²', '€'], ['belag', 'Belagsfertig je m²', '€'], ['schluessel', 'Schlüsselfertig je m²', '€'], ['bold', 'Bold', '%'], ['calm', 'Calm', '%'], ['light', 'Light', '%'], ['free', 'Free', '%'], ['eigen', 'Eigenes Haus', '%'], ['garage', 'Garage', '€'], ['pool', 'Pool', '€'], ['sauna', 'Sauna', '€'], ['keller', 'Keller', '€'], ['spanne', 'Spanne, plus und minus', '%']];
const KEY = 'h27-preise-3';
let K = { ...STANDARD };
try { K = { ...STANDARD, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* ohne Speicher */ }

const TITEL = { en: 'Can you afford a house in 2027?', de: 'Kannst du dir 2027 ein Haus leisten?', at: 'Geht sich 2027 ein Haus aus?' };
const HAUS = {
  bold: { n: 'Bold', m2: 174, img: 'assets/img/wald-garten-ecke-1400.jpg', pos: '58% 64%' },
  calm: { n: 'Calm', m2: 136, img: 'assets/img/duene-1.jpg', pos: '50% 70%' },
  light: { n: 'Light', m2: 171, img: 'assets/img/light-pool.jpg', pos: '42% 50%' },
  free: { n: 'Free', m2: 219, img: 'assets/video/free-hero.jpg', pos: '56% 50%' },
  eigen: { n: 'Dein eigenes Haus', m2: 150, img: 'assets/img/waldviertel.jpg' }
};
const EXTRA = { garage: 'Garage', pool: 'Pool', sauna: 'Sauna', keller: 'Keller' };
const STUFE = { ausbau: ['Ausbaufertig.', 'Außen fertig. Innen baust du selbst weiter.'], belag: ['Belagsfertig.', 'Böden und Bad machst du selbst.'], schluessel: ['Schlüsselfertig.', 'Alles fertig. Du ziehst ein.'] };
const GRUND = { ja: ['Auf meinem Grundstück.'], bald: ['Ich habe eines in Aussicht.'], nein: ['Das weiß ich noch nicht.'] };
const PLATZ = [[115, 'Passt für zwei.'], [145, 'Passt für drei.'], [185, 'Passt für vier.'], [225, 'Passt für fünf.'], [999, 'Passt für sechs.']];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const z = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const r5 = n => Math.round(n / 5000) * 5000;
const leer = () => ({ haus: null, m2: 174, extra: [], stufe: null, grund: null, k: {} });
let S = leer(), n = 0, titel = 'en', H3 = null;

function rechne() {
  const mitte = K[S.stufe || 'schluessel'] * K[S.haus || 'bold'] / 100 * S.m2 + S.extra.reduce((s, k) => s + K[k], 0);
  return `€ ${z(r5(mitte * (1 - K.spanne / 100)))} bis ${z(r5(mitte * (1 + K.spanne / 100)))}`;
}
const und = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1] : l[0];
const fazit = () => `${HAUS[S.haus].n}, <span data-fm>${S.m2}</span> m², ${STUFE[S.stufe][0].slice(0, -1).toLowerCase()}${S.extra.length ? ', mit ' + und(Object.keys(EXTRA).filter(k => S.extra.includes(k)).map(k => EXTRA[k])) : ''}.`;

/* ---------- Schritte ---------- */
const worte = t => t.split(' ').map((w, i) => `<span class="wo"><span style="--i:${i}">${w}</span></span>`).join(' ');
const h = (t, tag = 'h2', mehr = '') => `<${tag} tabindex="-1" aria-label="${t}" ${mehr}>${worte(t)}</${tag}>`;
const zeilen = (o, w, kl = '') => `<div class="li ${kl}">${Object.entries(o).map(([k, v], i) => `<button type="button" class="nach" style="--i:${i}" data-w="${k}" aria-pressed="${w(k)}"><span><b>${v[0]}</b>${v[1] ? `<small>${v[1]}</small>` : ''}</span></button>`).join('')}</div>`;
const weiter = (da = true, t = 'Weiter') => `<p class="wei ${da ? 'nach' : 'aus'}" style="--i:4" data-wei><button type="button" class="kn" data-weiter>${t}</button></p>`;
const feld = (k, l, typ, ac, br, mehr = '') => `<label class="${br ? 'br' : ''}">${l}<input name="${k}" type="${typ}" autocomplete="${ac}" value="${esc(S.k[k])}" ${mehr}><em role="alert"></em></label>`;
const SEITEN = [
  () => `<section class="start">${h(TITEL[titel], 'h1', `lang="${titel === 'en' ? 'en' : 'de'}"`)}<div class="start__u"><p class="nach" style="--i:4">Fünf Fragen zu deinem Haus. Dann kennst du den Preis.</p><button type="button" class="kn nach" style="--i:6" data-weiter>Haus zeichnen</button></div></section>`,
  () => `<section class="frage frage--h">${h('Welches Haus gefällt dir?')}<div class="hs">${['bold', 'calm', 'light', 'free'].map((k, i) => `<button type="button" class="nach" style="--i:${i}" data-w="${k}"><div><img src="${HAUS[k].img}" alt="" style="object-position:${HAUS[k].pos}"></div><b>${HAUS[k].n}</b></button>`).join('')}</div><button type="button" class="lk nach" style="--i:5" data-w="eigen">Ich will ein ganz eigenes</button></section>`,
  () => `<section class="frage">${h('Wie viel Platz brauchst du?')}<div class="nach"><p class="gr"><span data-m2></span><small>m²</small></p></div><div class="rg nach" style="--i:2"><input type="range" aria-label="Wohnfläche in Quadratmetern" data-r min="90" max="260" step="1" value="${S.m2}"><p data-fuer aria-live="polite"></p></div>${weiter()}</section>`,
  () => `<section class="frage">${h('Was gehört für dich dazu?')}${zeilen(Object.fromEntries(Object.entries(EXTRA).map(([k, v]) => [k, [v]])), k => S.extra.includes(k), 'li--2')}${weiter(true, S.extra.length ? 'Weiter' : 'Nichts davon')}</section>`,
  () => `<section class="frage">${h('Wie weit sollen wir bauen?')}${zeilen(STUFE, k => S.stufe === k)}${weiter(!!S.stufe)}</section>`,
  () => `<section class="frage">${h('Wo soll es stehen?')}${zeilen(GRUND, k => S.grund === k)}${weiter(!!S.grund, 'Zur Schätzung')}</section>`,
  () => `<section class="ko"><div class="pr nach"><p>Deine Schätzung ist fertig</p><b aria-hidden="true">€ 000.000 bis 000.000<i></i></b></div><div>${h('Wohin dürfen wir sie schicken?')}<p class="ko__t nach">Du siehst sie gleich hier. Dazu kommt sie per E&#8209;Mail, mit dem GRIFFNER Katalog.</p></div><form class="nach" style="--i:2" data-kontakt novalidate><div class="fe">${feld('name', 'Name', 'text', 'name', 1)}${feld('email', 'E-Mail', 'email', 'email', 1)}${feld('plz', 'Postleitzahl', 'text', 'postal-code', 0, 'inputmode="numeric" maxlength="5"')}${feld('telefon', 'Telefon, freiwillig', 'tel', 'tel')}</div><label class="ja"><input type="checkbox" name="anruf" ${S.k.anruf ? 'checked' : ''}><span>Ruft mich an.</span></label><p class="wei"><button class="kn">Schätzung ansehen</button><span class="kl">Kostenlos. Mehr im <a href="https://griffner.com/privacy" target="_blank" rel="noopener">Datenschutz</a>.</span></p></form></section>`,
  () => `<section class="ko"><div class="pr"><p>Dein Haus kostet voraussichtlich (Beispielpreis)</p><h1 tabindex="-1"><span data-preis>${rechne()}</span><i></i></h1></div><p class="satz nach" style="--i:12">${fazit()}</p><div class="rg nach" style="--i:14"><input type="range" aria-label="Wohnfläche in Quadratmetern" data-r min="90" max="260" step="1" value="${S.m2}"><p>Zieh am Regler: Haus und Preis gehen mit.</p></div><p class="ko__t nach" style="--i:16">Die Schätzung und der GRIFFNER Katalog sind per E&#8209;Mail unterwegs. Ohne Grundstück, Fundament, Anschlüsse und Garten. Eine Schätzung, kein Angebot.</p><div class="wei nach" style="--i:18" data-ruf>${S.k.anruf ? '<p class="dank">Wir rufen dich an.</p>' : '<button type="button" class="kn" data-anruf>Ruft mich an</button>'}<a class="lk" href="https://griffner.com/catalogue" target="_blank" rel="noopener">Katalog ansehen</a></div></section>`
];
const buehne = $('[data-buehne]');

/* ---------- Was das Haus zu jedem Schritt zeigt ---------- */
const AUS = { offen: 0, innen: 0, heiz: 0, moebel: 0, licht: 0, garage: 0, pool: 0, sauna: 0, keller: 0, mass: 0, grund: 0, gesucht: 0, schweben: 0, az: .62, el: .3 };
let reigen = 0;
function szene(ms = 1100) {
  if (!H3) return; clearInterval(reigen);
  const w = { ...AUS }, ab = k => n > k;
  if (n >= 3) S.extra.forEach(k => { w[k] = 1; });
  if (n === 2) w.mass = 1;
  if (n >= 4) { w.innen = +(S.stufe && S.stufe !== 'ausbau' || 0); w.heiz = +(S.stufe === 'belag'); w.moebel = +(S.stufe === 'schluessel'); }
  if (n === 4) { w.offen = 1; w.el = .5; w.az = .5; w.garage = w.pool = w.sauna = w.keller = 0; }
  if (ab(4)) { w.grund = +(S.grund === 'ja'); w.gesucht = +(S.grund === 'bald'); w.schweben = +(S.grund === 'nein'); w.el = n === 5 ? .42 : .34; }
  if (n === 7) w.licht = 1;
  H3.gerade(); rahmen();
  if (n === 0) {
    const folge = ['free', 'bold', 'calm', 'light']; let i = 0; H3.zu(w, 600); H3.haus(folge[0], HAUS[folge[0]].m2, 2200);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) reigen = setInterval(() => { i = (i + 1) % 4; H3.haus(folge[i], HAUS[folge[i]].m2, 1800); }, 4600);
  } else if (n === 1) { H3.zu(w, 0); H3.zu({ haus: 0 }, 0); }
  else { H3.zu(w, ms, n === 7 ? 900 : 0); H3.haus(S.haus, S.m2, 1700); }
}
/* Platz für das Haus: rechts neben der Spalte, am Telefon oben */
function rahmen(jetzt) {
  const B = innerWidth, Hh = $('[data-szene]').clientHeight, tel = B < 810, k = 84;
  if (tel) {
    const s = buehne.firstElementChild; let hoch = .34;
    if (s && n > 1) { document.documentElement.style.setProperty('--platz', '0px'); const frei = Hh - 76 - 24 - 20 - (s.lastElementChild.getBoundingClientRect().bottom - s.firstElementChild.getBoundingClientRect().top) - $('.fuss').offsetHeight; hoch = n > 5 ? .26 : Math.max(.22, Math.min(.5, frei / Hh)); }
    document.documentElement.style.setProperty('--platz', Math.round(hoch * Hh - 14) + 'px');
    if (H3) n === 0 ? startRahmen(B, Hh, jetzt) : H3.rahmen(16, 90, B - 32, hoch * Hh - 22, jetzt);
    return;
  }
  if (!H3) return;
  if (n === 0) { startRahmen(B, Hh, jetzt); return; }
  const s = buehne.firstElementChild, re = s && n > 1 ? s.firstElementChild.getBoundingClientRect().right : B * .4, x = re + B * .04;
  H3.rahmen(x, k, B - x - B * .045, Hh - k - 96, jetzt);
}
function startRahmen(B, Hh, jetzt) {
  const t = $('.start h1'), u = $('.start__u'); if (!t) return; const a = t.getBoundingClientRect().bottom + scrollY, b = u.getBoundingClientRect().top + scrollY;
  if (B < 810) H3.rahmen(16, a + 14, B - 32, b - a - 22, jetzt); else H3.rahmen(B * .42, a + 6, B * .52, Hh - a - 100, jetzt);
}
addEventListener('resize', () => rahmen());

function werte() { const m = $('[data-m2]', buehne); if (m) { m.textContent = S.m2; $('[data-fuer]', buehne).textContent = PLATZ.find(p => S.m2 < p[0])[1]; } }
function zeige(i) {
  n = i; document.body.dataset.n = i; buehne.innerHTML = SEITEN[i](); werte(); scrollTo(0, 0);
  $('[data-zur]').hidden = i === 0; $('[data-nr]').textContent = i > 0 && i < 6 ? `${i} / 5` : '';
  rahmen(); szene();
  if (i) $('h1,h2', buehne).focus({ preventScroll: true });
}
/* Die Zurück-Taste des Telefons führt einen Schritt zurück, nicht von der Seite weg */
const ORT = ['', 'haus', 'platz', 'extras', 'ausbau', 'ort', 'kontakt', 'schaetzung'];
function geh(i) { history.pushState({ i }, '', i ? `#${ORT[i]}` : location.pathname + location.search); zeige(i); }
addEventListener('popstate', e => { const i = e.state && e.state.i || 0; zeige(i > 1 && !S.haus ? 0 : i); });

const telOk = t => (t || '').replace(/\D/g, '').length >= 7;
buehne.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('weiter' in d) geh(n + 1);
  else if (d.w && n === 1) { if (S.haus !== d.w) S.m2 = HAUS[d.w].m2; S.haus = d.w; geh(2); }
  else if (d.w && n === 3) { S.extra = S.extra.includes(d.w) ? S.extra.filter(k => k !== d.w) : [...S.extra, d.w]; b.setAttribute('aria-pressed', S.extra.includes(d.w)); $('[data-weiter]').textContent = S.extra.length ? 'Weiter' : 'Nichts davon'; if (H3) H3.zu({ [d.w]: +S.extra.includes(d.w) }, 1300); }
  else if (d.w) { S[n === 4 ? 'stufe' : 'grund'] = d.w; $$('[data-w]', buehne).forEach(x => x.setAttribute('aria-pressed', x === b)); $('[data-wei]').classList.remove('aus'); szene(1400); }
  else if ('anruf' in d) { if (telOk(S.k.telefon)) { danke(b); return; } b.outerHTML = `<form class="tel" data-tel novalidate><div class="fe">${feld('telefon', 'Deine Telefonnummer', 'tel', 'tel')}</div><button class="kn">Ruft mich an</button></form>`; $('[data-tel] input').focus(); }
});
const danke = el => { S.k.anruf = true; el.outerHTML = '<p class="dank" role="status">Danke. Wir rufen dich an.</p>'; };
buehne.addEventListener('input', e => {
  const i = e.target;
  if ('r' in i.dataset) { S.m2 = +i.value; werte(); if (H3) H3.zu({ m2: S.m2 }, 260); const p = $('[data-preis]'); if (p) { p.textContent = rechne(); $('[data-fm]').textContent = S.m2; } return; }
  if (i.name === 'plz') i.value = i.value.replace(/\D/g, '');
  S.k[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim();
  const em = i.nextElementSibling; if (em && em.tagName === 'EM') { em.textContent = ''; i.removeAttribute('aria-invalid'); }
});
buehne.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  const fehlt = (k, t) => { const i = f.elements[k]; i.nextElementSibling.textContent = t; i.setAttribute('aria-invalid', 'true'); return i; };
  if ('tel' in f.dataset) { telOk(S.k.telefon) ? danke(f) : fehlt('telefon', 'Bitte prüfe deine Nummer.').focus(); return; }
  const bad = [];
  if (!S.k.name) bad.push(fehlt('name', 'Wie heißt du?'));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.k.email || '')) bad.push(fehlt('email', 'Bitte prüfe deine E-Mail.'));
  if (!/^\d{4,5}$/.test(S.k.plz || '')) bad.push(fehlt('plz', 'Vier oder fünf Ziffern.'));
  if ((S.k.anruf || S.k.telefon) && !telOk(S.k.telefon)) bad.push(fehlt('telefon', S.k.telefon ? 'Bitte prüfe deine Nummer.' : 'Für den Anruf brauchen wir deine Nummer.'));
  if (bad.length) bad[0].focus(); else geh(7);
});
$('[data-zur]').addEventListener('click', () => geh(n - 1));

/* ---------- Nur im Entwurf ---------- */
function setz(t) { titel = TITEL[t] ? t : 'en'; $$('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === titel)); }
$$('[data-h]').forEach(b => b.addEventListener('click', () => { setz(b.dataset.h); n === 0 ? zeige(0) : geh(0); }));
$$('[data-sprung]').forEach(b => b.addEventListener('click', () => { if (!S.haus || !S.stufe) S = { haus: 'bold', m2: 174, extra: ['garage', 'pool'], stufe: 'schluessel', grund: 'ja', k: {} }; S.k = { name: 'Anna Muster', email: 'anna@beispiel.at', plz: '9020', ...S.k }; if (!S.grund) S.grund = 'ja'; geh(+b.dataset.sprung); }));
const pd = $('[data-pd]'), felder = () => { $('[data-pd-felder]').innerHTML = PD.map(([k, l, u]) => `<label><span>${l}</span><input type="number" step="any" min="0" data-k="${k}" value="${K[k]}"><span>${u}</span></label>`).join(''); };
const frisch = () => { try { localStorage.setItem(KEY, JSON.stringify(K)); } catch { /* ohne Speicher */ } const p = $('[data-preis]'); if (p) p.textContent = rechne(); };
$('[data-preise]').addEventListener('click', () => { felder(); pd.showModal(); });
$('[data-pd-form]').addEventListener('input', e => { const v = parseFloat(e.target.value); if (v >= 0) { K[e.target.dataset.k] = v; frisch(); } });
$('[data-pd-reset]').addEventListener('click', () => { K = { ...STANDARD }; felder(); frisch(); });

setz(new URLSearchParams(location.search).get('h') || 'en');
history.replaceState({ i: 0 }, '', location.pathname + location.search);
zeige(0);
try { const M = await import('./haus-2027-3d.js?v=12'); await document.fonts.ready; H3 = M.createHaus($('[data-szene]')); window.H3 = H3; rahmen(true); szene(); } catch (e) { console.warn('3D nicht geladen', e); document.body.classList.add('ohne3d'); }
