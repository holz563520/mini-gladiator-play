// WAS DIE DATEI TUT: Baustil „Rundhütten“ (style-11) von „Stadt als ein Bild“ (Phase SD, gehört SD1c): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück, sonst gelten die gemeinsamen aus wohnen.js.
(function (ST) {
'use strict';
const F = ST.FARBE;
ST.STIL['style-11'] = { name: 'Rundhütten', form: 'rund', waende: ['rotlehm', 'lehm', 'ocker', 'rotlehm'], daecher: ['stroh', 'strohgrau', 'stroh', 'schilf'], ehre: 'ocker', muster: 'lehm', wall: 'dorn', wr: 'erde', pflaster: 'erde',
  pracht: 'rotlehm', prachtdach: 'stroh', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, DA, fl, rund, kegel, rm, glatt, saeule } = Z;
  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da) => {
    const rw = F[wa], w = i1 - i0, t = j1 - j0; stock = Math.min(2, stock); let ho = 3 * S + stock * STK + plus * S; ho = Math.min(ho, 3 * S + stock * STK * .8);
    const lang = Math.max(w, t) / Math.min(w, t) > 1.35, teil = lang ? 2 : 1; // längliches Grundstück: großes und kleines Rundhaus
    for (let k = 0; k < teil; k++) { const a = w > t, ci = lang && a ? i0 + w * (k ? .76 : .3) : i0 + w / 2, cj = lang && !a ? j0 + t * (k ? .3 : .76) : j0 + t / 2, r = Math.min(w, t) / 2 * (lang ? (k ? .78 : 1) : 1) * .96, h = (k ? .72 : 1) * ho * (r < .7 ? .6 : 1), rk = 15 * S * r + 3 * S;
      rund(ci, cj, r * .86, 0, h * .8, 12, glatt(3), rw); Z.RR = F.holz; // Tür auf der Lichtseite
      fl(ci - .16, cj + r * .86, 0, .34, 0, 0, 0, 0, Math.min(h * .7, 8 * S), 6, 8, 0, glatt(.2));
      const vL = rk + r * A * .5; rund(ci, cj, r * 1.02, h * .8 - 2 * S, h * .8 + rk, 12, rm(n + k, vL, da), F[da], .05) }
    return ho + 6 * S };

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2;
    const r = Math.min(w, h) / 2; rund(ci, cj, r * .84, 0, 17 * S, 16, (u, v) => (Math.abs((u % 12) - 6) < v % 9 * .5 ? 1.4 : 3.2), F.rotlehm); const vL = 50 * S; rund(ci, cj, r * 1.02, 14 * S, 46 * S, 16, rm(n, vL, DA[0]), F[DA[0]], r * .34); rund(ci, cj, r * .46, 42 * S, 62 * S, 12, rm(n + 1, 24 * S, 'stroh'), F.stroh, .04); saeule(ci, cj, .06, 60 * S, 68 * S, F.gold) };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { kegel(x + s / 2, y + s / 2, s * .75, z - S, z + 14 * S, 10, rm(n, 18 * S, DA[0]), F[DA[0]]) };
  return { haus, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
