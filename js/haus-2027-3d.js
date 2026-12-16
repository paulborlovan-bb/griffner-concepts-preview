/* Das Haus auf „Can you afford a house in 2027?“ (Fassung 3, 2026-12-16): eine Strichzeichnung in 3D, weiße Linien auf Schwarz wie die
   Zeichnung am Anfang von Projektumfang. Jede Antwort zeichnet weiter: Haus, Größe, Garage, Pool, Sauna, Keller, Innenausbau, Grundstück.
   Alles wird aus Maßen in Metern gezeichnet (x Länge, y Höhe, z Tiefe, vorne = +z). Flächen sind schwarz und verdecken nur, was dahinter liegt.
   Formen frei nach Concept Bold, Calm, Light und Free, kein Plan. Gelb: Licht in den Fenstern, Maßlinien, Heizung, Pflöcke.
   api: zu({werte}, ms) bewegt Werte, haus(key) zeichnet ein anderes Haus, rahmen(x, y, w, h) legt den Platz auf der Seite fest. */
import * as T from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const cl = x => Math.max(0, Math.min(1, x)), eo = x => 1 - Math.pow(1 - cl(x), 3), mix = (a, b, t) => a + (b - a) * t;
const eio = x => (x = cl(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const GELB = [1, .445, 0];           // #FFB200 linear
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createHaus(host) {
  const R = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setClearColor(0, 1);
  R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';
  host.append(R.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(13, 1, 10, 900), welt = new T.Group(); scene.add(welt);

  /* ---------- Zeichenspeicher: wird nur neu gefüllt, wenn sich etwas bewegt ---------- */
  const NL = 4200, NF = 9000;
  const lg = new LineSegmentsGeometry(); lg.setPositions(new Float32Array(NL * 6)); lg.setColors(new Float32Array(NL * 6));
  const lp = lg.attributes.instanceStart.data, lc = lg.attributes.instanceColorStart.data;
  const lm = new LineMaterial({ vertexColors: true, linewidth: 1.25 });
  const linien = new LineSegments2(lg, lm); linien.frustumCulled = false;
  const fg = new T.BufferGeometry(), fp = new T.BufferAttribute(new Float32Array(NF * 3), 3), fc = new T.BufferAttribute(new Float32Array(NF * 3), 3);
  fg.setAttribute('position', fp); fg.setAttribute('color', fc);
  const flaechen = new T.Mesh(fg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 })); flaechen.frustumCulled = false;
  welt.add(flaechen, linien);

  let nl = 0, nf = 0, K = 1, dy = 0, hell = 1, ab = false;
  const teil = (k, fn, y = 0, h = 1) => { if (k <= .001) return; K = k; dy = y; hell = h; fn(); K = 1; dy = 0; hell = 1; ab = false; };
  /* Linie: wächst vom Anfang zum Ende, von unten nach oben versetzt (ab = von oben nach unten) */
  const L = (x0, y0, z0, x1, y1, z1, c = 1, gelb = false) => {
    const v = cl((Math.min(y0, y1) + 3) / 13), d = (ab ? 1 - v : v) * .55, k = eo((K - d) / .45);
    if (k <= 0 || nl >= NL) return;
    const i = nl++ * 6, p = lp.array, q = lc.array; c *= hell;
    p[i] = x0; p[i + 1] = y0 + dy; p[i + 2] = z0; p[i + 3] = mix(x0, x1, k); p[i + 4] = mix(y0, y1, k) + dy; p[i + 5] = mix(z0, z1, k);
    const g = gelb ? GELB : [1, 1, 1], cc = c * c;
    for (let j = 0; j < 6; j++) q[i + j] = g[j % 3] * cc;
  };
  const strich = (x0, y0, z0, x1, y1, z1, c, gelb, len = .55) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / len / 2)); for (let i = 0; i < n; i++) { const a = i / n, b = (i + .5) / n; L(mix(x0, x1, a), mix(y0, y1, a), mix(z0, z1, a), mix(x0, x1, b), mix(y0, y1, b), mix(z0, z1, b), c, gelb); } };
  const tri = (a, b, c, f) => { if (nf + 3 > NF) return; for (const v of [a, b, c]) { const i = nf++ * 3; fp.array[i] = v[0]; fp.array[i + 1] = v[1] + dy; fp.array[i + 2] = v[2]; fc.array[i] = f[0]; fc.array[i + 1] = f[1]; fc.array[i + 2] = f[2]; } };
  const SW = [0, 0, 0], OB = [.0045, .0045, .0045];
  const Q = (a, b, c, d, f = SW) => { if (K < .12) return; tri(a, b, c, f); tri(a, c, d, f); };
  const licht = k => [GELB[0] * k, GELB[1] * k, 0];

  function box(x0, x1, y0, y1, z0, z1, c = 1) {
    const p = (a, b, d) => [a ? x1 : x0, b ? y1 : y0, d ? z1 : z0];
    Q(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)); Q(p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)); Q(p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0));
    Q(p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)); Q(p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1), OB); Q(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1));
    for (const y of [y0, y1]) { L(x0, y, z1, x1, y, z1, c); L(x0, y, z0, x1, y, z0, c); L(x0, y, z0, x0, y, z1, c); L(x1, y, z0, x1, y, z1, c); }
    for (const x of [x0, x1]) for (const z of [z0, z1]) L(x, y0, z, x, y1, z, c);
  }
  /* Wände als Ring, oben offen */
  function ring(x0, x1, y0, y1, z0, z1, t) {
    const a = [x0, x1, z0, z1], b = [x0 + t, x1 - t, z0 + t, z1 - t];
    const ecken = r => [[r[0], r[3]], [r[1], r[3]], [r[1], r[2]], [r[0], r[2]]], A = ecken(a), B = ecken(b);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, [ax, az] = A[i], [bx, bz] = A[j], [cx, cz] = B[i], [ex, ez] = B[j];
      Q([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]); Q([cx, y0, cz], [ex, y0, ez], [ex, y1, ez], [cx, y1, cz]); Q([ax, y1, az], [bx, y1, bz], [ex, y1, ez], [cx, y1, cz], OB);
      L(ax, y0, az, bx, y0, bz); L(ax, y1, az, bx, y1, bz); L(ax, y0, az, ax, y1, az); L(cx, y1, cz, ex, y1, ez, .7); L(cx, y0, cz, cx, y1, cz, .7); L(cx, y0, cz, ex, y0, ez, .5);
    }
  }
  /* Fenster auf einer Wand: s = 'z' (vorne/hinten, e = Ebene z) oder 'x' (seitlich). oben = Schnitthöhe der Wand */
  function fenster(s, e, a0, a1, y0, y1, n = 2, oben = 99, aussen = 1) {
    y1 = Math.min(y1, oben); if (y1 - y0 < .05) return;
    const P = (a, y) => s === 'z' ? [a, y, e + .1 * aussen] : [e + .1 * aussen, y, a], l = Z.licht;
    Q(P(a0, y0), P(a1, y0), P(a1, y1), P(a0, y1), licht(l * .96));
    const o = .13 * aussen, G = (a, y) => s === 'z' ? [a, y, e + o] : [e + o, y, a], li = (a, b, c, d, w) => L(...G(a, b), ...G(c, d), w * (1 - .92 * l));
    li(a0, y0, a1, y0, 1); li(a0, y1, a1, y1, 1); li(a0, y0, a0, y1, 1); li(a1, y0, a1, y1, 1);
    for (let i = 1; i < n; i++) li(mix(a0, a1, i / n), y0, mix(a0, a1, i / n), y1, .75);
  }
  const bretter = (s, e, a0, a1, y0, y1, d = .62, c = .4) => { const n = Math.round((a1 - a0) / d); for (let i = 1; i < n; i++) { const a = mix(a0, a1, i / n), y = typeof y1 === 'function' ? y1(a) : y1; s === 'z' ? L(a, y0, e, a, y, e, c) : L(e, y0, a, e, y, a, c); } };
  const lagen = (s, e, a0, a1, y0, y1, d = .42, c = .36) => { for (let y = y0 + d; y < y1 - .1; y += d) s === 'z' ? L(a0, y, e, a1, y, e, c) : L(e, y, a0, e, y, a1, c); };

  /* Kasten mit tiefer, gerahmter Loggia vorne (Bold) */
  function loggia(x0, x1, y0, y1, z0, z1, f, dep) {
    const a = x0 + f[0], b = x1 - f[1], c = y0 + f[2], d = y1 - f[3], zi = z1 - dep;
    Q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); Q([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]); Q([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], OB);
    Q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); Q([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]);
    Q([x0, y0, z1], [x1, y0, z1], [x1, c, z1], [x0, c, z1]); Q([x0, d, z1], [x1, d, z1], [x1, y1, z1], [x0, y1, z1]); Q([x0, c, z1], [a, c, z1], [a, d, z1], [x0, d, z1]); Q([b, c, z1], [x1, c, z1], [x1, d, z1], [b, d, z1]);
    Q([a, c, zi], [b, c, zi], [b, d, zi], [a, d, zi]); Q([a, c, zi], [b, c, zi], [b, c, z1], [a, c, z1], OB); Q([a, d, zi], [b, d, zi], [b, d, z1], [a, d, z1]); Q([a, c, zi], [a, c, z1], [a, d, z1], [a, d, zi]); Q([b, c, zi], [b, c, z1], [b, d, z1], [b, d, zi]);
    for (const y of [y0, y1]) { L(x0, y, z1, x1, y, z1); L(x0, y, z0, x1, y, z0); L(x0, y, z0, x0, y, z1); L(x1, y, z0, x1, y, z1); }
    for (const x of [x0, x1]) for (const z of [z0, z1]) L(x, y0, z, x, y1, z);
    for (const z of [z1, zi]) { const w = z === z1 ? 1 : .7; L(a, c, z, b, c, z, w); L(a, d, z, b, d, z, w); L(a, c, z, a, d, z, w); L(b, c, z, b, d, z, w); }
    for (const x of [a, b]) for (const y of [c, d]) L(x, y, zi, x, y, z1, .7);
    return { a, b, c, d, zi };
  }
  /* Haus mit Satteldach, First entlang x. rec = Tiefe der Loggia im rechten Giebel */
  function giebel(x0, x1, y0, yw, RH, z0, z1, rec = 0, t = .4, tb = .35) {
    const hz = (z1 - z0) / 2, zm = (z0 + z1) / 2, tv = t / Math.cos(Math.atan2(RH, hz)), hi = yw > y0 + .01;
    const P = x => [[x, y0, z0], [x, yw, z0], [x, yw + RH, zm], [x, yw, z1], [x, y0, z1]];
    const A = P(x0), B = P(x1), n5 = (S, f) => { Q(S[0], S[1], S[3], S[4], f); tri(S[1], S[2], S[3], f || SW); };
    for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; if (!hi && (i === 0 || i === 3)) continue; Q(A[i], A[j], B[j], B[i], i === 1 || i === 2 ? OB : SW); }
    for (let i = 0; i < 5; i++) { if (!hi && (i === 0 || i === 4)) continue; L(...A[i], ...B[i]); }
    const umr = (S, c) => { for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; if (!hi && (i === 0 || i === 3)) continue; L(...S[i], ...S[j], c); } };
    umr(A, 1); umr(B, 1); n5(A);
    if (rec <= 0) { n5(B); return null; }
    const zi0 = hi ? z0 + t : z0 + tv * hz / RH, zi1 = z0 + z1 - zi0, yi = z => yw + RH * (1 - Math.abs(z - zm) / hz) - tv, yb = hi ? y0 + tb : y0;
    const I = x => [[x, yb, zi0], [x, yi(zi0), zi0], [x, yw + RH - tv, zm], [x, yi(zi1), zi1], [x, yb, zi1]], V = I(x1), H = I(x1 - rec);
    for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; Q(B[i], B[j], V[j], V[i]); Q(V[i], V[j], H[j], H[i], i === 4 ? OB : SW); if (hi || (i !== 0 && i !== 4)) L(...V[i], ...H[i], .7); }
    umr(V, 1);
    const l = Z.licht, gl = licht(l * .96); n5(H, gl); const hw = .95 * (1 - .92 * l); umr(H, hw);
    const xg = x1 - rec + .03; for (const f of [.33, .67]) { const z = mix(zi0, zi1, f); L(xg, yb, z, xg, yi(z), z, hw * .8); } if (hi) L(xg, yi(zi0), zi0, xg, yi(zi0), zi1, hw * .8);
    return { zi0, zi1, yb, yi };
  }

  /* ---------- Innen: Erdgeschoß, wenn das Haus offen ist ---------- */
  function innen(x0, x1, z0, z1, wh) {
    const t = .38, a = x0 + t, b = x1 - t, c = z0 + t, d = z1 - t, W = b - a, D = d - c, y = .05, xa = a + W * .42, zb = c + D * .5, xc = a + W * .21;
    Q([a, y, c], [b, y, c], [b, y, d], [a, y, d]);
    const sr = (u0, u1, v0, v1) => { const g = .42, n = Math.floor((v1 - v0 - .6) / g); for (let i = 0; i <= n; i++) { const v = v0 + .3 + i * g; L(u0 + .35, y + .02, v, u1 - .35, y + .02, v, .95, true); if (i < n) { const u = i % 2 ? u0 + .35 : u1 - .35; L(u, y + .02, v, u, y + .02, v + g, .95, true); } } };
    teil(Z.heiz, () => { sr(xa + .1, b, c, d); sr(a, xa - .1, zb + .1, d); sr(a, xc - .1, c, zb - .1); sr(xc + .1, xa - .1, c, zb - .1); });
    teil(Z.moebel, () => { for (let v = c + .5; v < d; v += .5) L(a, y + .01, v, b, y + .01, v, .33); });
    teil(Z.innen, () => { const w = (p0, p1, q0, q1) => box(p0, p1, y, wh - .03, q0, q1); w(xa - .08, xa + .08, c, c + D * .74); w(a, xa - 1.15, zb - .08, zb + .08); w(xc - .08, xc + .08, c, zb - 1); });
    teil(Z.moebel, () => {
      const K1 = xa + .5; box(K1, K1 + W * .3, y, y + .92, c + .02, c + .65); box(K1 + .3, K1 + .3 + W * .2, y, y + .92, c + 1.75, c + 2.6);
      const tx = b - 2.9, tz = c + 1.9; box(tx, tx + 2.2, y + .7, y + .78, tz - .5, tz + .5); for (const u of [tx + .12, tx + 2.08]) for (const v of [tz - .4, tz + .4]) L(u, y, v, u, y + .7, v, .8);
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const u = tx + .4 + i * .7, v = tz + s * .82; box(u - .2, u + .2, y, y + .46, v - .2, v + .2, .8); L(u - .2, y + .46, v + s * .2, u - .2, y + .86, v + s * .2, .8); L(u + .2, y + .46, v + s * .2, u + .2, y + .86, v + s * .2, .8); L(u - .2, y + .86, v + s * .2, u + .2, y + .86, v + s * .2, .8); }
      const sx = mix(xa, b, .52), sz = d - .9; box(sx - 1.5, sx + 1.5, y, y + .42, sz - .5, sz + .45); box(sx - 1.5, sx + 1.5, y, y + .8, sz + .25, sz + .5); box(sx - 1.5, sx - .7, y, y + .42, sz - 1.4, sz - .5); box(sx + .1, sx + 1.1, y, y + .34, sz - 1.7, sz - 1.1, .8);
      box(a + .5, a + 2.5, y, y + .5, zb + .75, zb + 2.5); box(a + .52, a + .98, y + .5, y + .62, zb + .85, zb + 1.55, .8); box(a + .52, a + .98, y + .5, y + .62, zb + 1.7, zb + 2.4, .8);
      box(a + .1, a + .95, y, y + .55, c + .15, c + 1.95); box(a + .22, a + .83, y + .54, y + .56, c + .28, c + 1.82, .7);
      box(xa - 1.9, xa - .3, y + .7, y + .76, c + .1, c + .8); box(xa - 1.3, xa - .9, y, y + .46, c + 1.05, c + 1.45, .8);
      const lampe = (u, v) => { const s = .26, h = y + 1.55; Q([u - s, h, v - s], [u + s, h, v - s], [u + s, h, v + s], [u - s, h, v + s], licht(.96)); L(u, h, v, u, h + .9, v, .9, true); for (const [p, q, r, o] of [[-s, -s, s, -s], [s, -s, s, s], [s, s, -s, s], [-s, s, -s, -s]]) L(u + p, h, v + q, u + r, h, v + o, 1, true); };
      lampe(tx + .6, tz); lampe(tx + 1.6, tz); lampe(sx, sz - .9); lampe(a + 1.5, zb + 1.6);
    });
  }

  /* ---------- Die fünf Häuser ---------- */
  const PLAN = {
    bold: { L: 12.6, D: 8.6, H: 3, top: 6.4, m2: 174, vorn: 1.2, rechts: 1.9 }, calm: { L: 17, D: 8.6, H: 2.8, top: 6.9, m2: 136, vorn: 0, rechts: 0 },
    light: { L: 14.6, D: 8.8, H: 3, top: 6.6, m2: 171, vorn: 2, rechts: 1.2 }, free: { L: 13, D: 9, H: 3, top: 8.9, m2: 219, vorn: 0, rechts: 2 }, eigen: { L: 11.4, D: 9, H: 3, top: 8.4, m2: 150, vorn: 0, rechts: 0 }
  };
  const mass = (key = Z.key, m2 = Z.m2) => { const p = PLAN[key], s = Math.sqrt(m2 / p.m2); return { ...p, s, L: p.L * s, D: p.D * s }; };
  const OBEN = {
    bold(x0, x1, z0, z1, H) { const u0 = x0 + .7, u1 = x1 + 1.9, o = loggia(u0, u1, H, H + 3.4, z0, z1 + 1.2, [.5, .5, .5, .55], 1.9), W = o.b - o.a;
      for (const [p, q, n] of [[.05, .24, 2], [.36, .62, 3], [.76, .95, 2]]) fenster('z', o.zi, o.a + W * p, o.a + W * q, o.c + .02, o.d - .12, n);
      L(o.a, o.c + .95, z1 + 1.05, o.b, o.c + .95, z1 + 1.05, .6); for (let i = 1; i < 3; i++) { L(u1, H, mix(z0, z1 + 1.2, i / 3), u1, H + 3.4, mix(z0, z1 + 1.2, i / 3), .4); L(mix(u0, u1, i / 3), H, z0, mix(u0, u1, i / 3), H + 3.4, z0, .4); } },
    calm(x0, x1, z0, z1, H) { giebel(x0, x1, H, H, 4.1, z0, z1, 2.2, .42); for (const s of [-1, 1]) for (let i = 1; i < 26; i++) { const x = mix(x0, x1, i / 26); L(x, H, s < 0 ? z0 : z1, x, H + 4.1, (z0 + z1) / 2, .3); } },
    light(x0, x1, z0, z1, H) {
      const a = x0 - .9, b = x1 + 1.2, d = z1 + 2, e = H + .34; box(a, b, H, e, z0 - .4, d);
      const u0 = x0 + 2.6, u1 = x1 - 2.6, v0 = z0 + .3, v1 = z1 - 1.5, h = e + 2.7, W = u1 - u0; box(u0, u1, e, h, v0, v1); bretter('z', v1, u0, u1, e, h); bretter('x', u1, v0, v1, e, h);
      for (const [p, q] of [[.06, .28], [.42, .6], [.76, .94]]) fenster('z', v1, u0 + W * p, u0 + W * q, e + .05, h - .25, 2); fenster('x', u1, mix(v0, v1, .3), mix(v0, v1, .75), e + .05, h - .25, 2);
      box(u0 - 1, u1 + 1, h, h + .28, v0 - .5, v1 + 1.2);
      const g = e + 1, i = .25; L(a + i, g, d - i, b - i, g, d - i, .6); L(b - i, g, d - i, b - i, g, z0, .6); L(a + i, g, d - i, a + i, g, z0, .6); for (let k = 0; k <= 8; k++) { const x = mix(a + i, b - i, k / 8); L(x, e, d - i, x, g, d - i, .6); } for (let k = 1; k <= 4; k++) { const z = mix(d - i, z0, k / 4); L(b - i, e, z, b - i, g, z, .6); L(a + i, e, z, a + i, g, z, .6); }
    },
    free(x0, x1, z0, z1, H) { const a = x0 - .1, b = x1 + 2, w = H + 1.9, g = giebel(a, b, H, w, 4, z0, z1, 2.3, .42, .4); for (const z of [z0, z1]) bretter('z', z, a, b, H, w); for (let i = 1; i < 22; i++) for (const z of [z0, z1]) L(mix(a, b, i / 22), w, z, mix(a, b, i / 22), w + 4, (z0 + z1) / 2, .26);
      L(b - .15, g.yb + 1, g.zi0, b - .15, g.yb + 1, g.zi1, .7); fenster('z', z1, mix(a, b, .2), mix(a, b, .26), H + .4, w - .2, 1); fenster('z', z1, mix(a, b, .34), mix(a, b, .4), H + .4, w - .2, 1); },
    eigen(x0, x1, z0, z1, H) { const w = H + 2.6; giebel(x0, x1, H, w, 2.8, z0, z1); for (const z of [z0, z1]) bretter('z', z, x0, x1, H, w); bretter('x', x1, z0, z1, H, z => w + 2.8 * (1 - Math.abs(z - (z0 + z1) / 2) / ((z1 - z0) / 2)));
      const W = x1 - x0, D = z1 - z0; for (const p of [.1, .42, .72]) fenster('z', z1, x0 + W * p, x0 + W * (p + .17), H + .6, w - .4, 2); fenster('x', x1, z0 + D * .16, z0 + D * .4, H + .6, w - .4, 2); fenster('x', x1, z0 + D * .6, z0 + D * .84, H + .6, w - .4, 2); }
  };
  const UNTEN = {
    bold: { z: [[.05, .22, 2], [.33, .62, 3], [.72, .95, 2]], x: [[.3, .75, 2]], hinten: [[.2, .4, 2], [.6, .8, 2]] },
    calm: { z: [[.08, .2, 2], [.3, .42, 2], [.54, .78, 3]], x: [], hinten: [[.2, .3, 1], [.5, .6, 1]] },
    light: { z: [[.04, .3, 3], [.5, .72, 2], [.82, .93, 1]], x: [[.35, .8, 2]], hinten: [[.2, .4, 2]] },
    free: { z: [[.06, .12, 1], [.2, .26, 1], [.4, .62, 3], [.72, .92, 3]], x: [[.12, .42, 2], [.56, .9, 3]], hinten: [[.3, .5, 2]] },
    eigen: { z: [[.08, .27, 2], [.4, .72, 3]], x: [[.14, .42, 2], [.6, .86, 2]], hinten: [[.2, .4, 2]] }
  };

  const rand = q => [8.2, mix(4.6, 6.6, q.sauna), 4.2, mix(5, 8, Math.max(q.pool, q.sauna * .3))];

  function zeichne() {
    nl = nf = 0;
    const M = mass(), key = Z.key, x0 = -M.L / 2, x1 = M.L / 2, z0 = -M.D / 2, z1 = M.D / 2, H = M.H, wh = mix(H, 1.15, Z.offen), U = UNTEN[key], hub = Z.offen * Z.hub;
    teil(Z.keller * Z.haus, () => { ab = true; box(x0, x1, -2.8, -.3, z0, z1, .62); L(x0, -2.8, z1, x1, -2.8, z1, .62); for (let i = 1; i < 9; i++) L(mix(x0, x1, i / 9), -.3, z1 + .01, mix(x0, x1, i / 9) - .9, -2.8, z1 + .01, .28); });
    teil(Z.haus, () => {
      box(x0 - .25, x1 + .25, -.28, 0, z0 - .25, z1 + .25, .8);
      const xr = key === 'calm' ? x1 - 2.2 : x1, hz = M.D / 2, tf = .42 / Math.cos(Math.atan2(4.1, hz)) * hz / 4.1;
      ring(x0, xr, 0, wh, z0, z1, .38);
      const W = xr - x0, D = z1 - z0, ho = H - .35;
      U.z.forEach(([p, q, n]) => fenster('z', z1, x0 + W * p, x0 + W * q, .06, ho, n, wh)); U.x.forEach(([p, q, n]) => fenster('x', xr, z0 + D * p, z0 + D * q, .06, ho, n, wh));
      U.hinten.forEach(([p, q, n]) => fenster('z', z0, x0 + W * p, x0 + W * q, .9, ho, n, wh, -1));
      if (key === 'calm') { box(xr, x1, 0, wh, z0, z0 + tf); box(xr, x1, 0, wh, z1 - tf, z1); fenster('x', xr, z0 + tf, z1 - tf, .06, H, 3, wh); }
      if (key === 'free') { lagen('z', z1, x0, x1, 0, wh); lagen('x', x1, z0, z1, 0, wh); } else if (key !== 'light') { bretter('z', z1, x0, xr, 0, wh); if (key !== 'calm') bretter('x', x1, z0, z1, 0, wh); } else { lagen('z', z1, x0 + W * .3, x0 + W * .5, 0, wh); lagen('x', x1, z0, z1, 0, wh); box(x1 + .55, x1 + .95, 0, H * 1, z1 + .9, z1 + 1.6, 1 - Z.offen * .6); }
    });
    if (Z.offen > .02) { innen(x0, key === 'calm' ? x1 - 2.2 : x1, z0, z1, wh); teil(cl((Z.offen - .5) * 2) * Z.haus, () => { for (const x of [x0, x1]) for (const z of [z0, z1]) strich(x, wh, z, x, H + hub, z, .5); }); }
    teil(Z.haus, () => OBEN[key](x0, x1, z0, z1, H), hub);

    const va = z1 + M.vorn;
    teil(Z.garage, () => { const a = x0 - 6.6, b = x0 - .3, d = z1 - .5, c = d - 6.2, h = 2.75; box(a, b, 0, h, c, d); box(a - .25, b, h, h + .22, c - .25, d + .25); L(a + .5, 0, d + .02, a + .5, h - .35, d + .02); L(b - .5, 0, d + .02, b - .5, h - .35, d + .02); for (let i = 1; i <= 4; i++) L(a + .5, (h - .35) * i / 4, d + .02, b - .5, (h - .35) * i / 4, d + .02, i === 4 ? 1 : .6); bretter('x', a, c, d, 0, h); });
    teil(Z.pool, () => { const a = -3.2, b = 6.2, c = va + 2.6, d = c + 3.7, y = .02; Q([a - .5, y, c - .5], [b + .5, y, c - .5], [b + .5, y, d + .5], [a - .5, y, d + .5]); const r = (o, w, h = y) => { L(a - o, h, c - o, b + o, h, c - o, w); L(a - o, h, d + o, b + o, h, d + o, w); L(a - o, h, c - o, a - o, h, d + o, w); L(b + o, h, c - o, b + o, h, d + o, w); }; r(.5, .7); r(0, 1);
      for (let j = 1; j < 6; j++) { const v = mix(c, d, j / 6), n = 12; for (let i = 0; i < n; i++) if ((i + j * 2) % 5 < 3) { const u = mix(a + .3, b - .3, i / n), w = mix(a + .3, b - .3, (i + 1) / n); L(u, y, v + .07 * Math.sin(i * 2.1 + j), w, y, v + .07 * Math.sin((i + 1) * 2.1 + j), .5); } } });
    teil(Z.sauna, () => { const a = x1 + M.rechts + 1.9, b = a + 3.1, d = va + 2.2, c = d - 2.7; box(a, b, 0, 2.4, c, d); box(a - .2, b + .2, 2.4, 2.58, c - .2, d + .5); fenster('z', d, a + .25, b - 1.1, .1, 2.15, 2); bretter('x', b, c, d, 0, 2.4, .42); L(b - .85, 0, d + .02, b - .85, 2.1, d + .02); L(b - .2, 0, d + .02, b - .2, 2.1, d + .02); L(b - .85, 2.1, d + .02, b - .2, 2.1, d + .02); });
    teil(Z.mass, () => { const v = va + 1.5, u = x1 + M.rechts + 1.5, k = .35; L(x0, 0, v, x1, 0, v, 1, true); for (const x of [x0, x1]) { L(x - k, 0, v + k, x + k, 0, v - k, 1, true); L(x, 0, v - .8, x, 0, v + .5, .7, true); } L(u, 0, z1, u, 0, z0, 1, true); for (const z of [z0, z1]) { L(u - k, 0, z + k, u + k, 0, z - k, 1, true); L(u - .8, 0, z, u + .5, 0, z, .7, true); } });

    const [r0, r1, r2, r3] = rand(Z), g0 = x0 - r0, g1 = x1 + M.rechts + r1, h0 = z0 - r2, h1 = va + r3;
    teil(Z.grund, () => {
      L(g0, 0, h1, g1, 0, h1); L(g1, 0, h1, g1, 0, h0); L(g1, 0, h0, g0, 0, h0); L(g0, 0, h0, g0, 0, h1);
      const w0 = x0 - 6, w1 = x0 - .9; L(w0, 0, z1 + .2, w0, 0, h1, .6); L(w1, 0, z1 + .2, w1, 0, h1, .6); for (let z = z1 + 1.4; z < h1; z += 1.2) L(w0, 0, z, w1, 0, z, .32);
      const baum = (x, z, h, r) => { L(x, 0, z, x, h * .55, z, .9); for (const q of [0, 1, 2]) { const an = q * Math.PI / 3; let pr; for (let i = 0; i <= 18; i++) { const w = i / 18 * Math.PI * 2, s = Math.sin(w) * r, p = [x + s * Math.cos(an), h * .62 - Math.cos(w) * h * .38, z + s * Math.sin(an)]; if (pr) L(...pr, ...p, .5); pr = p; } } };
      baum(g1 - 2, h0 + 2, 8.2, 1.9); baum(g1 - 4.6, h0 + 1.2, 6.4, 1.5); baum(g0 + 2.2, h0 + 2.4, 7.2, 1.7); baum(g0 + 5, h0 + 1.6, 5.2, 1.3);
    });
    teil(Z.gesucht, () => {
      strich(g0, 0, h1, g1, 0, h1, .8, false, .5); strich(g1, 0, h1, g1, 0, h0, .8, false, .5); strich(g1, 0, h0, g0, 0, h0, .8, false, .5); strich(g0, 0, h0, g0, 0, h1, .8, false, .5);
      for (const x of [g0, g1]) for (const z of [h0, h1]) { L(x, 0, z, x, 2.2, z, 1, true); L(x, 2.2, z, x + 1.1, 1.85, z, 1, true); L(x + 1.1, 1.85, z, x, 1.5, z, 1, true); }
    });
    /* noch kein Grundstück: das Haus schwebt über einer gestrichelten Fläche */
    teil(Z.schweben, () => { const y = -2.4 - 1.9 * Z.keller, a = x0 - .6, b = x1 + M.rechts + .4, c = z0 - .6, d = va + .6; strich(a, y, d, b, y, d, .75); strich(b, y, d, b, y, c, .75); strich(b, y, c, a, y, c, .75); strich(a, y, c, a, y, d, .75); });
    lg.instanceCount = nl; fg.setDrawRange(0, nf); lp.needsUpdate = lc.needsUpdate = fp.needsUpdate = fc.needsUpdate = true;
  }

  /* ---------- Werte und ihre Bewegung ---------- */
  const Z = { key: 'bold', m2: 174, haus: 0, offen: 0, hub: 6.2, innen: 0, heiz: 0, moebel: 0, licht: 0, garage: 0, pool: 0, sauna: 0, keller: 0, mass: 0, grund: 0, gesucht: 0, schweben: 0, az: .62, el: .3 };
  const ZIEL = { ...Z }, tw = {}; let schmutz = true, uhr = 0;
  function zu(w, ms = 900, warte = 0) {
    for (const k in w) { ZIEL[k] = w[k]; if (ruhig || ms <= 0) { Z[k] = w[k]; delete tw[k]; } else if (Math.abs(Z[k] - w[k]) < 1e-5) delete tw[k]; else tw[k] = { a: Z[k], b: w[k], t: uhr + warte / 1000, d: ms / 1000, lin: ['haus', 'garage', 'pool', 'sauna', 'keller', 'mass', 'grund', 'gesucht', 'schweben', 'innen', 'heiz', 'moebel'].includes(k) }; }
    schmutz = true; los();
  }
  let folge = 0;
  async function haus(key, m2, ms = 1500) {
    const f = ++folge; if (key === Z.key && ZIEL.haus === 1) { zu({ m2 }, 500); return; }
    if (Z.haus > .02) { zu({ haus: 0 }, 420); if (!ruhig) await new Promise(r => setTimeout(r, 430)); if (f !== folge) return; }
    Z.key = ZIEL.key = key; Z.m2 = ZIEL.m2 = m2; delete tw.m2; zu({ haus: 1 }, ms);
  }

  /* ---------- Kamera: passt sich dem an, was gezeichnet ist ---------- */
  const C = { x: 0, y: 2, z: 0, p: 0 }, F = { x: 0, y: 0, w: 1, h: 1 }; let B = 1, Hh = 1, zug = 0, zugZ = 0, sofort = true;
  function passt(az, el) {
    const M = mass(ZIEL.key, ZIEL.m2), z = ZIEL, pk = [], q = (x0, x1, y0, y1, z0, z1) => { for (const x of [x0, x1]) for (const y of [y0, y1]) for (const v of [z0, z1]) pk.push([x, y, v]); };
    const x1 = M.L / 2, d = M.D / 2, va = d + M.vorn;
    q(-x1, x1, z.keller ? -2.8 : -.3, M.H, -d, d); q(-x1, x1 + M.rechts, 0, M.H + (M.top - M.H) * .75 + z.offen * z.hub, -d, va); q(-x1, x1 + M.rechts, 0, M.top + z.offen * z.hub, -.2, .2);
    if (z.schweben) q(-x1 - .6, x1 + M.rechts + .4, -2.6 - 1.9 * z.keller, 0, -d - .6, va + .6);
    if (z.mass) q(-x1, x1 + M.rechts + 2, 0, 0, -d, va + 2); if (z.garage) q(-x1 - 6.8, 0, 0, 2.9, 0, d); if (z.pool) q(-3.7, 6.7, 0, 0, 0, va + 6.8); if (z.sauna) q(0, x1 + M.rechts + 5.2, 0, 2.6, 0, va + 2.7);
    if (z.grund || z.gesucht) { const g = rand(z); q(-x1 - g[0], x1 + M.rechts + g[1], 0, 0, -d - g[2], va + g[3]); q(x1 + M.rechts + g[1] - 2, x1 + M.rechts + g[1] - 2, 0, 8, -d - g[2] + 2, -d - g[2] + 2); }
    const r = [Math.cos(az), 0, -Math.sin(az)], u = [-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az)]; let a = 1e9, b = -1e9, c = 1e9, e = -1e9;
    pk.forEach(p => { const s = p[0] * r[0] + p[2] * r[2], t = p[0] * u[0] + p[1] * u[1] + p[2] * u[2]; a = Math.min(a, s); b = Math.max(b, s); c = Math.min(c, t); e = Math.max(e, t); });
    const m = (a + b) / 2, n = (c + e) / 2; return { x: r[0] * m + u[0] * n, y: u[1] * n, z: r[2] * m + u[2] * n, p: Math.min(F.w / (b - a), F.h / (e - c)) * .89 };
  }
  let an = false, sichtbar = true, letzte = 0;
  function bild(t) {
    if (!an) return; const dt = Math.min(.05, (t - letzte) / 1000 || .016); letzte = t; uhr += dt;
    let lauf = false;
    for (const k in tw) { const w = tw[k], f = cl((uhr - w.t) / w.d); Z[k] = mix(w.a, w.b, w.lin ? f : eio(f)); lauf = true; if (f >= 1) delete tw[k]; }
    if (lauf || schmutz) { zeichne(); schmutz = false; }
    zug += (zugZ - zug) * (1 - Math.exp(-dt * 9));
    const wiege = ruhig ? 0 : .16 * Math.sin(uhr * .32), az = Z.az + zug + wiege, ziel = passt(Z.az + zug, ZIEL.el), k = sofort || ruhig ? 1 : 1 - Math.exp(-dt * 3.6); sofort = false;
    for (const q of ['x', 'y', 'z', 'p']) C[q] += (ziel[q] - C[q]) * k;
    welt.position.y = ruhig ? 0 : Z.schweben * .3 * Math.sin(uhr * 1.1);
    const dist = Hh / C.p / 2 / Math.tan(cam.fov * Math.PI / 360);
    cam.position.set(C.x + Math.sin(az) * Math.cos(Z.el) * dist, C.y + Math.sin(Z.el) * dist, C.z + Math.cos(az) * Math.cos(Z.el) * dist); cam.lookAt(C.x, C.y, C.z);
    cam.near = Math.max(1, dist - 60); cam.far = dist + 70; cam.setViewOffset(B, Hh, B / 2 - (F.x + F.w / 2), Hh / 2 - (F.y + F.h / 2), B, Hh);
    R.render(scene, cam);
    if (sichtbar && (!ruhig || lauf || Math.abs(zugZ - zug) > .001)) requestAnimationFrame(bild); else an = false;
  }
  function los() { if (!an && sichtbar) { an = true; letzte = performance.now(); requestAnimationFrame(bild); } }
  function mess() { B = host.clientWidth || 1; Hh = host.clientHeight || 1; R.setSize(B, Hh, false); lm.resolution.set(B, Hh); cam.aspect = B / Hh; cam.updateProjectionMatrix(); los(); }
  new ResizeObserver(mess).observe(host);
  new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; los(); }).observe(host);

  /* Ziehen dreht das Haus */
  let px = null; const el = R.domElement;
  el.addEventListener('pointerdown', e => { px = e.clientX; el.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (px === null) return; zugZ -= (e.clientX - px) * .008; px = e.clientX; los(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { px = null; el.style.cursor = 'grab'; });

  mess();
  return { Z, ZIEL, zu, haus, gerade() { zugZ = 0; los(); }, rahmen(x, y, w, h, jetzt) { Object.assign(F, { x, y, w: Math.max(40, w), h: Math.max(40, h) }); if (jetzt) sofort = true; los(); } };
}
