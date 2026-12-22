// WAS DIE DATEI TUT: Relief der Globuskarte (Phase GK): Höhe, Hanglicht, Schlagschatten, Felskanten und Meerestiefe je Kachel. Einzige Quelle für Licht und Höhe (Regel 13 im Fahrplan).
// relief(kachel) → { hoehe, licht (−1 … 1), wand (Reihe unter der Kante), kante } je Kartenpunkt, dazu ton(x, y) → Lichtstufe 0–4 für Stempel und tiefe(x, y) → Meeresstufe 0–5.
// Licht von links oben, Schlagschatten nach rechts unten. Nichts wird verschoben: Jeder Ort bleibt genau dort, wo man hintippt.
// Kerne: nur im Helferkern, einmal je Kachel. GK2: echte Höhe des Spiels plus Grate, wo das Land rau ist; Rauschen gitterweise (gelaende.js) und in halber Auflösung mit Zwischenwerten: die feinste Zelle ist auf jeder Stufe 4 Punkte breit.
// Nur in der echten Welt dazu: land(px, py) → 0 Wasser, 1 Land · ufer(x, y) → Abstand zur Küste in Erdzellen (+ Land, − Wasser) · Felder WA, UF, EIS mit Rand M. Ohne echte Welt gilt die Rechnung der Skizze.
// Die Felder gehören bis zur nächsten Kachel dem Relief (wiederverwendet, kein Müll je Kachel).
(root => {
'use strict';
const GK = root.GK, { GH, KACHEL, kl, weich } = GK, G = GK.gelaende;

// kachel = { st, Z (Kartenpunkte je Erdzelle), x0, y0 (linke obere Ecke in Erdzellen) }
const relief = GK.relief = K => G.W.echt ? echt(K) : skizze(K);
const skizze = ({ st, Z, x0, y0 }) => {
  const rau = G.rau, W = G.W, M = 16, S = KACHEL + 2 * M, h = new Float32Array(S * S), n = KACHEL * KACHEL, licht = new Float32Array(n), hoehe = new Float32Array(n), wand = new Uint8Array(n), kante = new Uint8Array(n), q = Math.min(st, 3);
  const g1 = (x, y, f, s) => { const v = 1 - Math.abs(2 * rau(x, y, f, s) - 1); return v * v };
  for (let py = 0; py < S; py++) { const y = kl(y0 + (py - M + .5) / Z, 0, GH - .01); for (let px = 0; px < S; px++) { const x = x0 + (px - M + .5) / Z, b = G.spline(W.HF, x, y), ra = weich(.05, .36, b);
    let k = g1(x, y, .5, 31) * .46 + g1(x, y, 1, 32) * .32; if (st) k += g1(x, y, 2, 33) * .14; if (st > 1) k += g1(x, y, 4, 34) * .055; if (st > 2) k += g1(x, y, 8, 35) * .02; h[py * S + px] = b * .85 + (k - .34) * (.06 + .6 * ra) } }
  const stufe = v => Math.floor(v / .085), CH = [1, 2, 3, 6][q], ue = [2, 1.5, 1.2, 1][q];
  for (let py = 0; py < KACHEL; py++) for (let px = 0; px < KACHEL; px++) { const i = (py + M) * S + px + M, o = py * KACHEL + px, v = h[i], gx = (h[i + 1] - h[i - 1]) * Z / 2, gy = (h[i + S] - h[i - S]) * Z / 2; let l = kl((gx + gy) * ue * 1.5, -1, 1);
    for (let k = 2; k < 15; k += 2) if (h[i - k * (S + 1)] > v + k * .3 / Z) { l = Math.min(l, -.55); break }
    hoehe[o] = v; licht[o] = l; const a = stufe(v); if (Math.hypot(gx, gy) > .1 && v > .07) { for (let k = 1; k <= CH; k++) if (stufe(h[i - k * S]) > a) { wand[o] = k; break } if (!wand[o] && (stufe(h[i + S]) < a || stufe(h[i + 1]) < a)) kante[o] = 1 } }
  const ton = (x, y) => { const X = kl(Math.round((x - x0) * Z), 0, KACHEL - 1), Y = kl(Math.round((y - y0) * Z), 0, KACHEL - 1), v = (licht[Y * KACHEL + X] + licht[Y * KACHEL + Math.max(0, X - 5)] + licht[Y * KACHEL + Math.min(KACHEL - 1, X + 5)] + licht[Math.max(0, Y - 5) * KACHEL + X] + licht[Math.min(KACHEL - 1, Y + 5) * KACHEL + X]) / 5; return v < -.32 ? 0 : v < -.08 ? 1 : v > .3 ? 4 : v > .1 ? 3 : 2 };
  return { licht, hoehe, wand, kante, ton, tiefe: (x, y) => relief.tiefe(x, y) } };

let F = null; const felder = n => { if (!F || F.n < n) F = { n, H: new Float32Array(n), R: new Float32Array(n), E: new Float32Array(n), UF: new Float32Array(n), WA: new Uint8Array(n), EIS: new Uint8Array(n), licht: new Float32Array(KACHEL * KACHEL), hoehe: new Float32Array(KACHEL * KACHEL), wand: new Uint8Array(KACHEL * KACHEL), kante: new Uint8Array(KACHEL * KACHEL) }; return F };
let KL = null; const klein = m => { if (!KL || KL.m < m) KL = { m, h: new Float32Array(m), e: new Float32Array(m), g: new Float32Array(m), z: new Float32Array(m), c: new Uint8Array(m) }; return KL };
const gross = (a, A, T, S) => { for (let y = 0; y < S; y += 2) { const o = (y >> 1) * T, p = y * S, q = p + S; for (let x = 0, k = o; x < S; x += 2, k++) { const v = a[k], r = a[k + 1], u = a[k + T]; A[p + x] = v; A[p + x + 1] = (v + r) * .5; A[q + x] = (v + u) * .5; A[q + x + 1] = (v + r + u + a[k + T + 1]) * .25 } } };      // S ist immer gerade
const GRATE = [[.5, 31, .46], [1, 32, .32], [2, 33, .14], [4, 34, .055], [8, 35, .02]];                                   // [Feinheit, Saat, Höhe] wie in der Skizze
function echt({ st, Z, x0, y0 }) {
  const M = Math.min(40, Math.max(16, Math.ceil(.9 * Z) + 8)), S = KACHEL + 2 * M, n = S * S, { H, R, E, UF, WA, EIS, licht, hoehe, wand, kante } = felder(n), d = 1 / Z, X0 = x0 - M * d, Y0 = y0 - M * d, q = Math.min(st, 3);
  // Halbe Auflösung: Punkt (i, j) im kleinen Feld = Punkt (2i, 2j) im großen
  const T = (S >> 1) + 1, m = T * T, { h, e, c, g, z } = klein(m), Xh = X0 - .5 * d, Yh = Y0 - .5 * d; G.hoeheFeld(h, c, T, T, Xh, Yh, 2 * d, e); g.fill(0, 0, m);
  for (let k = 0; k < 2 + q; k++) { const [f, s, w] = GRATE[k]; G.rauFeld(z, T, T, Xh, Yh, 2 * d, f, s); for (let i = 0; i < m; i++) { let v = 2 * z[i] - 1; if (v < 0) v = -v; v = 1 - v; g[i] += v * v * w } }
  for (let i = 0; i < m; i++) { const b = h[i] < 0 ? 0 : h[i] / 10200; let r = b < .05 ? 0 : b > .36 ? 1 : (b - .05) / .31; r = r * r * (3 - 2 * r); g[i] = c[i] ? .12 : b * .85 + (g[i] - .34) * (.06 + .6 * r) }     // g = Reliefhöhe 0–1
  gross(h, H, T, S); gross(e, E, T, S); gross(g, R, T, S); for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) { WA[i] = H[i] < 0 ? 1 : 0; EIS[i] = c[(y >> 1) * T + (x >> 1)] }
  // Abstand zur Küste in Kartenpunkten, zwei Durchgänge; reicht genau bis M, weiter weg gilt M
  const W2 = 1.414, C = M - 1; let land = 0; for (let i = 0; i < n; i++) { UF[i] = C; land += WA[i] }
  if (land && land < n) { for (const r of [1, -1]) for (let y = 1; y < S - 1; y++) for (let x = 1, i = r > 0 ? y * S + 1 : n - 2 - y * S, a = r, b = r * S, c = b + a, e = b - a; x < S - 1; x++, i += r) { const w = WA[i]; let v = UF[i], t = WA[i - a] === w ? UF[i - a] + 1 : .5; if (t < v) v = t; t = WA[i - b] === w ? UF[i - b] + 1 : .5; if (t < v) v = t; t = WA[i - c] === w ? UF[i - c] + W2 : .707; if (t < v) v = t; t = WA[i - e] === w ? UF[i - e] + W2 : .707; if (t < v) v = t; UF[i] = v } }
  const CH = [1, 2, 3, 6][q], ue = [2, 1.5, 1.2, 1][q] * 1.5, D1 = S + 1, je = 1 / .085, s3 = .3 / Z; wand.fill(0); kante.fill(0);
  for (let py = 0, o = 0; py < KACHEL; py++) for (let px = 0, i = (py + M) * S + M; px < KACHEL; px++, o++, i++) { const v = R[i], gx = (R[i + 1] - R[i - 1]) * Z / 2, gy = (R[i + S] - R[i - S]) * Z / 2; let l = (gx + gy) * ue; l = l < -1 ? -1 : l > 1 ? 1 : l;
    if (l > -.55 && (R[i - 2 * D1] > v + 2 * s3 || R[i - 4 * D1] > v + 4 * s3 || R[i - 6 * D1] > v + 6 * s3 || R[i - 8 * D1] > v + 8 * s3 || R[i - 10 * D1] > v + 10 * s3 || R[i - 12 * D1] > v + 12 * s3 || R[i - 14 * D1] > v + 14 * s3)) l = -.55;
    hoehe[o] = v; licht[o] = l; if (v > .07 && gx * gx + gy * gy > .01) { const a = Math.floor(v * je); for (let k = 1; k <= CH; k++) if (Math.floor(R[i - k * S] * je) > a) { wand[o] = k; break } if (!wand[o] && (Math.floor(R[i + S] * je) < a || Math.floor(R[i + 1] * je) < a)) kante[o] = 1 } }
  // Lichtstufe für Stempel: Hang über 10 Punkte plus naher Schlagschatten. Gilt auch im Rand, damit ein Baum auf der Kachelgrenze in beiden Kacheln gleich aussieht
  const bei = (x, y) => kl(Math.floor((y - Y0) * Z), 7, S - 8) * S + kl(Math.floor((x - X0) * Z), 7, S - 8);
  const ton = (x, y) => { const i = bei(x, y), v = R[i]; let l = (R[i + 5] - R[i - 5] + R[i + 5 * S] - R[i - 5 * S]) * Z * .1 * ue; if (R[i - 3 * D1] > v + 3 * s3 || R[i - 6 * D1] > v + 6 * s3) l = Math.min(l, -.33); return l < -.32 ? 0 : l < -.08 ? 1 : l > .3 ? 4 : l > .1 ? 3 : 2 };
  const drin = (x, y) => x >= X0 && y >= Y0 && x < X0 + S * d && y < Y0 + S * d;
  return { licht, hoehe, wand, kante, ton, tiefe: (x, y) => relief.tiefe(x, y), M, S, H, E, WA, UF, EIS, land: (px, py) => 1 - WA[(py + M) * S + px + M], ufer: (x, y) => { if (!drin(x, y)) return G.landwert(x, y); const i = Math.floor((y - Y0) * Z) * S + Math.floor((x - X0) * Z); return (WA[i] ? -UF[i] : UF[i]) * d } } }
relief.TON = [.66, .82, 1, 1.1, 1.24];                       // Helligkeit je Lichtstufe
// Meeresstufe 0 (flach) bis 5 (tief). l, n1, n2, n3 darf mitgeben, wer sie schon hat (Boden im Maler).
// In der echten Welt aus der Meerestiefe des Spiels (Sechzehntelfelder), leicht verbogen; h = weiche Erdhöhe ohne feines Rauschen, sonst zerfallen die Stufen in Krümel.
relief.stufe = (h, n1, n2, n3) => { const t = -h * (1 + (n1 - .5) * .4 + (n2 - .5) * .16 + (n3 - .5) * .05); return t < 110 ? 0 : t < 420 ? 1 : t < 760 ? 2 : t < 1120 ? 3 : t < 1480 ? 4 : 5 };
relief.tiefe = (x, y, l, n1, n2, n3) => { if (G.W.echt) return relief.stufe(G.spline(G.W.A.E, x, y), G.rau(x, y, 1, 1), G.rau(x, y, 2, 2), G.rau(x, y, 4, 3));
   if (l === undefined) { n1 = G.rau(x, y, 1, 1); n2 = G.rau(x, y, 2, 2); n3 = G.rau(x, y, 4, 3); l = G.landwert(x, y) } return Math.floor(kl(G.spline(G.W.tief, x, y) * .8 + kl(-l, 0, 1) * .22 + (n1 - .5) * .42 + (n2 - .5) * .16 + (n3 - .5) * .07, 0, .999) * 6) };
})(typeof self !== 'undefined' ? self : globalThis);
