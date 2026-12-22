// WAS DIE DATEI TUT: Baustil „Pagodendächer“ (pagoda) von „Stadt als ein Bild“ (Phase SD, gehört SD1b): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const F = ST.FARBE;
ST.STIL['pagoda'] = { name: 'Pagodendächer', form: 'pagode', steil: .55, waende: ['weiss', 'kalk', 'weiss', 'creme'], daecher: ['blau', 'schiefer', 'blau', 'tuerkis', 'rot'], ehre: 'gold', muster: 'rahmen', wall: 'stein', wr: 'grau', pflaster: 'pflaster',
  pracht: 'weiss', prachtdach: 'blau', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, STK, st, DA, kasten, dach, wand, mauerw, glatt, saeule } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa], w = i1 - i0, t = j1 - j0; let ho = 3 * S + stock * STK + plus * S;
    kasten(i0, j0, i1, j1, 0, ho, wand(n, stock), null, rw); if (stock > 1 && Math.min(w, t) > 1.5) dach(i0, j0, i1, j1, ho - STK, quer, .3, da, n, true, .24, .34); // Zwischendach
    return dach(i0, j0, i1, j1, ho, quer, st.steil, da, n, true, .26) };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2;
    let r = Math.min(w, h) / 2 - .4, z = 6 * S;
    kasten(i, j, i + w, j + h, 0, z, mauerw(3), glatt(3.5), F.stein);
    for (let k = 0; k < 4; k++) { const hh = (16 - k * 2) * S;
    kasten(ci - r, cj - r, ci + r, cj + r, z, z + hh, (u, v) => u % (9 * S) < 1.7 || v > hh - 2 ? (1) : v > 3 * S && v < 9 * S && u % (9 * S) > 3 * S && u % (9 * S) < 7 * S ? .4 : 3.2, null, k & 1 ? F.weiss : F.rot); z = dach(ci - r, cj - r, ci + r, cj + r, z + hh, false, .4, k === 3 ? 'gold' : DA[0], k + 3, true, .34, k === 3 ? 1 : .6) - 2 * S; r *= .74 } saeule(ci, cj, .1, z, z + 14 * S, F.gold) };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { dach(x, y, x + s, y + s, z, false, .6, DA[0], n, true, .16) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
