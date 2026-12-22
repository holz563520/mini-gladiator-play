// WAS DIE DATEI TUT: Baustil „Pfahlbauten“ (stilts) von „Stadt als ein Bild“ (Phase SD, gehört SD1b): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const F = ST.FARBE;
ST.STIL['stilts'] = { name: 'Pfahlbauten', form: 'pfahl', steil: .8, waende: ['holz', 'lehm', 'holz', 'teer'], daecher: ['schilf', 'strohgrau', 'schilf', 'stroh'], ehre: 'blau', muster: 'bohlen', wall: 'palisade', wr: 'teer', pflaster: 'holz',
  pracht: 'holz', prachtdach: 'ziegelrot', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, st, DA, kasten, dach, giebel, wand, glatt, saeule } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa], w = i1 - i0, t = j1 - j0; let ho = 3 * S + stock * STK + plus * S;
    const z0 = 6 * S; kasten(i0, j0, i1, j1, 0, z0, u => u % (7 * S + 1) < 1.6 ? 1.4 : -99, null, F.teer); // Pfähle, darauf der Steg
    kasten(i0 - .04, j0 - .04, i1 + .06, j1 + .06, z0 - 2 * S, z0, glatt(2.2), glatt(2.8), F.holz); i0 += .14; j0 += .1; i1 -= .1; j1 -= .16; ho += z0 - 2 * S;
    kasten(i0, j0, i1, j1, z0, ho, wand(n, stock), null, rw); const steil = st.steil * (n % 7 === 0 ? .85 : 1);
    giebel(i0, j0, i1, j1, ho, quer, steil, rw, (u, v) => v > 4 * S && v < 7 * S && Math.abs(u - (quer ? w : t) * A / 2) < 1.6 * S ? .3 : 3.1);
    const zz = dach(i0, j0, i1, j1, ho, quer, steil, da, n, false);
    return zz };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2;
    const quer = h >= w, z0 = 9 * S, ra = F.holz;
    kasten(i, j, i + w, j + h, 0, z0, u => u % (8 * S) < 2 ? 1.2 : -99, null, F.teer); kasten(i, j, i + w, j + h, z0 - 2 * S, z0, glatt(2.4), glatt(3), F.holz);
    let a = i + .35, b = j + .35, c = i + w - .35, d = j + h - .35, z = z0; for (let k = 0; k < 3; k++) { const hh = (14 - k * 2) * S, last = k === 2; kasten(a, b, c, d, z, z + hh, wand(n + k, 2, 'stamm', !k), null, ra); // drei Dächer übereinander
      if (last) giebel(a, b, c, d, z + hh, quer, 1.1, ra, (u, v) => (u - (quer ? c - a : d - b) * A / 2) ** 2 + (v - 7 * S) ** 2 < 14 * S * S ? (Z.RR = F.gold, 3) : (Z.RR = ra, 2.8));
      const zz = dach(a, b, c, d, z + hh, quer, last ? 1.1 : .9, DA[0], n + k, !last, .26, last ? 1 : .5); z = last ? zz : zz - 3 * S; const e = Math.min(c - a, d - b) * .2; a += e; b += e; c -= e; d -= e }
    saeule(ci, cj, .06, z - 2 * S, z + 9 * S, F.gold) };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { dach(x, y, x + s, y + s, z, false, 1.3, st.ehre, n, true, .16) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
