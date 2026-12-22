// WAS DIE DATEI TUT: Baustil „Weiß mit Kuppeln“ (style-10) von „Stadt als ein Bild“ (Phase SD, gehört SD1c): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück (zwölf Hausformen, sechs Hütten, Höfe der Reichen), die gemeinsamen aus wohnen.js gelten hier nicht mehr.
(function (ST) {
'use strict';
const { HT, h2, n2 } = ST, F = ST.FARBE, NICHTS = {};
const LADEN = ['blau', 'blau', 'tuerkis', 'blau', 'rot', 'moos'], TUCH = ['rot', 'gold', 'blau', 'weiss', 'tuerkis', 'lila'], DECK = { weiss: 'kalk', kalk: 'creme', creme: 'kalk', rosa: 'rosa' };
ST.STIL['style-10'] = { name: 'Weiß mit Kuppeln', form: 'kuppel', waende: ['weiss', 'weiss', 'kalk', 'weiss', 'rosa'], daecher: ['weiss', 'kalk', 'weiss'], ehre: 'blau', muster: 'arkade', wall: 'stein', wr: 'kalk', pflaster: 'pflaster',
  pracht: 'weiss', prachtdach: 'blau', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, st, akz, X, Y, fl, HL, HR, fb, punkt, kasten, rund, kuppel, scheibe, glatt, G2, G3, saeule, fass } = Z;
  const zahl = n => k => HT[(n * 19 + k * 97 + 11) & 4095];

  /* Werkzeug: eine Seite des Hauses von vorn gedacht. q = 0: Vorderseite zeigt nach links unten, q = 1: nach rechts unten.
     a = entlang der Vorderseite von links nach rechts, t = Tiefe ab der Vorderkante (beides in Feldern), z = Höhe in Bildpunkten */
  const strich = (i, j, z, i2, j2, z2, ra, l = 2, vor = .12) => { const x = X(i, j), y = Y(i, j, z), dx = X(i2, j2) - x, dy = Y(i2, j2, z2) - y, m = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))); Z.RR = F[ra]; for (let k = 0; k <= m; k++) punkt(Math.round(x + dx * k / m), Math.round(y + dy * k / m), i + j + (i2 + j2 - i - j) * k / m + vor, l) };
  const blick = (i0, j0, i1, j1, q) => { const I = (a, t) => q ? i1 - t : i0 + a, J = (a, t) => q ? j1 - a : j1 - t, hv = q ? HR : HL, ecken = (a0, a1, t0, t1) => q ? [i1 - t1, j1 - a1, i1 - t0, j1 - a0] : [i0 + a0, j1 - t1, i0 + a1, j1 - t0];
    return { q, L: q ? j1 - j0 : i1 - i0, D: q ? i1 - i0 : j1 - j0, I, J, ecken,
      block: (a0, a1, t0, t1, z0, z1, mv, dk, ra, rd, ms = mv) => { const [x, y, x1, y1] = ecken(a0, a1, t0, t1); kasten(x, y, x1, y1, z0, z1, q ? ms : mv, dk, ra, rd, q ? mv : ms) },
      tafel: (a, t, z, w, h, ra, m) => { Z.RR = ra; q ? fl(i1 - t + .02, j1 - a, z, 0, -w, 0, 0, 0, h, w * A, h, hv, m) : fl(i0 + a, j1 - t + .02, z, w, 0, 0, 0, 0, h, w * A, h, hv, m) },
      matte: (a0, a1, t0, t1, z, ra, m) => { const [x, y, x1, y1] = ecken(a0, a1, t0, t1); Z.RR = ra; fl(x, y1, z, x1 - x, 0, 0, 0, y - y1, 0, (x1 - x) * A, (y1 - y) * A, .2, m) },
      segel: (a0, a1, t0, t1, z0, z1, ra, m) => { const w = a1 - a0, h = t1 - t0; Z.RR = ra; q ? fl(i1 - t0, j1 - a0, z0, 0, -w, 0, -h, 0, z1 - z0, w * A, 9, .1, m) : fl(i0 + a0, j1 - t0, z0, w, 0, 0, 0, -h, z1 - z0, w * A, 9, .3, m) },
      linie: (a, t, z, a2, t2, z2, ra, l, vor) => strich(I(a, t), J(a, t), z, I(a2, t2), J(a2, t2), z2, ra, l, vor),
      haus: (a0, a1, t0, t1, s, p, n, wa, o) => haus(...ecken(a0, a1, t0, t1), s, p, n, false, wa, '', { ...o, tuer: o && o.tuer !== undefined ? o.tuer : q }) } };
  const streifen = f => { const m = u => { Z.RR = (u / (3 * S + .3) | 0) & 1 ? F.weiss : F[f]; return 3 }; m.w = 1; return m };

  /* Wand: glatter Putz, Rundbogenfenster mit farbigen Läden, höchstens eine Bogentür, manchmal Ranken oder abgeplatzter Putz. frei: offener Laubengang im Erdgeschoss */
  function fassade(n, ho, wa, tuer, breit, o = NICHTS) { const e = zahl(n), ns = Math.max(1, Math.round(ho / (STK * 1.05))), hS = ho / ns, ra = F[wa], lad = F[LADEN[e(1) * 6 | 0]], fa = fb * (1.05 + e(2) * .3), fw = Math.max(2, 3.4 * S), lb = Math.max(1, 1.7 * S), tw = Math.max(4, 5.6 * S), th = Math.min(hS - 1.5, 10 * S), tx = Math.max(1.5, (breit - tw) * (.15 + e(3) * .7)), wo = hS * .32, wb = hS * .8, laeden = e(4) < .75, ranke = o.ranke || e(5) < .13, rx = e(6) * breit * .8, alt = o.alt || e(7) < .12, bg = 10 * S;
    const m = (u, v) => { const y = v / hS | 0, s = v - y * hS, x = u / fa | 0, a = u - x * fa - (fa - fw) / 2, c = u - tx;
      if (ranke) { const d = Math.abs(u - rx - v * .16) - (2.6 + 5 * (1 - v / ho)) * S, k = h2(u / 1.5 | 0, v / 1.5 | 0); if (d < k * 3 * S) { if (k > .62) { Z.RR = F.bluete; return 2 + k * 2 } Z.RR = F.laub; return 1.6 + k * 3 } }
      if (o.frei && y === 0) { const p = u % bg - bg / 2, r = 3.6 * S, h = hS - 2 * S - r; if (Math.abs(p) < r && (v < h || p * p + (v - h) ** 2 < r * r)) { Z.RR = F.stein; return p < 1.6 * S - r ? 2 : .4 } }
      else if (tuer && y === 0 && c >= -1 && c < tw + 1) { const r = tw / 2, p = c - r, h = th - r, q = v > h ? Math.hypot(p, v - h) : Math.abs(p); if (q < r) { Z.RR = lad; return c % 2 < 1 ? 1.6 : 2.4 } if (q < r + 1.1) { Z.RR = F.kalk; return 1.6 } }
      const h0 = h2(x * 7 + n, y + 3); if (h0 < .6 && a > -lb && a < fw + lb && s > wo && s < wb && u > 1 && u < breit - 2 && !(tuer && y === 0 && Math.abs(c - tw / 2) < tw)) { if (a >= 0 && a < fw) { if (h0 < .09 && s < wo + 1.8) { Z.RR = F.bluete; return 3.4 } if (s > wb - 1.1 && (a < .8 || a > fw - .9)) { Z.RR = ra; return 2 } Z.RR = F.teer; return h0 > .52 ? 1.6 : .4 } if (laeden && s < wb - .8) { Z.RR = lad; return a < 0 ? 3 : 2.3 } }
      Z.RR = ra; if (alt && n2(u * 1.6 + n * 3, v * 1.6) > .6) { Z.RR = F.ocker; return 2.4 + (h2(u / 4 | 0, v / 2 | 0) - .5) * 1.4 } if (v < 2.4 * S) return 2.1; if (y > 0 && s < 1 && e(8) < .4) return 2.2; return 3.42 + (n2(u + n, v) - .5) * .25 }; m.w = 1; return m }
  const brust = l => (u, v) => v > 2.6 * S - 1.1 ? 4.4 : l;

  /* Begehbares Dach mit Brüstung: hinten sieht man die Innenseite */
  const terrasse = (i0, j0, i1, j1, z, n, wa) => { const w = (i1 - i0) * A, t = (j1 - j0) * A, h = 2.6 * S, ra = F[wa]; Z.RR = F[DECK[wa] || wa]; fl(i0, j1, z, i1 - i0, 0, 0, 0, j0 - j1, 0, w, t, .1, (u, v) => (u < 2.4 * S || v > t - 2.4 * S ? 1.8 : 3) - (h2(u / 4 | 0, (v / 4 | 0) + n) > .88 ? .7 : 0));
    Z.RR = ra; fl(i0, j0, z, i1 - i0, 0, 0, 0, 0, h, w, h, -.4, brust(2.5)); Z.RR = ra; fl(i0, j1, z, 0, j0 - j1, 0, 0, 0, h, t, h, -.9, brust(2.4)); Z.RR = ra; fl(i0, j1, z, i1 - i0, 0, 0, 0, 0, h, w, h, HL, brust(3.2)); Z.RR = ra; fl(i1, j1, z, 0, j0 - j1, 0, 0, 0, h, t, h, HR, brust(3.2)) };

  /* Tonnendach auf den Ecken, Achse entlang i (quer: entlang j) */
  function tonne(i0, j0, i1, j1, z, h, quer, ra, n) { const R = (quer ? i1 - i0 : j1 - j0) / 2, c = quer ? (i0 + i1) / 2 : (j0 + j1) / 2, lg = quer ? j1 - j0 : i1 - i0, m = (u, v) => 3 + (n2(u + n, v * 2) - .5) * .5 - (u < 1.2 || u > lg * A - 1.3 ? -.8 : 0), kw = 2 * R * A;
    for (let k = 0; k < 7; k++) { const a = k * Math.PI / 7, b = a + Math.PI / 7, p = Math.cos(a) * R, d = Math.cos(b) * R - p, y = z + Math.sin(a) * h, g = (Math.sin(b) - Math.sin(a)) * h, l = (quer ? [-1, -.6, -.1, .3, .4, .1, -.3] : [.3, .4, .45, .3, 0, -.4, -.7])[k]; Z.RR = ra; quer ? fl(c + p, j1, y, 0, -lg, 0, d, 0, g, lg * A, 6, l, m) : fl(i0, c + p, y, lg, 0, 0, 0, d, g, lg * A, 6, l, m) }
    const kappe = (u, v) => { const x = (u - kw / 2) / (kw / 2), q = x * x + (v / h) ** 2; if (q > 1.02) return -99; const p = Math.hypot(u - kw / 2, v - h * .3); return p < 2.4 * S ? .3 : q > .82 ? 3.9 : 3 }; Z.RR = ra; quer ? fl(i0, j1, z, 2 * R, 0, 0, 0, 0, h * 1.02, kw, h * 1.02, HL, kappe) : fl(i1, j1, z, 0, -2 * R, 0, 0, 0, h * 1.02, kw, h * 1.02, HR, kappe) }

  /* Kuppel auf niedriger Trommel mit Fenstern und Spitze */
  const haube = (x, y, r, z, ra, gold) => { rund(x, y, r, z, z + 3.4 * S, 12, u => u % 4 < 1.4 ? .8 : 3.2, F.weiss); kuppel(x, y, r * 1.05, z + 3.4 * S, r * 12.5 * S, F[ra], 3.1); strich(x, y, z + 3 * S + r * 12.5 * S, x, y, z + (gold ? 8 : 5.6) * S + r * 12.5 * S, gold ? 'gold' : 'weiss', 3.4, .6) };

  /* Leben auf der Terrasse */
  function dachleben(i0, j0, i1, j1, z, n) { const e = zahl(n + 41), w = i1 - i0, t = j1 - j0; if (Math.min(w, t) < .8) return; const f = e(1) * 7 | 0, x = i0 + .2, y = j0 + .22;
    if (f === 0) { const a = [x, y + (t - .4) * .7], b = [i1 - .25, y + (t - .4) * .7]; strich(...a, z, ...a, z + 8 * S, 'holz', 1.4); strich(...b, z, ...b, z + 8 * S, 'holz', 1.4); strich(...a, z + 7.6 * S, ...b, z + 7.6 * S, 'teer', 1); const p = (b[0] - a[0]) / 4; for (let k = 0; k < 4; k++) { if (e(k + 5) < .2) continue; Z.RR = F[TUCH[e(k + 9) * 6 | 0]]; const h = (3 + e(k + 13) * 2.6) * S; fl(a[0] + p * (k + .12), a[1] + .03, z + 7.6 * S - h, p * .76, 0, 0, 0, 0, h, 6, h, HL, u => u % 2.6 < .8 ? 2.2 : 3.1) } } // Wäsche
    else if (f === 1) { for (const [a, b] of [[0, 0], [w * .55, 0], [0, t * .5], [w * .55, t * .5]]) strich(x + a, y + b, z, x + a, y + b, z + 7 * S, 'holz', 1.6); Z.RR = F[TUCH[e(4) * 3 | 0]]; fl(x - .06, y + t * .5 + .06, z + 6.6 * S, w * .55 + .12, 0, 0, 0, -t * .5 - .12, 1.6 * S, w * .6 * A, 9, .3, streifen(TUCH[e(4) * 6 | 0] === 'weiss' ? 'gold' : TUCH[e(4) * 6 | 0])) } // Sonnensegel
    else if (f === 2) { for (let k = 0; k < 3; k++) { const a = x + .1 + k * .24, b = y + .08 + (k & 1) * .14; rund(a, b, .1, z, z + 4.6 * S, 6, G3, F.rotlehm, .06) } } // Krüge
    else if (f === 3) { for (let k = 0; k < 3; k++) { const a = i0 + .24 + (w - .5) * k / 2, b = j1 - .24; kasten(a - .08, b - .08, a + .08, b + .08, z, z + 2 * S, G3, null, F.rotlehm); kuppel(a, b, .13, z + 2 * S, 3.4 * S, F[k & 1 ? 'bluete' : 'laub'], 3) } } // Topfpflanzen
    else if (f === 4) { Z.RR = F.glut; const m = (u, v) => { const k = h2(u / 1.6 | 0, v / 1.6 | 0); if (k < .3) return -99; Z.RR = k > .8 ? F.rot : F.gold; return 3 }; m.w = 1; fl(x, y + t * .45, z + .6, w * .5, 0, 0, 0, -t * .4, 0, w * .5 * A, t * .4 * A, 0, m) } // Früchte trocknen
    else if (f === 5) { kasten(x, y, x + .42, y + .4, z, z + 8 * S, (u, v) => v > 2 * S && v < 7 * S && u % 2.6 < 1.3 && v % 2.6 < 1.3 ? .3 : 3.2, glatt(3.9), F.weiss) } } // Taubenschlag

  /* Ein Haus auf den Ecken i0, j0 bis i1, j1. Gibt die Höhe der Oberkante zurück. o: tuer (0 links, 1 rechts, −1 keine), dach (kuppel, tonne, stube, leer), frei, alt, ranke */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da, o = NICHTS) => {
    const w = i1 - i0, t = j1 - j0, k = Math.min(w, t), ho = 3 * S + stock * STK + plus * S, e = zahl(n), tuer = o.tuer === undefined ? 0 : o.tuer, r = e(20), ci = i0 + w / 2, cj = j0 + t / 2;
    kasten(i0, j0, i1, j1, 0, ho, fassade(n, ho, wa, tuer === 0, w * A, o), null, F[wa], F[wa], fassade(n + 9, ho, wa, tuer === 1, t * A, o));
    const d = o.dach || (r < .24 && k > 1 ? 'kuppel' : r < .4 && k > .7 ? 'tonne' : r > .8 && stock > 1 && k > 1.4 ? 'stube' : 'terrasse');
    if (d === 'tonne') { tonne(i0, j0, i1, j1, ho, Math.min(k * 7 * S, 11 * S), t > w, F[wa], n); return ho }
    terrasse(i0, j0, i1, j1, ho, n, wa);
    if (d === 'kuppel') { haube(ci, cj, Math.min(.72, k * .36), ho, e(21) < .5 ? st.ehre : e(21) < .62 ? 'tuerkis' : 'weiss', o.pracht) }
    else if (d === 'stube') { const x = i0 + .12, y = j0 + .12, x1 = i0 + w * .56, y1 = j0 + t * .56, z = ho + STK * .72; kasten(x, y, x1, y1, ho, z, fassade(n + 3, STK * .72, wa, true, (x1 - x) * A), null, F[wa]); e(22) < .4 ? kuppel((x + x1) / 2, (y + y1) / 2, (x1 - x) * .45, z, 5 * S, F[st.ehre], 3.1) : terrasse(x, y, x1, y1, z, n + 1, wa); if (e(23) < .5) fass(i1 - .3, j1 - .3) }
    else if (d === 'terrasse') dachleben(i0, j0, i1, j1, ho, n);
    if (d !== 'leer' && e(24) < .3) { const x = i1 - .34, y = j0 + .14; kasten(x, y, x + .18, y + .18, ho, ho + 6 * S, G3, glatt(.4), F.weiss) } // Kamin
    return ho };

  /* Kleinteile */
  const treppe = (g, a0, a1, t0, t1, z, wa) => { const k = Math.max(3, Math.round(z / (2.6 * S))), w = (a1 - a0) / k; for (let x = 0; x < k; x++) g.block(a0 + x * w, a0 + (x + 1) * w, t0, t1, 0, z * (x + 1) / k, G3, glatt(4), F[wa]) };
  const laube = (g, a0, a1, t0, t1, z, n) => { const p = Math.max(2, Math.round((a1 - a0) / .6)); for (let k = 0; k <= p; k++) { const a = a0 + (a1 - a0) * k / p; g.block(a - .05, a + .05, t0, t0 + .1, 0, z, G3, null, F.weiss) } const m = (u, v) => { const k = h2((u / 1.7 | 0) + n, v / 1.7 | 0); if (k < .16) return -99; Z.RR = k > .74 ? F.bluete : F.laub; return 2 + k * 2 }; m.w = 1; g.matte(a0 - .08, a1 + .08, t0 - .06, t1, z + 1, F.laub, m) };
  const zypresse = (g, a, t, h) => { const x = g.I(a, t), y = g.J(a, t); rund(x, y, .13, 0, h * S * .5, 6, G2, F.nadel, .17); rund(x, y, .17, h * S * .5, h * S, 6, G3, F.nadel, .02) };

  /* Hausformen. g = blick(…), c = { n, e, s Stockwerke, p, wa }. Alles bleibt auf dem Grundstück */
  const NEBEN = { weiss: 'rosa', kalk: 'weiss', rosa: 'weiss' };
  const FORM = {
    wuerfel(g, c) { g.haus(.02 + c.e(20) * .12, g.L, .04 + c.e(21) * .14, g.D, c.s, c.p, c.n, c.wa) },
    kuppelhaus(g, c) { const k = Math.min(g.L, g.D); g.haus(0, g.L, .06, g.D, Math.max(1, c.s - 1), c.p, c.n, c.wa, { dach: 'leer' }); const z = 3 * S + Math.max(1, c.s - 1) * STK + c.p * S; haube(g.I(g.L - k * .42, g.D * .55), g.J(g.L - k * .42, g.D * .55), k * .36, z, c.e(22) < .7 ? st.ehre : 'weiss', 0); if (g.L > 2.3) haube(g.I(.55, g.D * .5), g.J(.55, g.D * .5), .36, z, 'weiss', 0) },
    tonnen(g, c) { const p = g.L > 2.3 ? 3 : 2, w = g.L / p; for (let k = 0; k < p; k++) g.haus(k * w, (k + 1) * w - .02, .04 + (k & 1) * .16, g.D, Math.max(1, c.s - (k + c.n & 1)), k & 1 ? 0 : c.p, c.n + k * 3, k & 1 ? NEBEN[c.wa] || 'weiss' : c.wa, { dach: k === 1 && c.e(23) < .5 ? 'terrasse' : 'tonne', tuer: k ? -1 : g.q }) },
    stufen(g, c) { const s = Math.max(2, c.s), z = 3 * S + (s - 1) * STK; g.haus(0, g.L, .5, g.D, s, c.p, c.n, c.wa); g.haus(.5, g.L, .02, .56, s - 1, 0, c.n + 2, c.wa, { dach: 'leer' }); treppe(g, 0, .5, .2, .5, z > 3 * S + STK ? 3 * S + STK : z, c.wa); if (c.e(24) < .6) { const a = .62; for (let k = 0; k < 3; k++) rund(g.I(a + k * .3, .26), g.J(a + k * .3, .26), .08, z, z + 4 * S, 6, G3, F.rotlehm, .05) } },
    treppe(g, c) { const s = Math.max(2, c.s), z = 3 * S + STK; g.haus(0, g.L, .36, g.D, s, c.p, c.n, c.wa, { tuer: -1 }); treppe(g, .06, g.L * .62, .06, .34, z - 2 * S, c.wa); g.block(g.L * .62, g.L * .62 + .44, .06, .36, 0, z - 2 * S, (u, v) => { const x = u - .22 * A; return Math.abs(x) < 2.2 * S && v < 6 * S || x * x + (v - 6 * S) ** 2 < 5 * S * S ? .5 : 3 }, glatt(3.8), F[c.wa]); g.tafel(g.L * .62 + .08, .36, z - 2 * S, 4.6 * S / A, 8.6 * S, F[LADEN[c.e(25) * 6 | 0]], (u, v) => v > 7.4 * S && (u < 1 || u > 3.6 * S) ? -99 : u % 2 < 1 ? 1.6 : 2.5) },
    ecke(g, c) { const k = g.L * .5, v = c.e(26) < .5; g.matte(0, g.L, 0, g.D * .5, .5, F.pflaster, (u, m) => 3.2 - ((u / 5 | 0) + (m / 5 | 0) & 1) * .5); g.haus(0, g.L, g.D * .48, g.D, c.s, c.p, c.n, c.wa); g.haus(v ? 0 : g.L - k, v ? k : g.L, .02, g.D * .5, Math.max(1, c.s - 1), 1, c.n + 2, c.wa, { tuer: -1, dach: c.e(27) < .5 ? 'tonne' : 'terrasse' }); const a = v ? k : 0; g.block(a, a + g.L - k, 0, .08, 0, 5 * S, G3, glatt(4), F[c.wa]); if (c.e(28) < .5) laube(g, a + .1, a + g.L - k - .1, .2, g.D * .48, 9 * S, c.n); else zypresse(g, a + .4, .45, 20) },
    bogen(g, c) { g.haus(0, g.L, .06, g.D, Math.max(2, c.s), c.p, c.n, c.wa, { tuer: -1 }); const w = Math.min(.9, g.L * .4), a = (g.L - w) / 2, h = 13 * S, r = w * A / 2, m = (u, v) => { const x = Math.abs(u - r), q = v > h - r ? Math.hypot(x, v - h + r) : x; if (q > r) return -99; if (q > r - 1.5) { Z.RR = F.kalk; return 2 } Z.RR = v < 3 * S ? F.erde : F.stein; return v < 3 * S ? 2 : u < r * .7 ? 1.4 : .4 }; m.w = 1; g.tafel(a, .05, 0, w, h, F.weiss, m); g.tafel(a - .05, .05, h + 1.4 * S, w + .1, 2 * S, F[st.ehre], u => u % 3 < 1.2 ? 1.6 : 3.4) },
    loggia(g, c) { const s = Math.max(2, c.s); g.haus(0, g.L, .34, g.D, s, c.p, c.n, c.wa, { tuer: -1 }); const z = 3 * S + STK; g.block(0, g.L, .02, .36, 0, z, fassade(c.n + 5, z, c.wa, false, g.L * A, { frei: 1 }), glatt(3.2), F[c.wa]); g.tafel(0, .02, z, g.L, 3.4 * S, F.weiss, (u, v) => v > 3.4 * S - 1.2 || u % 3.4 < 1.4 ? 3.8 : -99); if (c.e(29) < .5) g.segel(.1, g.L - .1, .04, .36, z + 9 * S, z + 11 * S, F.blau, streifen(TUCH[c.e(30) * 3 | 0])) },
    pergola(g, c) { g.haus(0, g.L, .62, g.D, c.s, c.p, c.n, c.wa); laube(g, .06, g.L - .08, .06, .64, 9.5 * S, c.n); if (c.e(31) < .5) g.block(g.L * .3, g.L * .6, .2, .4, 0, 3 * S, G2, glatt(3.4), F.holz) },
    turm(g, c) { const h = 3 * S + c.s * STK + 9 * S, a = c.e(32) < .5 ? .02 : g.L - .84; g.haus(0, g.L, .24, g.D, Math.max(1, c.s - 1), c.p, c.n, c.wa, { dach: 'terrasse' }); const [x, y, x1, y1] = g.ecken(a, a + .82, 0, .82); kasten(x, y, x1, y1, 0, h, fassade(c.n + 3, h, NEBEN[c.wa] || 'weiss', false, .82 * A), null, F[NEBEN[c.wa] || 'weiss']); kuppel((x + x1) / 2, (y + y1) / 2, .43, h, 6.5 * S, F[st.ehre], 3.1); strich((x + x1) / 2, (y + y1) / 2, h + 6 * S, (x + x1) / 2, (y + y1) / 2, h + 10 * S, 'gold', 3.4, .6) },
    glocke(g, c) { const h = 3 * S + c.s * STK + c.p * S; g.haus(0, g.L, .06, g.D, c.s, c.p, c.n, c.wa, { dach: 'tonne' }); const a = .1, w = .7, r = 2.6 * S, m = (u, v) => { const x = u - w * A / 2; if (v > 11 * S - Math.abs(x) * .8) return -99; const q = v > 5 * S ? Math.hypot(x, v - 5 * S) : Math.abs(x); if (q < r) { if (v > 3 * S && Math.abs(x) < 1.5 * S && v < 6.4 * S) { Z.RR = F.gold; return 2.6 } return v > 1.5 * S ? -99 : 3 } Z.RR = F.weiss; return 3.4 }; m.w = 1; g.block(a, a + w, .07, .16, h, h + 11 * S, m, null, F.weiss, F.weiss, (u, v) => v > 5 * S ? -99 : 3) },
    ruine(g, c) { const h = 3 * S + Math.max(1, c.s - 1) * STK, k = g.L * .52, wa = c.wa, br = f => { const m = (u, v) => { const o = h * (.3 + .65 * h2((u / 3.4 | 0) + f, c.n)); if (v > o) return -99; if (v > o - 2.6 * S || n2(u * 1.6 + f, v * 1.6) > .56) { Z.RR = F.ocker; return 2.4 + (h2(u / 3 | 0, v / 2 | 0) - .5) * 1.6 } Z.RR = F[wa]; return 3 }; m.w = 1; return m }; g.haus(0, k, .06, g.D, Math.max(1, c.s - 1), c.p, c.n, wa, { alt: 1, dach: 'terrasse' }); g.block(k, g.L, g.D - .1, g.D, 0, h, br(1), null, F[wa]); g.block(g.L - .1, g.L, .06, g.D, 0, h, br(2), null, F[wa]); g.block(k, g.L - .1, .06, .16, 0, h * .55, br(3), null, F[wa]); for (let q = 0; q < 6; q++) { const a = k + .12 + c.e(40 + q) * (g.L - k - .4), t = .3 + c.e(50 + q) * (g.D - .7), s = .1 + c.e(60 + q) * .12; g.block(a, a + s, t, t + s, 0, (2 + c.e(70 + q) * 3) * S, G2, glatt(3.6), F.kalk) } g.linie(k + .1, .3, 0, g.L - .2, g.D * .7, h * .7, 'holz', 2) } };
  const ARM = ['wuerfel', 'tonnen', 'ruine', 'pergola', 'ecke', 'wuerfel', 'treppe'], MITTE = ['stufen', 'ecke', 'treppe', 'kuppelhaus', 'tonnen', 'bogen', 'loggia', 'pergola', 'glocke', 'wuerfel'], REICH = ['kuppelhaus', 'turm', 'loggia', 'stufen', 'bogen', 'glocke', 'kuppelhaus', 'ecke'];

  // Hütten der Armen, ein Feld groß
  function huette(b, n, e) { const q = e(1) < .5 ? 1 : 0, g = blick(b.i + .07, b.j + .07, b.i + .93, b.j + .93, q), f = e(2) * 6 | 0, L = g.L, D = g.D, wa = ['weiss', 'kalk', 'weiss', 'rosa', 'creme'][e(3) * 5 | 0], h = (7 + e(4) * 3) * S, o = { alt: e(5) < .4 }, bau = (a0, a1, t0, t1, z, t = true) => g.block(a0, a1, t0, t1, 0, z, fassade(n, z, wa, t, (a1 - a0) * A, o), null, F[wa], F[wa], fassade(n + 9, z, wa, false, 14, o)), deck = (a0, a1, t0, t1, z) => { const [x, y, x1, y1] = g.ecken(a0, a1, t0, t1); terrasse(x, y, x1, y1, z, n, wa) };
    if (f === 0) { bau(.04, L, .04, D, h); deck(.04, L, .04, D, h); if (e(6) < .5) dachleben(...g.ecken(.04, L, .04, D), h, n) }
    else if (f === 1) { const [x, y, x1, y1] = g.ecken(.06, L - .06, .08, D); bau(.06, L - .06, .08, D, h * .7); tonne(x, y, x1, y1, h * .7, 6 * S, !q, F[wa], n) }
    else if (f === 2) { bau(0, L * .62, .06, D, h); deck(0, L * .62, .06, D, h); bau(L * .62, L, .22, D, h * .6, false); deck(L * .62, L, .22, D, h * .6) }
    else if (f === 3) { bau(.04, L, .34, D, h); deck(.04, L, .34, D, h); for (const a of [.08, L - .06]) g.linie(a, .06, 0, a, .06, h * .7, 'holz', 1.6); g.segel(0, L + .02, .02, .36, h * .68, h * .92, F.strohgrau, e(6) < .5 ? (u, v) => u % 2 < 1 ? 2 : 3.4 : streifen(TUCH[e(7) * 6 | 0] === 'weiss' ? 'blau' : TUCH[e(7) * 6 | 0])) }
    else if (f === 4) { bau(.1, L - .04, .1, D - .02, h * .72); const [x, y] = [g.I(L / 2 + .03, D / 2 + .04), g.J(L / 2 + .03, D / 2 + .04)]; deck(.1, L - .04, .1, D - .02, h * .72); kuppel(x, y, .34, h * .72, 5.4 * S, F[e(6) < .4 ? st.ehre : 'weiss'], 3.1) }
    else { bau(0, L, .3, D, h); deck(0, L, .3, D, h); g.block(.1, .34, .06, .26, 0, 4 * S, G2, glatt(3.6), F.holz); rund(g.I(.6, .16), g.J(.6, .16), .1, 0, 4.4 * S, 6, G3, F.rotlehm, .06) } }

  /* Grundrisse der Wohnhäuser */
  function wohnen(b, art, K) { const { n, i0, j0, i1, j1, w, h, wa, bod } = K, e = zahl(n + 5), arm = b.m === undefined ? .5 : b.m;
    if (art === 'bude1') return huette(b, n, e);
    if (art === 'domus' || art === 'villa' || art === 'palazzo') return hofhaus(b, art, K, e);
    bod(2.6, 'sand'); const q = w === h ? (e(1) < .5 ? 1 : 0) : h > w ? 1 : 0, g = blick(i0, j0, i1, j1, q), geld = 1.05 - arm + (art === 'stadthaus' ? .12 : art === 'kate' ? -.45 : -.1) + (e(2) - .5) * .5, L = geld < .3 ? ARM : geld < .8 ? MITTE : REICH;
    let f = L[e(3) * L.length | 0]; if (art === 'mietshaus' && f === 'ruine' && e(4) < .5) f = 'stufen';
    FORM[f](g, { n, e, s: b.stock, p: b.plus, wa }) }

  // Höfe der Reichen: Kuppelbau hinten, zwei Flügel, Wasserbecken, Mauer mit Bogentor
  function hofhaus(b, art, { n, i0, j0, i1, j1, wa, bod }, e) { const gross = art === 'palazzo', q = e(1) < .5 ? 1 : 0, g = blick(i0, j0, i1, j1, q), L = g.L, D = g.D, t = art === 'domus' ? 1.2 : gross ? 2 : 1.5, s = b.stock + (gross ? 1 : 0), z = 3 * S + s * STK + b.plus * S, v = e(4) < .5; bod(3, art === 'domus' ? 'pflaster' : 'wiese');
    g.haus(0, L, D - t, D, s, b.plus, n, wa, { dach: 'leer', tuer: -1 }); haube(g.I(L * (v ? .68 : .34), D - t / 2), g.J(L * (v ? .68 : .34), D - t / 2), t * .36, z, st.ehre, 1); if (L > 3.2) haube(g.I(L * (v ? .24 : .8), D - t / 2), g.J(L * (v ? .24 : .8), D - t / 2), t * .24, z, 'weiss', 0);
    const zl = 3 * S + STK; g.block(t * .6, L - t * .6, D - t - .32, D - t + .02, 0, zl - 2 * S, fassade(n + 5, zl - 2 * S, 'weiss', false, L * A, { frei: 1 }), glatt(3), F.weiss, F.kalk);
    g.haus(v ? 0 : L - t * .72, v ? t * .72 : L, .1, D - t, Math.max(1, s - 1), 0, n + 2, NEBEN[wa] && e(5) < .5 ? NEBEN[wa] : wa, { tuer: -1, dach: e(6) < .4 ? 'tonne' : 'terrasse', ranke: e(7) < .5 });
    const x = v ? t * .72 : .06, x1 = v ? L - .06 : L - t * .72, m = (x + x1) / 2; if (art !== 'domus') { const a = v ? L - t * .7 : 0; g.haus(a, a + t * .7, D * .36, D - t, 1, 0, n + 4, wa, { tuer: -1, dach: 'kuppel' }) }
    const br = Math.min(.9, (x1 - x) * .5), tt = (D - t) * .42, m1 = (u, y) => u < 1.4 || y < 1.4 || u > br * A - 1.5 || y > .5 * A - 1.5 ? (Z.RR = F.weiss, 4) : (Z.RR = F.tuerkis, 3.4 + (h2(u / 3 | 0, y | 0) - .5) * .8); m1.w = 1; g.matte(m - br / 2, m + br / 2, tt, tt + .5, 1, F.tuerkis, m1);
    zypresse(g, x + .2, .42, 22); zypresse(g, x1 - .2, .42, 25); if (gross) { zypresse(g, x + .3, 1.4, 24); zypresse(g, x1 - .3, 1.4, 21); laube(g, m - .7, m + .7, 1.5, 2.1, 10 * S, n) }
    const mw = (a, y) => y > 5.6 * S - 1.2 ? 4.4 : 3.1; g.block(x, m - .26, 0, .08, 0, 5.6 * S, mw, null, F.weiss); g.block(m + .26, x1 + .06, 0, .08, 0, 5.6 * S, mw, null, F.weiss);
    const to = (u, y) => { const c = u - .3 * A, d = y > 6 * S ? Math.hypot(c, y - 6 * S) : Math.abs(c); return y > 12.4 * S - Math.abs(c) * .4 ? -99 : d < 3 * S ? -99 : 3.4 }; g.block(m - .3, m + .3, 0, .1, 0, 12.4 * S, to, null, F.weiss, F.weiss, (u, y) => y > 9 * S ? -99 : 3); g.linie(m, .05, 12 * S, m, .05, 15 * S, 'gold', 3.4);
    if (gross) { const [a, c, a1, c1] = g.ecken(v ? L - 1.2 : 0, v ? L : 1.2, D - 1.2, D); kasten(a, c, a1, c1, 0, 46 * S, fassade(n + 2, 46 * S, 'weiss', false, 1.2 * A), null, F.weiss); kuppel((a + a1) / 2, (c + c1) / 2, .64, 46 * S, 10 * S, F[st.ehre], 3.1) } }

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2, E = F[st.ehre];
    const r = Math.min(w, h) / 2 - .25;
    kasten(i + .1, j + .1, i + w - .1, j + h - .1, 0, 20 * S, (u, v) => { const a = u % (10 * S) - 5 * S; return Math.abs(a) < 3 * S && v < 11 * S || a * a + (v - 11 * S) ** 2 < 9 * S * S ? .4 : v > 17 * S ? 4.2 : 3.1 }, glatt(3.4), F[st.waende[0]]);
    rund(ci, cj, r * .72, 20 * S, 28 * S, 12, (u, v) => u % (6 * S) < 2 * S ? .8 : 3.2, F.kalk); kuppel(ci, cj, r * .76, 28 * S, 24 * S, E); saeule(ci, cj, .07, 51 * S, 62 * S, F.gold);
    for (const [a, b] of [[.35, .35], [w - .35, h - .35], [w - .35, .35], [.35, h - .35]]) { rund(i + a, j + b, .24, 0, 44 * S, 8, (u, v) => v % (12 * S) < 1.6 ? 4 : 3, F[st.waende[0]]); kuppel(i + a, j + b, .28, 44 * S, 8 * S, E) } };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { kuppel(x + s / 2, y + s / 2, s * .55, z, 11 * S, F[st.ehre]) };
  return { haus, wohnen, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
