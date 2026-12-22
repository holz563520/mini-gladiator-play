// WAS DIE DATEI TUT: Baustil „Stufenbauten“ (step-pyramid) von „Stadt als ein Bild“ (Phase SD, gehört SD1a): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const { HT } = ST, F = ST.FARBE;
ST.STIL['step-pyramid'] = { name: 'Stufenbauten', form: 'stufig', waende: ['ocker', 'rosa', 'lehm', 'creme'], daecher: ['ocker', 'lehm', 'creme'], ehre: 'rot', muster: 'band', wall: 'lehm', wr: 'ocker', pflaster: 'pflaster',
  pracht: 'ocker', prachtdach: 'rot', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, st, M, akz, fl, kasten, flachdach, wand, zinne, glatt, rauch } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa], w = i1 - i0, t = j1 - j0; let ho = 3 * S + stock * STK + plus * S;
    const rd = F[wa], m = wand(n, stock);
    if (stock > 1 && Math.min(w, t) > 1.4) { let a = i0, b = j0, c = i1, d = j1, z = 0; const h = ho / stock; // Stufen, nach vorn und rechts zurückgesetzt
      for (let k = 0; k < stock; k++) { kasten(a, b, c, d, z, z + h, (u, v) => v > h - 2.4 * S ? 4.3 : v > h - 4.4 * S && k === stock - 1 ? 1.4 : m(u, v + k * STK), flachdach(n, (c - a) * A, (d - b) * A), rw, rd); z += h; const e = .22; c -= e; d -= e; if (k & 1) a += .1 }
      return ho }
    kasten(i0, j0, i1, j1, 0, ho, m, flachdach(n, w * A, t * A), rw, rd); const r = HT[(n * 11) & 4095];
    if (r > .72 && stock > 1 && w > 1.5 && t > 1.5) kasten(i0 + .15, j0 + .15, i0 + w * .55, j0 + t * .55, ho, ho + STK * .8, wand(n + 3, 1, st.muster, false), flachdach(n + 1, w * .4 * A, t * .4 * A), rw, rd); // Dachstube
    else if (r > .55 && r < .72) { Z.RR = F[r > .64 ? akz : 'filz']; const x = i0 + w * .3, y = j0 + t * .75; fl(x, y, ho + 6 * S, w * .5, 0, 0, 0, -t * .45, 2 * S, w * .5 * A, 8, .3, u => (u / (3 * S) | 0) & 1 ? 2.5 : 4.2) } // Sonnensegel
    return ho };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2, E = F[st.ehre];
    const r = Math.min(w, h) / 2, k = 4;
    for (let a = 0; a < k; a++) { const e = r - a * r * .21, z = a * 12 * S;
    kasten(ci - e, cj - e, ci + e, cj + e, z, z + 12 * S, (u, v) => Math.abs(u - e * A) < 5 * S ? (v % 3 < 1 ? 2 : 4) : v > 9.6 * S ? 4.4 : u % 11 < 2 ? 2.2 : 3, glatt(3.7), F[a & 1 ? 'creme' : st.waende[M.farbe % st.waende.length]]) } const e = r * .26, z = 48 * S;
    kasten(ci - e, cj - e, ci + e, cj + e, z, z + 10 * S, (u, v) => Math.abs(u - e * A) < 2.5 * S && v < 7 * S ? .3 : 3, null, F.kalk);
    kasten(ci - e - .1, cj - e - .1, ci + e + .1, cj + e + .1, z + 10 * S, z + 13 * S, glatt(3), glatt(3.6), E); rauch(ci, cj, z + 14 * S, 18, n, 'glut') };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { kasten(x - .08, y - .08, x + s + .08, y + s + .08, z, z + 5 * S, zinne(5 * S, 3.4), glatt(3.2), F[st.wr]) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
