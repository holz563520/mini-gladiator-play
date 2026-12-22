// WAS DIE DATEI TUT: Baustil „Rundhütten“ (style-11) von „Stadt als ein Bild“ (Phase SD, gehört SD1c): Farben und Baustoffe, dazu Haus, Tempel und Turmdach dieses Stils.
// Eigene Grundrisse: bauen gibt zusätzlich wohnen(b, art, K) zurück (dreizehn Hausformen, sechs Hütten, Gehöfte der Reichen), die gemeinsamen aus wohnen.js gelten hier nicht mehr.
(function (ST) {
'use strict';
const { HT, h2, n2 } = ST, F = ST.FARBE, NICHTS = {}, PI = Math.PI;
const FARBTON = ['weiss', 'teer', 'rot', 'weiss', 'gold', 'blau'];
ST.STIL['style-11'] = { name: 'Rundhütten', form: 'rund', waende: ['rotlehm', 'lehm', 'ocker', 'rotlehm', 'creme'], daecher: ['stroh', 'strohgrau', 'stroh', 'schilf'], ehre: 'ocker', muster: 'lehm', wall: 'dorn', wr: 'erde', pflaster: 'erde',
  pracht: 'rotlehm', prachtdach: 'stroh', // Wand und Dach der öffentlichen Bauten (gewerbe.js)
  bauen(Z) { const { S, A, STK, DA, akz, eisig, X, Y, fl, HL, HR, seite, punkt, kasten, rund, scheibe, kegel, kuppel, dach, rm, glatt, G2, G3, saeule, fass } = Z;
  const zahl = n => k => HT[(n * 19 + k * 97 + 11) & 4095];

  /* Werkzeug: eine Seite des Grundstücks von vorn gedacht. q = 0: Vorderseite zeigt nach links unten, q = 1: nach rechts unten.
     a = entlang der Vorderseite von links nach rechts, t = Tiefe ab der Vorderkante (beides in Feldern), z = Höhe in Bildpunkten */
  const strich = (i, j, z, i2, j2, z2, ra, l = 2, vor = .12) => { const x = X(i, j), y = Y(i, j, z), dx = X(i2, j2) - x, dy = Y(i2, j2, z2) - y, m = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))); Z.RR = F[ra]; for (let k = 0; k <= m; k++) punkt(Math.round(x + dx * k / m), Math.round(y + dy * k / m), i + j + (i2 + j2 - i - j) * k / m + vor, l) };
  const blick = (i0, j0, i1, j1, q) => { const I = (a, t) => q ? i1 - t : i0 + a, J = (a, t) => q ? j1 - a : j1 - t, hv = q ? HR : HL, ecken = (a0, a1, t0, t1) => q ? [i1 - t1, j1 - a1, i1 - t0, j1 - a0] : [i0 + a0, j1 - t1, i0 + a1, j1 - t0];
    return { q, L: q ? j1 - j0 : i1 - i0, D: q ? i1 - i0 : j1 - j0, I, J, ecken,
      block: (a0, a1, t0, t1, z0, z1, mv, dk, ra, rd, ms = mv) => { const [x, y, x1, y1] = ecken(a0, a1, t0, t1); kasten(x, y, x1, y1, z0, z1, q ? ms : mv, dk, ra, rd, q ? mv : ms) },
      tafel: (a, t, z, w, h, ra, m) => { Z.RR = ra; q ? fl(i1 - t + .02, j1 - a, z, 0, -w, 0, 0, 0, h, w * A, h, hv, m) : fl(i0 + a, j1 - t + .02, z, w, 0, 0, 0, 0, h, w * A, h, hv, m) },
      linie: (a, t, z, a2, t2, z2, ra, l, vor) => strich(I(a, t), J(a, t), z, I(a2, t2), J(a2, t2), z2, ra, l, vor),
      rh: (a, t, r, s, n, wa, da, o) => rundhaus(I(a, t), J(a, t), r, s, n, wa, da, { tor: q ? .45 : 1.12, ...o }) } };

  /* Runde Wand mit durchlaufendem Muster: u läuft ringsum (Winkel × Radius), nur die sichtbare Hälfte wird gemalt */
  function mantel(ci, cj, r, z0, z1, m, ra, r2 = r, nn = 14) { const l = r * 2 * PI / nn * A, c = Math.cos(PI / nn) * (r2 - r), a = (1 - Math.min(1, r2 / r)) / 2; for (let k = 0; k < nn; k++) { const p = (k - 3) / nn * 2 * PI, p2 = p + 2 * PI / nn, x = Math.cos((p + p2) / 2), y = Math.sin((p + p2) / 2); if (x + y < -.1) continue; const i = ci + Math.cos(p2) * r, j = cj + Math.sin(p2) * r, u0 = (p + .6) * r * A, mm = (u, v) => m(u0 + l - u, v); mm.w = m.w; Z.RR = ra; fl(i, j, z0, ci + Math.cos(p) * r - i, cj + Math.sin(p) * r - j, 0, x * c, y * c, z1 - z0, l, z1 - z0, seite(x, y), mm, a, a) } }

  /* Lehmwand mit gemalten Bändern, Fensterlöchern und einer Tür beim Winkel tor */
  const malen = (art, p, y, h) => art === 0 ? Math.abs(p - 4) * h / 4 > y && Math.abs(p - 4) * h / 4 < y + 2 : art === 1 ? y < h * (1 - Math.abs(p - 4) / 4) : art === 2 ? (p - 4) ** 2 + (y - h / 2) ** 2 < 3.4 : art === 3 ? Math.abs(p - 4) + Math.abs(y - h / 2) * 8 / h < 3.2 && Math.abs(p - 4) + Math.abs(y - h / 2) * 8 / h > 1.4 : p % 4 < 2 === y < h / 2;
  function lehmwand(n, h, r, wa, o) { const e = zahl(n), ra = F[wa], art = e(1) * 5 | 0, bunt = o.bunt || e(2) < .42, f = wa === 'creme' ? ['rot', 'teer', 'blau'][e(3) * 3 | 0] : FARBTON[e(3) * 6 | 0], f2 = e(4) < .5 ? 'teer' : f, bh = Math.min(5.4 * S, h * .42), bz = h * (.42 + e(5) * .16), pw = 8 / Math.max(5, 6.6 * S), tu = ((o.tor === undefined ? .8 : o.tor) + .6) * r * A, tw = Math.min(r * A * .3, 2.8 * S), th = Math.min(h * .82, 8.6 * S);
    const m = (u, v) => { const c = u - tu, d = v > th - tw ? Math.hypot(c, v - th + tw) : Math.abs(c); if (!o.zu && d < tw + 1.2) { if (d < tw) { Z.RR = F.teer; return .3 } Z.RR = F[bunt ? f : 'holz']; return bunt ? 3.4 : 1.6 }
      if (v < 2 * S) { Z.RR = F.erde; return 1.4 } if (bunt && v > bz && v < bz + bh) { const p = (u + 80) * pw % 8; if (v < bz + 1 || v > bz + bh - 1) { Z.RR = F[f2]; return 2 } if (malen(art, p, v - bz, bh)) { Z.RR = F[f]; return 3 } }
      else if (!bunt && h > 9 * S && v > h * .5 && v < h * .5 + 2.6 * S && Math.abs(c) > 3 * tw && (u + 60) % (9 * S) < 2.2 * S) { Z.RR = F.teer; return .4 }
      Z.RR = ra; return 3.2 + (n2(u + n, v) - .5) * .35 - (v > h - 2.4 * S ? .7 : 0) }; m.w = 1; return m }

  /* Strohdach: Kegel in Stufen mit Bindereihen und ausgefranstem Rand, oben ein Knauf */
  function strohdach(ci, cj, r, z, h, n, da, o = NICHTS) { const e = zahl(n + 23), st = o.stufen || (e(1) < .3 ? 2 : 1), fl2 = !eisig && e(2) < .3, d2 = da === 'stroh' ? 'strohgrau' : 'stroh'; let zz = z;
    for (let k = 0; k < st; k++) { const f0 = 1 - k / st * .92, f1 = k === st - 1 ? .05 / r : 1 - (k + 1) / st * .92 - .06, a = r * f0, b = Math.max(.03, r * f1), z0 = z + h * k / st - (k ? 1.6 * S : 0), z1 = z + h * (k + 1) / st, vL = Math.hypot((a - b) * A * .7, z1 - z0), rr = rm(n + k * 5, vL, da), m = (u, v) => { const l = rr(u, v); return l === -99 ? l : l - (v % (6 * S) < 1 ? .5 : 0) + (v < 1.6 * S ? -.4 : 0) }; m.w = rr.w; rund(ci, cj, a, z0, z1, 14, m, F[k & 1 && e(3) < .4 ? d2 : da], b); zz = z1 }
    if (fl2) { const p = o.tor === undefined ? .8 : o.tor, w = PI / 7, g = r * .72, g2 = r * .42, za = z + h * .28 + 1, zb = z + h * .58 + 1, x = Math.cos(p), y = Math.sin(p); Z.RR = F[d2]; const i = ci + Math.cos(p + w / 2) * g, j = cj + Math.sin(p + w / 2) * g; fl(i, j, za, ci + Math.cos(p - w / 2) * g - i, cj + Math.sin(p - w / 2) * g - j, 0, x * (g2 - g), y * (g2 - g), zb - za, 8, 8, .1, (u, v) => 2.8 - (v % 3 < 1 ? .8 : 0) + (h2(u | 0, v | 0) - .5) * .8, .2, .2) } // Flicken
    const kn = o.knauf || ['holz', 'holz', 'weiss', 'rotlehm'][e(4) * 4 | 0]; strich(ci, cj, zz - S, ci, cj, zz + (kn === 'holz' ? 3.4 : 1.4) * S, 'holz', 3.2, .5); if (kn !== 'holz') { const g = kn === 'gold' ? 1.5 : 1; rund(ci + .02, cj + .02, .05 * g, zz + S, zz + (1 + 1.6 * g) * S, 6, G3, F[kn], .1 * g); rund(ci + .02, cj + .02, .1 * g, zz + (1 + 1.6 * g) * S, zz + (1 + 3.4 * g) * S, 6, glatt(3.6), F[kn], .02) } return zz }

  /* Ein Rundhaus mit Mittelpunkt ci, cj. o: tor (Winkel), zu, bunt, stufen, veranda, steil, knauf */
  function rundhaus(ci, cj, r, h, n, wa, da, o = NICHTS) { const e = zahl(n), rw = r * (o.veranda ? .7 : .84), rk = Math.min(20 * S, (15 * S * r + 3 * S) * (o.steil || .85 + e(6) * .4)); mantel(ci, cj, rw, 0, h, lehmwand(n, h, rw, wa, o), F[wa]);
    if (o.veranda) for (let k = 0; k < 9; k++) { const p = -.7 + k * .37, x = ci + Math.cos(p) * r * .92, y = cj + Math.sin(p) * r * .92; strich(x, y, 0, x, y, h - S, 'holz', 3.6, .05) }
    return strohdach(ci, cj, r * 1.02, h - 2 * S, rk + 2 * S, n, da, o) }

  // Bienenkorb: Stroh bis zum Boden
  function korb(ci, cj, r, h, n, da, tor = .8) { const g = 5; for (let k = 0; k < g; k++) { const a = k / g * PI / 2, b = (k + 1) / g * PI / 2, r0 = r * Math.cos(a), r1 = Math.max(.02, r * Math.cos(b)), z0 = h * Math.sin(a), z1 = h * Math.sin(b); rund(ci, cj, r0, z0, z1, 12, (u, v) => 2.7 + (h2((u / 1.6 | 0) + k * 7, n) - .5) * 1.3 - (v < 1 ? .9 : 0), F[da], r1) }
    const x = Math.cos(tor), y = Math.sin(tor), w = .3, i = ci + x * r * .98 - y * w / 2, j = cj + y * r * .98 + x * w / 2, tw = 5 * S; Z.RR = F.holz; fl(i + x * .06, j + y * .06, 0, y * w, -x * w, 0, 0, 0, 7.4 * S, tw, 7.4 * S, 0, (u, v) => { const c = Math.abs(u - tw / 2), d = v > 5 * S ? Math.hypot(c, v - 5 * S) : c; return d > tw / 2 ? -99 : d > tw / 2 - 1 ? 3.6 : 0 }) ; strich(ci, cj, h, ci, cj, h + 3 * S, 'holz', 3, .5); return h }

  // Lehmschale: hoher Kegel aus Lehm mit Trittrippen
  function schale(ci, cj, r, h, n, wa, tor = .8) { const g = 5, pr = [1, .93, .8, .6, .36, .1]; for (let k = 0; k < g; k++) mantel(ci, cj, r * pr[k], h * k / g, h * (k + 1) / g, (u, v) => { const y = v + h * k / g, x = (u + 90 + ((y / (4.6 * S) | 0) & 1) * 2.4 * S) % (4.8 * S); return y % (4.6 * S) < 1.3 && x < 2.4 * S ? 4.4 : 3 - (y % (4.6 * S) > 3.4 * S && x < 2.4 * S ? .8 : 0) }, F[wa], r * pr[k + 1]);
    const x = Math.cos(tor), y = Math.sin(tor), w = .34, i = ci + x * r - y * w / 2, j = cj + y * r + x * w / 2, tw = w * A; Z.RR = F.teer; const m = (u, v) => { const c = Math.abs(u - tw / 2), q = v > 5 * S ? c * c + (v - 5 * S) ** 2 : c * c * (v < 3 * S ? 1.6 : 1); if (q > tw * tw / 4) return -99; if (q > (tw / 2 - 1.2) ** 2) { Z.RR = F[wa]; return 4.4 } Z.RR = F.teer; return .3 }; m.w = 1; fl(i + x * .03, j + y * .03, 0, y * w, -x * w, 0, 0, 0, 8 * S, tw, 8 * S, 0, m); return h }

  /* Kleinteile */
  const speicher = (ci, cj, r, n, wa, da) => { for (const [x, y] of [[-1, 1], [1, 1], [1, -1]]) strich(ci + x * r * .5, cj + y * r * .5, 0, ci + x * r * .5, cj + y * r * .5, 4 * S, 'holz', 1.6, .05); mantel(ci, cj, r * .72, 4 * S, 11 * S, (u, v) => v > 2 * S && v < 3.4 * S ? 1.6 : 3.1, F[wa], r * .8, 10); strohdach(ci, cj, r, 10 * S, 9 * S, n, da, { stufen: 1 }) };
  const zaun = (g, a0, a1, t0, t1, h, n) => { const m = (u, v) => { const k = h2(u / 1.4 | 0, n); return v > h * S * (.6 + k * .4) ? -99 : 1.6 + k * 1.8 }; g.block(a0, a1, t0, t1, 0, h * S, m, null, F.holz) };
  const mauer = (g, a0, a1, t0, t1, h, wa, n) => { const m = (u, v) => v > h * S - 1.2 ? 4.2 : 3 + (n2(u + n, v) - .5) * .8 - (v > h * S * .45 && v < h * S * .45 + 1.6 && u % 5 < 2.4 ? 1 : 0); g.block(a0, a1, t0, t1, 0, h * S, m, glatt(4), F[wa]) };
  const feuer = (i, j) => { rund(i, j, .15, 0, 1.6 * S, 8, u => u % 3 < 1 ? 1.4 : 3, F.stein); scheibe(i, j, .12, 1.7 * S, glatt(2.6), F.glut) };
  const kruege = (g, a, t, n) => { for (let k = 0; k < 3; k++) rund(g.I(a + k * .2, t + (k & 1) * .12), g.J(a + k * .2, t + (k & 1) * .12), .09, 0, (3 + k) * S, 6, G3, F.rotlehm, .06) };
  const gestell = (g, a, t, n) => { g.linie(a, t, 0, a, t, 7 * S, 'holz', 1.6); g.linie(a + .5, t, 0, a + .5, t, 7 * S, 'holz', 1.6); g.linie(a, t, 7 * S, a + .5, t, 7 * S, 'holz', 2); g.tafel(a + .06, t, 2.6 * S, .38, 4.4 * S, F[['rot', 'gold', 'blau', 'ocker'][n & 3]], (u, v) => v % 2.4 < 1 ? 1.8 : 3.2) }; // Tuch am Gestell

  /* Lehmburg: Kasten mit Balkenköpfen, Eckzinnen und bemaltem Tor, für die hohen Mietshäuser */
  function burg(i0, j0, i1, j1, h, n, wa, tuer, o = NICHTS) { const e = zahl(n), ra = F[wa], ns = Math.max(1, Math.round(h / STK)), hS = h / ns, art = e(1) * 5 | 0, f = wa === 'creme' ? 'rot' : FARBTON[e(2) * 6 | 0], fa = 9 * S, w = (i1 - i0) * A, t = (j1 - j0) * A;
    const wd = (br, tr, k0) => { const tx = br * (.3 + e(3 + k0) * .4), m = (u, v) => { const y = v / hS | 0, s = v - y * hS, x = u / fa | 0, a = u - x * fa, c = Math.abs(u - tx), d = v > 6 * S ? Math.hypot(c, v - 6 * S) : c; if (tr && d < 4.6 * S) { if (d < 2.8 * S) { Z.RR = F.teer; return .3 } Z.RR = F[f]; return d % 2 < 1 ? 1.6 : 3 }
        if (y > 0 && s > hS * .36 && s < hS * .74 && a > 3 * S && a < 5.6 * S && h2(x + k0 * 9, y + n) < .7) { Z.RR = F.teer; return s > hS * .74 - 1 && (a < 3.8 * S || a > 4.8 * S) ? 2 : .4 }
        if (y === ns - 1 && s > hS * .8 && a > 4 * S && a < 5.4 * S + .4) { Z.RR = F.holz; return s > hS * .9 ? 3.6 : 1 } if (o.bunt && y === 0 && s > hS * .76 && malen(art, u * 8 / (6 * S) % 8, s - hS * .76, hS * .24)) { Z.RR = F[f]; return 3 }
        Z.RR = ra; return v < 2 * S ? 1.6 : 3.2 + (n2(u + n, v) - .5) * .35 - (x & 1 && a < 1.2 ? .8 : 0) }; m.w = 1; return m };
    kasten(i0, j0, i1, j1, 0, h, wd(w, tuer === 0, 0), (u, v) => u < 1.6 || v < 1.6 || u > w - 1.6 || v > t - 1.6 ? 4.2 : u < 4 * S || v > t - 4 * S ? 1.8 : 2.7 - (h2(u / 4 | 0, (v / 4 | 0) + n) > .9 ? .7 : 0), ra, ra, wd(t, tuer === 1, 3));
    for (const [x, y] of [[i0 + .1, j1 - .1], [i1 - .1, j1 - .1], [i1 - .1, j0 + .1], [i0 + .1, j0 + .1]]) kegel(x, y, .16, h - S, h + 6 * S, 6, G3, ra);
    const m = (i0 + i1) / 2, k = (j0 + j1) / 2; kegel(m, j1 - .1, .13, h - S, h + 4.6 * S, 6, G3, ra); kegel(i1 - .1, k, .13, h - S, h + 4.6 * S, 6, G3, ra); // Zinnen
    if (Math.min(i1 - i0, j1 - j0) > 1.3) { if (e(8) < .4) { strohdach(i0 + (i1 - i0) * .36, j0 + (j1 - j0) * .36, .46, h + 5 * S, 8 * S, n + 2, DA[0], { stufen: 1 }); mantel(i0 + (i1 - i0) * .36, j0 + (j1 - j0) * .36, .34, h, h + 6 * S, G3, ra, .34, 10) } else if (e(8) < .7) { Z.RR = F.stroh; const mm = (u, v) => { const q = h2(u / 1.6 | 0, v / 1.6 | 0); if (q < .3) return -99; Z.RR = F[e(9) < .5 ? 'glut' : 'korn']; return 1.6 + q * 2 }; mm.w = 1; fl(i0 + .35, k + .3, h + .6, .8, 0, 0, 0, -.6, 0, .8 * A, .6 * A, 0, mm) } else for (let q = 0; q < 3; q++) rund(i0 + .4 + q * .24, k + (q & 1) * .14, .1, h, h + 4.4 * S, 6, G3, F.rotlehm, .06) }
    return h + 6 * S }

  // Langhütte: runde Enden, Walmdach aus Stroh
  function langhuette(i0, j0, i1, j1, h, n, wa, da, tuer) { const quer = j1 - j0 > i1 - i0, r = (quer ? i1 - i0 : j1 - j0) / 2 * .84, u = (quer ? i1 - i0 : j1 - j0) / 2, a = quer ? [i0 + u, j0 + u] : [i0 + u, j0 + u], b = quer ? [i0 + u, j1 - u] : [i1 - u, j0 + u], lw = lehmwand(n, h, r, wa, { zu: 1 }), lt = lehmwand(n, h, r, wa, { tor: ((quer ? j1 - j0 : i1 - i0) - 2 * u) * .5 / r - .6 });
    mantel(a[0], a[1], r, 0, h, lw, F[wa]); mantel(b[0], b[1], r, 0, h, lw, F[wa]); quer ? kasten(i0 + u - r, a[1], i0 + u + r, b[1], 0, h, lw, null, F[wa], F[wa], lt) : kasten(a[0], j0 + u - r, b[0], j0 + u + r, 0, h, lt, null, F[wa], F[wa], lw);
    const zz = dach(i0 + .1, j0 + .1, i1 - .1, j1 - .1, h, quer, Math.min(1.05, 1.7 / (2 * u)), da, n, true, .1); return zz }

  /* Ein Haus auf den Ecken i0, j0 bis i1, j1, auch für Werkstätten. Gibt die Höhe der Oberkante zurück */
  const haus = (i0, j0, i1, j1, stock, plus, n, quer, wa, da, o = NICHTS) => {
    const w = i1 - i0, t = j1 - j0, e = zahl(n), k = Math.min(w, t); stock = Math.min(2, stock); const ho = Math.min(3 * S + stock * STK + plus * S, 3 * S + stock * STK * .8), lang = Math.max(w, t) / k > 1.35, tor = e(30) < .5 ? .5 : 1.1;
    if (lang && k > .9 && e(31) < .4) langhuette(i0, j0, i1, j1, ho * .72, n, wa, da);
    else if (lang) for (let q = 0; q < 2; q++) { const a = w > t, ci = a ? i0 + w * (q ? .76 : .3) : i0 + w / 2, cj = a ? j0 + t / 2 : j0 + t * (q ? .3 : .76), r = k / 2 * (q ? .78 : 1) * .96; rundhaus(ci, cj, r, (q ? .58 : .8) * ho * (r < .7 ? .6 : 1), n + q * 3, wa, q && e(32) < .4 ? 'strohgrau' : da, { tor }) } // großes und kleines Rundhaus
    else { const r = k / 2 * .96; rundhaus(i0 + w / 2, j0 + t / 2, r, ho * .8 * (r < .7 ? .6 : 1), n, wa, da, { tor, ...o }) }
    return ho + 6 * S };

  /* Hausformen. g = blick(…), c = { n, e, s Stockwerke, p, wa, da }. Alles bleibt auf dem Grundstück */
  const ZWEIT = { stroh: 'strohgrau', strohgrau: 'stroh', schilf: 'stroh' }, WAND2 = { rotlehm: 'lehm', lehm: 'rotlehm', ocker: 'rotlehm', creme: 'ocker' };
  const hoehe = c => (3 * S + Math.min(2, c.s) * STK * .8) * .8;
  const FORM = {
    rund(g, c) { const r = Math.min(g.L, g.D) / 2; g.rh(r, g.D - r, r * .96, hoehe(c), c.n, c.wa, c.da); if (g.L > 2.3) { g.rh(g.L - .5, .56, .48, 8 * S, c.n + 3, WAND2[c.wa], ZWEIT[c.da]); kruege(g, g.L - .9, g.D - .4, c.n) } },
    paar(g, c) { const r = Math.min(g.L * .33, g.D * .37), v = c.e(20) < .5, a = v ? r : g.L - r, b = v ? g.L - r * .7 : r * .7; g.rh(a, g.D - r, r, hoehe(c), c.n, c.wa, c.da); g.rh(b, r * .74, r * .7, hoehe(c) * .6, c.n + 3, c.wa, c.e(21) < .5 ? ZWEIT[c.da] : c.da); mauer(g, v ? 0 : r * 1.3, v ? g.L - r * 1.3 : g.L, .02, .1, 4.4, c.wa, c.n); mauer(g, v ? g.L - .1 : 0, v ? g.L : .1, r * 1.4, g.D, 4.4, c.wa, c.n); feuer(g.I(v ? .5 : g.L - .5, .45), g.J(v ? .5 : g.L - .5, .45)) },
    gehoeft(g, c) { const r = Math.min(.56, g.L * .27); g.rh(r, g.D - r, r, 10 * S, c.n, c.wa, c.da); g.rh(g.L - r, g.D - r * .95, r * .95, 9 * S, c.n + 3, WAND2[c.wa], c.da); g.rh(r * .85, r * .85, r * .8, 7.4 * S, c.n + 5, c.wa, ZWEIT[c.da]); if (g.L > 2.3) g.rh(g.L / 2, g.D - r, r * .9, 11 * S, c.n + 8, c.wa, c.da); zaun(g, r * 1.7, g.L, .02, .07, 5.4, c.n); zaun(g, g.L - .07, g.L, .05, g.D * .5, 5.4, c.n + 2); c.e(22) < .5 ? feuer(g.I(g.L * .62, .5), g.J(g.L * .62, .5)) : speicher(g.I(g.L * .72, .5), g.J(g.L * .72, .5), .3, c.n, c.wa, c.da) },
    veranda(g, c) { const r = Math.min(g.L, g.D) / 2, a = c.e(23) < .5 ? r : g.L - r; g.rh(a, g.D / 2, r, hoehe(c) * .9, c.n, c.wa, c.da, { veranda: 1, steil: 1, stufen: 1 }); if (g.L > 2.3) { const b = a < g.L / 2 ? g.L - .45 : .45; speicher(g.I(b, .5), g.J(b, .5), .42, c.n + 2, c.wa, ZWEIT[c.da]); kruege(g, b - .2, g.D - .5, c.n) } },
    stufendach(g, c) { const r = Math.min(g.L, g.D) / 2; g.rh(g.L / 2, g.D / 2, r * .98, hoehe(c), c.n, c.wa, c.da, { stufen: 3, steil: 1.25, bunt: 1 }); if (g.L > 2.3) { kruege(g, .1, .2, c.n); gestell(g, g.L - .62, .2, c.n) } },
    korb(g, c) { const r = Math.min(g.L * .36, g.D * .42), v = c.e(24) < .5; korb(g.I(v ? r : g.L - r, g.D - r), g.J(v ? r : g.L - r, g.D - r), r, 17 * S * r + 5 * S, c.n, c.da, g.q ? .45 : 1.12); const b = v ? g.L - .42 : .42; korb(g.I(b, .44), g.J(b, .44), .42, 11 * S, c.n + 2, ZWEIT[c.da], g.q ? .45 : 1.12); c.e(25) < .5 ? gestell(g, v ? .1 : g.L - .62, .1, c.n) : kruege(g, v ? .16 : g.L - .6, .16, c.n) },
    schale(g, c) { const r = Math.min(g.L * .32, g.D * .36), v = c.e(26) < .5, h = (15 + 6 * Math.min(2, c.s)) * S; schale(g.I(v ? r : g.L - r, g.D - r), g.J(v ? r : g.L - r, g.D - r), r, h, c.n, c.wa, g.q ? .45 : 1.12); const b = v ? g.L - r * .8 : r * .8; schale(g.I(b, r * .84), g.J(b, r * .84), r * .78, h * .66, c.n + 2, c.wa, g.q ? .45 : 1.12); if (g.L > 2.3) schale(g.I(g.L / 2, g.D - r * .8), g.J(g.L / 2, g.D - r * .8), r * .74, h * .8, c.n + 3, WAND2[c.wa], g.q ? .45 : 1.12); mauer(g, v ? 0 : r * 1.7, v ? g.L - r * 1.7 : g.L, .02, .1, 4, c.wa, c.n) },
    speicher(g, c) { const r = Math.min(g.L * .36, g.D * .42); g.rh(r, g.D - r, r, hoehe(c) * .9, c.n, c.wa, c.da); speicher(g.I(g.L - .4, .46), g.J(g.L - .4, .46), .4, c.n, WAND2[c.wa], ZWEIT[c.da]); speicher(g.I(g.L - .38, g.D - .4), g.J(g.L - .38, g.D - .4), .36, c.n + 2, c.wa, c.da); if (g.L > 2.3) speicher(g.I(g.L - 1.1, .5), g.J(g.L - 1.1, .5), .36, c.n + 4, c.wa, c.da); kruege(g, .2, .12, c.n) },
    lang(g, c) { langhuette(...g.ecken(0, g.L, g.D * .3, g.D), hoehe(c) * .8, c.n, c.wa, c.da); zaun(g, 0, g.L * .55, .02, .07, 4.6, c.n); c.e(27) < .5 ? gestell(g, g.L - .7, .2, c.n) : fass(g.I(g.L - .3, .24), g.J(g.L - .3, .24)) },
    ruine(g, c) { const r = Math.min(g.L, g.D) / 2 * .8, ci = g.I(r, g.D - r), cj = g.J(r, g.D - r), h = 11 * S, m = (u, v) => v > h * (.25 + .75 * n2(u * 2.4 + c.n * 9, 5)) ? -99 : 2.8 + (n2(u, v) - .5) * 1.2 - (h2(u / 3 | 0, v / 3 | 0) > .85 ? 1.4 : 0); mantel(ci, cj, r * .84, 0, h, m, F[c.wa]); scheibe(ci, cj, r * .8, .5, glatt(1.2), F.erde); for (let k = 0; k < 9; k++) { const p = k / 9 * 2 * PI, f = c.e(40 + k) < .3 ? .5 : .94; strich(ci + Math.cos(p) * r, cj + Math.sin(p) * r, h * .8, ci + Math.cos(p) * r * (1 - f), cj + Math.sin(p) * r * (1 - f), h * .8 + 14 * S * f, k & 1 ? 'teer' : 'holz', 2, .1) } rund(ci, cj, r * .5, h * .8 + 7 * S, h * .8 + 14 * S, 12, (u, v) => h2(u / 2 | 0, c.n) > .5 || v < 1.4 ? -99 : 2.4 - (v % 3 < 1 ? .8 : 0), F.strohgrau, .05); korb(g.I(g.L - .42, .44), g.J(g.L - .42, .44), .4, 9 * S, c.n, 'strohgrau', g.q ? .45 : 1.12) }, // Dachstuhl liegt frei, daneben die Notunterkunft
    burg(g, c) { const [x, y, x1, y1] = g.ecken(0, g.L, .06, g.D); burg(x, y, x1, y1, Math.max(12 * S, (2 * S + c.s * STK) * .86), c.n, c.wa, g.q, { bunt: c.e(28) < .6 }) },
    burghof(g, c) { const k = g.L * .52, v = c.e(29) < .5, h = Math.max(12 * S, (2 * S + c.s * STK) * .82), [x, y, x1, y1] = g.ecken(v ? 0 : g.L - k, v ? k : g.L, .04, g.D); burg(x, y, x1, y1, h, c.n, c.wa, g.q, { bunt: 1 }); const r = Math.min((g.L - k) / 2, .62), a = v ? g.L - r : r; g.rh(a, g.D - r, r, 11 * S, c.n + 2, WAND2[c.wa], c.da); mauer(g, v ? k : 0, v ? g.L : g.L - k, .04, .12, 5, c.wa, c.n); feuer(g.I(a, .5), g.J(a, .5)) },
    haeuptling(g, c) { const r = Math.min(g.L, g.D) / 2, a = c.e(30) < .5 ? r : g.L - r; g.rh(a, g.D / 2 + .02, r * .98, hoehe(c), c.n, c.wa, c.da, { veranda: 1, stufen: 2, steil: 1.2, bunt: 1, knauf: 'gold' }); for (const s of [.08, g.L - .08]) { g.linie(s, .06, 0, s, .06, 14 * S, 'holz', 1.6); g.tafel(s - (s > 1 ? .3 : 0), .06, 8 * S, .3, 5.4 * S, F[akz], (u, v) => v < 1.6 && u % 3 < 1.4 ? -99 : 3) } } };
  const ARM = ['paar', 'korb', 'ruine', 'gehoeft', 'speicher', 'lang', 'rund', 'korb'], MITTE = ['paar', 'veranda', 'schale', 'gehoeft', 'speicher', 'stufendach', 'lang', 'rund', 'burghof', 'burg'], REICH = ['haeuptling', 'stufendach', 'burg', 'veranda', 'burghof', 'schale', 'haeuptling'], HOCH = ['burg', 'burghof', 'burg', 'schale', 'burghof', 'gehoeft', 'stufendach', 'veranda'];

  // Hütten der Armen, ein Feld groß
  function huette(b, n, e, wa, da) { const q = e(1) < .5 ? 1 : 0, g = blick(b.i + .05, b.j + .05, b.i + .95, b.j + .95, q), f = e(2) * 6 | 0, d = e(3) < .4 ? ZWEIT[da] : da, m = [.45 + (e(4) - .5) * .06, .46 + (e(5) - .5) * .06], tor = q ? .45 : 1.12;
    if (f === 0) g.rh(...m, .43, (6 + e(6) * 3) * S, n, wa, d); else if (f === 1) korb(g.I(...m), g.J(...m), .42, (9 + e(6) * 3) * S, n, d, tor);
    else if (f === 2) { g.rh(.36, .56, .34, 7 * S, n, wa, d); zaun(g, .1, .9, .02, .06, 4, n); feuer(g.I(.74, .3), g.J(.74, .3)) }
    else if (f === 3) schale(g.I(...m), g.J(...m), .36, (12 + e(6) * 4) * S, n, wa, tor);
    else if (f === 4) { g.rh(.46, .5, .4, 6.4 * S, n, wa, d, { veranda: 1, stufen: 1 }); if (e(7) < .5) kruege(g, .62, .06, n) }
    else { korb(g.I(.36, .54), g.J(.36, .54), .34, 8 * S, n, d, tor); gestell(g, .36, .04, n) } }

  /* Grundrisse der Wohnhäuser */
  function wohnen(b, art, K) { const { n, i0, j0, i1, j1, w, h, wa, da, bod } = K, e = zahl(n + 5), arm = b.m === undefined ? .5 : b.m;
    if (art === 'bude1') return huette(b, n, e, wa, da);
    if (art === 'domus' || art === 'villa' || art === 'palazzo') return hof(b, art, K, e);
    bod(2.7, 'erde'); const q = w === h ? (e(1) < .5 ? 1 : 0) : h > w ? 1 : 0, g = blick(i0, j0, i1, j1, q), geld = 1.05 - arm + (art === 'stadthaus' ? .12 : art === 'kate' ? -.45 : -.1) + (e(2) - .5) * .5, L = art === 'mietshaus' && b.stock > 1 && e(6) < .7 ? HOCH : geld < .3 ? ARM : geld < .8 ? MITTE : REICH;
    FORM[L[e(3) * L.length | 0]](g, { n, e, s: b.stock, p: b.plus, wa, da }) }

  // Gehöfte der Reichen: großes Haus, Nebenhäuser und Speicher im bemalten Mauerring
  function hof(b, art, { n, i0, j0, i1, j1, wa, da, bod }, e) { const gross = art === 'palazzo', q = e(1) < .5 ? 1 : 0, g = blick(i0, j0, i1, j1, q), L = g.L, D = g.D, r = art === 'domus' ? .86 : gross ? 1.7 : 1.2, v = e(4) < .5, x = a => v ? a : L - a, h = Math.min(30 * S, (12 + r * 7 + b.stock * 2) * S), sp = (a, t, s, k) => speicher(g.I(x(a), t), g.J(x(a), t), s, n + k, wa, ZWEIT[da]); bod(3, 'erde');
    mauer(g, 0, L, D - .1, D, 6, wa, n); mauer(g, q ? 0 : 0, .1, 0, D, 6, wa, n);
    g.rh(x(r + .12), D - r - .12, r, h * .8, n, wa, da, { veranda: 1, stufen: gross ? 3 : 2, bunt: 1, knauf: 'gold', steil: 1 }); const k = r * .62; g.rh(x(L - k - .12), D - k - .14, k, h * .52, n + 3, WAND2[wa], da, { bunt: 1 }); g.rh(x(k * .95 + .14), k + .16, k * .92, h * .46, n + 5, wa, ZWEIT[da]);
    if (art !== 'domus') { sp(L - .6, 1.1, .46, 1); sp(L - 1.5, 1, .42, 2); Z.gruen(g.I(x(L / 2 + .3), D * .42), g.J(x(L / 2 + .3), D * .42), .6, n); Z.NR = b.nr } if (gross) { g.rh(x(L - 1), D - 2.6, .8, h * .5, n + 7, wa, da, { bunt: 1 }); const [a, c, a1, c1] = g.ecken(v ? L - 1.6 : 0, v ? L : 1.6, D - 1.6, D); burg(a, c, a1, c1, 44 * S, n, wa, -1, { bunt: 1 }); g.rh(x(L * .55), .9, .7, 11 * S, n + 9, WAND2[wa], da) }
    const m = x(L * .66); feuer(g.I(m, .62), g.J(m, .62)); mauer(g, 0, m - .28, 0, .1, 6, wa, n); mauer(g, m + .28, L, 0, .1, 6, wa, n); mauer(g, L - .1, L, 0, D, 6, wa, n + 2); for (const s of [-.3, .3]) { const i = g.I(m + s, .06), j = g.J(m + s, .06); mantel(i, j, .13, 0, 10 * S, (u, y) => y % (4 * S) < 1.6 ? 1.4 : 3.2, F[wa], .1, 8); kegel(i, j, .16, 9.6 * S, 14 * S, 8, G3, F.stroh) } }

  /* Tempel, Größe w × h ab (i, j) */
  const tempel = (i, j, w, h, n) => { const ci = i + w / 2, cj = j + h / 2;
    const r = Math.min(w, h) / 2; rund(ci, cj, r * .84, 0, 17 * S, 16, (u, v) => (Math.abs((u % 12) - 6) < v % 9 * .5 ? 1.4 : 3.2), F.rotlehm); const vL = 50 * S; rund(ci, cj, r * 1.02, 14 * S, 46 * S, 16, rm(n, vL, DA[0]), F[DA[0]], r * .34); rund(ci, cj, r * .46, 42 * S, 62 * S, 12, rm(n + 1, 24 * S, 'stroh'), F.stroh, .04); saeule(ci, cj, .06, 60 * S, 68 * S, F.gold) };

  /* Dach auf einem Turm der Breite s in Höhe z */
  const turmdach = (x, y, s, z, n) => { kegel(x + s / 2, y + s / 2, s * .75, z - S, z + 14 * S, 10, rm(n, 18 * S, DA[0]), F[DA[0]]) };
  return { haus, wohnen, tempel, turmdach } } };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
