/* Landingpage „Can you afford a house in 2027?“ (haus-2027.html, Entwurf 2026-12-15).
   ALLE ZAHLEN IN „STANDARD“ SIND PLATZHALTER aus öffentlichen Portalwerten, keine GRIFFNER Preise. Hannes gibt die echten.
   Es wird nichts gesendet: Kontakt, E-Mail und CRM-Eintrag sind nur nachgestellt. */

const STANDARD = {
  ausbau: 2000, belag: 2600, schluessel: 3200,               // € je m² Wohnfläche
  bold: 105, calm: 100, light: 103, free: 106, eigen: 105,   // % Aufschlag je Haus
  keller: 90000, garage: 48000, pool: 65000, sauna: 22000, pv: 18000, kueche: 45000,
  spanne: 6,                                                 // ± %
  zins: 3.5, jahre: 30,                                      // Beispielkredit
  monate: 10                                                 // Start bis Einzug
};
const PD = [
  ['Haus, Preis je m² Wohnfläche', [['ausbau', 'Ausbaufertig', '€'], ['belag', 'Belagsfertig', '€'], ['schluessel', 'Schlüsselfertig', '€']]],
  ['Aufschlag je Haus (100 = keiner)', [['bold', 'Bold', '%'], ['calm', 'Calm', '%'], ['light', 'Light', '%'], ['free', 'Free', '%'], ['eigen', 'Ganz eigenes Haus', '%']]],
  ['Dazu', [['keller', 'Keller', '€'], ['garage', 'Doppelgarage', '€'], ['pool', 'Pool', '€'], ['sauna', 'Sauna', '€'], ['pv', 'Photovoltaik', '€'], ['kueche', 'Küche und Einbaumöbel', '€']]],
  ['Rechnung', [['spanne', 'Spanne nach oben und unten', '%'], ['zins', 'Zinsen im Jahr', '%'], ['jahre', 'Laufzeit', 'Jahre'], ['monate', 'Start bis Einzug', 'Mon.']]]
];
const KEY = 'h27-preise';
let K = { ...STANDARD };
try { K = { ...STANDARD, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* ohne Speicher */ }

const FI = 'https://framerusercontent.com/images/';
const TITEL = {
  en: ['Can you afford a house in 2027?', 'Du kannst dir 2027 ein Haus leisten.'],
  de: ['Kannst du dir 2027 ein Haus leisten?', 'Du kannst dir 2027 ein Haus leisten.'],
  at: ['Geht sich 2027 ein Haus aus?', 'Dein Haus geht sich 2027 aus.']
};
const HAUS = {
  bold: { n: 'Bold', t: 'Klare Linien, zwei Ebenen', m2: 174, img: 'assets/img/wald-garten-ecke-1400.jpg', pos: '50% 62%', gross: 'assets/video/bold-hero.jpg' },
  calm: { n: 'Calm', t: 'Satteldach, alles auf einer Ebene', m2: 136, img: 'assets/img/duene-1.jpg', pos: '50% 66%', gross: 'assets/video/calm-hero.jpg' },
  light: { n: 'Light', t: 'Dachterrasse, viel Licht', m2: 171, img: 'assets/img/light-pool.jpg', pos: '50% 50%', gross: 'assets/video/light-hero.jpg' },
  free: { n: 'Free', t: 'Steiler Giebel, Holz und Stein', m2: 219, img: FI + 'CeaVL4WqbhmjpeHRnDFkleW0tuA.webp?scale-down-to=1024', pos: '50% 58%', gross: 'assets/video/free-hero.jpg' },
  eigen: { n: 'Ganz eigenes Haus', m2: 150, gross: 'assets/img/projekte/liv-waldviertel.jpg' }
};
const STUFE = {
  schluessel: { n: 'Schlüsselfertig', t: 'Böden, Bad, Türen, Wände: alles fertig. Du ziehst ein.' },
  belag: { n: 'Belagsfertig', t: 'Mit Heizung, Elektro, Sanitär und Estrich. Böden und Bad machst du.' },
  ausbau: { n: 'Ausbaufertig', t: 'Hülle, Dach, Fenster, Türen. Innen baust du selbst weiter.' }
};
const TIEFER = { schluessel: ['belag', 'Böden, Fliesen, Bad und Innentüren machst du selbst.'], belag: ['ausbau', 'Auch Heizung, Elektro und Sanitär machst du selbst.'] };
const EXTRA = { keller: 'Keller', garage: 'Doppelgarage', pool: 'Pool', sauna: 'Sauna', pv: 'Photovoltaik', kueche: 'Küche und Einbaumöbel' };
const GRUND = { ja: ['Ja, es gehört mir.', 'Grundstück vorhanden'], bald: ['Eines ist in Aussicht.', 'Grundstück in Aussicht'], nein: ['Noch nicht.', 'Noch kein Grundstück'] };
const WANN = { bald: ['So bald wie möglich.', 'Start so bald wie möglich'], j27: ['Im Lauf von 2027.', 'Start im Lauf von 2027'], spaeter: ['2028 oder später.', 'Start 2028 oder später'] };
const GLAUBE = { ja: 'Ja', nein: 'Nein', offen: 'Keine Ahnung' };
const REAKTION = { ja: 'Du sagst Ja. Dann rechnen wir nach.', nein: 'Du sagst Nein. Wir sind uns da nicht so sicher.', offen: 'Keine Ahnung? Ehrliche Antwort. In einer Minute weißt du es.' };
const MON = ['Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const z = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const eur = n => `€\u00a0${z(n)}`;
const r5 = n => Math.round(n / 5000) * 5000;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

const leer = () => ({ glaube: 'offen', haus: null, m2: 150, m2Selbst: false, stufe: null, extras: [], grund: null, plz: '', wann: null, eigen: 200000, rate: 2000, geld: true, k: {} });
let S = leer(), AN = new Set(), schritt = -1, titel = 'en';

/* ---------- Rechnung ---------- */
const faktor = () => { const i = K.zins / 1200, n = K.jahre * 12; return i ? (1 - Math.pow(1 + i, -n)) / i : n; };
const hausPreis = x => K[x.stufe] * x.m2 * K[x.haus] / 100;
function rechne(x) {
  const mitte = hausPreis(x) + x.extras.reduce((a, e) => a + K[e], 0);
  const lo = r5(mitte * (1 - K.spanne / 100)), hi = r5(mitte * (1 + K.spanne / 100));
  const kredit = x.rate * faktor(), budget = x.eigen + kredit;
  const urteil = !x.geld ? 'offen' : budget >= hi ? 'ja' : budget >= lo ? 'knapp' : budget >= lo * .85 ? 'fast' : 'noch';
  return { mitte, lo, hi, kredit, budget, urteil, fehlt: Math.max(0, hi - budget), frei: budget - hi, rate: Math.max(0, mitte - x.eigen) / faktor() };
}
/* Stellschrauben: aus der ersten Rechnung, damit die Liste stehen bleibt, während du an- und ausschaltest */
function schrauben() {
  const R = rechne(S), l = [];
  if (!S.geld) return l;
  if (R.urteil === 'ja') {
    Object.keys(EXTRA).filter(e => !S.extras.includes(e) && K[e] <= R.frei).slice(0, 4)
      .forEach(e => l.push({ id: '+' + e, n: EXTRA[e] + ' dazu', t: 'Geht sich mit deinem Budget aus.', w: `+ ${eur(K[e])}`, f: x => x.extras.push(e) }));
    return l;
  }
  const kl = Math.max(90, Math.round(S.m2 * .85 / 5) * 5);
  if (kl < S.m2) l.push({ id: 'm2', n: `${S.m2 - kl} m² weniger`, t: `${kl} statt ${S.m2} m². Gut geplant merkst du das kaum.`, w: `– ${eur(r5(hausPreis(S) - hausPreis({ ...S, m2: kl })))}`, f: x => { x.m2 = kl; } });
  if (TIEFER[S.stufe]) { const [t, s] = TIEFER[S.stufe]; l.push({ id: 'stufe', n: `${STUFE[t].n} statt ${STUFE[S.stufe].n.toLowerCase()}`, t: s, w: `– ${eur(r5(hausPreis(S) - hausPreis({ ...S, stufe: t })))}`, f: x => { x.stufe = t; } }); }
  [...S.extras].sort((a, b) => K[b] - K[a]).slice(0, 3).forEach(e => l.push({ id: '-' + e, n: `${EXTRA[e]} später`, t: 'Wir planen es mit, du baust es, wenn es passt.', w: `– ${eur(K[e])}`, f: x => { x.extras = x.extras.filter(q => q !== e); } }));
  l.push({ id: 'rate', n: '€ 300 mehr im Monat', t: `${eur(S.rate + 300)} statt ${eur(S.rate)} Rate.`, w: `+ ${eur(r5(300 * faktor()))}`, f: x => { x.rate += 300; } });
  l.push({ id: 'eigen', n: '€ 50.000 mehr Eigenmittel', t: 'Zum Beispiel aus dem Verkauf einer Wohnung.', w: `+ ${eur(50000)}`, f: x => { x.eigen += 50000; } });
  return l;
}
function mitSchrauben() { const x = { ...S, extras: [...S.extras] }; schrauben().forEach(s => AN.has(s.id) && s.f(x)); return x; }
function einzug() {
  if (S.wann === 'spaeter') return null;
  const s = S.wann === 'bald' ? [2027, 1] : [2027, 5], m = s[1] + K.monate;
  return { von: `${MON[s[1]]} ${s[0]}`, bis: `${MON[m % 12]} ${s[0] + Math.floor(m / 12)}` };
}

/* ---------- Die sieben Fragen ---------- */
const druck = (a, b) => `aria-pressed="${a === b}"`;
const zeilen = (o, cur) => `<div class="wahl">${Object.entries(o).map(([k, v]) => `<button type="button" data-w="${k}" ${druck(k, cur)}><b>${v.n || v[0]}</b>${v.t ? `<small>${v.t}</small>` : ''}</button>`).join('')}</div>`;
const regler = (id, l, min, max, st, v, small) => `<div class="rg"><div class="rg__k"><label for="r-${id}">${l}</label><output data-o="${id}" for="r-${id}"></output></div><input type="range" id="r-${id}" data-r="${id}" min="${min}" max="${max}" step="${st}" value="${v}">${small ? `<small>${small}</small>` : ''}</div>`;
const leute = m => m < 110 ? 'Passt für zwei.' : m < 145 ? 'Passt für drei bis vier.' : m < 190 ? 'Passt für vier bis fünf.' : 'Passt für fünf und alle, die auf Besuch kommen.';

const FRAGEN = [
  { h: 'Welches Haus gefällt dir?', t: 'Nur als Richtung. Dein Haus zeichnen wir am Ende für dich.', bild: () => ['assets/img/waldviertel.jpg', 'Haus im Waldviertel, gebaut', '62% 60%'],
    b: () => `<div class="hk">${['bold', 'calm', 'light', 'free'].map(k => `<button type="button" data-w="${k}" ${druck(k, S.haus)}><img src="${HAUS[k].img}" alt="" style="object-position:${HAUS[k].pos}"><span><b>${HAUS[k].n}</b><small>${HAUS[k].t}</small></span></button>`).join('')}<button type="button" class="hk__e" data-w="eigen" ${druck('eigen', S.haus)}>Keines davon. Ich will etwas ganz Eigenes.</button></div>`,
    wahl: v => { S.haus = v; if (!S.m2Selbst) S.m2 = HAUS[v].m2; } },
  { h: 'Wie viel Platz braucht ihr?', t: 'Wohnfläche, ohne Garage und Terrasse.', weiter: 1, bild: () => hausBild(),
    b: () => `<div class="m2"><div class="m2__z"><output data-o="m2" for="r-m2"></output><b>m²</b><span data-leute></span></div><svg viewBox="0 0 518 198" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${Array.from({ length: 260 }, (_, i) => `<rect x="${Math.floor(i / 10) * 20}" y="${(i % 10) * 20}" width="18" height="18"/>`).join('')}</svg><div class="rg"><input type="range" data-r="m2" id="r-m2" min="80" max="260" step="1" value="${S.m2}" aria-label="Wohnfläche in Quadratmetern"></div></div>` },
  { h: 'Wie fertig soll es sein?', t: '', bild: () => ['assets/img/svc-bauen.jpg', 'Aus der Manufaktur in Griffen'], b: () => zeilen(STUFE, S.stufe), wahl: v => { S.stufe = v; } },
  { h: 'Was gehört noch dazu?', t: 'Wähle, was du dir wünschst. Oder nichts.', weiter: 1, bild: () => ['assets/img/projekte/liv-eisteich.jpg', 'Haus am Eisteich, gebaut', '50% 60%'],
    b: () => `<div class="mehr">${Object.entries(EXTRA).map(([k, n]) => `<button type="button" data-x="${k}" aria-pressed="${S.extras.includes(k)}">${n}</button>`).join('')}</div>` },
  { h: 'Hast du schon ein Grundstück?', t: '', weiter: 1, bild: () => ['assets/img/projekte/liv-grundlsee.jpg', 'Haus am Grundlsee, gebaut', '35% 60%'],
    b: () => `<div data-still>${zeilen(GRUND, S.grund)}</div><div class="plz"><label for="plz">Wo soll dein Haus stehen? Postleitzahl</label><input id="plz" name="plz" inputmode="numeric" autocomplete="postal-code" maxlength="5" value="${esc(S.plz)}"></div>`,
    wahl: v => { S.grund = v; }, pruef: () => !S.grund ? 'Bitte wähle eine Antwort.' : !/^\d{4,5}$/.test(S.plz) ? 'Bitte gib deine Postleitzahl ein. Vier Stellen in Österreich, fünf in Deutschland.' : '' },
  { h: 'Wann soll es losgehen?', t: '', bild: () => ['assets/img/jh/weg-angekommen.jpg', ''], b: () => zeilen(WANN, S.wann), wahl: v => { S.wann = v; } },
  { h: 'Und jetzt zum Geld.', t: 'Grob geschätzt reicht. Das sieht niemand außer dir und uns.', weiter: 1, bild: () => ['assets/img/wald-innen.jpg', 'Concept Bold, Visualisierung'],
    b: () => regler('eigen', 'Das habe ich', 0, 800000, 10000, S.eigen, 'Erspartes, Wohnungsverkauf, Familie. Ohne Grundstück.') + regler('rate', 'Das geht im Monat', 0, 6000, 100, S.rate, 'Was du heute für Miete zahlst, fällt weg.') + '<p class="damit"><span>Damit geht rund</span><output data-o="damit"></output></p><button type="button" class="tx ohne" data-ohne>Das sage ich lieber nicht</button>', vor: () => { S.geld = true; } }
];
const hausBild = () => S.haus ? [HAUS[S.haus].gross, S.haus === 'eigen' ? 'Haus im Waldviertel, gebaut' : `Concept ${HAUS[S.haus].n}, Visualisierung`] : ['assets/img/waldviertel.jpg', 'Haus im Waldviertel, gebaut'];

const K_FELD = (n, l, typ, ac, b, opt) => `<div class="ko__f ${b ? 'ko__f--b' : ''}"><label for="k-${n}">${l}${opt ? ` <i>${opt}</i>` : ''}</label><input id="k-${n}" name="${n}" type="${typ}" autocomplete="${ac}" value="${esc(S.k[n] || '')}" aria-describedby="e-${n}"><em id="e-${n}" data-e="${n}"></em></div>`;
const KONTAKT = () => `<div class="ko"><p class="q__r">Fertig gerechnet.</p><h2 class="q__h" tabindex="-1">Wohin mit deiner Antwort?</h2><p class="q__t">Du siehst sie sofort. Dazu kommt sie per E-Mail, mit dem GRIFFNER Katalog.</p>
  <div class="q__b ko__g">${K_FELD('vorname', 'Vorname', 'text', 'given-name')}${K_FELD('nachname', 'Nachname', 'text', 'family-name')}${K_FELD('email', 'E-Mail', 'email', 'email', 1)}${K_FELD('telefon', 'Telefon', 'tel', 'tel', 1, 'freiwillig')}</div>
  <div class="ko__c"><label><input type="checkbox" name="anruf" ${S.k.anruf ? 'checked' : ''}><span>Ruft mich an und geht die Zahlen mit mir durch.</span></label><label><input type="checkbox" name="news" ${S.k.news ? 'checked' : ''}><span>Schickt mir auch den Newsletter. Abmelden geht jederzeit.</span></label></div></div>
  <div class="q__nav"><button type="button" class="tx" data-zurueck>Zurück</button><button type="submit" class="kn kn--s">Antwort ansehen</button></div>
  <p class="ko__d">Kostenlos und unverbindlich. Wie wir mit deinen Angaben umgehen, steht im <a href="https://griffner.com/privacy" target="_blank" rel="noopener">Datenschutz</a>.</p>`;

/* ---------- Zeichnen ---------- */
const elS = $('[data-start]'), elQ = $('[data-fragen]'), elA = $('[data-antwort]'), form = $('[data-schritt]'), fuss = $('.fu');
let vorn = $('[data-bild-a]'), hinten = $('[data-bild-b]');
function bild([src, cap, pos]) {
  $('[data-cap]').textContent = cap || '';
  if (vorn.getAttribute('src') === src) return;
  hinten.onload = () => { hinten.classList.add('is-on'); vorn.classList.remove('is-on'); [vorn, hinten] = [hinten, vorn]; };
  hinten.style.objectPosition = pos || '50% 50%'; hinten.src = src;
}
function liste() {
  const l = [];
  if (S.haus) l.push(HAUS[S.haus].n);
  if (schritt > 0) l.push(`${S.m2} m²`);
  if (S.stufe) l.push(STUFE[S.stufe].n);
  l.push(...S.extras.map(e => EXTRA[e]));
  $('[data-liste]').innerHTML = l.map(t => `<li>${t}</li>`).join('');
}
function werte() {
  $$('[data-r]', form).forEach(i => i.style.setProperty('--v', `${(i.value - i.min) / (i.max - i.min) * 100}%`));
  const o = (k, t) => { const e = $(`[data-o="${k}"]`, form); if (e) e.textContent = t; };
  o('m2', S.m2); o('eigen', eur(S.eigen)); o('rate', eur(S.rate)); o('damit', eur(r5(S.eigen + S.rate * faktor())));
  const le = $('[data-leute]', form); if (le) le.textContent = leute(S.m2);
  $$('rect', form).forEach((r, i) => r.classList.toggle('is-an', i < S.m2));
}
function zeige(n, neu = true) {
  schritt = n;
  elS.hidden = n !== -1; elQ.hidden = n < 0 || n > 7; elA.hidden = n !== 8; fuss.hidden = n >= 0 && n < 8;
  if (neu) scrollTo(0, 0);
  if (n === -1) return;
  if (n === 8) { antwort(); return; }
  elQ.classList.toggle('is-ko', n === 7);
  $('[data-nr]').textContent = n === 7 ? 'Letzter Schritt' : `Frage ${n + 1} von 7`;
  $('[data-bar]').style.setProperty('--p', (n + 1) / 8);
  liste();
  if (n === 7) { bild(hausBild()); form.innerHTML = KONTAKT(); } else {
    const F = FRAGEN[n]; bild(F.bild());
    form.innerHTML = `${n === 0 ? `<p class="q__r">${REAKTION[S.glaube]}</p>` : ''}<h2 class="q__h" tabindex="-1">${F.h}</h2>${F.t ? `<p class="q__t">${F.t}</p>` : ''}<div class="q__b">${F.b()}</div><p class="q__fehl" data-fehl role="alert"></p>
      <div class="q__nav"><button type="button" class="tx" data-zurueck>Zurück</button>${F.weiter ? `<button type="submit" class="kn">Weiter</button>` : ''}</div>`;
  }
  form.classList.remove('is-neu'); void form.offsetWidth; form.classList.add('is-neu');
  werte(); $('.q__h', form).focus({ preventScroll: true });
}
/* Zurück-Taste des Telefons führt zur vorigen Frage, nicht von der Seite weg */
function geh(n) { history.pushState({ n }, '', n < 0 ? location.pathname + location.search : `#${n < 7 ? 'frage-' + (n + 1) : n === 7 ? 'kontakt' : 'antwort'}`); zeige(n); }
addEventListener('popstate', e => zeige(e.state && typeof e.state.n === 'number' ? e.state.n : -1));

/* ---------- Die Antwort ---------- */
function worte(R0, R) {
  const n = esc(S.k.vorname || ''), gl = S.glaube;
  if (R.urteil === 'offen') return { w: 'Kommt drauf an.', l: 'l', s: `Mit ${eur(S.eigen)} Eigenmitteln wären es rund ${eur(Math.round(R.rate / 10) * 10)} im Monat.`, r: `Deine Antwort, ${n}` };
  if (R.urteil === 'ja') return { w: 'Ja.', s: R0.urteil === 'ja' ? TITEL[titel][1] + (gl === 'nein' ? ' Auch wenn du Nein gesagt hast.' : gl === 'ja' ? ' Du hattest recht.' : ' Jetzt weißt du es.') : 'So geht es. ' + TITEL[titel][1], r: `Deine Antwort, ${n}` };
  if (R.urteil === 'knapp') return { w: 'Ja. Knapp.', l: 'm', s: 'Es geht, wenn wir gut planen. Wie du Luft bekommst, siehst du gleich darunter.', r: `Deine Antwort, ${n}` };
  if (R.urteil === 'fast') return { w: 'Fast.', l: 'm', s: `Es fehlen rund ${eur(r5(R.fehlt))}. Dafür gibt es Wege, und du siehst sie gleich darunter.`, r: `Deine Antwort, ${n}` };
  return { w: 'So noch nicht.', l: 'l', s: 'Aber anders. Gleich darunter siehst du, was du ändern kannst.', r: `Deine Antwort, ${n}` };
}
const URTEIL = { ja: 'Ja.', knapp: 'Ja. Knapp.', fast: 'Fast.', noch: 'So noch nicht.', offen: '' };
function antwort() {
  const R0 = rechne(S), x = mitSchrauben(), R = rechne(x), T = worte(R0, R), l = schrauben(), e = einzug(), H = HAUS[S.haus];
  const plus = R0.urteil === 'ja';
  elA.innerHTML = `
  <div class="a__gelb"><div class="w a__top" style="width:100%"><span class="wm" role="img" aria-label="GRIFFNER"></span><button type="button" class="tx" data-aendern>Angaben ändern</button></div>
    <div class="w a__m"><div><p class="a__r">${T.r}</p><h1 class="a__wort" data-wort data-l="${T.l || ''}" tabindex="-1" style="outline:none">${T.w}</h1><p class="a__s" data-satz>${T.s}</p></div><figure class="a__bild"><img src="${H.gross}" alt="${esc(hausBild()[1])}"></figure></div>
    <div class="w" style="width:100%"><div class="a__p"><p>Dein Haus kostet voraussichtlich <span class="bsp">Beispielpreis</span><span class="a__zahl" data-zahl>${spanne(R)}</span></p><p class="a__k">${H.n === 'Ganz eigenes Haus' ? H.n : 'Concept ' + H.n}, <span data-kurz>${kurz(x)}</span>. Die Schätzung ist auch in deinem Postfach.</p></div></div></div>

  ${l.length ? `<section class="a__sec a__w"><div class="w a__2"><div><h2>${plus ? 'Da geht noch was.' : 'So geht es.'}</h2><p class="a__l">${plus ? `Nach deinem Haus bleiben rund ${eur(r5(R0.frei))} übrig. Tippe an, was dazukommen soll.` : 'Tippe an, was für dich passt. Die Antwort ändert sich sofort.'}</p></div>
    <div><div class="st">${l.map(s => `<button type="button" data-st="${s.id}" aria-pressed="${AN.has(s.id)}"><i aria-hidden="true"></i><b>${s.n}</b><small>${s.t}</small><span>${s.w}</span></button>`).join('')}</div><p class="stand" aria-live="polite"><b data-stand></b><span data-stand2></span></p></div></div></section>` : ''}

  <section class="a__sec"><div class="w a__2"><div><h2>Dein Haus in Zahlen.</h2><p class="a__l">Eine Spanne, kein Angebot. Den genauen Preis legen wir gemeinsam fest, wenn wir dein Grundstück kennen.</p></div><div data-zahlen>${zahlen(x, R)}</div></div></section>

  <section class="a__sec a__w"><div class="w"><h2>${e ? `Einzug im ${e.bis}.` : 'Einzug, wann es für dich passt.'}</h2><p class="a__l">${e ? `Wenn wir im ${e.von} starten.` : 'Wer früh plant, entscheidet in Ruhe.'} ${S.grund === 'ja' ? 'Dein Grundstück hast du schon. Das spart Zeit.' : 'Der erste Schritt ist das Grundstück. Wir sehen es uns an, bevor du kaufst.'}</p>
    <ol class="zp"><li><b>Erstgespräch</b><span>Wir hören zu und gehen deine Zahlen durch.</span></li><li><b>Entwurf</b><span>Du siehst dein Haus als Skizze und Modell.</span></li><li><b>Montage</b><span>Gefertigt in Griffen, aufgebaut bei dir.</span></li><li><b>Dein Schlüssel</b><span>${e ? e.bis : `Rund ${K.monate} Monate nach dem Start`}. 14 Tage deiner Zeit, um den Rest kümmern wir uns.</span></li></ol></div></section>

  <section class="gs"><img src="assets/img/jh/weg-griffen.jpg" alt="" loading="lazy"><div class="w"><h2>${S.k.anruf ? 'Wir rufen dich an.' : 'Vom Ungefähr zum genauen Preis.'}</h2><p class="gs__t">${S.k.anruf ? `Unter ${esc(S.k.telefon)}. Dann gehen wir deine Zahlen durch, in Ruhe und ohne Verpflichtung.` : 'Ein Gespräch, deine Zahlen, dein Grundstück. Kostenlos und unverbindlich.'}</p>
    <div class="gs__k" data-gs>${S.k.anruf ? '' : '<button type="button" class="kn" data-gespraech>Ruft mich an</button>'}<a class="kn kn--l" href="https://griffner.com/visit" target="_blank" rel="noopener">Haus besuchen</a><a class="kn kn--l" href="https://griffner.com/catalogue" target="_blank" rel="noopener">Katalog ansehen</a></div></div></section>

  <section class="en"><div class="w"><h2>Nur im Entwurf: was nach dem Absenden passiert. Auf der echten Seite sieht man das nicht.</h2><div class="en__g"><div><h3>1. Diese E-Mail geht sofort hinaus</h3><div class="ml"><p class="ml__k">Von: GRIFFNER<br>An: ${esc(S.k.email)}<br>Betreff: <b>Deine Antwort: ${spanne(R0)}</b></p><div class="ml__b"><img src="${H.gross}" alt="" loading="lazy"><p>Hallo ${esc(S.k.vorname)},</p><p>du wolltest wissen, ob du dir 2027 ein Haus leisten kannst. Hier ist deine Schätzung:</p><p class="ml__z">${spanne(R0)}</p><p>${kurz(S)}${S.extras.length ? ', mit ' + und(S.extras.map(q => EXTRA[q])) : ''}. ${e ? `Einzug im ${e.bis}, wenn wir im ${e.von} starten.` : ''}</p><p>Das ist eine Spanne, kein Angebot. Den genauen Preis legen wir gemeinsam fest, wenn wir dein Grundstück kennen.</p><span class="kn">Gespräch vereinbaren</span><span class="ml__a">GRIFFNER Katalog öffnen</span></div></div></div>
    <div><h3>2. Dieser Eintrag landet im CRM</h3><dl class="cr">${crm(R0).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="en__h"><b>3. Meta und Google bekommen eine Meldung:</b> neue Anfrage. So lernen die Kampagnen, wer bis zum Ende ausfüllt.</p></div></div></div></section>`;
  stand(R, x);
  $('[data-wort]').focus({ preventScroll: true });
  zaehl(R);
}
const und = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1] : a[0];
const spanne = R => `${eur(R.lo)} bis ${z(R.hi)}`;
const kurz = x => `${x.m2} m², ${STUFE[x.stufe].n.toLowerCase()}`;
function zahlen(x, R) {
  const max = Math.max(R.hi, R.budget), p = v => `${Math.max(0, v / max * 100)}%`;
  const nein = ['Grundstück', 'Fundament und Anschlüsse', 'Garten und Zufahrt'];
  if (x.stufe !== 'schluessel') nein.unshift('Böden, Fliesen, Bad und Innentüren');
  if (x.stufe === 'ausbau') nein.unshift('Heizung, Elektro und Sanitär');
  return `<dl class="zz"><div><dt>Haus<small>${kurz(x)}</small></dt><dd>${eur(r5(hausPreis(x)))}</dd></div>${x.extras.map(e => `<div><dt>${EXTRA[e]}</dt><dd>${eur(K[e])}</dd></div>`).join('')}<div class="zz__s"><dt>Zusammen</dt><dd>${spanne(R)}</dd></div></dl>
  ${S.geld ? `<div class="bk"><div class="bk__b" role="img" aria-label="Eigenmittel ${eur(x.eigen)}, Kredit bis ${eur(r5(R.kredit))}"><i style="width:${p(Math.min(x.eigen, R.hi))}"></i><i style="width:${p(Math.min(R.kredit, Math.max(0, R.hi - x.eigen)))}"></i></div><ul class="bk__l"><li style="--f:var(--gelb)">Eigenmittel ${eur(x.eigen)}</li><li style="--f:var(--sand)">Kredit bis ${eur(r5(R.kredit))}, bei ${eur(x.rate)} im Monat</li>${R.fehlt > 0 ? `<li style="--f:rgba(255,255,255,.3)">Fehlt ${eur(r5(R.fehlt))}</li>` : ''}</ul><p class="bk__h">Gerechnet mit ${String(K.zins).replace('.', ',')} % Zinsen und ${K.jahre} Jahren Laufzeit, als Beispiel. Keine Finanzierungsberatung. Was deine Bank anbietet, kann abweichen.</p></div>` : ''}
  <div class="dn"><div><h3>Im Preis dabei</h3><ul><li>Planung, Statik und Einreichung</li><li>Wand, Dach und Decken aus Holz</li><li>Holz-Alu-Fenster, dreifach verglast</li>${x.stufe !== 'ausbau' ? '<li>Wärmepumpe, Elektro und Sanitär</li>' : ''}${x.stufe === 'schluessel' ? '<li>Eichenparkett, Bäder und Innentüren</li>' : ''}<li>Ein Projektmanager bis zum Schlüssel</li></ul></div><div class="nein"><h3>Nicht dabei</h3><ul>${nein.map(n => `<li>${n}</li>`).join('')}</ul></div></div>`;
}
function crm(R) {
  return [['Name', `${esc(S.k.vorname)} ${esc(S.k.nachname)}`], ['E-Mail', esc(S.k.email)], ['Telefon', S.k.telefon ? esc(S.k.telefon) : 'nicht angegeben'], ['Anruf erlaubt', S.k.anruf ? '<b>Ja, gewünscht</b>' : 'Nein, nur E-Mail'], ['Newsletter', S.k.news ? 'Ja' : 'Nein'], ['Haus', `${HAUS[S.haus].n}, ${kurz(S)}`], ['Dazu', S.extras.length ? S.extras.map(e => EXTRA[e]).join(', ') : 'nichts'], ['Grundstück', `${GRUND[S.grund][1]}, PLZ ${esc(S.plz)}`], ['Start', WANN[S.wann][1]], ['Budget', S.geld ? `rund ${eur(r5(R.budget))}` : 'keine Angabe'], ['Schätzung', spanne(R)], ['Ergebnis', S.geld ? URTEIL[R.urteil] : 'ohne Budget'], ['Glaubte selbst', GLAUBE[S.glaube]], ['Quelle', 'Landingpage Haus 2027']];
}
function stand(R, x) {
  const s = $('[data-stand]', elA); if (!s) return;
  s.textContent = URTEIL[R.urteil];
  $('[data-stand2]', elA).textContent = R.urteil === 'ja' ? `${spanne(R)}, ${eur(r5(R.frei))} bleiben frei` : `${spanne(R)}, es fehlen ${eur(r5(R.fehlt))}`;
}
function neuRechnen() {
  const R0 = rechne(S), x = mitSchrauben(), R = rechne(x), T = worte(R0, R), w = $('[data-wort]');
  w.textContent = T.w; w.dataset.l = T.l || ''; $('[data-satz]').textContent = T.s.replace(/&amp;/g, '&');
  $('[data-zahl]').textContent = spanne(R); $('[data-kurz]').textContent = kurz(x); $('[data-zahlen]').innerHTML = zahlen(x, R);
  $$('[data-st]').forEach(b => b.setAttribute('aria-pressed', AN.has(b.dataset.st)));
  stand(R, x);
}
function zaehl(R) {
  if (ruhig || document.hidden) return;
  const el = $('[data-zahl]'), t0 = performance.now();
  const f = t => { if (!el.isConnected || AN.size) return; const p = Math.min(1, (t - t0) / 900), q = 1 - Math.pow(1 - p, 3); el.textContent = p < 1 ? `${eur(r5(R.lo * q))} bis ${z(r5(R.hi * q))}` : spanne(R); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

/* ---------- Bedienung ---------- */
$$('[data-glaube]').forEach(b => b.addEventListener('click', () => { S.glaube = b.dataset.glaube; geh(0); }));
$('[data-zu]').addEventListener('click', () => geh(-1));
const weiter = () => geh(schritt + 1);
form.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('zurueck' in b.dataset) { geh(schritt - 1); return; }
  if ('ohne' in b.dataset) { S.geld = false; weiter(); return; }
  if (b.dataset.x) { const k = b.dataset.x, an = !S.extras.includes(k); S.extras = Object.keys(EXTRA).filter(q => q === k ? an : S.extras.includes(q)); b.setAttribute('aria-pressed', an); liste(); return; }
  if (b.dataset.w) {
    const F = FRAGEN[schritt], n = schritt; F.wahl(b.dataset.w);
    $$('[data-w]', form).forEach(q => { q.setAttribute('aria-pressed', q === b); q.classList.toggle('is-los', q === b && !q.closest('.hk')); });
    if (F.weiter) { $('[data-fehl]').textContent = ''; const p = $('#plz'); if (p && !p.value) p.focus(); return; }
    setTimeout(() => { if (schritt === n) weiter(); }, ruhig ? 0 : 260);
  }
});
form.addEventListener('input', e => {
  const i = e.target;
  if (i.dataset.r) { S[i.dataset.r] = +i.value; if (i.dataset.r === 'm2') { S.m2Selbst = true; liste(); } werte(); }
  if (i.name === 'plz') { S.plz = i.value = i.value.replace(/\D/g, ''); $('[data-fehl]').textContent = ''; }
  if (i.closest('.ko')) { S.k[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim(); const f = i.closest('.ko__f'); if (f) { f.classList.remove('is-bad'); $('em', f).textContent = ''; i.removeAttribute('aria-invalid'); } if (i.name === 'anruf') $('label[for="k-telefon"] i').textContent = i.checked ? 'für unseren Anruf' : 'freiwillig'; }
});
const telOk = t => (t || '').replace(/\D/g, '').length >= 7;
form.addEventListener('submit', e => {
  e.preventDefault();
  if (schritt < 7) { const F = FRAGEN[schritt]; if (!F.weiter) return; const f = F.pruef ? F.pruef() : ''; if (f) { $('[data-fehl]').textContent = f; return; } if (F.vor) F.vor(); weiter(); return; }
  const bad = [];
  const ist = (n, ok, t) => { if (!ok) bad.push([n, t]); };
  ist('vorname', S.k.vorname, 'Bitte gib deinen Vornamen ein.'); ist('nachname', S.k.nachname, 'Bitte gib deinen Nachnamen ein.');
  ist('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.k.email || ''), 'Bitte prüfe deine E-Mail-Adresse.');
  ist('telefon', S.k.anruf || S.k.telefon ? telOk(S.k.telefon) : true, S.k.telefon ? 'Bitte prüfe deine Telefonnummer.' : 'Damit wir dich anrufen können, brauchen wir deine Nummer.');
  $$('.ko__f', form).forEach(f => { const i = $('input', f), b = bad.find(q => q[0] === i.name); f.classList.toggle('is-bad', !!b); $('em', f).textContent = b ? b[1] : ''; b ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); });
  if (bad.length) { $(`#k-${bad[0][0]}`).focus(); return; }
  AN = new Set(); geh(8);
});
elA.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('aendern' in b.dataset) { geh(0); return; }
  if (b.dataset.st) { AN.has(b.dataset.st) ? AN.delete(b.dataset.st) : AN.add(b.dataset.st); neuRechnen(); return; }
  if ('gespraech' in b.dataset) {
    if (telOk(S.k.telefon)) { danke(); return; }
    b.outerHTML = '<form class="gs__tel" data-tel novalidate><input type="tel" autocomplete="tel" aria-label="Deine Telefonnummer" placeholder="Deine Telefonnummer"><button class="kn">Ruft mich an</button></form>';
    $('[data-tel] input').focus();
    $('[data-tel]').addEventListener('submit', ev => { ev.preventDefault(); const i = $('input', ev.target); if (!telOk(i.value)) { i.setAttribute('aria-invalid', 'true'); i.focus(); return; } S.k.telefon = i.value.trim(); danke(); });
  }
});
function danke() { S.k.anruf = true; const g = $('[data-gs]'); ($('[data-tel]', g) || $('[data-gespraech]', g)).outerHTML = `<p class="gs__ok" role="status">Danke, ${esc(S.k.vorname)}. Wir rufen dich an.</p>`; $$('.cr div').forEach(d => { const t = $('dt', d).textContent; if (t === 'Telefon') $('dd', d).textContent = S.k.telefon; if (t === 'Anruf erlaubt') $('dd', d).innerHTML = '<b>Ja, gewünscht</b>'; }); }

/* ---------- Werkzeuge für den Entwurf ---------- */
function setzTitel(h) { if (!TITEL[h]) h = 'en'; titel = h; const t = $('[data-titel]'); t.textContent = TITEL[h][0]; t.lang = h === 'en' ? 'en' : 'de'; $$('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === h)); if (schritt === 8) antwort(); }
$$('[data-h]').forEach(b => b.addEventListener('click', () => setzTitel(b.dataset.h)));
const DEMO = {
  kontakt: { glaube: 'offen', haus: 'bold', m2: 174, stufe: 'schluessel', extras: ['sauna', 'pv'], grund: 'ja', plz: '9020', wann: 'bald', eigen: 250000, rate: 2200 },
  ja: { glaube: 'nein', haus: 'calm', m2: 136, stufe: 'schluessel', extras: ['pv'], grund: 'ja', plz: '9020', wann: 'bald', eigen: 220000, rate: 1800 },
  fast: { glaube: 'offen', haus: 'bold', m2: 174, stufe: 'schluessel', extras: ['keller', 'sauna'], grund: 'bald', plz: '8010', wann: 'j27', eigen: 200000, rate: 1900 }
};
$$('[data-sprung]').forEach(b => b.addEventListener('click', () => { const d = b.dataset.sprung; S = { ...leer(), ...structuredClone(DEMO[d]) }; AN = new Set(); if (d !== 'kontakt') S.k = { vorname: 'Anna', nachname: 'Muster', email: 'anna@beispiel.at', telefon: '', anruf: false }; geh(d === 'kontakt' ? 7 : 8); }));
const pd = $('[data-pd]');
function felder() { $('[data-pd-felder]').innerHTML = PD.map(([h, l]) => `<h3>${h}</h3>${l.map(([k, n, u]) => `<label><span>${n}</span><input type="number" step="any" min="0" data-k="${k}" value="${K[k]}"><span>${u}</span></label>`).join('')}`).join(''); }
const frisch = () => { try { localStorage.setItem(KEY, JSON.stringify(K)); } catch { /* ohne Speicher */ } if (schritt === 8) { AN = new Set(); antwort(); } else if (schritt >= 0) werte(); };
$('[data-preise]').addEventListener('click', () => { felder(); pd.showModal(); });
$('[data-pd-form]').addEventListener('input', e => { const k = e.target.dataset.k, v = parseFloat(e.target.value); if (k && v >= 0) { K[k] = v; frisch(); } });
$('[data-pd-reset]').addEventListener('click', () => { K = { ...STANDARD }; felder(); frisch(); });
pd.addEventListener('click', e => { if (e.target === pd) pd.close(); });

setzTitel(new URLSearchParams(location.search).get('h') || 'en');
history.replaceState({ n: -1 }, '', location.pathname + location.search);
zeige(-1);
