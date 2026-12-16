/* „Can you afford a house in 2027?“, Fassung 2 (2026-12-15): Frage → 4 Fragen → Kontakt → Antwort. Nur Schwarz.
   ALLE ZAHLEN IN „STANDARD“ SIND PLATZHALTER aus öffentlichen Portalwerten, keine GRIFFNER Preise. Es wird nichts gesendet. */
const STANDARD = { ausbau: 2000, belag: 2600, schluessel: 3200, bold: 105, calm: 100, light: 103, free: 106, eigen: 105, spanne: 6, zins: 3.5, jahre: 30 };
const PD = [['ausbau', 'Ausbaufertig je m²', '€'], ['belag', 'Belagsfertig je m²', '€'], ['schluessel', 'Schlüsselfertig je m²', '€'], ['bold', 'Bold', '%'], ['calm', 'Calm', '%'], ['light', 'Light', '%'], ['free', 'Free', '%'], ['eigen', 'Eigenes Haus', '%'], ['spanne', 'Spanne, plus und minus', '%'], ['zins', 'Zinsen im Jahr', '%'], ['jahre', 'Laufzeit', 'Jahre']];
const KEY = 'h27-preise-2';
let K = { ...STANDARD };
try { K = { ...STANDARD, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* ohne Speicher */ }

const TITEL = {
  en: ['Can you afford a house in 2027?', 'Du kannst dir 2027 ein Haus leisten.'],
  de: ['Kannst du dir 2027 ein Haus leisten?', 'Du kannst dir 2027 ein Haus leisten.'],
  at: ['Geht sich 2027 ein Haus aus?', 'Dein Haus geht sich 2027 aus.']
};
const HAUS = {
  bold: { n: 'Bold', m2: 174, img: 'assets/img/wald-garten-ecke-1400.jpg', pos: '58% 64%', gross: 'assets/video/bold-hero.jpg' },
  calm: { n: 'Calm', m2: 136, img: 'assets/img/duene-1.jpg', pos: '50% 70%', gross: 'assets/video/calm-hero.jpg' },
  light: { n: 'Light', m2: 171, img: 'assets/img/light-pool.jpg', pos: '42% 50%', gross: 'assets/video/light-hero.jpg' },
  free: { n: 'Free', m2: 219, img: 'assets/video/free-hero.jpg', pos: '56% 50%', gross: 'assets/video/free-hero.jpg' },
  eigen: { n: 'Dein eigenes Haus', m2: 150, gross: 'assets/img/waldviertel.jpg' }
};
const STUFE = {
  schluessel: ['Schlüsselfertig.', 'Alles fertig. Du ziehst ein.'],
  belag: ['Belagsfertig.', 'Böden und Bad machst du selbst.'],
  ausbau: ['Ausbaufertig.', 'Außen fertig. Innen baust du selbst weiter.']
};
const GRUND = { ja: ['Ja.'], bald: ['In Aussicht.'], nein: ['Noch nicht.'] };

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const z = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const eur = n => `€ ${z(n)}`, r5 = n => Math.round(n / 5000) * 5000;
const leer = () => ({ glaube: 'offen', haus: null, m2: 150, stufe: null, grund: null, eigen: 200000, rate: 2000, geld: true, k: {} });
let S = leer(), n = 0, titel = 'en';

/* ---------- Rechnung ---------- */
const faktor = () => { const i = K.zins / 1200, m = K.jahre * 12; return i ? (1 - Math.pow(1 + i, -m)) / i : m; };
const jeM2 = () => K[S.stufe] * K[S.haus] / 100;
function rechne() {
  const mitte = jeM2() * S.m2, lo = r5(mitte * (1 - K.spanne / 100)), hi = r5(mitte * (1 + K.spanne / 100));
  const budget = S.eigen + S.rate * faktor();
  return { lo, hi, budget, rate: Math.max(0, mitte - S.eigen) / faktor(), passt: Math.floor(budget / (1 + K.spanne / 100) / jeM2()), u: !S.geld ? 'offen' : budget >= hi ? 'ja' : budget >= lo ? 'knapp' : budget >= lo * .85 ? 'fast' : 'noch' };
}
function antwort(R) {
  if (R.u === 'offen') return ['Kommt drauf an.', `Mit ${eur(S.eigen)} Eigenmitteln sind es rund ${eur(Math.round(R.rate / 10) * 10)} im Monat.`];
  if (R.u === 'ja') return ['Ja.', TITEL[titel][1] + (S.glaube === 'nein' ? ' Auch wenn du Nein gesagt hast.' : '')];
  if (R.u === 'knapp') return ['Knapp.', 'Es geht, wenn wir gut planen.'];
  return [R.u === 'fast' ? 'Fast.' : 'Noch nicht.', R.passt >= 90 ? `Mit ${R.passt} m² geht es. Zieh am Regler.` : `Es fehlen rund ${eur(r5(R.hi - R.budget))}. Reden wir darüber, was möglich ist.`];
}

/* ---------- Schritte ---------- */
const zeilen = o => `<div class="li">${Object.entries(o).map(([k, v]) => `<button type="button" data-w="${k}"><b>${v[0]}</b>${v[1] ? `<small>${v[1]}</small>` : ''}</button>`).join('')}</div>`;
const regler = (k, l, min, max, st) => `<div class="rg"><p><label for="r-${k}">${l}</label><output data-o="${k}" for="r-${k}"></output></p><input type="range" id="r-${k}" data-r="${k}" min="${min}" max="${max}" step="${st}" value="${S[k]}"></div>`;
const feld = (k, l, typ, ac, br, mehr = '') => `<label class="${br ? 'br' : ''}">${l}<input name="${k}" type="${typ}" autocomplete="${ac}" value="${esc(S.k[k])}" ${mehr}><em role="alert"></em></label>`;
const SEITEN = [
  () => `<section class="start"><div><h1 tabindex="-1" lang="${titel === 'en' ? 'en' : 'de'}">${TITEL[titel][0]}</h1><p>Vier Fragen. Dann weißt du es.</p></div><div class="ant" role="group" aria-label="Deine Antwort"><button type="button" data-g="ja"><span>Ja.</span></button><button type="button" data-g="nein"><span>Nein.</span></button><button type="button" data-g="offen"><span>Keine Ahnung.</span></button></div></section>`,
  () => `<section class="frage frage--h"><h2 tabindex="-1">Welches Haus gefällt dir?</h2><div class="hs">${['bold', 'calm', 'light', 'free'].map(k => `<button type="button" data-w="${k}"><div><img src="${HAUS[k].img}" alt="" style="object-position:${HAUS[k].pos}"></div><p><b>${HAUS[k].n}</b><span>${HAUS[k].m2} m²</span></p></button>`).join('')}</div><button type="button" class="lk" data-w="eigen">Ich will ein ganz eigenes</button></section>`,
  () => `<section class="frage"><h2 tabindex="-1">Wie fertig soll es sein?</h2>${zeilen(STUFE)}</section>`,
  () => `<section class="frage"><h2 tabindex="-1">Hast du ein Grundstück?</h2>${zeilen(GRUND)}</section>`,
  () => `<section class="frage"><h2 tabindex="-1">Wie viel ist möglich?</h2><form data-geld>${regler('eigen', 'Eigenmittel', 0, 800000, 10000)}${regler('rate', 'Rate im Monat', 0, 6000, 100)}<p class="wei"><button class="kn">Weiter</button><button type="button" class="lk" data-ohne>Überspringen</button></p></form></section>`,
  () => `<section class="ko"><div><h2 tabindex="-1">Wohin mit deiner Antwort?</h2><p class="ko__t">Du siehst sie sofort. Dazu kommt sie per <span class="nb">E-Mail</span>, mit dem GRIFFNER Katalog.</p></div><form data-kontakt novalidate><div class="fe">${feld('name', 'Name', 'text', 'name', 1)}${feld('email', 'E-Mail', 'email', 'email', 1)}${feld('plz', 'Postleitzahl', 'text', 'postal-code', 0, 'inputmode="numeric" maxlength="5"')}${feld('telefon', 'Telefon, freiwillig', 'tel', 'tel')}</div><label class="ja"><input type="checkbox" name="anruf" ${S.k.anruf ? 'checked' : ''}><span>Ruft mich an.</span></label><p class="wei"><button class="kn">Antwort ansehen</button><span class="kl">Kostenlos. Mehr im <a href="https://griffner.com/privacy" target="_blank" rel="noopener">Datenschutz</a>.</span></p></form></section>`,
  () => { const R = rechne(), [w, s] = antwort(R), H = HAUS[S.haus]; return `<section class="an"><div class="an__1"><div><h1 tabindex="-1" data-wort ${w.length > 4 ? 'data-l' : ''}>${w}</h1><p class="an__s" data-satz aria-live="polite">${s}</p></div><img src="${H.gross}" alt="${S.haus === 'eigen' ? 'Gebautes GRIFFNER Haus im Waldviertel' : 'Concept ' + H.n + ', Visualisierung'}"></div>
    <div class="an__2"><p class="pr">${H.n}, ${STUFE[S.stufe][0].slice(0, -1).toLowerCase()} (Beispielpreis)<b data-preis>${preis(R)}</b></p>${regler('m2', 'Wohnfläche', 90, 260, 1)}</div>
    <div class="an__3"><p><b>Dabei</b>${{ schluessel: 'Planung, Haus, Heizung, Böden und Bad.', belag: 'Planung, Haus, Heizung, Elektro und Sanitär.', ausbau: 'Planung, Hülle, Dach, Fenster und Türen.' }[S.stufe]}</p><p><b>Nicht dabei</b>Grundstück, Fundament, Anschlüsse und Garten.</p><p><b>${S.geld ? 'Gerechnet mit' : 'Beispiel'}</b>${S.geld ? `${eur(S.eigen)} Eigenmitteln und ${eur(S.rate)} im Monat. ` : ''}${String(K.zins).replace('.', ',')} % Zinsen, ${K.jahre} Jahre. Schätzung, kein Angebot.</p></div>
    <div class="an__4" data-ruf>${S.k.anruf ? '<p class="dank">Wir rufen dich an.</p>' : '<button type="button" class="kn" data-anruf>Ruft mich an</button>'}<a class="lk" href="https://griffner.com/catalogue" target="_blank" rel="noopener">Katalog ansehen</a></div></section>`; }
];
const preis = R => `<span>${eur(R.lo)} bis</span> <span>${z(R.hi)}</span>`;
const buehne = $('[data-buehne]');
function werte() { $$('[data-o]', buehne).forEach(o => { const k = o.dataset.o; o.textContent = k === 'm2' ? `${S.m2} m²` : eur(S[k]); }); }
function zeige(i) {
  n = i; buehne.innerHTML = SEITEN[i](); werte(); scrollTo(0, 0);
  $('[data-zur]').hidden = i === 0; $('[data-nr]').textContent = i > 0 && i < 5 ? `${i} / 4` : '';
  if (i) $('h1,h2', buehne).focus({ preventScroll: true });
}
/* Die Zurück-Taste des Telefons führt einen Schritt zurück, nicht von der Seite weg */
function geh(i) { history.pushState({ i }, '', i ? `#${['', 'haus', 'ausbau', 'grundstueck', 'budget', 'kontakt', 'antwort'][i]}` : location.pathname + location.search); zeige(i); }
addEventListener('popstate', e => { const i = e.state && e.state.i || 0; zeige(i > 1 && !S.haus ? 0 : i); });

const telOk = t => (t || '').replace(/\D/g, '').length >= 7;
buehne.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.g) { S.glaube = d.g; geh(1); }
  else if (d.w) { if (n === 1) { S.haus = d.w; S.m2 = HAUS[d.w].m2; } if (n === 2) S.stufe = d.w; if (n === 3) S.grund = d.w; geh(n + 1); }
  else if ('ohne' in d) { S.geld = false; geh(5); }
  else if ('anruf' in d) { if (telOk(S.k.telefon)) { danke(b); return; } b.outerHTML = `<form data-tel novalidate><div class="fe">${feld('telefon', 'Deine Telefonnummer', 'tel', 'tel')}</div><button class="kn">Ruft mich an</button></form>`; $('[data-tel] input').focus(); }
});
const danke = el => { S.k.anruf = true; el.outerHTML = '<p class="dank" role="status">Danke. Wir rufen dich an.</p>'; };
buehne.addEventListener('input', e => {
  const i = e.target, r = i.dataset.r;
  if (r) { S[r] = +i.value; werte(); if (r === 'm2') { const R = rechne(), [w, s] = antwort(R), h = $('[data-wort]'); h.textContent = w; h.toggleAttribute('data-l', w.length > 4); $('[data-satz]').textContent = s; $('[data-preis]').innerHTML = preis(R); } return; }
  if (i.name === 'plz') i.value = i.value.replace(/\D/g, '');
  S.k[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim();
  const em = i.nextElementSibling; if (em && em.tagName === 'EM') { em.textContent = ''; i.removeAttribute('aria-invalid'); }
});
buehne.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  const fehlt = (k, t) => { const i = f.elements[k]; i.nextElementSibling.textContent = t; i.setAttribute('aria-invalid', 'true'); return i; };
  if ('geld' in f.dataset) { S.geld = true; geh(5); return; }
  if ('tel' in f.dataset) { telOk(S.k.telefon) ? danke(f) : fehlt('telefon', 'Bitte prüfe deine Nummer.').focus(); return; }
  const bad = [];
  if (!S.k.name) bad.push(fehlt('name', 'Wie heißt du?'));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.k.email || '')) bad.push(fehlt('email', 'Bitte prüfe deine E-Mail.'));
  if (!/^\d{4,5}$/.test(S.k.plz || '')) bad.push(fehlt('plz', 'Vier oder fünf Ziffern.'));
  if ((S.k.anruf || S.k.telefon) && !telOk(S.k.telefon)) bad.push(fehlt('telefon', S.k.telefon ? 'Bitte prüfe deine Nummer.' : 'Für den Anruf brauchen wir deine Nummer.'));
  if (bad.length) bad[0].focus(); else geh(6);
});
$('[data-zur]').addEventListener('click', () => geh(n - 1));

/* ---------- Nur im Entwurf ---------- */
function setz(h) { titel = TITEL[h] ? h : 'en'; $$('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === titel)); if (n === 0 || n === 6) zeige(n); }
$$('[data-h]').forEach(b => b.addEventListener('click', () => setz(b.dataset.h)));
const DEMO = { ja: { glaube: 'nein', haus: 'calm', m2: 136, stufe: 'schluessel', grund: 'ja', eigen: 220000, rate: 1800 }, fast: { glaube: 'offen', haus: 'bold', m2: 174, stufe: 'schluessel', grund: 'bald', eigen: 150000, rate: 1700 } };
$$('[data-sprung]').forEach(b => b.addEventListener('click', () => { S = { ...leer(), ...DEMO[b.dataset.sprung], k: { name: 'Anna Muster', email: 'anna@beispiel.at', plz: '9020' } }; geh(6); }));
const pd = $('[data-pd]'), felder = () => { $('[data-pd-felder]').innerHTML = PD.map(([k, l, u]) => `<label><span>${l}</span><input type="number" step="any" min="0" data-k="${k}" value="${K[k]}"><span>${u}</span></label>`).join(''); };
const frisch = () => { try { localStorage.setItem(KEY, JSON.stringify(K)); } catch { /* ohne Speicher */ } if (n === 6) zeige(6); };
$('[data-preise]').addEventListener('click', () => { felder(); pd.showModal(); });
$('[data-pd-form]').addEventListener('input', e => { const v = parseFloat(e.target.value); if (v >= 0) { K[e.target.dataset.k] = v; frisch(); } });
$('[data-pd-reset]').addEventListener('click', () => { K = { ...STANDARD }; felder(); frisch(); });

history.replaceState({ i: 0 }, '', location.pathname + location.search);
zeige(0); setz(new URLSearchParams(location.search).get('h') || 'en');
