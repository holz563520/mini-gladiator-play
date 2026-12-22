// WAS DIE DATEI TUT: Hahnenrassen der Gruppe W „Winzlinge“ (AT3 Schritt HU4h, HUEHNER_FAHRPLAN.md): Dutch Bantam, Barbu d’Uccle, Barbu d’Anvers, Rosecomb, Nankin. Meldet Form, Farben und eigene Malschritte bei zeichner.js an.
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || require('./zeichner.js'), h = B.hilfe, K = h.kapsel, O = h.ellipse, TON = {};
var ton = function (x) { return TON[x] || (TON[x] = h.tone(x)); }; // eigene Farben, einmal gerechnet
// Fluegel wie im Zeichner (Seite: der nahe, vorn: beide), damit Zeichnung in jeder Haltung auf dem Gefieder sitzt
function fluegel(l, p, an) {
  var F = l.F, w = h.clamp(p.wing || 0, 0, 1.3), z = 1 - Math.min(1, w), fl = Math.sin(p.flap || 0) * 0.4 * w, q, c, s;
  if (an === 'seite') {
    q = Math.sqrt(F.rumpf.l * F.rumpf.h); var th = w * 0.85 + fl + F.haltung * z, a = th + l.lean * (1 - (1 - z) * (F.rumpf.neigung ? 0.35 : 0)); c = Math.cos(a); s = Math.sin(a);
    return [{ x: l.schulter.x - 4.6 * q * c - 2.4 * q * s, y: l.schulter.y - 4.6 * q * s + 2.4 * q * c, rx: (7.6 + w * 2.4) * q, ry: (4.3 + w * 1.4) * q, rot: l.lean - 0.12 + th * 0.6 + F.haltung * 0.4 * z }];
  }
  var b = l.breite, v = l.V(0, -14).y - l.V(0, -15).y, hg = Math.max(0, -F.haltung), yaw = l.yaw; q = Math.sqrt(b * v);
  return [-1, 1].map(function (n) {
    if (w <= 0.3) { var ry = 6.4 * v * (1 + hg * 0.12); return { x: n * (8.2 * b + hg * 0.8) + yaw * 0.8, y: Math.min(l.rumpf.y + 1.4 * v + hg * 2.4 * v, 0.4 - ry), rx: 2.5 * Math.sqrt(b), ry: ry, rot: -n * (0.12 - hg * 0.05) }; }
    var phi = -n * (w * 1.85 + fl), len = (7.2 + w * 3.2) * q;
    return { x: n * 6.4 * b + yaw - Math.sin(phi) * len * 0.78 + n * 2.2 * (1 - w * 0.6), y: l.rumpf.y - 4.9 * v + Math.cos(phi) * len * 0.78, rx: (3.6 + w * 0.6) * q, ry: len, rot: phi + n * 0.1 };
  });
}
function auf(e, u, v) { var c = Math.cos(e.rot), s = Math.sin(e.rot), x = u * e.rx, y = v * e.ry; return { x: e.x + x * c - y * s, y: e.y + x * s + y * c }; } // Punkt auf einem Koerperteil
// Lange Federn, die fallen und schleifen. T, T2 = Farben im Wechsel
function fall(P, l, an, T, T2, o) {
  var sv = P.schwanz, sd = an === 'vorn' ? (l.yaw >= 0 ? -1 : 1) : -1, q = { n: 5, faecher: 0.1, bogen: 0.3, l: 20, dl: 1.4, r0: 1, r1: 0.4, teile: 9, dy: 0.4, schwer: 1, zerrupft: l.A.scruffy, seed: l.A.markSeed, weit: (an === 'vorn' ? 30 : 37.3) / l.k }, k;
  for (k in o) q[k] = o[k]; if (an === 'vorn') { q.quer = -sd; if (sd > 0) { q.dir = Math.PI - q.dir; q.faecher = -q.faecher; } }
  if (Math.abs(P.sn || P.rs || 0) > 0.9) { q.bogen = Math.max(q.bogen, 0.42); q.l = Math.min(q.l, 30); q.dl = Math.max(q.dl, -1.6); q.teile = Math.min(q.teile, 11); } // liegt er, fallen sie zu Boden statt aufzuragen
  P.schwanz = true; h.federn(P, { tail: T, sheen: T2 }, q); P.schwanz = sv;
}
// Breite Sicheln als eigene Boegen: a0 Startwinkel, d Winkel je Feder, bg Kruemmung je Stueck; T Farbe, S Saum
function sicheln(P, l, an, n, L, a0, d, bg, r, T, S) {
  var v = an === 'vorn', sd = v && l.yaw < 0 ? 1 : -1, s = l.schwanz, i, j, a, x, y, nx, ny; L /= l.k;
  for (i = n - 1; i >= 0; i--) { a = v ? -Math.PI / 2 + sd * (0.25 + i * d * 0.8) : a0 + l.lean - i * d; x = s.x; y = s.y; for (j = 0; j < 6; j++) { nx = x + Math.cos(a) * L / 6; ny = y + Math.sin(a) * L / 6; var r0 = r * (1 - j * 0.1), r1 = r * (j > 4 ? 0.35 : 0.9 - j * 0.1); K(P, x, y, nx, ny, r0, r1, S.b); K(P, x, y, nx, ny, r0 * 0.6, r1 * 0.6, i & 1 ? T.b : T.l); x = nx; y = ny; a += v ? sd * bg : -bg; } }
}
// Dutch Bantam: Landhahn im Kleinen, hohe volle Sicheln, weisse Mandelohren, zimtfarbenes Fluegeldreieck
B.melde('dutchbantam', {
  form: { rumpf: { l: 0.86, h: 0.88, neigung: -0.24, brust: 1.12 }, hals: { l: 1, winkel: -0.12 }, kamm: 'single', kammGross: 1.1, ohr: { farbe: '#f6f3ea', gross: 0.95 }, fluegel: { haltung: -0.25 }, schwanz: { form: 'sichel', l: 0.95, n: 2, winkel: 0.12 }, bein: { l: 0.9, dick: 0.8 }, sporn: { l: 0.6 } },
  farben: { body: '#23201f', hackle: '#e6a63a', saddle: '#d9862c', wing: '#8f3218', bar: '#2a4a86', tail: '#171b20', sheen: '#2e7560', breast: '#1c1b1f', beak: '#8a7a62', leg: '#66788a', comb: '#d42a2c', iris: '#c8501e' },
  ebenen: {
    hinten: function (P, R, p, l, an) { sicheln(P, l, an, 4, 27, -1.42, 0.17, 0.3, 1.7, ton('#357f69'), ton('#15181d')); },
    fluegel: function (P, R, p, l, an) { var Z = ton('#c98a48'); fluegel(l, p, an).forEach(function (e) { var i, a, b; for (i = 0; i < 3; i++) { a = an === 'seite' ? auf(e, -0.42, 0.42 - i * 0.02) : auf(e, 0, 0.5); b = an === 'seite' ? auf(e, -0.9 + i * 0.05, -0.1 + i * 0.22) : auf(e, -0.4 + i * 0.4, 0.84); K(P, a.x, a.y, b.x, b.y, 0.5, 0.75, i & 1 ? Z.d : Z.b); } }); }
  }
});
// Barbu d'Uccle: Bartkugel, Federstiefel, Faecher; mahagoni, jede Feder mit schwarzem Fleck und weisser Perle
function perlen(P, e, nx, ny, gr) {
  var i, j, a, S = ton('#17151a').b, W = ton('#fbf6ea').b; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var u = (i + 0.5 + (j & 1) * 0.5) / nx * 1.7 - 0.95, v = (j + 0.5) / ny * 1.6 - 0.8; if (u * u + v * v > 0.74) continue; a = auf(e, u, v); O(P, a.x, a.y, gr, gr * 0.85, 0, S); O(P, a.x, a.y + gr * 0.35, gr * 0.62, gr * 0.5, 0, W); }
}
B.melde('duccle', {
  form: { rumpf: { l: 0.88, h: 1, neigung: -0.2, brust: 1.2, breite: 1.08 }, hals: { l: 0.82, dick: 1.3, winkel: -0.1 }, kopf: 1.12, kamm: 'single', kammGross: 0.85, lappen: 0, bart: 1.15, fluegel: { haltung: 'haengend' }, schwanz: { form: 'faecher', l: 1.15, n: 2, winkel: 0.35 }, bein: { l: 0.5, federn: 1.15, abstand: 1.25 }, sporn: { zahl: 0 } },
  farben: { body: '#a34a1e', hackle: '#c4682a', wing: '#9a431b', bar: '#7c3214', tail: '#3a201a', sheen: '#8a3a18', breast: '#ab5122', bart: '#3a221d', fuss: '#9c451c', beak: '#8f8478', leg: '#7c8894', comb: '#d42a2c', iris: '#d0602a' },
  ebenen: {
    hinten: function (P, R, p, l, an) { // Perlen auf den Schwanzspitzen
      if (p.dead || l.A.scruffy > 0.15) return; var i, a, s = l.schwanz, W = ton('#fbf6ea').b, v = an === 'vorn', L = 11.4; for (i = 0; i < 7; i++) { a = v ? -Math.PI / 2 + (i - 3) * 0.29 : -2.4 + l.lean + i * 0.17; O(P, (v ? -l.yaw * 2 : s.x) + Math.cos(a) * L, s.y + (v ? 1 : 0) + Math.sin(a) * L, 0.95, 0.8, a, W); }
    },
    rumpf: function (P, R, p, l, an) { var v = an === 'vorn', q = l.V(0, -14).y - l.V(0, -15).y; perlen(P, v ? { x: l.brust.x, y: l.brust.y + 0.6, rx: 8, ry: 8 * (q || 1), rot: 0 } : { x: l.brust.x + 0.4, y: l.brust.y, rx: 6, ry: 6.4, rot: l.lean }, v ? 6 : 4, 5, 0.85); if (!v) perlen(P, { x: l.rumpf.x - 1.5, y: l.rumpf.y + 1.5, rx: 8, ry: 6.4, rot: l.lean - 0.18 }, 5, 4, 0.8); },
    fluegel: function (P, R, p, l, an) { fluegel(l, p, an).forEach(function (e) { if (an === 'seite') perlen(P, e, 6, 3, 0.85); else if (e.rx > 3) perlen(P, e, 2, 6, 0.8); else perlen(P, e, 1, 4, 0.75); }); },
    vorn: function (P, R, p, l, an) { // Perlen im Behang, unter dem Bart
      var i, c = l.hals, v = an === 'vorn', S = ton('#17151a').b, W = ton('#fbf6ea').b, H = l.H, g = l.ks; for (i = 0; i < 4; i++) O(P, H.x + (v ? (i - 1.5) * 2.1 + l.yaw : -0.9 + i * 1.15) * g, H.y + (v ? 5.4 - (i % 3 ? 0 : 1.2) : 4.4 + (i & 1) * 0.9 - (i > 2 ? 1 : 0)) * g, 0.42, 0.34, 0, W); for (i = 0; i < 5; i++) { var x = v ? c.x + (i - 2) * 2.1 : c.x - 2.7 + (i % 3) * 1.5 - (i > 2 ? 0.2 : 0), y = v ? c.y + 5.6 - Math.abs(i - 2) * 0.9 : c.y + (i > 2 ? 1 : 3); O(P, x, y, 0.75, 0.6, 0, S); O(P, x, y + 0.25, 0.46, 0.36, 0, W); }
    }
  }
});
// Barbu d'Anvers: wachtelfarbig, gewaltiger Bart, Halsmaehne in Wellen, helle Schaftstriche auf dunklem Mantel
B.melde('danvers', {
  form: { rumpf: { l: 0.84, h: 0.94, neigung: -0.42, brust: 1.32 }, hals: { l: 0.88, dick: 1.55, winkel: -0.3 }, kopf: 1.12, kamm: 'rose', kammGross: 0.8, lappen: 0, bart: 1.4, fluegel: { haltung: -0.62 }, schwanz: { form: 'steil', l: 0.72, winkel: -0.18 }, bein: { l: 0.8, dick: 0.85 }, sporn: { l: 0.4 } },
  farben: { body: '#c4954e', hackle: '#5a3a22', saddle: '#3e2c20', wing: '#4a3526', bar: '#8c6432', tail: '#231d1c', sheen: '#4a3a2c', breast: '#d6a85c', bart: '#dcb068', beak: '#6e6258', leg: '#707c88', comb: '#cc2a34', iris: '#3a2016' },
  ebenen: {
    fluegel: function (P, R, p, l, an) { var G = ton('#d9ab58'); fluegel(l, p, an).forEach(function (e) { for (var i = 0; i < 8; i++) { var u = 0.45 - (i % 4) * 0.36, v = i < 4 ? -0.35 : 0.3, a = an === 'seite' ? auf(e, u - (i > 3 ? 0.12 : 0), v) : auf(e, v, -u), b = an === 'seite' ? auf(e, u - 0.3, v + 0.06) : auf(e, v, -u + 0.22); if (an === 'seite' && u < -0.55) continue; K(P, a.x, a.y, b.x, b.y, 0.42, 0.2, G.b); } }); },
    kopf: function (P, R, p, l, an) { // Maehne: goldene Wellen
      var G = ton('#d8a452'), H = l.H, i, c = l.hals, v = an === 'vorn', w = (p.beakOpen || 0) * 0.4;
      for (i = 0; i < 9; i++) { var r = Math.floor(i / 3), k = i % 3; // kleine Federbogen in Reihen
        if (v) [-1, 1].forEach(function (s) { if (k > 1) return; var x = c.x + s * (4.4 + k * 1.9 - r * 0.7), y = c.y + 0.5 + r * 1.9 - k * 0.9; K(P, x - 0.75, y, x, y + 0.75 + w, 0.3, 0.3, G.b); K(P, x, y + 0.75 + w, x + 0.75, y, 0.3, 0.3, G.d); });
        else { var x = h.lerp(H.x, c.x, 0.4 + r * 0.45) - 4.6 + k * 1.7 + (r & 1) * 0.6, y = h.lerp(H.y, c.y, 0.4 + r * 0.45) + 1.2 + k * 0.7; K(P, x - 0.75, y, x, y + 0.75 + w, 0.3, 0.3, G.b); K(P, x, y + 0.75 + w, x + 0.75, y, 0.3, 0.3, G.d); } }
    }
  }
});
// Rosecomb: Ohrscheiben wie Silbermuenzen, Dorn am Kamm, breite runde Sicheln
B.melde('rosecomb', {
  form: { rumpf: { l: 0.88, h: 0.86, neigung: -0.18, brust: 1.2 }, hals: { l: 0.98, winkel: -0.1 }, kamm: 'rose', kammGross: 1.15, ohr: { farbe: '#fbfaf4', gross: 1.9 }, lappenGross: 0.95, fluegel: { haltung: -0.35 }, schwanz: { form: 'sichel', l: 0.85, winkel: 0.02, n: 1 }, bein: { l: 0.82, dick: 0.8 }, sporn: { l: 0.4 } },
  farben: { body: '#1f232b', hackle: '#20363a', wing: '#232a33', bar: '#2c5f56', tail: '#14181e', sheen: '#2f6f60', breast: '#1c1f27', beak: '#2e2a2e', leg: '#3a4048', comb: '#d8262c', iris: '#6a2a1a' },
  ebenen: {
    hinten: function (P, R, p, l, an) { sicheln(P, l, an, 3, 24, -1.95, 0.24, 0.33, 2.5, ton('#2c6a5c'), ton('#12161b')); },
    kopf: function (P, R, p, l, an) { // Dorn, Perlen auf dem Kamm, Muenzrand
      var H = l.H, g = l.ks, C = l.C.comb, i, D = ton('#d9d4c4').b, o = l.C.ohr, r;
      if (an === 'seite') { K(P, H.x - 2.6 * g, H.y - 4 * g, H.x - 8.2 * g, H.y - 4.9 * g, 1.05 * g, 0.28 * g, C.b); K(P, H.x - 3 * g, H.y - 4.3 * g, H.x - 6.6 * g, H.y - 4.9 * g, 0.35 * g, 0.2 * g, C.l); for (i = 0; i < 5; i++) O(P, H.x + (-1.9 + i * 1.15) * g, H.y - (4.6 + (i & 1) * 0.5) * g, 0.5 * g, 0.45 * g, 0, i & 1 ? C.l : C.b); O(P, H.x - 1.1 * g, H.y + 2.3 * g, 1.1 * g, 1.5 * g, 0.1, D); O(P, H.x - 1.2 * g, H.y + 2.2 * g, 0.75 * g, 1.1 * g, 0.1, o.l); }
      else { for (i = 0; i < 5; i++) O(P, H.x + (-2 + i) * g + l.yaw * 0.8, H.y - (4.9 + (i & 1) * 0.4) * g, 0.5 * g, 0.45 * g, 0, i & 1 ? C.l : C.b); for (r = -1; r < 2; r += 2) { O(P, H.x + (r * 3.7 + l.yaw * 0.3) * g, H.y + 2.2 * g, 1.05 * g, 1.6 * g, 0, D); O(P, H.x + (r * 3.7 + l.yaw * 0.3) * g, H.y + 2.1 * g, 0.7 * g, 1.15 * g, 0, o.l); } }
    },
    fluegel: function (P, R, p, l, an) { var G = ton('#3f8f7a'); fluegel(l, p, an).forEach(function (e) { for (var i = 0; i < 3; i++) { var a = an === 'seite' ? auf(e, 0.3 - i * 0.34, -0.42) : auf(e, 0, -0.55 + i * 0.3), b = an === 'seite' ? auf(e, 0.12 - i * 0.34, -0.3) : auf(e, 0.2, -0.45 + i * 0.3); K(P, a.x, a.y, b.x, b.y, 0.4, 0.25, G.b); } }); }
  }
});
// Nankin: goldgelb, langer schwarzer Schwanz mit kupfernen Hauptsicheln, blaue Beine
B.melde('nankin', {
  form: { rumpf: { l: 0.95, h: 0.86, neigung: -0.12, brust: 1.1 }, hals: { l: 0.98, winkel: 0 }, kamm: 'rose', kammGross: 0.9, ohr: { farbe: '#c83a34', gross: 0.6 }, fluegel: { haltung: -0.5 }, schwanz: { form: 'sichel', l: 1.15, winkel: -0.22, n: 1 }, bein: { l: 0.88, dick: 0.85 }, sporn: { l: 0.6 } },
  farben: { body: '#d8923a', hackle: '#d77a24', saddle: '#cc6a1e', wing: '#d08a34', bar: '#b8702a', tail: '#191a1e', sheen: '#3a3a36', breast: '#e0a04a', beak: '#d8c8a8', leg: '#5f83a8', comb: '#d42a2c', iris: '#d0501e' },
  ebenen: {
    hinten: function (P, R, p, l, an) { sicheln(P, l, an, 4, 28, -1.86, 0.15, 0.24, 1.5, ton('#2c2d33'), ton('#121215')); sicheln(P, l, an, 1, 29, -1.8, 0, 0.24, 1.25, ton('#b8622a'), ton('#1a1614')); },
    fluegel: function (P, R, p, l, an) { fluegel(l, p, an).forEach(function (e) { for (var i = 0; i < 4; i++) { var a = an === 'seite' ? auf(e, -0.5, -0.3 + i * 0.24) : auf(e, -0.5 + i * 0.33, 0.55), b = an === 'seite' ? auf(e, -0.93, -0.14 + i * 0.12) : auf(e, -0.28 + i * 0.2, 0.88); K(P, a.x, a.y, b.x, b.y, 0.5, 0.42, i & 1 ? l.C.wing.d : ton('#8a4a1a').b); } }); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
