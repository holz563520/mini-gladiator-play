// WAS DIE DATEI TUT: Baustil „Weiß mit Kuppeln“ (style-10) von „Stadt als ein Bild“ (Phase SD, gehört SD1c): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const { HT } = ST, F = ST.FARBE;
ST.STIL['style-10'] = { name: 'Weiß mit Kuppeln', form: 'kuppel', waende: ['weiss', 'weiss', 'kalk', 'weiss', 'rosa'], daecher: ['weiss', 'kalk', 'weiss'], ehre: 'blau', muster: 'arkade', wall: 'stein', wr: 'kalk', pflaster: 'pflaster',
  pracht: 'weiss', prachtdach: 'blau', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, st, akz, fl, kasten, rund, kuppel, flachdach, wand, glatt, saeule } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa], w = i1 - i0, t = j1 - j0; let ho = 3 * S + stock * STK + plus * S;
    const rd = F[wa], m = wand(n, stock);
    kasten(i0, j0, i1, j1, 0, ho, m, flachdach(n, w * A, t * A), rw, rd); const r = HT[(n * 11) & 4095];
    if (r < .42 && Math.min(w, t) > 1.2) { const d = Math.min(w, t) * .36; kuppel(i0 + w * .5, j0 + t * .5, d, ho, d * 12 * S + 3 * S, F[r < .13 ? st.ehre : 'weiss'], 3.1) }
    else if (r > .72 && stock > 1 && w > 1.5 && t > 1.5) kasten(i0 + .15, j0 + .15, i0 + w * .55, j0 + t * .55, ho, ho + STK * .8, wand(n + 3, 1, st.muster, false), flachdach(n + 1, w * .4 * A, t * .4 * A), rw, rd); // Dachstube
    else if (r > .55 && r < .72) { Z.RR = F[r > .64 ? akz : 'filz']; const x = i0 + w * .3, y = j0 + t * .75; fl(x, y, ho + 6 * S, w * .5, 0, 0, 0, -t * .45, 2 * S, w * .5 * A, 8, .3, u => (u / (3 * S) | 0) & 1 ? 2.5 : 4.2) } // Sonnensegel
    return ho };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2, E = F[st.ehre];
    const r = Math.min(w, h) / 2 - .25;
    kasten(i + .1, j + .1, i + w - .1, j + h - .1, 0, 20 * S, (u, v) => { const a = u % (10 * S) - 5 * S; return Math.abs(a) < 3 * S && v < 11 * S || a * a + (v - 11 * S) ** 2 < 9 * S * S ? .4 : v > 17 * S ? 4.2 : 3.1 }, glatt(3.4), F[st.waende[0]]);
    rund(ci, cj, r * .72, 20 * S, 28 * S, 12, (u, v) => u % (6 * S) < 2 * S ? .8 : 3.2, F.kalk); kuppel(ci, cj, r * .76, 28 * S, 24 * S, E); saeule(ci, cj, .07, 51 * S, 62 * S, F.gold);
    for (const [a, b] of [[.35, .35], [w - .35, h - .35], [w - .35, .35], [.35, h - .35]]) { rund(i + a, j + b, .24, 0, 44 * S, 8, (u, v) => v % (12 * S) < 1.6 ? 4 : 3, F[st.waende[0]]); kuppel(i + a, j + b, .28, 44 * S, 8 * S, E) } };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { kuppel(x + s / 2, y + s / 2, s * .55, z, 11 * S, F[st.ehre]) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
