// WAS DIE DATEI TUT: Straßen der neuen Nahansicht (Phase NK). Grundfassung aus NK2a: Wo das Kartenstück einen Weg führt, liegt blanke Erde mit Fahrrinnen und ausgefranstem Rand, über Wasser ein Steg aus Bohlen.
// Läuft im Bildkern (maler.js). Notausschalter ?nk5=0. Besitzer: NK5 (fünf Ränge, Beläge nach Biom, Kreuzungen, Brücken, Furten, Fähren).
AT3NAH.teil('wege', S => { 'use strict';
const { h, rausch, GR } = S, HOLZ = ['#5f3d23', '#7e5836', '#9e774f', '#b18346'].map(h);
return {
  vorher(K) { const { W, n, x0, y0 } = K, bei = (x, y) => { const a = x - .5 - x0, b = y - .5 - y0, i = Math.floor(a), j = Math.floor(b), k = j * n + i; if (i < 0 || j < 0 || i >= n - 1 || j >= K.m - 1) return 0; const l = W[k] ? 1 : 0, m = W[k + 1] ? 1 : 0, o = W[k + n] ? 1 : 0, r = W[k + n + 1] ? 1 : 0; if (!(l | m | o | r)) return 0; const p = a - i, q = b - j; return (l * (1 - p) + m * p) * (1 - q) + (o * (1 - p) + r * p) * q };
    let da = false; for (let i = 0; i < n * K.m && !da; i++) da = W[i] > 0; if (!da) return; K.wegBei = bei; K.kahle.push({ nurWeg: true, kahl: (x, y) => { const s = bei(x, y); return s < .2 ? 0 : s * 1.15 + .04 }, rille: (x, y) => (1 - bei(x, y)) * .85 }) },
  boden(K) { if (!K.wegBei) return; const { IX, GRUND, KENN, q } = K; for (let y = 0, o = 0; y < GR; y++) for (let x = 0; x < GR; x++, o++) { const u = K.u0 + x * q + (q >> 1), v = K.v0 + y * q + (q >> 1), fx = (v / 16 + u / 32) / 2, fy = (v / 16 - u / 32) / 2, i = K.i(fx, fy); if (!(K.M[i] & 4) || GRUND[o] !== 5) continue; const s = K.wegBei(fx, fy); if (s < .4) continue;
    const t = (fx + fy) * 3.2 + (fx - fy) * .4, r = t - Math.floor(t), c = r < .16 || s < .46 ? 0 : 1 + (rausch(Math.floor(t) * .7, fx - fy) * 3 | 0); IX[o] = HOLZ[Math.min(3, c)]; GRUND[o] = 2; KENN[o] = 255 } } } });
