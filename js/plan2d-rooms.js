/* Räume eines Grundrisses für die 2D Zeichnung (tools/plan2d.mjs) und die Liste daneben (js/free-fokus.js), damit beide
   dieselbe Nummer und dieselbe Fläche zeigen. Fläche wie in js/grundriss.js: Summe der Rechtecke (Innenmaß), gezeigt als „ca.“. */
export function planRooms(F) {
  const out = [];
  F.floors.forEach(fl => fl.rooms.forEach(r => {
    if (!r.n) return;
    const area = r.r ? r.r.reduce((s, q) => s + (q[2] - q[0]) * (q[3] - q[1]), 0) / (F.K * F.K) : 0;
    out.push({ floor: fl.key, n: r.n, list: r.list || r.n, part: !!r.part, out: !!r.out, area, at: r.at, r: r.r || [] });
  }));
  let i = 0;
  out.forEach(r => { if (!r.part) r.i = ++i; });
  return out;
}
export const fmtM2 = a => 'ca. ' + Math.round(a) + ' m²';
export const fmtM = v => v.toFixed(2).replace('.', ',');
