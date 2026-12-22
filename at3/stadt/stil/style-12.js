// WAS DIE DATEI TUT: Baustil „Felsterrassen“ (style-12) von „Stadt als ein Bild“ (Phase SD, gehört SD1c): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const { HT } = ST, F = ST.FARBE;
ST.STIL['style-12'] = { name: 'Felsterrassen', form: 'fels', waende: ['grau', 'stein', 'grau', 'kalk'], daecher: ['grau', 'stein', 'grau'], ehre: 'schiefer', muster: 'quader', wall: 'stein', wr: 'stein', pflaster: 'stein',
  pracht: 'grau', prachtdach: 'schiefer', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, st, kasten, dach, flachdach, wand, mauerw, zinne, glatt } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa], w = i1 - i0, t = j1 - j0; let ho = 3 * S + stock * STK + plus * S;
    const rd = F[wa], m = wand(n, stock);
    if (stock > 1 && Math.min(w, t) > 1.4) { let a = i0, b = j0, c = i1, d = j1, z = 0; const h = ho / stock; // Stufen, nach vorn und rechts zurückgesetzt
      for (let k = 0; k < stock; k++) { kasten(a, b, c, d, z, z + h, m, flachdach(n, (c - a) * A, (d - b) * A), rw, rd); z += h; const e = .22; c -= e; d -= e; if (k & 1) a += .1 }
      return ho }
    kasten(i0, j0, i1, j1, 0, ho, m, flachdach(n, w * A, t * A), rw, rd); const r = HT[(n * 11) & 4095];
    if (r > .72 && stock > 1 && w > 1.5 && t > 1.5) kasten(i0 + .15, j0 + .15, i0 + w * .55, j0 + t * .55, ho, ho + STK * .8, wand(n + 3, 1, st.muster, false), flachdach(n + 1, w * .4 * A, t * .4 * A), rw, rd); // Dachstube
    return ho };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2;
    kasten(i, j, i + w, j + h, 0, 36 * S, (u, v) => { const a = u % (9 * S); return v > 31 * S ? 4 : v < 26 * S && v > 3 * S ? (a < 3 * S ? 4 : .6 + v * .02) : 3 }, mauerw(3, 6, 11), F.stein);
    kasten(i + .7, j + .7, i + w - .7, j + h - .7, 36 * S, 52 * S, (u, v) => v > 13 * S ? 4 : u % (8 * S) < 3 * S ? 3.6 : 1, glatt(3.2), F.grau);
    kasten(ci - .5, cj - .5, ci + .5, cj + .5, 52 * S, 62 * S, glatt(3), null, F.grau);
    dach(ci - .5, cj - .5, ci + .5, cj + .5, 62 * S, false, 1.1, st.ehre, 5, true, .1) };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { kasten(x - .08, y - .08, x + s + .08, y + s + .08, z, z + 5 * S, zinne(5 * S, 3.4), glatt(3.2), F[st.wr]) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
