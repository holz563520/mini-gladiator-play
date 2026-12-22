// WAS DIE DATEI TUT: Baustil „Zelte“ (tents) von „Stadt als ein Bild“ (Phase SD, gehört SD1a): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const { HT } = ST, F = ST.FARBE;
ST.STIL['tents'] = { name: 'Zelte', form: 'zelt', waende: ['filz', 'creme', 'filz', 'lehm'], daecher: ['filz', 'rot', 'creme', 'blau', 'ocker', 'filz'], ehre: 'gold', muster: 'tuch', wall: 'palisade', wr: 'holz', pflaster: 'erde',
  pracht: 'filz', prachtdach: 'rot', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, STK, DA, fl, rund, kegel, rm, glatt, G2, saeule } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa], w = i1 - i0, t = j1 - j0; stock = Math.min(2, stock); let ho = 3 * S + stock * STK + plus * S; ho = Math.min(ho, 3 * S + stock * STK * .8);
    const lang = Math.max(w, t) / Math.min(w, t) > 1.35, teil = lang ? 2 : 1, str = HT[(n * 5) & 4095] < .5; // längliches Grundstück: großes und kleines Zelt
    for (let k = 0; k < teil; k++) { const a = w > t, ci = lang && a ? i0 + w * (k ? .76 : .3) : i0 + w / 2, cj = lang && !a ? j0 + t * (k ? .3 : .76) : j0 + t / 2, r = Math.min(w, t) / 2 * (lang ? (k ? .78 : 1) : 1) * .96, h = (k ? .72 : 1) * ho * (r < .7 ? .6 : 1), rk = 9 * S * r + 3 * S;
      rund(ci, cj, r * .86, 0, h * .8, 12, (u, v) => v > h * .8 - 2.5 * S ? 1.2 : 3, rw); Z.RR = F.holz; // Tür auf der Lichtseite
      fl(ci - .16, cj + r * .86, 0, .34, 0, 0, 0, 0, Math.min(h * .7, 8 * S), 6, 8, 0, glatt(.2));
      const f = (u, v) => v < HT[((u | 0) + n) & 4095] * 1.8 * S ? -99 : 3.2, f2 = (u, v) => v < HT[((u | 0) + n + 9) & 4095] * 1.8 * S ? -99 : str ? 2 : 3; f.v = f2; // Bahnen im Wechsel
      rund(ci, cj, r, h * .8 - 1, h * .8 + rk, 12, f, F[da], .1); rund(ci, cj, .1, h * .8 + rk, h * .8 + rk + 3 * S, 4, G2, F.holz) }
    return ho + 6 * S };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2;
    const r = Math.min(w, h) / 2;
    rund(ci, cj, r * .9, 0, 12 * S, 16, (u, v) => u % (8 * S) < 2 ? 1.6 : 3, F.rot); const f = glatt(3.3), g = glatt(3); f.v = g;
    for (let k = 0; k < 2; k++) { const m = (u, v) => v < HT[(u | 0) & 4095] * 3 * S ? -99 : 3.2, m2 = (u, v) => v < HT[(u | 0) & 4095] * 3 * S ? -99 : 1.7; m.v = m2;
    rund(ci, cj, k ? r * .55 : r, k ? 30 * S : 11 * S, k ? 58 * S : 34 * S, 16, m, k ? F.gold : F.filz, k ? .05 : r * .34) } saeule(ci, cj, .06, 56 * S, 68 * S, F.gold) };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { kegel(x + s / 2, y + s / 2, s * .75, z - S, z + 14 * S, 10, rm(n, 18 * S, DA[0]), F[DA[0]]) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
