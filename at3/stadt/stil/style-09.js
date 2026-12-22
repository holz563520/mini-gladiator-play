// WAS DIE DATEI TUT: Baustil „Langhäuser“ (style-09) von „Stadt als ein Bild“ (Phase SD, gehört SD1c): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück (elf Hausformen, sechs Hütten, Höfe der Reichen), die gemeinsamen aus wohnen.js gelten hier nicht mehr.
(function (ST) {
'use strict';
const { HT, h2 } = ST, F = ST.FARBE, NICHTS = {};
const SCHILDE = ['rot', 'gold', 'blau', 'weiss', 'teer', 'tuerkis'], LADEN = ['rot', 'blau', 'ocker', 'moos', 'tuerkis', 'teer'];
ST.STIL['style-09'] = { name: 'Langhäuser', form: 'lang', steil: 1.35, waende: ['holz', 'erde', 'teer', 'holz', 'creme'], daecher: ['schindel', 'soden', 'strohgrau', 'schiefer', 'stroh'], ehre: 'rot', muster: 'stamm', wall: 'palisade', wr: 'holz', pflaster: 'holz',
  pracht: 'holz', prachtdach: 'ziegelrot', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, st, DA, akz, eisig, X, Y, fl, HL, HR, fb, punkt, kasten, dach, giebel, rm, wand, glatt, G2, G3, saeule, fass } = Z;
  const zahl = n => k => HT[(n * 19 + k * 97 + 11) & 4095];

  /* Werkzeug: eine Seite des Hauses von vorn gedacht. q = 0: Vorderseite zeigt nach links unten, q = 1: nach rechts unten.
     a = entlang der Vorderseite von links nach rechts, t = Tiefe ab der Vorderkante (beides in Feldern), z = Höhe in Bildpunkten */
  const strich = (i, j, z, i2, j2, z2, ra, l = 2, vor = .12) => { const x = X(i, j), y = Y(i, j, z), dx = X(i2, j2) - x, dy = Y(i2, j2, z2) - y, m = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))); Z.RR = F[ra]; for (let k = 0; k <= m; k++) punkt(Math.round(x + dx * k / m), Math.round(y + dy * k / m), i + j + (i2 + j2 - i - j) * k / m + vor, l) };
  const blick = (i0, j0, i1, j1, q) => { const I = (a, t) => q ? i1 - t : i0 + a, J = (a, t) => q ? j1 - a : j1 - t, hv = q ? HR : HL, ecken = (a0, a1, t0, t1) => q ? [i1 - t1, j1 - a1, i1 - t0, j1 - a0] : [i0 + a0, j1 - t1, i0 + a1, j1 - t0];
    return { q, L: q ? j1 - j0 : i1 - i0, D: q ? i1 - i0 : j1 - j0, I, J, ecken,
      block: (a0, a1, t0, t1, z0, z1, mv, dk, ra, rd, ms = mv) => { const [x, y, x1, y1] = ecken(a0, a1, t0, t1); kasten(x, y, x1, y1, z0, z1, q ? ms : mv, dk, ra, rd, q ? mv : ms) },
      tafel: (a, t, z, w, h, ra, m) => { Z.RR = ra; q ? fl(i1 - t + .02, j1 - a, z, 0, -w, 0, 0, 0, h, w * A, h, hv, m) : fl(i0 + a, j1 - t + .02, z, w, 0, 0, 0, 0, h, w * A, h, hv, m) },
      schraeg: (a0, a1, t0, t1, z0, z1, d, n) => { const w = a1 - a0, h = t1 - t0, dz = z1 - z0, vL = Math.hypot(h * A * .7, dz), m = rm(n, vL, d); Z.RR = F[d]; q ? fl(i1 - t0, j1 - a0, z0, 0, -w, 0, -h, 0, dz, w * A, vL, HR * .75, m) : fl(i0 + a0, j1 - t0, z0, w, 0, 0, 0, -h, dz, w * A, vL, HL + .15, m) },
      linie: (a, t, z, a2, t2, z2, ra, l, vor) => strich(I(a, t), J(a, t), z, I(a2, t2), J(a2, t2), z2, ra, l, vor),
      haus: (a0, a1, t0, t1, s, p, n, laengs, wa, da, o) => haus(...ecken(a0, a1, t0, t1), s, p, n, laengs ? !!q : !q, wa, da, { ...o, tuer: o && o.tuer !== undefined ? o.tuer : q }) } };

  /* Wand: Steinsockel, Stämme, Bohlen oder Fachwerk, Fenster mit Rahmen und Läden, höchstens eine Tür */
  function fassade(n, ho, wa, tuer, breit) { const e = zahl(n), ns = Math.max(1, Math.round(ho / (STK * .95))), hS = ho / ns, ra = F[wa], lad = F[LADEN[e(1) * 6 | 0]], fach = wa === 'erde' || wa === 'creme', bohle = !fach && e(2) < .4, offen = e(3), th = Math.min(hS - 2, 9 * S), tw = Math.max(4, 5.4 * S), tx = Math.max(1, (breit - tw) * (.2 + e(4) * .6)), so = 2.2 * S, wo = hS * .36, wb = hS * .78, fw = Math.max(2, 3.2 * S), lb = Math.max(1, 1.7 * S), fa = fb * 1.12;
    const m = (u, v) => { const y = v / hS | 0, s = v - y * hS, x = u / fa | 0, a = u - x * fa - (fa - fw) / 2, c = u - tx;
      if (tuer && v < th + 1 && c > -1 && c < tw + 1) { if (c < 0 || c >= tw || v >= th) { Z.RR = F.holz; return 4 } Z.RR = lad; return c % 2 < 1 ? 1 : 1.8 }
      if (v < so) { Z.RR = F.stein; return 2.2 + (h2(u / 3 | 0, n) - .5) * 1.6 }
      const h0 = h2(x * 7 + n, y + 3); if (h0 < .62 && a > -lb && a < fw + lb && s > wo && s < wb && u < breit - 2) { if (a >= 0 && a < fw) { if (h0 < .07) { Z.RR = F.gold; return 3 } Z.RR = F.teer; return .3 } if (offen < .7) { Z.RR = lad; return a < 0 ? 3 : 2.2 } }
      if (y > 0 && s < 1.3) { Z.RR = F.teer; return fach ? .8 : 2.2 }
      Z.RR = ra; if (fach) { if (u < 1.4 || u > breit - 1.5 || u % (fa * .5) < 1 || h2(x, n) > .7 && Math.abs(s - (u - x * fa) * hS / fa) < .8) { Z.RR = F.teer; return 1 } return 3.5 }
      if (u < 1.5 || u > breit - 1.6) return 4.2; return bohle ? 3 - (u % 3 < 1 ? 1.1 : 0) : 3.1 - (v % 3 < 1 ? 1.2 : 0) }; m.w = 1; return m }

  /* Flicken auf der sichtbaren Dachseite: u in Feldern ab der linken Kante, f von der Traufe (0) bis zum First (1) */
  const flicken = (i0, j0, i1, j1, ho, quer, steil, u, w, f, g, ra, m) => { const o = .2, V = (quer ? i1 - i0 : j1 - j0) / 2 + o, sl = steil * A, z = ho - sl * o + f * V * sl, dz = g * V * sl; Z.RR = F[ra]; quer ? fl(i1 + o - f * V + .02, j0 + u, z, 0, w, 0, -g * V, 0, dz, w * A, g * V * A * 1.2, HR * .8, m) : fl(i0 + u, j1 + o - f * V + .02, z, w, 0, 0, 0, -g * V, dz, w * A, g * V * A * 1.2, HL + .15, m) };

  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück. o: tuer (0 links, 1 rechts, −1 keine), pracht, kahl (ohne Aufbauten) */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da, o = NICHTS) => {
    const rw = F[wa], e = zahl(n), w = i1 - i0, t = j1 - j0, br = quer ? w : t, lg = quer ? t : w, ho = Math.max(6 * S, (3 * S + stock * STK + plus * S) * .72), steil = st.steil * (n % 7 === 0 ? .85 : 1) * (br > 2.2 ? .8 : 1), tuer = o.tuer === undefined ? 0 : o.tuer;
    kasten(i0, j0, i1, j1, 0, ho, fassade(n, ho, wa, tuer === 0, w * A), null, rw, rw, fassade(n + 9, ho, wa, tuer === 1, t * A));
    // Giebel: Bretter, Luke, bei Reichen bemalt
    const gb = br * A, gh = br / 2 * steil * A, bunt = o.pracht ? st.ehre : e(5) < .16 ? LADEN[e(6) * 6 | 0] : null, gm = (u, v) => { const x = Math.abs(u - gb / 2); if (v < 1.2) { Z.RR = F.teer; return 1.6 } if (v > gh * .3 && v < gh * .3 + 3.6 * S && x < 1.7 * S) { Z.RR = F.teer; return .3 } if (bunt) { const k = (x + v * 1.1) % (5 * S); if (k < 1.3) { Z.RR = F.gold; return 3.4 } Z.RR = F[bunt]; return 2.6 } Z.RR = rw; return 3 - (u % 3 < 1 ? 1.1 : 0) }; gm.w = 1;
    giebel(i0, j0, i1, j1, ho, quer, steil, rw, gm);
    const zz = dach(i0, j0, i1, j1, ho, quer, steil, da, n, false), ci = (i0 + i1) / 2, cj = (j0 + j1) / 2, R = .2, gras = da === 'soden' || da === 'moos';
    // Windbretter am Giebel, über dem First gekreuzt: bei Reichen als vergoldete Drachenköpfe
    const wo = o.pracht ? 'gold' : 'holz', hb = (br / 2 + R) * .84, zu = zz - hb * steil * A, k = .17, hoch = (o.pracht ? 6 : 3.4) * S;
    for (const s of [-1, 1]) quer ? (strich(ci + s * hb, j1 + R, zu, ci, j1 + R, zz, 'holz', 3.8, .16), strich(ci, j1 + R, zz, ci + s * k, j1 + R, zz + hoch, wo, 4, .3)) : (strich(i1 + R, cj + s * hb, zu, i1 + R, cj, zz, 'holz', 3.2, .16), strich(i1 + R, cj, zz, i1 + R, cj + s * k, zz + hoch, wo, 3.6, .3));
    if (!o.kahl) {
      if (lg > 1.3 && e(7) < .4) { const x = quer ? ci : i0 + w * .4, y = quer ? j0 + t * .5 : cj; dach(x - .24, y - .2, x + .24, y + .2, zz + .5 * S, quer, 1, da, n + 3, false, .1) } // Rauchhaube
      else if (n % 3 === 0) Z.schornstein(i0, j0, i1, j1, ho, zz, quer, steil);
      if (!eisig && lg > 1.2) { const u = .15 + e(8) * (lg - .9); if (e(9) < .34) flicken(i0, j0, i1, j1, ho, quer, steil, u, .5 + e(10) * .25, .2 + e(11) * .3, .34, gras ? 'schindel' : ['schindel', 'strohgrau', 'schiefer', 'teer'][e(12) * 4 | 0], (a, v) => 2.8 - (v % 3 < 1 ? .9 : 0) - (a % 4 < 1 ? .4 : 0)); // geflickt
        else if (gras && e(9) < .7) flicken(i0, j0, i1, j1, ho, quer, steil, .1, lg, .1, .75, 'bluete', (a, v) => h2((a / 1.6 | 0) + n, v / 1.6 | 0) > .975 ? 3.4 : -99); // Blumen auf dem Grasdach
        else if (e(9) > .84) { const uu = lg * .3 + e(8) * lg * .25, V = br / 2 + R, f = .34, z = ho - R * steil * A + f * V * steil * A; if (quer) { const x = i1 + R - f * V; dach(x - .42, j0 + uu, x + .06, j0 + uu + .5, z + 4 * S, false, .9, da, n + 5, false, .07); kasten(x - .4, j0 + uu + .04, x, j0 + uu + .46, z - S, z + 4 * S, (a, v) => a > 1.5 && a < 5.5 * S && v > 1.6 ? .3 : 3, null, rw) } else { const y = j1 + R - f * V; dach(i0 + uu, y - .42, i0 + uu + .5, y + .06, z + 4 * S, true, .9, da, n + 5, false, .07); kasten(i0 + uu + .04, y - .4, i0 + uu + .46, y, z - S, z + 4 * S, (a, v) => a > 1.5 && a < 5.5 * S && v > 1.6 ? .3 : 3, null, rw) } } } } // Gaube
    return zz };

  /* Kleinteile */
  const schilde = (g, a, t, z, w, n) => { const p = 6.4 * S, r = 2.7 * S, m = (u, v) => { const x = u / p | 0, c = u - x * p - p / 2, d = v - p / 2, q = c * c + d * d; if (q > r * r) return -99; if (q < 1.1) { Z.RR = F.gold; return 4 } Z.RR = F[SCHILDE[(x * 5 + n) % 6]]; return c * d > 0 ? 3.4 : 1.8 }; m.w = 1; g.tafel(a, t, z, Math.floor(w * A / p) * p / A, p, F.rot, m) };
  const stapel = (g, a0, a1, t0, t1, h) => { const m = (u, v) => { const y = v / 2.6 | 0, x = (u + (y & 1) * 1.4) % 2.8; return x < .8 || v % 2.6 < .7 ? .8 : 4 + (h2(u / 2.8 | 0, y) - .5) }; g.block(a0, a1, t0, t1, 0, h * S, m, glatt(3), F.holz, F.holz, (u, v) => 2.6 - (v % 2.6 < .8 ? 1.4 : 0)) };
  const zaun = (g, a0, a1, t0, t1, h) => g.block(a0, a1, t0, t1, 0, h * S, (u, v) => v > h * S - 1.6 && u % 3 < 1.2 ? -99 : u % 3 < 1 ? 1.4 : 3.1, null, F.holz);
  const pfosten = (g, a, t, z0, z1) => g.block(a - .04, a + .04, t - .04, t + .04, z0, z1, G3, null, F.holz);
  const treppe = (g, a0, a1, t0, t1, z) => { const k = Math.max(3, Math.round(z / (2.4 * S))), w = (a1 - a0) / k; for (let x = 0; x < k; x++) g.block(a0 + x * w, a0 + (x + 1) * w, t0, t1, Math.max(0, z * (x - 1) / k), z * (x + 1) / k, G2, glatt(3.8), F.holz) };

  /* Hausformen. g = blick(…), c = { n, e, s Stockwerke, p, wa, da }. Alles bleibt auf dem Grundstück */
  const NEBEN = { schindel: 'soden', soden: 'schindel', strohgrau: 'schindel', stroh: 'soden', schiefer: 'schindel', moos: 'strohgrau' };
  const FORM = {
    schlicht(g, c) { const v = .06 + c.e(20) * .14; g.haus(.04, g.L - .06, v, g.D, c.s, c.p, c.n, c.e(21) < .6, c.wa, c.da); if (c.e(22) < .5) stapel(g, .1, .1 + g.L * .3, 0, v + .02, 5) },
    laube(g, c) { const h = Math.max(6 * S, (3 * S + c.s * STK) * .72); g.haus(0, g.L, .5, g.D, c.s, c.p, c.n, true, c.wa, c.da); g.block(0, g.L, .04, .5, 0, 1.6 * S, G2, (u, v) => 3.4 - (u % 3 < 1 ? .9 : 0), F.holz); for (let k = 0; k < 4; k++) pfosten(g, .08 + (g.L - .16) * k / 3, .1, 1.6 * S, h * .62); g.schraeg(-.04, g.L + .04, -.02, .56, h * .58, h * .92, NEBEN[c.da], c.n + 4); if (c.e(23) < .5) schilde(g, .2, .5, h * .28, g.L - .3, c.n) },
    ecke(g, c) { const k = g.L * .5; g.haus(0, g.L, g.D * .46, g.D, c.s, c.p, c.n, true, c.wa, c.da, { kahl: 1 }); g.haus(0, k, 0, g.D * .6, Math.max(1, c.s - (c.e(24) < .6 ? 1 : 0)), 1, c.n + 2, false, c.wa, c.da, { tuer: -1 }); zaun(g, k, g.L, .02, .06, 5); stapel(g, k + .12, g.L - .08, g.D * .3, g.D * .46, 6); if (c.e(25) < .6) fass(g.I(g.L - .22, .28), g.J(g.L - .22, .28)) },
    grassode(g, c) { const [x, y, x1, y1] = g.ecken(.06, g.L - .1, .06, g.D - .04), h = 4 * S, br = g.L - .16, sl = Math.min(1.15, 1.9 / br); g.block(.06, g.L - .1, .06, g.D - .04, 0, h, (u, v) => 2.4 + (h2(u / 4 | 0, v / 3 | 0) - .5) * 1.8, null, F.stein); const gh = br / 2 * sl * A, m = (u, v) => { const z = Math.abs(u - br * A / 2); if (z < 2.4 * S && v < 6.4 * S) { Z.RR = F.rot; return z > 1.6 * S || v > 5.6 * S ? 3.6 : 1.4 } Z.RR = F.holz; return 3 - (u % 3 < 1 ? 1.2 : 0) }; m.w = 1; const quer = !g.q; giebel(x, y, x1, y1, h, quer, sl, F.holz, m); dach(x, y, x1, y1, h, quer, sl, 'soden', c.n, false, .22); flicken(x, y, x1, y1, h, quer, sl, .05, g.D - .2, .06, .8, 'bluete', (a, v) => h2((a / 1.7 | 0) + c.n, v / 1.7 | 0) > .97 ? 3 : -99); Z.schornstein(x, y, x1, y1, h, h + gh, quer, sl) },
    anbau(g, c) { const h = Math.max(6 * S, (3 * S + c.s * STK) * .72), w = g.L * (.5 + c.e(26) * .25), a = c.e(27) < .5 ? 0 : g.L - w; g.haus(0, g.L - .08, .62, g.D, c.s, c.p, c.n, true, c.wa, c.da, { tuer: a ? 0 + g.q : g.q }); g.block(a, a + w, .06, .62, 0, h * .5, fassade(c.n + 8, h * .5, 'teer', true, w * A), null, F.teer); g.schraeg(a - .08, a + w + .08, -.06, .66, h * .44, h * .92, NEBEN[c.da], c.n + 7); const r = a ? 0 : w; stapel(g, r + .08, r + g.L - w - .14, .42, .6, 7) },
    turm(g, c) { const h = Math.max(6 * S, (3 * S + c.s * STK) * .72) + 10 * S, a = c.e(28) < .5 ? 0 : g.L - .84; g.haus(0, g.L, .3, g.D, Math.max(1, c.s - 1), c.p, c.n, true, c.wa, c.da); const [x, y, x1, y1] = g.ecken(a, a + .84, 0, .84); kasten(x, y, x1, y1, 0, h, fassade(c.n + 3, h, 'holz', false, .84 * A), null, F.holz); kasten(x - .07, y - .07, x1 + .07, y1 + .07, h - 5 * S, h - S, (u, v) => u % 4 < 1.2 ? 1 : 3.4, glatt(3), F.holz); dach(x, y, x1, y1, h, false, 1.25, c.da, c.n + 6, true, .2) },
    ruine(g, c) { const h = Math.max(7 * S, (3 * S + c.s * STK) * .5), k = g.L * .5; g.haus(0, k, .1, g.D, Math.max(1, c.s - 1), 0, c.n, true, c.wa, c.da, { kahl: 1 }); const br = (u, v) => v > h * (.35 + .6 * h2(u / 3 | 0, c.n)) ? -99 : 2.4 - (v % 3 < 1 ? 1 : 0); g.block(k, g.L, g.D - .1, g.D - .02, 0, h, br, null, F.teer); g.block(g.L - .1, g.L, .1, g.D, 0, h, br, null, F.teer); g.block(k, g.L, .1, .16, 0, h * .6, br, null, F.teer); const zz = h + g.D * .5 * A * .9; for (let x = 0; x < 3; x++) { const a = k + .14 + x * (g.L - k) * .32, f = x === 1 ? .55 : 1; g.linie(a, .1, h * .8, a, .1 + (g.D / 2 - .1) * f, h * .8 + (zz - h * .8) * f, 'holz', 2.6, .1); g.linie(a, g.D, h * .8, a, g.D / 2, zz, 'teer', 3, .1) } g.linie(k, g.D / 2, zz, g.L - .3, g.D / 2, zz, 'holz', 3.2, .1); if (c.e(29) < .5) Z.gruen(g.I(k + .5, .6), g.J(k + .5, .6), .4, c.n) },
    tor(g, c) { g.haus(0, g.L, .08, g.D, Math.max(2, c.s), c.p, c.n, true, c.wa, c.da, { tuer: -1 }); const w = Math.min(.95, g.L * .42), a = (g.L - w) / 2, h = 12 * S, b = w * A, m = (u, v) => { const x = Math.abs(u - b / 2), r = b / 2; if (v > h - r && x * x + (v - h + r) ** 2 > r * r) return -99; if (x > r - 1.4 || v > h - r && x * x + (v - h + r) ** 2 > (r - 1.4) ** 2) { Z.RR = F.holz; return 4.4 } if (v < 3 * S) { Z.RR = F.erde; return 1 + v * .1 } Z.RR = F.teer; return .3 }; m.w = 1; g.tafel(a, .07, 0, w, h, F.holz, m); schilde(g, a - .02, .07, h + 1, w, c.n) },
    galerie(g, c) { const s = Math.max(2, c.s), z = STK * .72 + 2 * S; g.haus(0, g.L, .36, g.D, s, c.p, c.n, true, c.wa, c.da, { tuer: -1 }); g.block(.5, g.L, .04, .36, z - 1.4 * S, z, G2, glatt(3.8), F.holz); g.tafel(.5, .04, z, g.L - .5, 4 * S, F.holz, (u, v) => v > 4 * S - 1.3 || u % 3 < 1 ? 3.8 : -99); for (let k = 0; k < 3; k++) pfosten(g, .54 + (g.L - .6) * k / 2, .08, 0, z + 4 * S); treppe(g, 0, .56, .08, .34, z); g.tafel(.7, .34, z, 4.4 * S / A, 8 * S, F.rot, u => u < 1 ? 3.4 : 1.6); if (c.e(30) < .6) stapel(g, .8, g.L - .1, .14, .34, 5) },
    zwilling(g, c) { const k = g.L * (.46 + c.e(31) * .1); g.haus(0, k - .04, .02, g.D, c.s, c.p, c.n, false, c.wa, c.da); g.haus(k + .06, g.L, .16, g.D, Math.max(1, c.s + (c.e(32) < .5 ? -1 : 0)), 2, c.n + 4, false, c.wa === 'holz' ? 'erde' : 'holz', NEBEN[c.da], { tuer: -1 }) },
    halle(g, c) { const h = Math.max(6 * S, (3 * S + c.s * STK + c.p * S) * .72); g.haus(0, g.L, .16, g.D, c.s, c.p, c.n, c.e(33) < .7, 'holz', c.da, { pracht: 1 }); schilde(g, .06, .16, h - 7 * S, g.L - .08, c.n); for (const a of [.05, g.L - .05]) g.linie(a, 0, 0, a, .15, h * .8, 'holz', 3.8) } };
  const ARM = ['grassode', 'schlicht', 'anbau', 'ruine', 'grassode', 'ecke', 'anbau', 'laube'], MITTE = ['laube', 'ecke', 'galerie', 'anbau', 'zwilling', 'tor', 'turm', 'schlicht', 'zwilling', 'galerie'], REICH = ['halle', 'turm', 'galerie', 'halle', 'tor', 'laube', 'zwilling', 'ecke'];
  const RAND = { grassode: 1, ruine: 1, anbau: 1 };

  // Hütten der Armen, ein Feld groß
  function huette(b, n, e, da) { const q = e(1) < .5 ? 1 : 0, g = blick(b.i + .06, b.j + .06, b.i + .94, b.j + .94, q), f = e(2) * 6 | 0, c = .06 + e(3) * .1, L = g.L, D = g.D, wa = ['holz', 'teer', 'erde'][e(4) * 3 | 0], alt = ['strohgrau', 'schindel', 'soden', 'teer', da][e(5) * 5 | 0];
    const klein = (a0, a1, t0, t1, h, sl, d, fr) => { const [x, y, x1, y1] = g.ecken(a0, a1, t0, t1), qu = fr ? !q : !!q, bw = (qu ? x1 - x : y1 - y) * A, m = (u, v) => v < 1 ? 1 : 3 - (u % 3 < 1 ? 1.2 : 0), t = (u, v) => Math.abs(u - bw * .5) < 2 * S && v < 6.5 * S ? .3 : m(u, v); if (h > 0) g.block(a0, a1, t0, t1, 0, h, t, null, F[wa], F[wa], m); giebel(x, y, x1, y1, h, qu, sl, F[wa], h > 0 ? m : (u, v) => Math.abs(u - bw * .5) < 2 * S && v < 6 * S ? .3 : m(u, v)); return dach(x, y, x1, y1, h, qu, sl, d, n, false, .12) };
    if (f === 0) { klein(c, L - .06, .05, D, 0, 1.5, alt, true); g.linie(L / 2 - .2, .04, 13 * S, L / 2 + .2, .04, 13 * S, 'holz', 3.6) } // Nurdachhaus
    else if (f === 1) { const h = (6 + e(6) * 2) * S; g.block(c, L, .16, D, 0, h, fassade(n, h, wa, true, (L - c) * A), null, F[wa]); g.schraeg(c - .08, L + .06, 0, D, h - S, h + 5 * S, alt, n); fass(g.I(.12, .1), g.J(.12, .1)) } // Schuppen mit Fass
    else if (f === 2) { klein(c, L - .04, .04, D, 3 * S, 1, 'soden', true) } // Erdhütte
    else if (f === 3) { klein(c, L, .22, D, (6 + e(6) * 3) * S, 1.05, alt, false); stapel(g, .1, .55, .04, .2, 5) }
    else if (f === 4) { const h = 9 * S; for (const [a, t] of [[.08, .1], [L - .08, .1], [.08, D - .1], [L - .08, D - .1]]) pfosten(g, a, t, 0, h); g.block(.1, L * .62, .3, D - .08, 0, 5 * S, G2, glatt(3), F.teer, F.strohgrau); g.schraeg(0, L, 0, D, h - 2 * S, h + 4 * S, e(7) < .5 ? 'teer' : alt, n) } // Unterstand
    else { klein(c, L * .66, .1, D, 7 * S, 1.2, alt, true); g.block(L * .66, L, .3, D, 0, 5 * S, fassade(n, 5 * S, 'teer', false, 9), null, F.teer); g.schraeg(L * .62, L + .05, .2, D, 4 * S, 8 * S, 'schindel', n + 2) } }

  /* Grundrisse der Wohnhäuser */
  function wohnen(b, art, K) { const { n, i0, j0, i1, j1, w, h, wa, da, bod } = K, e = zahl(n + 5), arm = b.m === undefined ? .5 : b.m;
    if (art === 'bude1') return huette(b, n, e, da);
    if (art === 'domus' || art === 'villa' || art === 'palazzo') return gutshof(b, art, K, e);
    bod(2.4, 'erde'); const q = w === h ? (e(1) < .5 ? 1 : 0) : h > w ? 1 : 0, g = blick(i0, j0, i1, j1, q), geld = 1.05 - arm + (art === 'stadthaus' ? .12 : art === 'kate' ? -.45 : -.1) + (e(2) - .5) * .5, L = geld < .3 ? ARM : geld < .8 ? MITTE : REICH;
    let f = L[e(3) * L.length | 0]; if (art === 'mietshaus' && RAND[f] && b.stock > 1) f = f === 'ruine' && e(4) < .5 ? 'ruine' : 'galerie'; if (b.mast && f === 'grassode') f = 'schlicht';
    FORM[f](g, { n, e, s: b.stock, p: b.plus, wa, da }) }

  // Höfe der Reichen: Halle hinten, Flügel, Vorratshaus auf Stelzen, Palisade mit Tor
  function gutshof(b, art, { n, i0, j0, i1, j1, w, h, wa, da, bod }, e) { const gross = art === 'palazzo', q = e(1) < .5 ? 1 : 0, g = blick(i0, j0, i1, j1, q), L = g.L, D = g.D, t = art === 'domus' ? 1.35 : gross ? 2.1 : 1.6, s = b.stock + (gross ? 1 : 0); bod(2.8, 'gras');
    g.haus(0, L, D - t, D, s, b.plus, n, true, 'holz', da, { pracht: 1, tuer: q }); schilde(g, .1, D - t, Math.max(6 * S, (3 * S + s * STK) * .72) - 6.5 * S, L - .2, n);
    const v = e(4) < .5, a = v ? 0 : L - t * .72; g.haus(a, a + t * .72, .3, D - t + .1, Math.max(1, s - 1), 0, n + 3, false, wa, NEBEN[da], { tuer: -1 }); const x = v ? t * .72 : .1, x1 = v ? L - .1 : L - t * .72;
    if (art !== 'domus') { const p = v ? L - 1.05 : .15; for (const [c, d] of [[0, 0], [.8, 0], [0, .7], [.8, .7]]) pfosten(g, p + .05 + c, .75 + d, 0, 6 * S); const [y, z, y1, z1] = g.ecken(p, p + .9, .7, 1.5); kasten(y, z, y1, z1, 6 * S, 14 * S, (u, m) => 3 - (m % 3 < 1 ? 1.1 : 0), null, F.holz); dach(y, z, y1, z1, 14 * S, !q, 1.1, 'soden', n + 8, false, .14) }
    if (gross) { const [y, z, y1, z1] = g.ecken(v ? L - 1.5 : 0, v ? L : 1.5, D - 1.5, D); kasten(y, z, y1, z1, 0, 46 * S, fassade(n + 2, 46 * S, 'holz', false, 1.5 * A), null, F.holz); dach(y, z, y1, z1, 46 * S, false, 1.2, st.ehre, n, true, .2) }
    const m = (x + x1) / 2; g.linie(m, .5, 0, m, .5, 12 * S, 'holz', 3.4); g.tafel(m, .5, 5 * S, .4, 7 * S, F[akz], u => 2.6 + (u % 3 < 1 ? 1 : 0)); // Banner im Hof
    Z.NR = b.nr; Z.gruen(g.I(m, D - t - .4), g.J(m, D - t - .4), .5, n); Z.NR = b.nr;
    zaun(g, 0, m - .3, 0, .06, 6); zaun(g, m + .3, L, 0, .06, 6); g.linie(m - .3, .02, 0, m - .3, .02, 11 * S, 'holz', 3.8); g.linie(m + .3, .02, 0, m + .3, .02, 11 * S, 'holz', 3.8); g.linie(m - .36, .02, 10 * S, m + .36, .02, 10 * S, 'gold', 3.4) }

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
  return { haus, wohnen, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
