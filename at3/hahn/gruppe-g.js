// WAS DIE DATEI TUT: Gruppe G, Sonderlinge der Hahnenrassen (AT3 Schritt HU4g, HUEHNER_FAHRPLAN.md): Seidenhuhn, Nackthalshuhn, Ayam Cemani, Strupphuhn, Araukaner.
// Je Rasse Körperbau (form), farben und eigene ebenen für hahn/zeichner.js, geladen erst, wenn eine Rasse daraus zu sehen ist. Bilder: node tools/hu-galerie.cjs g · Test: tests/at3-hu4g.cjs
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

// Seidenhuhn: Fellkugel, blauschwarzes Gesicht, türkise Ohren, Maulbeerkamm, Puschel, der in alle Richtungen fällt.
Z.melde('silkie', {
  form: { kopf: 1.12, kamm: 'walnut', kammGross: 0.85, lappenGross: 0.75, haube: { form: 'puschel', gross: 1.02 }, ohr: { farbe: '#3fb3bd', gross: 1.15 }, zehen: 5, feder: 'seide', hals: { l: 0.72, dick: 1.2 }, rumpf: { l: 0.92, h: 1.14, breite: 1.12 }, bein: { l: 0.45, federn: 0.95, abstand: 1.15 }, schwanz: { form: 'kissen', l: 0.86 }, haut: '#2b2836' },
  farben: { body: '#efeae0', hackle: '#f6f2ea', wing: '#e6e0d4', bar: '#dcd5c7', tail: '#f1ede4', sheen: '#fbf9f4', breast: '#f1ece2', haube: '#faf7f0', fuss: '#efeae0', beak: '#5b6474', face: '#34303f', leg: '#3b3a48', comb: '#5e2a48', iris: '#1c1a22' },
  ebenen: { kopf: function (P, R, p, l, an) {
    var H = l.H, g = l.ks, C = l.C.haube, w = wipp(p), i, S = C;
    if (an === 'vorn') { for (i = -4; i <= 4; i++) strahl(P, H.x + i * 0.9 * g, H.y - 5 * g, -Math.PI / 2 + i * 0.36 + w * 0.5, 4.6 * g, 0.62 * g, i & 1 ? C.d : S, i * 0.2 + 0.02); return; }
    for (i = 0; i < 9; i++) strahl(P, H.x - (1.6 - i * 0.1) * g, H.y - (4.2 - (i > 5 ? (i - 5) * 0.6 : 0)) * g, -0.95 - i * 0.36 + w * 0.7, (4.6 + (i > 5 ? 1.6 : 0)) * g, 0.68 * g, i & 1 ? C.d : S, i < 2 ? 0.25 : -0.22);
  } }
});

// Nackthals: langer roter Truthahnhals mit Falten, Büschel am Kragen, Federkappe, kahle Stellen an Brust und Schenkel.
Z.melde('nakedneck', {
  form: { kopf: 1, kamm: 'single', kammGross: 1.15, lappenGross: 1.35, hals: { l: 1.32, dick: 0.95, nackt: 1 }, haut: '#c4392f', feder: 'hart', rumpf: { l: 1.04, h: 0.98, neigung: -0.22, brust: 1.08 }, bein: { l: 1.12, dick: 1.2, schenkel: 1.12 }, schwanz: { l: 0.9 } },
  farben: { body: '#8a3a1e', hackle: '#b5602a', saddle: '#b0561f', wing: '#7a3018', bar: '#26414a', tail: '#1d2531', sheen: '#2f6152', breast: '#8f3d1f', beak: '#c9a25a', leg: '#d9b545', comb: '#cf2a2c' },
  ebenen: {
    rumpf: function (P, R, p, l, an) { // halbes Gefieder: gerupfte Haut an der Brust
      var C = l.C.haut, a = an === 'vorn' ? { x: l.brust.x, y: l.brust.y + 1.6 } : { x: l.brust.x + 1.9, y: l.brust.y + 1.7 }, i;
      ell(P, a.x, a.y, 2.3, 3.2, l.lean, voll(C)); for (i = 0; i < 5; i++) ell(P, a.x + (i & 1 ? 0.8 : -0.8), a.y - 1.8 + i * 0.9, 0.32, 0.32, 0, C.o);
    },
    kopf: function (P, R, p, l, an) {
      var H = l.H, g = l.ks, B = l.basis, C = l.C.hackle, N = l.C.haut, w = wipp(p), i, S = C, nx, ny;
      if (an === 'vorn') { for (i = 0; i < 4; i++) { nx = h.lerp(B.x, H.x, 0.25 + i * 0.16); ny = h.lerp(B.y, H.y, 0.25 + i * 0.16); kap(P, nx - 1.9, ny - 0.3, nx + 1.9, ny + 0.3, 0.3, 0.3, N.o); }
        for (i = -2; i <= 2; i++) strahl(P, B.x + i * 0.6, B.y - 2, Math.PI / 2 - i * 0.34 + w * 0.5, 5.8 - Math.abs(i) * 0.6, 1.15, i & 1 ? C.d : S, 0); ell(P, H.x, H.y - 2.7 * g, 3 * g, 1.1 * g, 0, voll(C)); return; }
      for (i = 0; i < 4; i++) { nx = h.lerp(B.x, H.x, 0.2 + i * 0.16); ny = h.lerp(B.y, H.y, 0.2 + i * 0.16); kap(P, nx - 1.6, ny - 0.5, nx + 1.7, ny + 0.4, 0.3, 0.3, N.o); }
      nx = h.lerp(B.x, H.x, 0.3) + 1.5; ny = h.lerp(B.y, H.y, 0.3); for (i = 0; i < 5; i++) strahl(P, nx, ny, 0.2 + i * 0.3 + w, 5.4 - i * 0.2, 1.1, i & 1 ? C.d : S, 0.22);
      ell(P, H.x - 1.5 * g, H.y - 1.5 * g, 2.1 * g, 1.6 * g, -0.5, voll(C)); kap(P, H.x - 2.4 * g, H.y - 0.8 * g, H.x - 4.4 * g, H.y + 0.4 * g, 0.9 * g, 0.3 * g, C.d);
    }
  }
});

// Ayam Cemani: Tinte auf Beinen. Alles schwarz, grüner und violetter Käferglanz auf Behang, Flügel und Sicheln, blasses Auge.
Z.melde('cemani', {
  form: { kopf: 0.98, kamm: 'single', kammGross: 1.4, lappenGross: 1.4, feder: 'hart', haut: '#25222b', hals: { l: 1.24, dick: 0.86 }, rumpf: { l: 1, h: 0.84, neigung: -0.3, brust: 1.05 }, bein: { l: 1.28, dick: 0.95 }, sporn: { l: 1.2 }, schwanz: { l: 1.18, n: 2, winkel: -0.05 } },
  farben: { body: '#1d1c23', hackle: '#212531', wing: '#1f2029', bar: '#214a43', tail: '#15151b', sheen: '#24584c', breast: '#1a1920', beak: '#2b2932', face: '#2a2731', leg: '#2d2c36', comb: '#34303c', iris: '#8f8a86', mouth: '#0d0c10' },
  ebenen: {
    hinten: function (P, R, p, l, an) { if (an === 'vorn') return; h.federn(P, { tail: T('#4b2f66'), sheen: T('#2b7560') }, { wurzel: { x: l.schwanz.x, y: l.schwanz.y - 0.4 }, dir: -1.9 + l.lean, faecher: 0.36, bogen: -0.21, l: 11.5, dl: 2.2, n: 2, r0: 0.9, r1: 0.5, seed: 1 }); },
    fluegel: function (P, R, p, l, an) { // Glanz sitzt als Bogen auf den Federn
      var V = T('#543474'), G = T('#2b7560'), E, i, a, b; if (an === 'vorn') { [-1, 1].forEach(function (s) { E = fluegel(l, p, an, s); if (!E) return; a = auf(E, -0.1, -0.6); b = auf(E, 0.1, 0); kap(P, a.x, a.y, b.x, b.y, 0.7, 0.5, V.b); }); for (i = -1; i <= 1; i++) kap(P, l.brust.x + i * 2.6 - 1, l.brust.y + 1 - Math.abs(i), l.brust.x + i * 2.6 + 1, l.brust.y + 1 - Math.abs(i), 0.5, 0.35, i ? V.d : G.d); return; }
      E = fluegel(l, p, an); for (i = 0; i < 4; i++) { a = auf(E, 0.5 - i * 0.26, -0.55 + (i & 1) * 0.12); b = auf(E, 0.32 - i * 0.26, -0.2 + (i & 1) * 0.12); kap(P, a.x, a.y, b.x, b.y, 0.75, 0.4, i & 1 ? G.b : V.b); }
    },
    kopf: function (P, R, p, l, an) { var H = l.hals, V = T('#543474'), G = T('#2b7560'), i, x = an === 'vorn' ? 2.1 : 1.35; for (i = 0; i < 5; i++) strahl(P, H.x + (i - 2) * x, H.y + (i & 1 ? 0.4 : 1.4), Math.PI / 2 + l.lean * 0.5 + (an === 'vorn' ? 0 : 0.15), 3.2, 0.5, i & 1 ? G.b : V.b, 0); }
  }
});

// Strupphuhn: jede Feder gegen den Strich, große Locken ringsum, auch Schwanz und Flügel gerollt. Blaugrau.
function locke(P, x, y, a, l, C, d) { var S = C.b, X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; kap(P, x, y, X, Y, 1.15, 0.85, C.d); kap(P, X, Y, X + Math.cos(a + d * 1.5) * 1.8, Y + Math.sin(a + d * 1.5) * 1.8, 0.95, 0.7, S); kap(P, X + Math.cos(a + d * 1.5) * 1.8, Y + Math.sin(a + d * 1.5) * 1.8, X + Math.cos(a + d * 2.3) * 2.7, Y + Math.sin(a + d * 2.3) * 2.7, 0.65, 0.4, C.l); }
Z.melde('frizzle', {
  form: { kopf: 0.95, kamm: 'single', kammGross: 1.2, lappenGross: 1.1, feder: 'locken', hals: { l: 0.95, dick: 1.15 }, rumpf: { l: 1, h: 1.08, breite: 1.08 }, bein: { l: 0.95, dick: 1.05 }, schwanz: { form: 'faecher', l: 0.62, winkel: 0.55 } },
  farben: { body: '#75818f', hackle: '#586473', wing: '#6b7786', bar: '#4e5a68', tail: '#4d5865', sheen: '#6a7686', breast: '#828e9b', beak: '#b9a27a', leg: '#8a919a', comb: '#d02a2c' },
  ebenen: {
    hinten: function (P, R, p, l, an) { if (an === 'vorn') return; var i, w = wipp(p); for (i = 0; i < 6; i++) locke(P, l.schwanz.x + 0.8, l.schwanz.y + 0.6, -2.95 + i * 0.27 + l.lean + w * 0.3, 7.2 + (i & 1) * 1.6, i & 1 ? l.C.tail : l.C.body, 1); },
    fluegel: function (P, R, p, l, an) {
      var E, i, a, C = l.C.wing; if (an === 'vorn') { [-1, 1].forEach(function (s) { E = fluegel(l, p, an, s); if (E && !E.offen) for (i = 0; i < 3; i++) { a = auf(E, 0, -0.5 + i * 0.5); locke(P, a.x, a.y, s > 0 ? -0.35 : Math.PI + 0.35, 2.6, C, s > 0 ? -1 : 1); } }); return; }
      E = fluegel(l, p, an); for (i = 0; i < 4; i++) { a = auf(E, -0.75 + i * 0.42, -0.35 + (i & 1) * 0.7); locke(P, a.x, a.y, E.rot - 0.9, 1.9, C, 1); }
    },
    kopf: function (P, R, p, l, an) { // Kragen steht nach vorn ab
      var H = l.hals, i, C = l.C.hackle, w = wipp(p); if (an === 'vorn') { [-1, 1].forEach(function (s) { for (i = 0; i < 3; i++) locke(P, H.x + s * 3.8, H.y - 2 + i * 2.6, (s > 0 ? 0 : Math.PI) + s * (-0.5 + i * 0.35), 2.8, C, -s); }); return; }
      for (i = 0; i < 3; i++) locke(P, H.x + 0.9 - i * 0.7, H.y + 4.4 - i * 1.5, 0.75 - i * 0.15 + w * 0.4, 2.3, C, -1); for (i = 0; i < 3; i++) locke(P, H.x - 2, H.y - 2 + i * 2.5, 3.5 - i * 0.2 + w * 0.4, 2.5, C, 1);
    }
  }
});

// Araukaner: hinten einfach zu Ende, vorn ein Schnurrbart an den Ohren. Wildfarbig, weidengrüne Beine.
Z.melde('araucana', {
  form: { kopf: 1.02, kamm: 'pea', kammGross: 0.95, lappenGross: 0.55, bommeln: 0.7, hals: { l: 1.08, dick: 1 }, rumpf: { l: 0.88, h: 1, neigung: -0.24, brust: 1.12 }, bein: { l: 1.02 }, schwanz: { form: 'keiner', l: 1.05 } },
  farben: { body: '#5a3b22', hackle: '#d99a3e', saddle: '#c67a2c', wing: '#8a4a22', bar: '#235048', tail: '#6a4526', sheen: '#2f6152', breast: '#25221f', bart: '#b06a2a', beak: '#a8986a', leg: '#7d8a55', comb: '#c62c2c' },
  ebenen: {
    fluegel: function (P, R, p, l, an) { // Sattelfransen fallen über das runde Hinterteil
      if (an === 'vorn') return; var i, W = l.schwanz, C = l.C.saddle, S = C; for (i = 0; i < 6; i++) strahl(P, W.x + 3.4 - i * 1.05, W.y - 1.9 + i * 0.75, 2 - i * 0.05 + l.lean + wipp(p) * 0.3, 5.4 - i * 0.25, 0.9, i & 1 ? C.d : S, -0.22);
    },
    kopf: function (P, R, p, l, an) {
      var H = l.H, g = l.ks, C = l.C.bart, w = wipp(p), i, S = C;
      if (an === 'vorn') { [-1, 1].forEach(function (s) { for (i = 0; i < 4; i++) strahl(P, H.x + s * 3.4 * g, H.y + (1.5 - i * 0.2) * g, (s > 0 ? 0 : Math.PI) + s * (0.55 - i * 0.24) + w * 0.4, (7.6 - i * 0.7) * g, 1.05 * g, i & 1 ? C.d : S, -s * 0.42); }); return; }
      for (i = 0; i < 5; i++) strahl(P, H.x - 0.8 * g, H.y + 1.5 * g, 2.5 + i * 0.17 + w, (8.8 - i * 0.7) * g, 1.15 * g, i & 1 ? C.d : S, 0.36);
      ell(P, H.x - 0.6 * g, H.y + 1.5 * g, 1.1 * g, 1 * g, 0, C.l);
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
