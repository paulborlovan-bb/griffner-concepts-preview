/* Drei Grundstücke als 2D Lageplan (concepts-v3.html, 2026-12-01), aus SITES in data/content.js: Grundgrenze, Bäume, das Haus an
   seinem Platz (fit: Mitte x, y und Drehung r), die Terrasse, der Blick und am Hang die Höhenlinien. Alle drei im selben Maßstab
   (ein Rahmen von 50 × 54 m), Norden oben, Maßstab 0 bis 10 m. Schrift steht in der Bildunterschrift, nicht in der Zeichnung,
   damit sie auch am Telefon groß genug bleibt. */
const W = 50, H = 54;
const r1 = v => Math.round(v * 100) / 100;
const pts = a => a.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ');

function box(a) {
  const xs = a.map(p => p[0]), ys = a.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

export function sitePlan(S) {
  const [x0, y0, x1, y1] = box(S.plot);
  /* Grundstück mittig in den Rahmen, unten bleibt Platz für Nordpfeil und Maßstab */
  const ox = (W - (x1 - x0)) / 2 - x0, oy = (H - 8 - (y1 - y0)) / 2 - y0;
  const [hx0, hy0, hx1, hy1] = box(S.house), cx = (hx0 + hx1) / 2, cy = (hy0 + hy1) / 2;
  const place = `translate(${r1(S.fit.x)} ${r1(S.fit.y)}) rotate(${S.fit.r}) translate(${r1(-cx)} ${r1(-cy)})`;
  let contours = '';
  if (S.contours) {
    for (let i = 1; i <= 6; i++) {
      const y = y0 + (y1 - y0) * i / 7, b = 1.6 * Math.sin(i * 1.3);
      contours += `<path class="s2-c" d="M${r1(x0)} ${r1(y + b)}Q${r1((x0 + x1) / 2)} ${r1(y - 2.2 - b)} ${r1(x1)} ${r1(y + b * .5)}"/>`;
    }
  }
  const v = S.view, half = v.spread / 2;
  const view = `<path class="s2-v" d="M${v.from[0]} ${v.from[1]}L${r1(v.to[0] - half)} ${v.to[1]}M${v.from[0]} ${v.from[1]}L${r1(v.to[0] + half)} ${v.to[1]}"/>`;
  const trees = S.trees.map(([x, y]) => `<circle class="s2-t" cx="${x}" cy="${y}" r="1.7"/><circle class="s2-td" cx="${x}" cy="${y}" r=".25"/>`).join('');
  const ky = H - 3.2, kx = W - 14;
  const key = `<g class="s2-key"><path class="s2-na" d="M4 ${ky - 3.6}L5.4 ${ky + .6}L4 ${ky - .4}L2.6 ${ky + .6}Z"/>`
    + `<rect class="s2-sb0" x="${kx}" y="${ky}" width="5" height=".8"/><rect class="s2-sb1" x="${kx + 5}" y="${ky}" width="5" height=".8"/></g>`;
  return `<svg class="s2" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lageplan ${S.label}, ${S.size}: Grundgrenze, Bäume, das Haus mit Terrasse und der Blick${S.contours ? ', Höhenlinien am Hang' : ''}. Norden oben.">`
    + `<g transform="translate(${r1(ox)} ${r1(oy)})">`
    + `<polygon class="s2-p" points="${pts(S.plot)}"/>${contours}${trees}${view}`
    + `<g transform="${place}"><polygon class="s2-terr" points="${pts(S.terr)}"/><polygon class="s2-h" points="${pts(S.house)}"/></g>`
    + `</g>${key}</svg>`;
}

/* host: Liste der drei Pläne mit Bildunterschrift */
export function sitePlans(host, sites) {
  if (!host) return;
  host.innerHTML = sites.map((S, i) => `<figure class="v3-site" data-reveal="${i * 100}">${sitePlan(S)}<figcaption><b>${S.label}</b><span>${S.size}</span>${S.note ? `<span class="v3-site__note">${S.note}</span>` : ''}</figcaption></figure>`).join('')
    + `<p class="v3-sites__key"><span><i class="k-h"></i>Haus</span><span><i class="k-t"></i>Terrasse</span><span><i class="k-v"></i>Blick</span><span><i class="k-b"></i>Bäume</span><span>Maßstab 0 bis 10 m, Norden oben</span></p>`;
}
