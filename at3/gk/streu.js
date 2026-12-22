// WAS DIE DATEI TUT: Streuung der Globuskarte (Phase GK): wo Bäume und Stempel stehen. Feste Punkte aus Lage und Seed, verschachtelt: Jede nähere Stufe ergänzt Punkte, sie verschiebt keine.
// skizze(K, sperren, fn) = Bäume der zweiten Skizze, für Zonen ohne eigene Streuung (noch nicht verschachtelt). punkte(K, zone, e, sperren, fn) = Einträge „streuung“ und „saum“ eines Bioms.
// sperren = [[x, y, Breite in Kartenpunkten]] rund um Orte und Wahrzeichen. Kerne: nur im Helferkern. Besitzer: GK2 (Mindestabstand über Zellgrenzen, echte Wege und Flüsse).
(root => {
'use strict';
const GK = root.GK, { GW, GH, um, kl, h2 } = GK, G = GK.gelaende, rau = G.rau, F = GK.streu = {};

const frei = (K, sperren, x, y) => { for (const e of sperren) if (Math.abs(e[0] - x) * K.Z < e[2] * .5 && Math.abs(e[1] - y) * K.Z < e[2] * .32) return false; return true };
const verbogen = (x, y) => G.zelle(x + (rau(x, y, 2, 11) - .5) * 1.7, y + (rau(x, y, 2, 12) - .5) * 1.7);       // Biomgrenzen laufen für Bäume wellig
F.zone = (x, y) => G.landwert(x, y) < 0 ? 0 : G.W.zonLand[verbogen(x, y)];

F.ABSTAND = [2.2, 2.4, 2.8, 3.9];                            // Rasterweite der Skizze in Kartenpunkten je Kachelstufe
F.skizze = (K, sperren, fn) => {
  const { st, Z, x0, y0, sp } = K, W = G.W, SK = GK.skizze, s0 = F.ABSTAND[st], dz = s0 / Z, ix0 = Math.floor((x0 - .5) / dz), ix1 = Math.ceil((x0 + sp + .5) / dz), iy0 = Math.max(0, Math.floor((y0 - .3) / dz)), iy1 = Math.min(GH / dz, Math.ceil((y0 + sp + .8) / dz)), P = Math.round(GW / dz);
  for (let v = iy0; v < iy1; v++) for (let u = ix0; u < ix1; u++) {
    const U = ((u % P) + P) % P, x = (u + h2(U, v, 81) * .9) * dz, y = (v + h2(U, v, 82) * .9) * dz; if (y >= GH) continue;
    const i = verbogen(x, y), b = W.bio[i], d = SK.DICHTE[b]; if (!d || K.eigen[W.zon[i]]?.streuung) continue;
    const t = rau(x, y, 2, 13) * .6 + rau(x, y, 4, 14) * .4, dd = d > .7 ? (t > .3 ? d : .12) : d * (t > .52 ? 2.6 : .3) * (st ? 1 : .55); if (h2(U, v, 83) > dd) continue;
    if (W.H[G.zelle(x, y)] > 96 && h2(U, v, 85) > .25) continue; if (G.landwert(x, y) < .07 + 2.5 / Z) continue; if (!frei(K, sperren, x, y)) continue;
    fn(U, v, x, y, i, b, s0) } };

// Ein Punkt je Rasterzelle; liegt der Punkt der gröberen Zelle darin, ist es derselbe Punkt. So bleibt beim Hineinzoomen alles stehen.
const lage = (l, u, v, g0, P0, s) => { const g = g0 / 2 ** l, P = P0 * 2 ** l;
  if (l) { const p = lage(l - 1, Math.floor(u / 2), Math.floor(v / 2), g0, P0, s); if (Math.floor(p[0] / g) === u && Math.floor(p[1] / g) === v) return p }
  const U = ((u % P) + P) % P, k = s + l * 7; return [(u + .06 + h2(U, v, k) * .88) * g, (v + .06 + h2(U, v, k + 1) * .88) * g, h2(U, v, k + 2), h2(U, v, k + 3)] };
const nahLauf = (x, y, z, weg) => { const W = G.W, X = Math.floor(x), Y = Math.floor(y); if (Y < 0 || Y >= GH) return false; const i = Y * GW + um(X), m = G.mitte(X, Y), T = (q, r) => { const a = q[0] - m[0], b = q[1] - m[1], t = kl(((x - m[0]) * a + (y - m[1]) * b) / (a * a + b * b), 0, .5); return Math.hypot(x - m[0] - a * t, y - m[1] - b * t) < r };
  if (weg) { for (let r = 0; r < 4; r++) if ((W.weg[i] & 15) >> r & 1 && T(G.mitte(X + G.DX[r], Y + G.DY[r]), z)) return true; return false }
  if (W.flu[i] < 1) return false; for (let r = 0; r < 4; r++) { const Yy = Y + G.DY[r], j = Yy * GW + um(X + G.DX[r]); if (((W.dir[i] & 7) === r || Yy >= 0 && Yy < GH && W.flu[j] && (W.dir[j] & 7) === (r ^ 2)) && T(G.mitte(X + G.DX[r], Yy), z)) return true } return false };
// e = { id, abstand (Erdzellen, Zahl oder je Fassung), dichte 0–1, klumpen 0–1, meide: ['ort', 'weg', 'fluss', 'kueste'] } · fn(x, y, zufall 0–1)
F.punkte = (K, zone, e, sperren, fn) => {
  const nr = GK.FASSUNGEN.indexOf(K.fassung), a = e.abstand || 1, L = Array.isArray(a) ? a : [a, a, a, a], P0 = Math.max(1, Math.round(GW / L[0])), g0 = GW / P0, l = Math.max(0, Math.round(Math.log2(g0 / L[nr]))), g = g0 / 2 ** l, meide = new Set(e.meide || []), s = 900 + zone * 64 + [...e.id].reduce((q, c) => (q * 31 + c.charCodeAt(0)) % 9973, 7), kl0 = e.klumpen || 0, { x0, y0, sp } = K, r = K.rand;
  for (let v = Math.max(0, Math.floor((y0 - r) / g)); v <= Math.min(Math.ceil(GH / g) - 1, Math.floor((y0 + sp + r) / g)); v++) for (let u = Math.floor((x0 - r) / g); u <= Math.floor((x0 + sp + r) / g); u++) {
    const [x, y, z1, z2] = lage(l, u, v, g0, P0, s); if (y >= GH) continue; const t = kl0 ? rau(x, y, 2, 13) * .6 + rau(x, y, 4, 14) * .4 : 0; if (z1 > (e.dichte ?? 1) * (1 - kl0 + kl0 * (t > .5 ? 2 : .15))) continue;
    if (F.zone(x, y) !== zone) continue; if (zone && meide.has('kueste') && G.landwert(x, y) < .25) continue; if (zone && G.landwert(x, y) < .07 + 2.5 / K.Z) continue;
    if (e.zu != null) { let da = false; for (let k = 0; k < 8 && !da; k++) da = F.zone(x + Math.cos(k * .785) * e.tiefe, y + Math.sin(k * .785) * e.tiefe) === e.zu; if (!da) continue }
    if (meide.has('ort') && !frei(K, sperren, x, y)) continue; if (meide.has('weg') && nahLauf(x, y, .06 + 2 / K.Z, true)) continue; if (meide.has('fluss') && nahLauf(x, y, .06 + 2 / K.Z, false)) continue;
    fn(x, y, z2) } };
})(typeof self !== 'undefined' ? self : globalThis);
