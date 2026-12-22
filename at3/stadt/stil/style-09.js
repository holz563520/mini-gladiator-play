// WAS DIE DATEI TUT: Baustil „Langhäuser“ (style-09) von „Stadt als ein Bild“ (Phase SD, gehört SD1c): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const F = ST.FARBE;
ST.STIL['style-09'] = { name: 'Langhäuser', form: 'lang', steil: 1.35, waende: ['holz', 'teer', 'holz', 'erde'], daecher: ['schindel', 'soden', 'schindel', 'schiefer', 'moos'], ehre: 'rot', muster: 'stamm', wall: 'palisade', wr: 'holz', pflaster: 'holz',
  pracht: 'holz', prachtdach: 'ziegelrot', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, st, DA, kasten, dach, giebel, wand, glatt, saeule, schornstein } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa]; let ho = 3 * S + stock * STK + plus * S;
    ho = Math.max(6 * S, ho * .72);
    kasten(i0, j0, i1, j1, 0, ho, wand(n, stock), null, rw); const steil = st.steil * (n % 7 === 0 ? .85 : 1);
    giebel(i0, j0, i1, j1, ho, quer, steil, rw, (u, v) => 2.7 - (v % 3 < 1 ? 1.1 : 0));
    const zz = dach(i0, j0, i1, j1, ho, quer, steil, da, n, false);
    if (n % 3 === 0) schornstein(i0, j0, i1, j1, ho, zz, quer, steil);
    return zz };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2;
    const quer = h >= w, z0 = 3 * S, ra = F.holz;
    kasten(i, j, i + w, j + h, z0 - 2 * S, z0, glatt(2.4), glatt(3), F.stein);
    let a = i + .35, b = j + .35, c = i + w - .35, d = j + h - .35, z = z0; for (let k = 0; k < 3; k++) { const hh = (14 - k * 2) * S, last = k === 2; kasten(a, b, c, d, z, z + hh, wand(n + k, 2, 'stamm', !k), null, ra); // drei Dächer übereinander
      if (last) giebel(a, b, c, d, z + hh, quer, 1.1, ra, (u, v) => (u - (quer ? c - a : d - b) * A / 2) ** 2 + (v - 7 * S) ** 2 < 14 * S * S ? (Z.RR = F.gold, 3) : (Z.RR = ra, 2.8));
      const zz = dach(a, b, c, d, z + hh, quer, last ? 1.1 : .9, DA[0], n + k, !last, .26, last ? 1 : .5); z = last ? zz : zz - 3 * S; const e = Math.min(c - a, d - b) * .2; a += e; b += e; c -= e; d -= e }
    saeule(ci, cj, .06, z - 2 * S, z + 9 * S, F.gold) };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { dach(x, y, x + s, y + s, z, false, 1.3, st.ehre, n, true, .16) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
