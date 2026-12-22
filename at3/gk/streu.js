// WAS DIE DATEI TUT: Streuung der Globuskarte (Phase GK): wo Bäume und Stempel stehen. Feste Punkte aus Lage und Seed, verschachtelt: Jede nähere Stufe ergänzt Punkte, sie verschiebt keine.
// wald(K, sperren, fn) = Bäume der Skizze in der echten Welt, für Zonen ohne eigene Streuung. skizze(…) = dasselbe wie in der Skizze (?gk2=0, nicht verschachtelt). punkte(K, zone, e, sperren, fn) = Einträge „streuung“ und „saum“ eines Bioms.
// sperren = [[x, y, Breite in Kartenpunkten]] rund um Orte und Wahrzeichen. Kerne: nur im Helferkern. Besitzer: GK2.
(root => {
'use strict';
const GK = root.GK, { GW, GH, um, kl, h2 } = GK, G = GK.gelaende, rau = G.rau, F = GK.streu = {};

const frei = (K, sperren, x, y) => { for (const e of sperren.nach ? sperren.nach.get(Math.floor(y) * 4096 + Math.floor(x)) || LEER : sperren) if (Math.abs(e[0] - x) * K.Z < e[2] * .5 && Math.abs(e[1] - y) * K.Z < e[2] * .32) return false; return true };
const verbogen = (x, y) => G.W.echt ? G.zelleBei(x, y) : G.zelle(x + (rau(x, y, 2, 11) - .5) * 1.7, y + (rau(x, y, 2, 12) - .5) * 1.7);       // Biomgrenzen laufen für Bäume wellig
F.zone = (x, y) => (G.W.echt ? G.hoehe(x, y) < 0 && !G.eisBei(x, y) : G.landwert(x, y) < 0) ? 0 : G.W.zonLand[verbogen(x, y)];

F.ABSTAND = [2.2, 2.4, 2.8, 3.9];                            // Rasterweite der Skizze in Kartenpunkten je Kachelstufe
F.skizze = (K, sperren, fn) => {
  const { st, Z, x0, y0, sp } = K, W = G.W, SK = GK.skizze, s0 = F.ABSTAND[st], dz = s0 / Z, ix0 = Math.floor((x0 - .5) / dz), ix1 = Math.ceil((x0 + sp + .5) / dz), iy0 = Math.max(0, Math.floor((y0 - .3) / dz)), iy1 = Math.min(GH / dz, Math.ceil((y0 + sp + .8) / dz)), P = Math.round(GW / dz);
  for (let v = iy0; v < iy1; v++) for (let u = ix0; u < ix1; u++) {
    const U = ((u % P) + P) % P, x = (u + h2(U, v, 81) * .9) * dz, y = (v + h2(U, v, 82) * .9) * dz; if (y >= GH) continue;
    const i = verbogen(x, y), b = W.bio[i], d = SK.DICHTE[b]; if (!d || K.eigen[W.zon[i]]?.streuung) continue;
    const t = rau(x, y, 2, 13) * .6 + rau(x, y, 4, 14) * .4, dd = d > .7 ? (t > .3 ? d : .12) : d * (t > .52 ? 2.6 : .3) * (st ? 1 : .55); if (h2(U, v, 83) > dd) continue;
    if (W.H[G.zelle(x, y)] > 96 && h2(U, v, 85) > .25) continue; if (G.landwert(x, y) < .07 + 2.5 / Z) continue; if (!frei(K, sperren, x, y)) continue;
    fn(U, v, x, y, i, b, s0) } };

// Sperrflächen nach Erdzellen sortiert, damit ein Punkt nur seine Nachbarn fragt
F.sperren = (K, L) => { const M = new Map(); for (const e of L) { const a = e[2] * .5 / K.Z, b = e[2] * .32 / K.Z; for (let y = Math.floor(e[1] - b); y <= Math.floor(e[1] + b); y++) for (let x = Math.floor(e[0] - a); x <= Math.floor(e[0] + a); x++) { const k = y * 4096 + x; let q = M.get(k); if (!q) M.set(k, q = []); q.push(e) } } L.nach = M; return L };
const LEER = [];
// Bäume der Skizze in der echten Welt, verschachtelt. NIMM[st][Geburtsebene]: Anteil der Punkte, so gewählt, dass jede Stufe die Dichte der Skizze hat und keine Zahl nach innen kleiner wird
const NIMM = [[1], [1, .95], [1, .95, .8], [1, .95, .8, .36]];
// Abstand zum Wasser für Bäume und Stempel: feste Probepunkte auf fünf Ringen, je näher die Stufe, desto weniger Ringe. Jede Stufe fragt also eine Teilmenge der Punkte der gröberen,
// darum steht alles, was von fern steht, auch von nah. Meist genügt die weiche Erdhöhe (das feine Rauschen ändert sie um höchstens 60), nur dazwischen wird genau gerechnet.
const RINGE = [.08, .148, .22, .3, .38].map(r => { const n = Math.ceil(6.28 * r / .16), L = []; for (let k = 0; k < n; k++) L.push([Math.cos(k / n * 6.283 + r * 9) * r, Math.sin(k / n * 6.283 + r * 9) * r]); return L }), nass = (x, y) => { const e = G.spline(G.W.A.E, x, y); return e < -60 || e < 60 && G.hoehe(x, y, true) < 0 };
const trocken = (x, y, st) => { if (nass(x, y)) return false; for (let k = 0; k < (st > 2 ? 2 : st > 1 ? 3 : 5); k++) for (const p of RINGE[k]) if (nass(x + p[0], y + p[1])) return false; return true };
// Eine Krone ragt nach Norden: Auch dort darf kein Fluss und kein Weg liegen, sonst verschwindet er im Wald. KRONE: Höhe je Stufe in Erdzellen, wird nach innen nur kleiner
const KRONE = [.72, .54, .36, .27], verdeckt = (x, y, r, h, weg) => { for (let t = 0; t <= h; t += .09) if (nahLauf(x, y - t, r, weg)) return true; return false };
F.wald = (K, sperren, fn) => {
  const { Z, x0, y0, sp } = K, st = Math.min(3, K.st), W = G.W, SK = GK.skizze, s0 = F.ABSTAND[st], P0 = 1091, g0 = GW / P0, rand = .07 + 2.5 / Z, polar = y0 < 48 || y0 + sp > GH - 48;
  F.raster(st, g0, P0, 81, x0 - .5, Math.max(0, y0 - .3), x0 + sp + .5, Math.min(GH, y0 + sp + .8), .36, (x, y, e, z1, z2, z3, los) => {
    if (z3 > NIMM[st][e]) return; const i = verbogen(x, y), b = W.bioLand[i], d = SK.DICHTE[b]; if (!d || K.eigen[W.zonLand[i]]?.streuung) return;
    if (d <= .7 && z1 > d * 2.6 || !st && K.RL.ufer(x, y) < rand) return; const t = rau(x, y, 2, 13) * .6 + rau(x, y, 4, 14) * .4, dd = d > .7 ? (t > .3 ? d : .12) : d * (t > .52 ? 2.6 : .3) * (st ? 1 : .55); if (z1 > dd) return;
    if (W.H[G.zelle(x, y)] > 96 && z2 > .25 || !frei(K, sperren, x, y) || polar && G.eisBei(x, y)) return;
    if (verdeckt(x, y, .03 + 2.2 / Z, KRONE[st], false) || verdeckt(x, y, .03 + 2.2 / Z, KRONE[st], st > 1 ? 1 : 2) || st === 1 && verdeckt(x, y, .03 + 2.2 / 16, KRONE[2], 3) || !trocken(x, y, st) || G.teichBei(Math.floor(x * GK.ZF), Math.floor(y * GK.ZF))) return;
    fn(x, y, i, b, s0, z2, los) }) };

// Verschachteltes Raster: Ebene 0 hat die Weite g0, jede weitere die halbe. Ein Punkt je Rasterzelle; liegt der Punkt der gröberen Zelle darin, ist es derselbe Punkt.
// Mindestabstand auch über Zellgrenzen: Ein Punkt fällt weg, wenn auf seiner Geburtsebene ein älterer (oder gleich alter mit höherem Los) näher als eng · Weite liegt. Das entscheidet
// allein die Geburtsebene, darum bleibt beim Hineinzoomen alles stehen. fn(x, y, Geburtsebene, z1, z2, z3) mit drei festen Zufallszahlen je Punkt.
F.raster = (l, g0, P0, s, xa, ya, xb, yb, eng, fn) => { let alt = null;
  for (let k = 0; k <= l; k++) { const g = g0 / 2 ** k, P = P0 * 2 ** k, u0 = Math.floor(xa / g) - 2, v0 = Math.floor(ya / g) - 2, B = Math.floor(xb / g) + 3 - u0, H = Math.floor(yb / g) + 3 - v0, n = B * H, X = new Float64Array(n), Y = new Float64Array(n), E = new Uint8Array(n), OK = new Uint8Array(n), LOS = new Float32Array(n), S = s + k * 7, r2 = (eng * g) ** 2;
    for (let j = 0, i = 0; j < H; j++) for (let q = 0; q < B; q++, i++) { const u = u0 + q, v = v0 + j;
      if (alt) { const a = ((v >> 1) - alt.v0) * alt.B + (u >> 1) - alt.u0, x = alt.X[a], y = alt.Y[a]; if (Math.floor(x / g) === u && Math.floor(y / g) === v) { X[i] = x; Y[i] = y; E[i] = alt.E[a]; OK[i] = alt.OK[a]; LOS[i] = alt.LOS[a]; continue } }
      const U = ((u % P) + P) % P; X[i] = (u + .06 + h2(U, v, S) * .88) * g; Y[i] = (v + .06 + h2(U, v, S + 1) * .88) * g; E[i] = k; OK[i] = 2; LOS[i] = h2(U, v, S + 2) }
    for (let j = 1; j < H - 1; j++) for (let q = 1, i = j * B + 1; q < B - 1; q++, i++) if (OK[i] === 2) { let gut = 1; for (let dj = -B; dj <= B && gut; dj += B) for (let di = -1; di < 2; di++) { const o = i + dj + di; if (o === i) continue; const a = X[o] - X[i], b = Y[o] - Y[i]; if (a * a + b * b < r2 && (E[o] < k || LOS[o] > LOS[i])) { gut = 0; break } } OK[i] = gut }
    alt = { X, Y, E, OK, LOS, B, H, u0, v0, g } }
  const { X, Y, E, OK, LOS, B, H, u0, v0 } = alt; for (let j = 2; j < H - 2; j++) for (let q = 2, i = j * B + 2; q < B - 2; q++, i++) { const y = Y[i]; if (OK[i] !== 1 || y < 0 || y >= GH) continue; const k = E[i], g = g0 / 2 ** k, P = P0 * 2 ** k, U = ((Math.floor(X[i] / g) % P) + P) % P, V = Math.floor(y / g), S = s + k * 7; fn(X[i], y, k, h2(U, V, S + 3), h2(U, V, S + 4), h2(U, V, S + 5), LOS[i]) } };
// Läuft im Umkreis z (Erdzellen) eine Straße oder ein Fluss? weg = 1 alle, 2 nur Straßen, 3 nur Trails. Der Globus fragt nicht nach Trails (zu teuer), 1/2048 hält ihnen so viel frei, wie 1/1024 braucht. Echte Welt: die Läufe des Spiels, auch die, die auf dieser Stufe noch nicht gemalt werden (sonst wiche ein Baum beim Zoomen)
const nahLauf = (x, y, z, weg) => { const W = G.W; if (W.echt) { const X = Math.floor(x), Y = Math.floor(y), L = !weg ? G.fluesse(X, Y) : weg > 1 && (W.weg[G.zelle(X, Y)] >> 4 & 3) < 2 !== weg > 2 ? LEER : G.wege(X, Y); return L.length > 0 && G.nahe(L, x, y, z) } const X = Math.floor(x), Y = Math.floor(y); if (Y < 0 || Y >= GH) return false; const i = Y * GW + um(X), m = G.mitte(X, Y), T = (q, r) => { const a = q[0] - m[0], b = q[1] - m[1], t = kl(((x - m[0]) * a + (y - m[1]) * b) / (a * a + b * b), 0, .5); return Math.hypot(x - m[0] - a * t, y - m[1] - b * t) < r };
  if (weg) { for (let r = 0; r < 4; r++) if ((W.weg[i] & 15) >> r & 1 && T(G.mitte(X + G.DX[r], Y + G.DY[r]), z)) return true; return false }
  if (W.flu[i] < 1) return false; for (let r = 0; r < 4; r++) { const Yy = Y + G.DY[r], j = Yy * GW + um(X + G.DX[r]); if (((W.dir[i] & 7) === r || Yy >= 0 && Yy < GH && W.flu[j] && (W.dir[j] & 7) === (r ^ 2)) && T(G.mitte(X + G.DX[r], Yy), z)) return true } return false };
// e = { id, abstand (Erdzellen, Zahl oder je Fassung), dichte 0–1, klumpen 0–1, meide: ['ort', 'weg', 'fluss', 'kueste'] } · fn(x, y, zufall 0–1)
F.punkte = (K, zone, e, sperren, fn) => {
  const nr = GK.FASSUNGEN.indexOf(K.fassung), a = e.abstand || 1, L = Array.isArray(a) ? a : [a, a, a, a], P0 = Math.max(1, Math.round(GW / L[0])), g0 = GW / P0, l = Math.max(0, Math.round(Math.log2(g0 / L[nr]))), meide = new Set(e.meide || []), s = 900 + zone * 64 + [...e.id].reduce((q, c) => (q * 31 + c.charCodeAt(0)) % 9973, 7), kl0 = e.klumpen || 0, { x0, y0, sp } = K, r = K.rand;
  const ufer = K.RL && K.RL.ufer || G.landwert, wald = kl0 > 0;
  F.raster(l, g0, P0, s, x0 - r, Math.max(0, y0 - r), x0 + sp + r, Math.min(GH, y0 + sp + r), .5, (x, y, geburt, z1, z2) => {
    const t = wald ? rau(x, y, 2, 13) * .6 + rau(x, y, 4, 14) * .4 : 0; if (z1 > (e.dichte ?? 1) * (1 - kl0 + kl0 * (t > .5 ? 2 : .15))) return;
    if (F.zone(x, y) !== zone) return; if (zone) { const echt = G.W.echt; if ((!echt || !K.st) && ufer(x, y) < .07 + 2.5 / K.Z || meide.has('kueste') && G.landwert(x, y) < .25) return; if (echt && (!trocken(x, y, K.st) || G.teichBei(Math.floor(x * GK.ZF), Math.floor(y * GK.ZF)))) return }
    if (e.zu != null) { let da = false; for (let k = 0; k < 8 && !da; k++) da = F.zone(x + Math.cos(k * .785) * e.tiefe, y + Math.sin(k * .785) * e.tiefe) === e.zu; if (!da) return }
    if (meide.has('ort') && !frei(K, sperren, x, y)) return; if (meide.has('fluss') && nahLauf(x, y, .06 + 2 / K.Z, false)) return; if (meide.has('weg') && nahLauf(x, y, .06 + 2 / K.Z, K.st ? 1 : 2)) return;
    fn(x, y, z2) }) };
})(typeof self !== 'undefined' ? self : globalThis);
