// WAS DIE DATEI TUT: Relief der Globuskarte (Phase GK): Höhe, Hanglicht, Schlagschatten, Felskanten und Meerestiefe je Kachel. Einzige Quelle für Licht und Höhe (Regel 13 im Fahrplan).
// relief(kachel) → { hoehe, licht (−1 … 1), wand (Reihe unter der Kante), kante } je Kartenpunkt, dazu ton(x, y) → Lichtstufe 0–4 für Stempel und tiefe(x, y) → Meeresstufe 0–5.
// Licht von links oben, Schlagschatten nach rechts unten. Nichts wird verschoben: Jeder Ort bleibt genau dort, wo man hintippt.
// Kerne: nur im Helferkern, einmal je Kachel. GK0: Rechnung der zweiten Skizze unverändert (teuerster Teil der Kachel, Messwerte im Fahrplan). GK2: echte Höhe (feinH), billiger.
(root => {
'use strict';
const GK = root.GK, { GH, KACHEL, kl, weich } = GK, G = GK.gelaende;

// kachel = { st, Z (Kartenpunkte je Erdzelle), x0, y0 (linke obere Ecke in Erdzellen) }
const relief = GK.relief = ({ st, Z, x0, y0 }) => {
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
relief.TON = [.66, .82, 1, 1.1, 1.24];                       // Helligkeit je Lichtstufe
// Meeresstufe 0 (flach) bis 5 (tief). l, n1, n2, n3 darf mitgeben, wer sie schon hat (Boden im Maler).
relief.tiefe = (x, y, l, n1, n2, n3) => { if (l === undefined) { n1 = G.rau(x, y, 1, 1); n2 = G.rau(x, y, 2, 2); n3 = G.rau(x, y, 4, 3); l = G.landwert(x, y) } return Math.floor(kl(G.spline(G.W.tief, x, y) * .8 + kl(-l, 0, 1) * .22 + (n1 - .5) * .42 + (n2 - .5) * .16 + (n3 - .5) * .07, 0, .999) * 6) };
})(typeof self !== 'undefined' ? self : globalThis);
