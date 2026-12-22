// WAS DIE DATEI TUT: Gruppe V, Norden und Osten der Hahnenrassen (AT3 Schritt HU4g, HUEHNER_FAHRPLAN.md): Hamburger, Orloff, Pawlowsches Huhn, Hedemora, Jærhuhn.
// Je Rasse Körperbau (form), farben und eigene ebenen für hahn/zeichner.js, geladen erst, wenn eine Rasse daraus zu sehen ist. Bilder: node tools/hu-galerie.cjs v · Test: tests/at3-hu4g.cjs
(function (root) {
'use strict';
var Z = root.AT3HAHNBILD || require('./zeichner.js'), h = Z.hilfe, kap = h.kapsel, ell = h.ellipse, clamp = h.clamp, TT = {};
function T(hex) { return TT[hex] || (TT[hex] = h.tone(hex)); } // Farbton {b,d,l,o}
function voll(t) { return t._v || (t._v = h.fuell(t, { edge: false })); }
function wipp(p) { return p.dead ? -0.35 : clamp((p.stepN || 0) * 0.07 - (p.headX || 0) * 0.05 - (p.lean || 0) * 0.35 + (p.bob || 0) * 0.25 + Math.sin(p.flap || 0) * 0.12 * (p.wing || 0), -0.5, 0.5); } // Loses schwingt nach
function strahl(P, x, y, a, l, r, f, b) { // gebogene Feder: Farbton = mit hellem Kiel, Zahl = einfarbig; gibt die Spitze zurück
  var i, d = l / 3, X = [x], Y = [y], n = typeof f === 'number';
  for (i = 0; i < 3; i++) { X.push(X[i] + Math.cos(a) * d); Y.push(Y[i] + Math.sin(a) * d); a += b || 0; }
  for (i = 0; i < 3; i++) kap(P, X[i], Y[i], X[i + 1], Y[i + 1], r * (1 - i * 0.24), r * (0.76 - i * 0.22), n ? f : f.b);
  if (!n && P.s * r > 1.2) for (i = 0; i < 2; i++) kap(P, X[i], Y[i] - r * 0.25, X[i + 1], Y[i + 1] - r * 0.2, r * 0.36, r * 0.24, f.l);
  return { x: X[3], y: Y[3] };
}
function auf(E, u, v) { var c = Math.cos(E.rot), s = Math.sin(E.rot), x = u * E.rx, y = v * E.ry; return { x: E.cx + x * c - y * s, y: E.cy + x * s + y * c }; }
function fluegel(l, p, an, s) { // Lage des nahen Flügels wie im Zeichner; vorn der Flügel der Seite s, offen = ausgebreitet
  var F = l.F, w = clamp(p.wing || 0, 0, 1.3), q, a, th, c, z, hg;
  if (an === 'vorn') {
    q = l.V(0, -14).y - l.rumpf.y;
    if (w > 0.3) { th = Math.sqrt(l.breite * q); a = -s * (w * 1.85 + Math.sin(p.flap || 0) * 0.4 * w); c = (7.2 + w * 3.2) * th; return { offen: 1, cx: s * 6.4 * l.breite + l.yaw - Math.sin(a) * c * 0.78 + s * 2.2 * (1 - w * 0.6), cy: l.rumpf.y - 4.9 * q + Math.cos(a) * c * 0.78, rx: (3.6 + w * 0.6) * th, ry: c, rot: a + s * 0.1 }; }
    hg = Math.max(0, -F.haltung); z = { cx: s * (8.2 * l.breite + hg * 0.8) + l.yaw * 0.8, cy: l.rumpf.y + 1.4 * q + hg * 2.4 * q, rx: 2.5 * Math.sqrt(l.breite), ry: 6.4 * q * (1 + hg * 0.12), rot: -s * (0.12 - hg * 0.05) }; if (z.cy + z.ry > 0.4) z.cy = 0.4 - z.ry; return z; }
  q = Math.sqrt(F.rumpf.l * F.rumpf.h); th = w * 0.85 + Math.sin(p.flap || 0) * 0.4 * w + F.haltung * (1 - Math.min(1, w)); a = th + l.lean * (1 - Math.min(1, w) * 0.35 * (F.rumpf.neigung ? 1 : 0)); c = Math.cos(a); z = Math.sin(a);
  return { cx: l.schulter.x - 4.6 * q * c - 2.4 * q * z, cy: l.schulter.y - 4.6 * q * z + 2.4 * q * c, rx: (7.6 + w * 2.4) * q, ry: (4.3 + w * 1.4) * q, rot: l.lean - 0.12 + th * 0.6 + (F.haltung ? F.haltung * 0.4 * (1 - Math.min(1, w)) : 0) };
}
function hacke(l, an, s) { return an === 'vorn' ? { x: s * 3.6 * l.F.bein.abstand * Math.sqrt(l.breite) + l.yaw * 0.5, y: -6.6 - 6.8 * (l.F.bein.l - 1) } : { x: l.huefte.x + 0.6, y: l.huefte.y + 3.2 * l.F.bein.schenkel }; }

// Hamburger: silberweiß mit großen runden Monden, auch an den Schwanzspitzen; Rosenkamm mit langem Dorn, runde weiße Ohren.
function mond(P, x, y, r) { var B = T('#191a22'); ell(P, x, y, r, r, 0, B.b); if (r > 0.8) ell(P, x - r * 0.25, y - r * 0.3, r * 0.4, r * 0.35, 0, T('#2f5a56').b); }
Z.melde('hamburgh', {
  form: { kopf: 0.9, kamm: 'rose', kammGross: 1.05, lappenGross: 1, ohr: { farbe: '#d3dbe6', gross: 1.1 }, muster: 'solid', hals: { l: 1.05, dick: 0.82 }, rumpf: { l: 1.02, h: 0.82, brust: 1.05 }, bein: { l: 1.06, dick: 0.82 }, schwanz: { l: 1.2, n: 1, winkel: -0.05 } },
  farben: { body: '#e4e5e4', hackle: '#eff0ee', wing: '#dadcdc', bar: '#c9cccd', tail: '#dfe1e0', sheen: '#f3f4f2', breast: '#e8e9e7', beak: '#8a8f96', leg: '#66707e', comb: '#d2262b' },
  ebenen: {
    hinten: function (P, R, p, l, an) { var i, e, C = l.C.tail, s = an === 'vorn' ? (l.yaw >= 0 ? -1 : 1) : 0; for (i = 0; i < 4; i++) { e = s ? strahl(P, l.schwanz.x, l.schwanz.y, -Math.PI / 2 + s * (0.85 - i * 0.24), 10.5 + i, 1.35, i & 1 ? C.d : C, s * 0.36) : strahl(P, l.schwanz.x, l.schwanz.y - 0.6 + i * 0.3, -2.25 + i * 0.29 + l.lean, 11 + i * 1.3, 1.45, i & 1 ? C.d : C, -0.36); mond(P, e.x, e.y, 1.3); } },
    rumpf: function (P, R, p, l, an) {
      var B = l.brust, i, v = an === 'vorn', L = v ? [[-3.6, -3, 0.9], [0, -2.6, 1], [3.6, -3, 0.9], [-2, 0.2, 1.15], [2, 0.2, 1.15], [-4.4, 1.2, 1], [4.4, 1.2, 1], [0, 3, 1.25], [-3, 4, 1.15], [3, 4, 1.15]] : [[1.4, -3.4, 0.9], [3.6, -1.4, 1], [0.8, -0.6, 1.1], [2.6, 1.6, 1.15], [-0.4, 2.6, 1.15], [1.6, 4.4, 1.05]], b = v ? l.breite : 1;
      for (i = 0; i < L.length; i++) mond(P, B.x + L[i][0] * b, B.y + L[i][1], L[i][2]);
      if (!v) [[-9, -14.4], [-7.4, -11.6], [-4.4, -9.8]].forEach(function (q) { var o = l.V(q[0], q[1]); mond(P, o.x, o.y, 1.25); });
    },
    fluegel: function (P, R, p, l, an) {
      var E, a; if (an === 'vorn') { [-1, 1].forEach(function (s) { E = fluegel(l, p, an, s); (E.offen ? [[0.3, 0], [-0.4, 0.15], [0.25, 0.42], [-0.35, 0.58], [0.2, 0.8]] : [[0, -0.45], [0, 0.05], [0, 0.55]]).forEach(function (z) { a = auf(E, z[0], z[1]); mond(P, a.x, a.y, 1.05); }); }); return; }
      E = fluegel(l, p, an); [[0.45, -0.3], [0.05, -0.45], [-0.35, -0.4], [0.25, 0.2], [-0.12, 0.12], [-0.5, 0.05], [0, 0.65], [-0.38, 0.55], [-0.75, 0.3]].forEach(function (q, i) { a = auf(E, q[0], q[1]); mond(P, a.x, a.y, i > 5 ? 1.05 : i > 2 ? 0.95 : 0.75); });
    },
    kopf: function (P, R, p, l, an) { // langer Dorn und Perlen auf dem Rosenkamm
      var H = l.H, g = l.ks, C = l.C.comb, i; if (an === 'vorn') { for (i = -1; i <= 1; i++) ell(P, H.x + (i * 1.1 + l.yaw) * g, H.y - 4.3 * g, 0.4 * g, 0.4 * g, 0, C.l); return; }
      strahl(P, H.x - 1.6 * g, H.y - 3.9 * g, 3.32, 5.2 * g, 1.05 * g, C, 0.03); for (i = 0; i < 4; i++) ell(P, H.x + (-1.6 + i * 1.25) * g, H.y - (4.3 + (i & 1) * 0.35) * g, 0.42 * g, 0.4 * g, 0, C.l);
    }
  }
});

// Orloff: aufrechter Grobian mit Stiernacken, Wulststirn, Hakenschnabel und dreigeteiltem Bart. Mahagoni, schwarz-weiß betupft.
Z.melde('orloff', {
  form: { kopf: 1.12, kamm: 'walnut', kammGross: 0.8, lappen: 0, braue: 1.1, bart: 1, muster: 'speckled', hals: { l: 1.35, dick: 1.12, winkel: 0.05 }, rumpf: { l: 0.98, h: 0.98, neigung: -0.5, brust: 1.18, breite: 1.08 }, bein: { l: 1.45, dick: 1.25, schenkel: 1.25, abstand: 1.15 }, sporn: { l: 1.25 }, schwanz: { l: 0.66, winkel: 0.1 } },
  farben: { body: '#7c2e1a', hackle: '#96401f', saddle: '#8d391c', wing: '#742a18', bar: '#1f3b3a', tail: '#17191f', sheen: '#2c564a', breast: '#6e2818', pattern: '#ece4d2', bart: '#2a2322', beak: '#dcb455', leg: '#dcb23f', comb: '#b8282a', iris: '#e06a1e' },
  ebenen: { kopf: function (P, R, p, l, an) {
    var H = l.H, g = l.ks, N = l.C.hackle, C = l.C.bart, B = l.C.beak, w = wipp(p), i, S = N, Sb = C, W = T('#ece4d2');
    if (an === 'vorn') { [-1, 1].forEach(function (s) { for (i = 0; i < 3; i++) strahl(P, H.x + s * 3.3 * g, H.y + (i * 1.3) * g, Math.PI / 2 - s * (1 - i * 0.3) + w * 0.3, 4.4 * g, 1.2 * g, i & 1 ? Sb : S, s * 0.3); });
      for (i = -1; i <= 1; i++) strahl(P, H.x + (l.yaw + i * 1.2) * g, H.y + 4.4 * g, Math.PI / 2 - i * 0.22 + w * 0.4, 4.6 * g, 1.1 * g, Sb, 0); kap(P, H.x + (l.yaw * 2.6) * g, H.y + 2.2 * g, H.x + (l.yaw * 2.7) * g, H.y + 3.6 * g, 0.6 * g, 0.25 * g, B.d); return; }
    for (i = 0; i < 5; i++) strahl(P, H.x - (2.2 + i * 0.15) * g, H.y - (1.8 - i * 1.5) * g, 2.85 - i * 0.22 + w * 0.6, 4.6 * g, 1.5 * g, i & 1 ? N.d : S, -0.3); // Mähne wölbt den Nacken
    for (i = 0; i < 4; i++) ell(P, H.x - (3.2 + (i & 1) * 1.4) * g, H.y + (i * 1.7) * g, 0.42, 0.5, 0, W.b);
    for (i = 0; i < 4; i++) strahl(P, H.x + (1.8 - i * 0.7) * g, H.y + 3.6 * g, 1.35 + i * 0.22 + w - (p.beakOpen || 0) * 0.2, 5.2 * g, 1.15 * g, i & 1 ? C.d : Sb, 0.05);
    kap(P, H.x + 5.2 * g, H.y - 0.1 * g, H.x + 6 * g, H.y + 1.9 * g, 0.85 * g, 0.25 * g, B.b); // Raubvogelhaken
  } }
});

// Pawlowhuhn: Haube wie eine gebundene Garbe, Bart, Federstiefel mit Geierfersen. Gold mit schwarzen Spitzen.
Z.melde('pavlov', {
  form: { kopf: 0.98, kamm: 'horn', kammGross: 0.45, bart: 0.95, muster: 'spangled', hals: { l: 0.98, dick: 0.95 }, rumpf: { l: 0.92, h: 0.86, neigung: -0.18 }, bein: { l: 0.95, federn: 0.92, abstand: 1.1 }, schwanz: { form: 'steil', l: 0.85, winkel: -0.1, n: 1 } },
  farben: { body: '#d99a35', hackle: '#e3a840', wing: '#cf8f2f', bar: '#b97a26', tail: '#1c1d22', sheen: '#2f5a4c', breast: '#dca03a', haube: '#e3a840', pattern: '#1d1a1c', bart: '#26211f', fuss: '#d99a35', beak: '#5f5a5c', leg: '#6d7682', comb: '#c62a2c' },
  ebenen: {
    fluegel: function (P, R, p, l, an) {
      var C = l.C.fuss, B = T('#1d1a1c'), i, H, e, S = C;
      if (an === 'vorn') { [-1, 1].forEach(function (s) { H = hacke(l, an, s); for (i = 0; i < 3; i++) { e = strahl(P, H.x + s * 1.2, H.y + i * 1.7, Math.PI / 2 - s * 0.7, 3.8, 0.95, S, 0); ell(P, e.x, e.y, 0.6, 0.6, 0, B.b); } }); return; }
      H = hacke(l, an); for (i = 0; i < 4; i++) { e = strahl(P, H.x - 0.3, H.y - 0.8 + i * 1.3, 2.55 + (p.kick || 0) * 0.5, 5.6 - i * 0.5, 1.05, i & 1 ? C.d : S, 0); ell(P, e.x, e.y, 0.7, 0.6, 0, B.b); }
    },
    kopf: function (P, R, p, l, an) { // Garbe: unten schmal gebunden, oben gespreizt
      var H = l.H, g = l.ks, C = l.C.haube, B = T('#1d1a1c'), w = wipp(p), i, e, v = an === 'vorn', S = C, x = H.x + (v ? 0 : -1.4) * g, y = H.y - 2.2 * g, a0 = v ? -Math.PI / 2 : -1.72;
      for (i = -3; i <= 3; i++) { e = strahl(P, x + i * 0.35 * g, y - 1.4 * g, a0 + i * 0.13 + w * 0.6, (8.8 - Math.abs(i) * 0.55) * g, 0.95 * g, i & 1 ? C.d : S, i * 0.13); ell(P, e.x, e.y, 0.85 * g, 0.85 * g, 0, B.b); }
      kap(P, x - 1.4 * g, y - 1.5 * g, x + 1.4 * g, y - 1.5 * g, 0.8 * g, 0.8 * g, B.b); ell(P, x, y, 2.3 * g, 1.3 * g, 0, voll(C));
    }
  }
});

// Hedemora: Hahn in der Wolldecke. Zottelfell bis über die Füße, kurzer Stummelschwanz, dunkler kleiner Kamm, Reifflocken.
function flocken(P, x, y, L) { var F = T('#a9b4c4'), i; for (i = 0; i < L.length; i++) ell(P, x + L[i][0], y + L[i][1], 0.62, 0.42, 0.4, i & 1 ? F.d : F.b); }
Z.melde('hedemora', {
  form: { kopf: 0.88, kamm: 'single', kammGross: 0.62, lappenGross: 0.62, feder: 'weich', haut: '#4a2a3a', hals: { l: 0.86, dick: 1.42 }, rumpf: { l: 1.12, h: 1.16, breite: 1.18 }, bein: { l: 0.6, dick: 1, federn: 0.7, abstand: 1.2 }, schwanz: { form: 'sichel', l: 0.55, winkel: 0.15 } },
  farben: { body: '#333b4b', hackle: '#3b4558', wing: '#363f50', bar: '#2b3342', tail: '#232833', sheen: '#46546a', breast: '#384152', fuss: '#333b4b', beak: '#3b3840', face: '#5c2a3c', leg: '#3a3c46', comb: '#7c2438' },
  ebenen: {
    rumpf: function (P, R, p, l, an) { // Zotteln hängen vom Bauch
      var i, C = l.C.body, S = C, o, w = wipp(p) * 0.5; if (an === 'vorn') { for (i = -4; i <= 4; i++) { o = l.V(i * 1.9, -9.6 + Math.abs(i) * -0.5); strahl(P, o.x, o.y, Math.PI / 2 + w * 0.5, 4.6, 0.9, i & 1 ? C.d : S, 0.05); } flocken(P, l.brust.x, l.brust.y, [[-3, -2], [2.6, -1.4], [-0.6, 0.6], [3.8, 2], [-4, 2.4], [0.8, 3.6]]); return; }
      for (i = 0; i < 8; i++) { o = l.V(-8.6 + i * 1.9, -10.4 + Math.abs(i - 4) * -0.45); strahl(P, o.x, o.y, Math.PI / 2 + 0.18 + w, 5, 0.95, i & 1 ? C.d : S, 0.06); }
      flocken(P, l.brust.x, l.brust.y, [[1, -3], [3, -0.4], [0.2, 0.6], [2, 3], [-0.6, 4]]);
    },
    fluegel: function (P, R, p, l, an) { if (an === 'vorn') return; var E = fluegel(l, p, an), i, a, C = l.C.wing, S = C; for (i = 0; i < 6; i++) { a = auf(E, 0.5 - i * 0.27, 0.55 - i * 0.03); strahl(P, a.x, a.y, 1.75 + l.lean * 0.4, 3.6, 0.85, i & 1 ? C.d : S, 0.08); } a = auf(E, 0, -0.2); flocken(P, a.x, a.y, [[3, 0], [0.6, -1], [-1.8, 0.6], [-4, -0.4], [1.2, 1.6]]); },
    kopf: function (P, R, p, l, an) { // Mähne fällt über Brust und Schultern
      var H = l.hals, C = l.C.hackle, S = C, w = wipp(p), i, v = an === 'vorn'; for (i = 0; i < 6; i++) strahl(P, H.x + (i - 2.5) * (v ? 2 : 1.5), H.y + 1.4 - Math.abs(i - 2.5) * 0.5, Math.PI / 2 - (i - 2.5) * 0.12 + w * 0.5, 5.4, 0.95, i & 1 ? C.d : S, 0); flocken(P, H.x, H.y, v ? [[-2, -1], [1.6, 0.6], [-0.4, 2.4]] : [[-1.4, -1.4], [1, 0.4], [-0.8, 2.2]]);
    }
  }
});

// Jærhuhn: drahtiger Küstenhahn im Dauerwind. Kamm, Behang und Schwanz wehen nach hinten, verwaschen gebändert in Stroh und Grau.
Z.melde('jaerhon', {
  form: { kopf: 0.92, kamm: 'single', kammGross: 1.75, lappenGross: 1.45, ohr: { farbe: '#f6f1e4', gross: 1 }, muster: 'barred', hals: { l: 1.18, dick: 0.8, winkel: 0.12 }, rumpf: { l: 1, h: 0.74, neigung: -0.08, brust: 0.95 }, bein: { l: 1.22, dick: 0.82 }, schwanz: { form: 'fasan', l: 0.8, winkel: 0.42 } },
  farben: { body: '#e6d6a6', hackle: '#eedfae', wing: '#dfcf9f', bar: '#b9b09a', tail: '#cfc4a2', sheen: '#eadcb0', breast: '#e9daac', pattern: '#a5a196', beak: '#dcbf72', leg: '#e0bb4e', comb: '#d8282a' },
  ebenen: {
    hinten: function (P, R, p, l, an) { if (an === 'vorn') return; var i, j, a, S = l.C.sheen, D = T('#8f8c84'), W = l.schwanz; for (i = 0; i < 3; i++) { a = -2.72 + i * 0.16 + l.lean + wipp(p) * 0.3; strahl(P, W.x, W.y - 0.4, a, 15 - i, 1.25, S, 0.1); for (j = 0; j < 4; j++) { var r = 4.4 + j * 2.6, b = a + 0.06 * j; ell(P, W.x + Math.cos(b) * r, W.y - 0.4 + Math.sin(b) * r, 0.55, 1.05, b, D.b); } } },
    kopf: function (P, R, p, l, an) {
      var H = l.H, N = l.hals, g = l.ks, C = l.C.hackle, K = l.C.comb, D = T('#a5a196'), S = C, w = wipp(p), i, e;
      if (an === 'vorn') { for (i = -2; i <= 2; i++) kap(P, N.x + i * 1.8 - 0.6, N.y + 1.6 - Math.abs(i) * 0.7, N.x + i * 1.8 + 0.6, N.y + 1.6 - Math.abs(i) * 0.7, 0.45, 0.35, D.b); return; }
      for (i = 0; i < 5; i++) { e = strahl(P, N.x - 1.4, N.y - 2.6 + i * 1.7, 2.9 - i * 0.1 + w, 5.8 - i * 0.3, 0.95, i & 1 ? C.d : S, 0.14); ell(P, e.x, e.y, 0.55, 0.5, 0, D.b); }
      for (i = 0; i < 3; i++) strahl(P, H.x - (1.8 + i * 0.6) * g, H.y - (5.8 - i * 1.5) * g, 3.5 - i * 0.2, (5.2 - i * 0.6) * g, 1.1 * g, K, 0.05); // Kammfahne im Wind
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
