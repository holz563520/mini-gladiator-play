// WAS DIE DATEI TUT: Gelände der Globuskarte (Phase GK): Erdraster des Spiels (600 × 300 Zellen) als weiche Flächen, dazu Küste, Lagepunkte für Flüsse und Straßen, Orte.
// Kerne: nur im Helferkern (kern.js). erzeugen(seed) holt alles aus weltgen.js und orte.js; im Spiel (GK5) kommt dasselbe Raster fertig mit.
// GK0: Küste und Läufe noch mit dem Rauschen der Skizze. GK2 ersetzt landwert(), mitte() und die Läufe durch die echten Spielfunktionen (feinH, flussLinien, wegLinienFein).
// Herkunft: prototypes/weltkarte-reiche-skizze/maler.js, Punkt für Punkt gleich (tests/at3-gk0.cjs). Besitzer: GK2.
(root => {
'use strict';
const GK = root.GK, { GW, GH, N, um, kl, h2 } = GK, G = GK.gelaende = { W: null };

G.rau = (x, y, f, s) => {                                    // weiches Rauschen, läuft in x um die Welt
  const p = GW * f; x *= f; y *= f;
  let ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  ix = ((ix % p) + p) % p; const jx = ix + 1 === p ? 0 : ix + 1;
  const a = h2(ix, iy, s), b = h2(jx, iy, s), c = h2(ix, iy + 1, s), d = h2(jx, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v };
G.spline = (F, x, y) => {                                    // weiche Fläche über 3 × 3 Zellen
  const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy;
  const a0 = .5 * (1 - u) * (1 - u), a2 = .5 * u * u, a1 = 1 - a0 - a2, b0 = .5 * (1 - v) * (1 - v), b2 = .5 * v * v, b1 = 1 - b0 - b2;
  const xl = um(ix - 1), xm = um(ix), xr = um(ix + 1), y0 = kl(iy - 1, 0, GH - 1) * GW, y1 = kl(iy, 0, GH - 1) * GW, y2 = kl(iy + 1, 0, GH - 1) * GW;
  return b0 * (a0 * F[y0 + xl] + a1 * F[y0 + xm] + a2 * F[y0 + xr]) + b1 * (a0 * F[y1 + xl] + a1 * F[y1 + xm] + a2 * F[y1 + xr]) + b2 * (a0 * F[y2 + xl] + a1 * F[y2 + xm] + a2 * F[y2 + xr]) };
G.zelle = (x, y) => kl(Math.floor(y), 0, GH - 1) * GW + um(Math.floor(x));
G.landwert = (x, y) => G.spline(G.W.land, x, y) + ((G.rau(x, y, 1, 1) - .5) * .9 + (G.rau(x, y, 2, 2) - .5) * .6 + (G.rau(x, y, 4, 3) - .5) * .3);   // > 0 Land, < 0 Wasser
G.mitte = (x, y) => { const X = um(x); return [x + .5 + (h2(X, y, 61) - .5) * .56, y + .5 + (h2(X, y, 62) - .5) * .56] };                      // Lagepunkt einer Zelle (Fluss, Straße, Berg)
G.DX = [1, 0, -1, 0]; G.DY = [0, 1, 0, -1];

// erde = { roh: 7 Lagen zu je 180.000 Byte (Biom, Höhe / 40, Fluss, Fließrichtung, Straße, Ort und Seeweg, Klimazone), orte: [Name, Größe, Art, x, y, Zone, Kultur], ludus: [x, y] }
G.setze = (erde, farbeJeBiom) => {
  const t = i => erde.roh.subarray(i * N, (i + 1) * N), W = G.W = { bio: t(0), H: t(1), flu: t(2), dir: t(3), weg: t(4), ort: t(5), zon: t(6), orte: erde.orte };
  W.land = new Float32Array(N); W.tief = new Float32Array(N); W.C = new Float32Array(N * 3); W.HF = Float32Array.from(W.H, v => v / 255); W.zonLand = W.zon.slice();
  let da = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const b = W.bio[i], w = b < 2 || b === 11; W.land[i] = w ? -1 : 1; W.tief[i] = b === 0 ? 1 : b === 1 ? .35 : .12; if (!w) { W.C.set(farbeJeBiom[b] || farbeJeBiom[13], i * 3); da[i] = 1 } }
  for (let r = 0; r < 4; r++) {                              // Landfarben und Landzonen ein Stück unter das Wasser ziehen, damit die Küste keinen blauen Saum bekommt
    const neu = da.slice();
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const i = y * GW + x; if (da[i]) continue; let n = 0, z = 0; const a = [0, 0, 0];
      for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const Y = y + dy; if (Y < 0 || Y >= GH) continue; const j = Y * GW + um(x + dx); if (da[j]) { n++; z = W.zonLand[j]; for (let k = 0; k < 3; k++) a[k] += W.C[j * 3 + k] } }
      if (n) { for (let k = 0; k < 3; k++) W.C[i * 3 + k] = a[k] / n; W.zonLand[i] = z; neu[i] = 1 }
    }
    da = neu }
  W.anZelle = new Map(); W.orte.forEach((o, k) => W.anZelle.set(Math.floor(o[4]) * GW + Math.floor(o[3]), k)); return W };

// Alles aus dem Seed (rund 1 s in Node ohne Drossel). M = { G: weltgen, O: orte, ON: ortsnamen, SP: startplatz }. A = Ansicht der Erde, bleibt für die Reichsdaten im Kern.
G.erzeugen = (seed, M) => {
  const A = M.G.ansicht(M.G.erde(seed, 1).buffer), H = new Uint8Array(N), orte = []; for (let i = 0; i < N; i++) H[i] = A.E[i] <= 0 ? 0 : Math.min(255, A.E[i] / 40);
  for (let k = 0; k < A.kopf[0]; k++) { const r = M.O.roh(seed, A, k, M.ON), p = M.G.ortPunkt(seed, A, r.zelle % GW, (r.zelle / GW) | 0); orte.push([r.name, r.g, r.art, p[0] / GK.ZF, p[1] / GK.ZF, r.zonen[0] ? r.zonen[0][0] : -1, r.kultur]) }
  const roh = new Uint8Array(N * 7); [A.bio, H, A.flu, A.dir, A.weg, A.ort, A.zon].forEach((q, i) => roh.set(q, i * N));
  const p = M.SP ? M.SP.zufall(M.G, seed, A, GK.mix(seed), GK.mix(seed + 1)) : null; return { A, erde: { roh, orte, ludus: p ? [p.x / GK.ZF, p.y / GK.ZF] : null } } };
})(typeof self !== 'undefined' ? self : globalThis);
