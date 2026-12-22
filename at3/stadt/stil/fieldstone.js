// WAS DIE DATEI TUT: Baustil „Feldstein“ (fieldstone) von „Stadt als ein Bild“ (Phase SD, gehört SD1b): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const F = ST.FARBE;
ST.STIL['fieldstone'] = { name: 'Feldstein', form: 'giebel', steil: .85, waende: ['stein', 'grau', 'stein', 'kalk'], daecher: ['stroh', 'schiefer', 'stroh', 'strohgrau', 'moos'], ehre: 'schiefer', muster: 'feldstein', wall: 'stein', wr: 'stein', pflaster: 'erde',
  pracht: 'grau', prachtdach: 'schiefer', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, st, kasten, dach, giebel, wand, mauerw, glatt, schornstein } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa], w = i1 - i0, t = j1 - j0; let ho = 3 * S + stock * STK + plus * S;
    kasten(i0, j0, i1, j1, 0, ho, wand(n, stock), null, rw); const steil = st.steil * (n % 7 === 0 ? .85 : 1);
    giebel(i0, j0, i1, j1, ho, quer, steil, rw, (u, v) => v > 4 * S && v < 7 * S && Math.abs(u - (quer ? w : t) * A / 2) < 1.6 * S ? .3 : 3.1);
    const zz = dach(i0, j0, i1, j1, ho, quer, steil, da, n, false);
    if (n % 3 === 0) schornstein(i0, j0, i1, j1, ho, zz, quer, steil);
    return zz };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2;
    const quer = h >= w, r = Math.min(w, h) / 2, z = 3 * S, ra = F.stein;
    kasten(i, j, i + w, j + h, S, z, glatt(2.4), glatt(3), F.stein);
    const a = i + .35, b = j + .35, c = i + w - .35, d = j + h - .35, hh = 28 * S; kasten(a, b, c, d, z, z + hh, wand(n, 2, 'feldstein'), null, ra);
    giebel(a, b, c, d, z + hh, quer, 1.1, ra, (u, v) => (u - (quer ? c - a : d - b) * A / 2) ** 2 + (v - 7 * S) ** 2 < 14 * S * S ? (Z.RR = F.gold, 3) : (Z.RR = ra, 2.8)); dach(a, b, c, d, z + hh, quer, 1.1, st.ehre, n, false, .26, 1);
    // Turm
    const e = r * .36, x = quer ? ci - e : i + .3, y = quer ? j + .3 : cj - e; kasten(x, y, x + 2 * e, y + 2 * e, 0, 62 * S, (u, v) => v > 48 * S && v < 57 * S && Math.abs(u - e * A) < 3 * S ? .3 : mauerw(3)(u, v), null, F.stein); dach(x, y, x + 2 * e, y + 2 * e, 62 * S, false, 2, st.ehre, 4, true, .14) };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { dach(x, y, x + s, y + s, z, false, 1.3, st.ehre, n, true, .16) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
