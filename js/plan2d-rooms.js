/* Räume eines Grundrisses für die 2D Zeichnung (tools/plan2d.mjs) und die Liste daneben (js/free-fokus.js), damit beide
   dieselbe Nummer und dieselbe Fläche zeigen. Fläche: a aus der DIN 277 Liste der Architekten (NGF, 2026-12-07), sonst wie in
   js/grundriss.js die Summe der Rechtecke (Innenmaß), gezeigt als „ca.“. noArea (Garage) bekommt keine Fläche. */
export function planRooms(F) {
  const out = [];
  F.floors.forEach(fl => fl.rooms.forEach(r => {
    if (!r.n) return;
    const rect = r.r ? r.r.reduce((s, q) => s + (q[2] - q[0]) * (q[3] - q[1]), 0) / (F.K * F.K) : 0;
    out.push({ floor: fl.key, n: r.n, list: r.list || r.n, part: !!r.part, out: !!r.out, noArea: !!r.noArea, din: r.a != null,
      area: r.a != null ? r.a : rect, at: r.at, r: r.r || [] });
  }));
  let i = 0;
  out.forEach(r => { if (!r.part) r.i = ++i; });
  return out;
}
/* Wohnfläche nach DIN: Summe der Räume mit a, je Geschoß und gesamt */
export function planTotals(F) {
  const t = { all: 0 };
  planRooms(F).forEach(r => { if (r.din && !r.out && !r.noArea) { t[r.floor] = (t[r.floor] || 0) + r.area; t.all += r.area; } });
  return t;
}
export const fmtM = v => v.toFixed(2).replace('.', ',');
export const fmtM2 = (a, din) => din ? fmtM(a) + ' m²' : 'ca. ' + Math.round(a) + ' m²';
/* Fläche eines Raums aus planRooms: DIN genau, sonst „ca.“, ohne Fläche leer */
export const roomM2 = r => r.noArea ? '' : fmtM2(r.area, r.din);
