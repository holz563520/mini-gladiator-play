// WAS DIE DATEI TUT: Baustil „Marmor und Säulen“ (marble) von „Stadt als ein Bild“ (Phase SD, gehört SD1a): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const F = ST.FARBE;
ST.STIL['marble'] = { name: 'Marmor und Säulen', form: 'sattel', steil: .5, waende: ['kalk', 'weiss', 'creme', 'kalk', 'rosa'], daecher: ['ziegel', 'ziegel', 'ziegelrot', 'ziegelalt', 'ziegel'], ehre: 'ziegelrot', muster: 'putz', wall: 'stein', wr: 'kalk', pflaster: 'pflaster',
  pracht: 'weiss', prachtdach: 'ziegelrot', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, st, kasten, dach, giebel, wand, glatt, saeulenreihe, schornstein } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa], w = i1 - i0, t = j1 - j0; let ho = 3 * S + stock * STK + plus * S;
    kasten(i0, j0, i1, j1, 0, ho, wand(n, stock), null, rw); const walm = n % 5 === 0, steil = st.steil * (n % 7 === 0 ? .85 : 1);
    if (!walm) giebel(i0, j0, i1, j1, ho, quer, steil, rw, (u, v) => v > 4 * S && v < 7 * S && Math.abs(u - (quer ? w : t) * A / 2) < 1.6 * S ? .3 : 3.1);
    const zz = dach(i0, j0, i1, j1, ho, quer, steil, da, n, walm);
    if (n % 3 === 0) schornstein(i0, j0, i1, j1, ho, zz, quer, steil);
    return zz };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const mar = F.weiss;
    const quer = h >= w, g = Math.min(w, h) / 4;
    for (let k = 0; k < 3; k++) kasten(i + k * .13, j + k * .13, i + w - k * .13, j + h - k * .13, k * 2.6 * S, (k + 1) * 2.6 * S, glatt(2.7), glatt(3.4), mar); const z = 7.8 * S, H1 = z + 30 * S * g;
    kasten(i + .9, j + .9, i + w - .9, j + h - .9, z, H1, (u, v) => 2.2, null, F.creme); saeulenreihe(i + .5, j + h - .5, i + w - .5, j + h - .5, 5, .13 * g + .03, z, H1, mar); saeulenreihe(i + w - .5, j + h - .5, i + w - .5, j + .5, 6, .13 * g + .03, z, H1, mar);
    kasten(i + .3, j + .3, i + w - .3, j + h - .3, H1, H1 + 4 * S, (u, v) => v > 2.6 * S ? 3.6 : u % 6 < 2 ? 2 : 3, null, mar);
    giebel(i + .3, j + .3, i + w - .3, j + h - .3, H1 + 4 * S, quer, .5, mar, (u, v) => { const x = u - (quer ? w : h) * A / 2 + .3 * A; if (x * x + (v - 5 * S) ** 2 < 14 * S * S) { Z.RR = F.gold; return 3.6 } Z.RR = mar; return v < 1.3 ? 3.9 : 2.5 });
    dach(i + .3, j + .3, i + w - .3, j + h - .3, H1 + 4 * S, quer, .5, st.ehre, 7, false, .14) };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { dach(x, y, x + s, y + s, z, false, .55, st.ehre, n, true, .16) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
