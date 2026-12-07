/* Entwurf 2, Runde 7 (Paul, 2026-12-07): „Hausbau ist komplex. Wir nehmen dir das ab.“ als Explosionszeichnung wie im Film der
   Services Seite, die sich beim Scrollen dreht. Das Haus kommt aus js/svc-film3d.js (buildScene), hier nur die Ebenen
   Planung (Grundstück und gelber Plan), Projektsteuerung (Bodenplatte), Holzbau (Haus), Innenarchitektur (Innen), Außenanlagen
   und der Projektmanager (gelbe Linie durch alle Ebenen, oben der Schlüssel).
   Ablauf (p = Fortschritt der Laufstrecke 0 … 1, a = Hereinkommen der Sektion 0 … 1):
   Haus fertig auf dem Grundstück → die Ebenen heben auseinander, die Kamera geht mit zurück, die Schilder kommen von unten nach oben →
   die gelbe Linie wächst durch alle Ebenen, oben der Schlüssel. Die Drehung hängt nur am Scrollen.
   Gezeichnet wird nur, wenn sich p, a oder die Größe ändern (kein Dauerlauf). */
import * as T from 'three';
import { buildScene } from './svc-film3d.js';
import { mergeGeometries } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/BufferGeometryUtils.js';

const cl = t => Math.max(0, Math.min(1, t));
const eio = t => (t = cl(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = t => 1 - Math.pow(1 - cl(t), 3);

const LUFT = 3.6;                       // Luft zwischen zwei Ebenen in Metern (der Film hebt jede Ebene gleich weit, 11,5 m; hier enger, damit das Haus größer wird)
const HC = new T.Vector3(-1.8, 0, 1.3); // Mitte des Hauses, um sie dreht sich alles
const LAGEN = [
  { units: ['grund', 'plan'] },
  { units: ['fund'] },
  { units: ['huelle'] },
  { units: ['innen'] },
  { units: ['terrasse', 'carport', 'pool', 'sauna', 'garten'] },
];
/* Zeitplan auf p */
const EXP = [.05, .5];                  // Ebenen heben auseinander
const LAB = i => [.12 + i * .075, .2 + i * .075]; // Schild i erscheint
const PMT = [.5, .7];                   // gelbe Linie wächst, Schlüssel kommt

/* Aufbau in Schritten (Monitor 2026-12-07: ein Block von gut 300 ms auf einem 4x langsameren Telefon): zwischen den Schritten
   bekommt der Browser das Bild zurück, am Ende werden die Shader im Hintergrund übersetzt, damit das erste Bild nicht stockt. */
export async function createHaus(opts = {}) {
  const pause = () => new Promise(r => setTimeout(r, 0)), mk = k => { if (opts.mess) opts.mess(k); };
  const phone = Math.min(innerWidth, innerHeight) < 600;
  const R = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 2 : 1.75));
  R.outputColorSpace = T.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.setClearColor(0x000000, 1);
  R.domElement.style.cssText = 'display:block;width:100%;height:100%';
  R.domElement.setAttribute('aria-hidden', 'true');

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1, .5, 2000);
  const S = buildScene(T);
  S.pivot.position.copy(HC); S.root.position.copy(HC).multiplyScalar(-1);
  scene.add(S.pivot);
  mk('szene'); await pause();

  /* nur die Ebenen und der Projektmanager bleiben */
  const KEEP = new Set(['pm']); LAGEN.forEach(l => l.units.forEach(n => KEEP.add(n)));
  [...S.root.children].forEach(c => { if (!KEEP.has(c.name)) S.root.remove(c); });
  if (S.check) S.check.visible = false;
  S.thread.visible = false;
  /* Straße vor dem Grundstück weg (zu breit für die Bühne) */
  S.U.grund.traverse(o => { if ((o.isMesh || o.isLineSegments) && o.geometry) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (b.max.x - b.min.x > 40) o.visible = false; } });
  const setOp = (g, o) => { g.userData.mats.forEach(m => { const v = m.userData.base * o; m.opacity = v; const tr = v < .999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.depthWrite = v > .55; }); };
  S.units.forEach(u => setOp(u, 1));
  /* Lampen im Innenraum (im Film nur abends an) und Messpunkte aus: jede Lampe kostet sonst in jedem Material Rechenzeit */
  S.units.forEach(u => u.traverse(o => { if (o.isLight || o.isPoints) o.visible = false; }));
  /* Plan: nur die gelbe Fläche und die Zonen, ohne Drahtkörper der Baumassen (stehen sonst in die Ebene darüber) */
  S.zones.forEach(z => z.children.forEach(c => { if (c.isLineSegments || c.isLine) c.visible = false; }));
  S.zones.forEach(z => setOp(z, 1));
  setOp(S.pm, 1);

  mk('ebenen'); await pause();
  /* Licht wie im Film */
  { const pg = new T.PMREMGenerator(R), es = new T.Scene(), sg = new T.SphereGeometry(50, 48, 24), col = [], p = sg.attributes.position, c = new T.Color();
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; if (y > .05) c.setRGB(.55 + .35 * y, .6 + .33 * y, .66 + .3 * y); else if (y > -.08) c.setRGB(.42, .45, .48); else c.setRGB(.05, .05, .05); col.push(c.r, c.g, c.b); }
    sg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); es.add(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const env = pg.fromScene(es, .02).texture; scene.traverse(o => { if (o.material && o.material.userData && o.material.userData.glass) { o.material.envMap = env; o.material.envMapIntensity = 1.5; } }); pg.dispose(); }
  const hemi = new T.HemisphereLight(0xffffff, 0x2a2a2a, 1.7); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 2.3); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 44, bottom: -44, near: 1, far: 240 });
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04;
  scene.add(sun, sun.target);
  const fill = new T.DirectionalLight(0xffffff, .9); fill.position.set(34, 18, 30); scene.add(fill);
  const rim = new T.DirectionalLight(0xffffff, .5); rim.position.set(20, 10, -34); scene.add(rim);

  mk('licht'); await pause();
  /* Umriss jeder Ebene (nur sichtbare Teile), in Root-Koordinaten bei y = 0 */
  S.pivot.updateMatrixWorld(true);
  const sichtbarKette = o => { for (let x = o; x && x !== S.root; x = x.parent) if (!x.visible) return false; return true; };
  const umriss = names => { const b = new T.Box3(), t = new T.Box3();
    names.forEach(n => S.U[n].traverse(o => { if (!o.geometry || !o.isMesh || !sichtbarKette(o)) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); b.union(t); }));
    return b; };
  const BOX = LAGEN.map(l => umriss(l.units));

  /* Für Handys: jede Ebene bewegt sich nur als Ganzes, also ihre Teile je Material zu einem Körper verschmelzen
     (aus gut 800 Zeichenaufrufen je Bild werden wenige Dutzend). Die alten Teile bleiben im Baum, werden aber nicht mehr gezeichnet (Layer aus). */
  const verschmelze = u => {
    u.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(u.matrixWorld).invert(), m4 = new T.Matrix4(), mesh = new Map(), lin = new Map();
    /* gleich aussehende Materialien zählen als eines (der Film legt für fast jedes Teil ein eigenes an) */
    const sig = m => [m.type, m.color && m.color.getHex(), m.roughness, m.metalness, m.emissive && m.emissive.getHex(), m.emissiveIntensity, m.map && m.map.uuid, m.envMap ? 1 : 0, m.opacity, m.transparent, m.side, m.depthWrite].join('|');
    const erst = new Map(), mat = m => { const k = sig(m); if (!erst.has(k)) erst.set(k, m); return erst.get(k); };
    /* Teile sammeln; Körper mit mehreren Materialien (je Seite eines) werden nach ihren Gruppen zerlegt */
    const teil = (map, m, o, start, count) => { if (!map.has(m)) map.set(m, []); map.get(m).push({ o, start, count }); };
    u.traverse(o => { if (o === u || !o.geometry || !sichtbarKette(o) || o.isInstancedMesh) return;
      if (o.isMesh) {
        if (Array.isArray(o.material)) { const g = o.geometry; if (!g.groups.length) return; g.groups.forEach(gr => { const m = o.material[gr.materialIndex]; if (m) teil(mesh, mat(m), o, gr.start, gr.count); }); }
        else teil(mesh, mat(o.material), o, 0, Infinity);
      } else if (o.isLineSegments && !o.material.isLineDashedMaterial) teil(lin, mat(o.material), o, 0, Infinity); });
    const nimm = (attr, a, n) => { const k = attr.itemSize, src = attr.array; return new T.BufferAttribute(new Float32Array(Array.prototype.slice.call(src, a * k, (a + n) * k)), k); };
    const stueck = (t, nurPos) => { const o = t.o, gi = o.geometry, idx = gi.index; let g;
      if (idx) { /* Gruppen zählen Indizes: Dreiecke aus dem Indexbereich holen */
        const s0 = t.start, n = Math.min(t.count, idx.count - s0), ids = idx.array.slice(s0, s0 + n); g = new T.BufferGeometry(); g.setIndex(Array.from(ids));
        ['position', 'normal', 'uv'].forEach(k => { if (gi.attributes[k]) g.setAttribute(k, gi.attributes[k]); }); g = g.toNonIndexed(); }
      else { const n0 = gi.attributes.position.count, s0 = t.start, n = Math.min(t.count, n0 - s0); g = new T.BufferGeometry();
        ['position', 'normal', 'uv'].forEach(k => { if (gi.attributes[k]) g.setAttribute(k, s0 === 0 && n === n0 ? gi.attributes[k] : nimm(gi.attributes[k], s0, n)); }); }
      const out = new T.BufferGeometry(); out.setAttribute('position', g.attributes.position);
      if (!nurPos) { if (!g.attributes.normal) g.computeVertexNormals(); out.setAttribute('normal', g.attributes.normal);
        out.setAttribute('uv', g.attributes.uv || new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); }
      out.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld)); return out; };
    const bau = (liste, nurPos) => { try { return mergeGeometries(liste.map(t => stueck(t, nurPos)), false); } catch (er) { return null; } };
    const fertig = new Set();
    mesh.forEach((liste, m) => { const g = bau(liste, false); if (!g) return;
      const k = new T.Mesh(g, m); k.castShadow = liste.some(t => t.o.castShadow); k.receiveShadow = true; u.add(k); liste.forEach(t => fertig.add(t.o)); });
    lin.forEach((liste, m) => { const g = bau(liste, true); if (!g) return; u.add(new T.LineSegments(g, m)); liste.forEach(t => fertig.add(t.o)); });
    fertig.forEach(o => o.layers.disableAll());
  };
  for (const l of LAGEN) for (const n of l.units) { verschmelze(S.U[n]); await pause(); }
  mk('verschmolzen');
  /* Hub jeder Ebene, wenn ganz zerlegt: Oberkante der unteren plus Luft */
  const HUB = [0]; for (let i = 1; i < LAGEN.length; i++) HUB[i] = HUB[i - 1] + BOX[i - 1].max.y + LUFT - BOX[i].min.y;
  const TOP = HUB[LAGEN.length - 1] + BOX[LAGEN.length - 1].max.y;   // Oberkante der Außenanlagen (Bäume)
  const HAUS_TOP = Math.max(...BOX.map(b => b.max.y));             // Oberkante des fertigen Hauses

  /* Bühne: Bereich fürs Haus (Pixel) und Spalte der Schilder kommen von außen */
  let W = 1, H = 1, reg = { x0: 0, y0: 0, x1: 1, y1: 1 }, host = null, labs = [], lines = [], dots = [], colX = 0;
  const v = new T.Vector3(), q = new T.Vector3();
  const az = .72, el = .36;              // Blickrichtung der Kamera: vorne rechts, leicht von oben
  const dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  let dist = 120, last = '';

  function attach(stage) {
    host = stage;
    const gl = stage.querySelector('.gxs__gl'); if (gl && R.domElement.parentNode !== gl) gl.appendChild(R.domElement);
    labs = [].slice.call(stage.querySelectorAll('.gxs__lab > li'));
    const svg = stage.querySelector('.gxs__linien');
    lines = svg ? [].slice.call(svg.querySelectorAll('line')) : []; dots = svg ? [].slice.call(svg.querySelectorAll('circle')) : [];
    resize();
  }
  function resize() {
    if (!host) return;
    const r = host.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    R.setSize(W, H, false); cam.aspect = W / H;
    reg = opts.bereich ? opts.bereich(W, H, host) : { x0: W * .3, y0: H * .1, x1: W * .7, y1: H * .94 };
    colX = reg.col != null ? reg.col : reg.x1 + 16;
    last = '';
  }

  /* Punkte, die das Ganze umschließen: Zylinder um die Mitte, drehfest, damit die Kamera ruhig bleibt */
  const ZYL = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ZYL.push([Math.cos(a), Math.sin(a)]); }
  const ndc = (x, y, z) => { v.set(x, y, z).project(cam); return v; };

  function rahmen(bot, top, RAD, k) {
    const tgt = new T.Vector3(HC.x, (bot + top) / 2, HC.z);
    const x1 = reg.x1a != null ? reg.x1a + (reg.x1 - reg.x1a) * k : reg.x1;
    const rw = 2 * (x1 - reg.x0) / W, rh = 2 * (reg.y1 - reg.y0) / H;
    const cx = 2 * ((reg.x0 + x1) / 2) / W - 1, cy = 1 - 2 * ((reg.y0 + reg.y1) / 2) / H;
    let ox = 0, oy = 0;
    for (let it = 0; it < 4; it++) {
      cam.position.copy(dir).multiplyScalar(dist).add(tgt); cam.lookAt(tgt); cam.updateMatrixWorld();
      cam.updateProjectionMatrix();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const [zx, zz] of ZYL) for (const yy of [bot, top]) { ndc(HC.x + zx * RAD, yy, HC.z + zz * RAD); if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x; if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y; }
      const s = Math.max((x1 - x0) / rw, (y1 - y0) / rh);
      dist *= s;
      ox = cx - (x0 + x1) / 2; oy = cy - (y0 + y1) / 2;
    }
    cam.position.copy(dir).multiplyScalar(dist).add(tgt); cam.lookAt(tgt); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8] -= ox; cam.projectionMatrix.elements[9] -= oy;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    sun.target.position.copy(tgt); sun.position.copy(tgt).add(new T.Vector3(-26, 42, 20).normalize().multiplyScalar(110));
  }

  /* Ecken einer Ebene nach Drehung und Hub auf den Schirm: rechter Rand und Mitte (Pixel) */
  const ecken = (b, rot, hub) => { const c = Math.cos(rot), s = Math.sin(rot); let xr = -1e9, ys = 0, n = 0;
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
      const dx = x - HC.x, dz = z - HC.z; q.set(HC.x + dx * c + dz * s, y + hub, HC.z - dx * s + dz * c).project(cam);
      const px = (q.x * .5 + .5) * W, py = (-q.y * .5 + .5) * H; if (px > xr) xr = px; ys += py; n++; }
    return [xr, ys / n]; };

  function draw(p, a = 1) {
    if (!host) return;
    const key = p.toFixed(4) + '|' + a.toFixed(3) + '|' + W + 'x' + H;
    if (key === last) return; last = key;
    const k = eio((p - EXP[0]) / (EXP[1] - EXP[0])), pm = eio((p - PMT[0]) / (PMT[1] - PMT[0]));
    const rot = -.55 + (a - 1) * .55 + p * 3.3;
    S.pivot.rotation.y = rot;
    LAGEN.forEach((l, i) => l.units.forEach(n => { S.U[n].position.y = HUB[i] * k; }));
    /* Projektmanager: Linie vom Grundstück bis über die Außenanlagen, oben der Schlüssel */
    const hTop = (TOP + 2.4) * k;
    S.spine.visible = pm > .002; S.spine.scale.set(1, Math.max(.001, hTop * pm), 1);
    S.key.visible = pm > .01; S.key.scale.setScalar(Math.max(.001, eo((p - PMT[0] - .1) / .12)));
    S.key.position.set(.9, hTop + 1.8, 1.1); S.key.rotation.y = p * 7;
    const top = HAUS_TOP + (TOP - HAUS_TOP) * k + 5.2 * k * pm, bot = -1.6;
    rahmen(bot, top, 16.5 + ((reg.rad || 22.5) - 16.5) * k, k);
    R.render(scene, cam);

    /* Schilder mit Linie zum rechten Rand ihrer Ebene */
    labs.forEach((li, i) => {
      let xr, y, o;
      if (i < LAGEN.length) { [xr, y] = ecken(BOX[i], rot, HUB[i] * k); const t = LAB(i); o = eo((p - t[0]) / (t[1] - t[0])); }
      else { S.key.updateMatrixWorld(true); q.setFromMatrixPosition(S.key.matrixWorld).project(cam); xr = (q.x * .5 + .5) * W + 18; y = (-q.y * .5 + .5) * H; o = eo((p - PMT[1] + .04) / .08); }
      const lx0 = Math.min(xr + 10, colX - 24), lx1 = colX - 10;
      const tx = colX, ty = y;
      const ts = 'translate3d(' + tx.toFixed(1) + 'px,' + (ty + (1 - o) * 14).toFixed(1) + 'px,0)';
      if (li._t !== ts) { li.style.transform = ts; li._t = ts; }
      const os = o < .999 ? o.toFixed(3) : '1';
      if (li._o !== os) { li.style.opacity = os; li._o = os; }
      const L = lines[i], D = dots[i];
      if (L) { L.setAttribute('x1', lx0.toFixed(1)); L.setAttribute('x2', (lx0 + (lx1 - lx0) * o).toFixed(1)); L.setAttribute('y1', y.toFixed(1)); L.setAttribute('y2', y.toFixed(1)); L.style.opacity = o.toFixed(3); }
      if (D) { D.setAttribute('cx', lx0.toFixed(1)); D.setAttribute('cy', y.toFixed(1)); D.style.opacity = o.toFixed(3); }
    });
  }

  /* Shader übersetzen, solange das Haus noch nicht im Bild ist; nur wo der Browser das nebenher kann (KHR_parallel_shader_compile),
     sonst warnt three.js in der Konsole und das Vorwärmen unten übernimmt es */
  if (R.compileAsync && R.extensions.has('KHR_parallel_shader_compile')) { try { await R.compileAsync(scene, cam); } catch (er) { /* dann beim Vorwärmen */ } }
  mk('shader');
  /* Jede Ebene einmal unsichtbar zeichnen (1×1 Pixel, Kamera weit weg, alles im Bild): Körper, Texturen und Schatten-Shader
     kommen so Ebene für Ebene auf die Grafikkarte statt alle zusammen im ersten sichtbaren Bild. */
  { const teile = LAGEN.flatMap(l => l.units.map(n => S.U[n])).concat([S.pm]).filter(Boolean), sicht = teile.map(u => u.visible);
    R.setSize(1, 1, false); cam.aspect = 1; cam.position.copy(HC).addScaledVector(dir, 220); cam.lookAt(HC); cam.updateProjectionMatrix();
    for (const t of teile) { teile.forEach(u => { u.visible = u === t; }); R.render(scene, cam); await pause(); }
    teile.forEach((u, i) => { u.visible = sicht[i]; }); last = ''; }
  mk('vorgewaermt');
  return { attach, resize, draw, renderer: R, scene: S, cam, HUB, BOX, TOP };
}
