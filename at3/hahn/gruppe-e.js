// WAS DIE DATEI TUT: Gruppe E, Hauben und Bärte der Hahnenrassen (AT3 Schritt HU4g, HUEHNER_FAHRPLAN.md): Paduaner, Houdan, Sultanhuhn, Appenzeller Spitzhauben, Lachshuhn.
// Je Rasse Körperbau (form), farben und eigene ebenen für hahn/zeichner.js, geladen erst, wenn eine Rasse daraus zu sehen ist. Bilder: node tools/hu-galerie.cjs e · Test: tests/at3-hu4g.cjs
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

// Paduaner: Schneeball auf Schwarz. Die Haube hängt über Augen und Nacken, schwarzer Federstutz über dem Schnabel.
Z.melde('polish', {
  form: { kopf: 0.95, kamm: 'horn', kammGross: 0.55, lappenGross: 1.15, haube: { form: 'kugel', gross: 1.32 }, ohr: { farbe: '#f2eee2', gross: 0.8 }, hals: { l: 1.08, dick: 0.9 }, rumpf: { l: 0.94, h: 0.88, neigung: -0.12, brust: 1.1 }, bein: { l: 1.05 }, schwanz: { l: 1.12, n: 2, winkel: 0.05 } },
  farben: { body: '#22252c', hackle: '#29343a', wing: '#262d36', bar: '#2f4d56', tail: '#161a21', sheen: '#2f6a62', breast: '#1c1e25', haube: '#f0ebdf', beak: '#6a6468', leg: '#6c7684', comb: '#c8262c' },
  ebenen: { kopf: function (P, R, p, l, an) {
    var H = l.H, g = l.ks, C = l.C.haube, w = wipp(p), i, a, x, v = an === 'vorn', S = C, D = l.C.body;
    if (v) { x = H.x + l.yaw * 1.6 * g; ell(P, x, H.y - 1.9 * g, 2.1 * g, 1 * g, 0, D.b);
      for (i = -3; i <= 3; i++) { a = i * 1.75 * g; strahl(P, H.x + a * 0.9, H.y - 5.4 * g, Math.PI / 2 - i * 0.13 + w * 0.5, (Math.abs(i) === 3 ? 7.4 : Math.abs(i) === 2 ? 5.8 : 3.7) * g, 1.35 * g, i & 1 ? C.d : S, -i * 0.05); } return; }
    ell(P, H.x + 2.9 * g, H.y - 1.8 * g, 1.7 * g, 1 * g, 0.25, D.b);
    for (i = 0; i < 6; i++) strahl(P, H.x + (-6.2 + i * 1.75) * g, H.y - (4.6 + Math.sin(i * 0.6) * 1.2) * g, 1.95 - i * 0.16 + w, (7.2 - i * 0.62) * g, 1.4 * g, i & 1 ? C.d : S, -0.1 + i * 0.04);
  } }
});

// Houdan: Haube wie vom Wind nach hinten gekämmt, Blattkamm, Bart, alles gescheckt, weiße Sicheln zwischen schwarzen.
Z.melde('houdan', {
  form: { kopf: 1.08, kamm: 'butterfly', kammGross: 1.15, haube: { form: 'zurueck', gross: 1.05 }, bart: 0.8, zehen: 5, muster: 'speckled', hals: { l: 0.95, dick: 1.12 }, rumpf: { l: 1.1, h: 1.08, brust: 1.12 }, bein: { l: 0.82, dick: 1.12 }, schwanz: { l: 0.88, winkel: 0.1 } },
  farben: { body: '#262930', hackle: '#2b3339', wing: '#282d34', bar: '#30463f', tail: '#1a1d23', sheen: '#2f5c50', breast: '#23252c', haube: '#30343c', bart: '#2a2d34', pattern: '#ece7db', beak: '#8a8078', leg: '#cdb6a8', comb: '#cf2c2e' },
  ebenen: {
    hinten: function (P, R, p, l, an) { if (an === 'vorn') return; var t = T('#ece7db'); h.federn(P, { tail: t, sheen: t }, { wurzel: { x: l.schwanz.x, y: l.schwanz.y - 0.6 }, dir: -1.9 + l.lean, faecher: 0.34, bogen: -0.24, l: 9, dl: 2, n: 2, r0: 1.1, r1: 0.6, seed: 1 }); },
    kopf: function (P, R, p, l, an) {
      var H = l.H, g = l.ks, C = l.C.haube, W = T('#ece7db'), w = wipp(p), i, a, S = C, Sw = W;
      if (an === 'vorn') { [-1, 1].forEach(function (s) { for (i = 0; i < 4; i++) strahl(P, H.x + s * (2.6 + i * 0.35) * g, H.y - (4.6 - i * 0.8) * g, (s > 0 ? 0 : Math.PI) + s * (-0.75 + i * 0.35) + w * 0.4, (4.8 - i * 0.2) * g, 1.05 * g, i & 1 ? Sw : S, s * 0.3); }); return; }
      for (i = 0; i < 7; i++) { a = -2.05 - i * 0.24 + w * 0.6; strahl(P, H.x - (1.5 + i * 0.12) * g, H.y - (3.2 - i * 0.35) * g, a, (8.4 - Math.abs(i - 3) * 0.5) * g, 1.25 * g, i & 1 ? Sw : S, -0.2); }
    },
    vorn: function (P, R, p, l, an) { var H = l.H, g = l.ks, W = T('#ece7db').b, v = an === 'vorn', i, L = v ? [[-4.1, 1.5], [4.2, 1.2], [-3.6, 3.1], [4, 2.9]] : [[-1.6, 2.2], [-0.4, 4.3], [1.4, 5], [2.6, 3.9]]; for (i = 0; i < L.length; i++) ell(P, H.x + L[i][0] * g, H.y + L[i][1] * g, 0.5 * g, 0.4 * g, 0.4, W); }
  }
});

// Sultan: verfilzter Hofstaat in Weiß. Turbanhaube, Vollbart, Schleppflügel, Geierfersen und Pantoffeln.
Z.melde('sultan', {
  form: { kopf: 1.05, kamm: 'horn', kammGross: 0.75, haube: { form: 'puschel', gross: 1.02 }, bart: 1.05, zehen: 5, hals: { l: 0.82, dick: 1.12 }, rumpf: { l: 0.98, h: 1.02, breite: 1.05 }, bein: { l: 0.62, federn: 1.15, abstand: 1.15 }, fluegel: { haltung: 'haengend' }, schwanz: { form: 'faecher', l: 1.25, winkel: 0.35, n: 2 } },
  farben: { body: '#ebe6db', hackle: '#f3efe6', wing: '#e2dccf', bar: '#cfc8ba', tail: '#e8e3d8', sheen: '#f8f5ee', breast: '#eeeae0', haube: '#f6f2ea', bart: '#f1ede4', beak: '#c9b9a8', leg: '#8d97a3', comb: '#d23034' },
  ebenen: {
    fluegel: function (P, R, p, l, an) { // Geierfersen: steife Federn von der Hacke schräg nach hinten unten
      var C = l.C.fuss, i, H, S = C, k = p.kick || 0;
      if (an === 'vorn') { [-1, 1].forEach(function (s) { H = hacke(l, an, s); for (i = 0; i < 3; i++) strahl(P, H.x + s, H.y - 0.4 + i * 0.5, Math.PI / 2 - s * (0.85 - i * 0.22), 4.6 - i * 0.5, 1, i & 1 ? C.d : S, 0); }); return; }
      H = hacke(l, an); for (i = 0; i < 4; i++) strahl(P, H.x - 0.4, H.y - 1 + i * 0.5, 2.62 - i * 0.16 + k * 0.5, 7.4 - i * 0.9, 1.15, i & 1 ? C.d : S, 0.02);
    },
    kopf: function (P, R, p, l, an) {
      var H = l.H, g = l.ks, C = l.C.haube, w = wipp(p), i, S = C;
      if (an === 'vorn') { [-1, 1].forEach(function (s) { for (i = 0; i < 3; i++) strahl(P, H.x + s * 3.4 * g, H.y - (3.8 - i) * g, Math.PI / 2 - s * (0.75 - i * 0.25) + w * 0.4, (5.4 - i * 0.6) * g, 1.1 * g, i & 1 ? C.d : S, s * 0.12); }); return; }
      for (i = 0; i < 5; i++) strahl(P, H.x - (2.2 + i * 0.25) * g, H.y - (4.6 - i * 0.8) * g, 2.75 - i * 0.18 + w, (6.6 - i * 0.5) * g, 1.2 * g, i & 1 ? C.d : S, -0.22);
    }
  }
});

// Appenzeller Spitzhaube: Zipfelmütze nach vorn, schmal, steiler Schwanz mit schwarzen Spitzen, Tropfentupfen, blaue Beine.
Z.melde('spitzhauben', {
  form: { kopf: 0.92, kamm: 'horn', kammGross: 0.95, lappenGross: 1.05, haube: { form: 'vorn', gross: 0.72 }, ohr: { farbe: '#f0ece6', gross: 0.75 }, muster: 'spangled', hals: { l: 1.2, dick: 0.76 }, rumpf: { l: 0.92, h: 0.76, neigung: -0.2, brust: 0.95 }, bein: { l: 1.25, dick: 0.85 }, schwanz: { form: 'steil', l: 0.62, winkel: -0.1 } },
  farben: { body: '#dfe0dd', hackle: '#ecedea', wing: '#d8dad7', bar: '#c3c6c4', tail: '#dcdedb', sheen: '#f0f1ee', breast: '#e2e3e0', haube: '#e8e9e5', pattern: '#1b1c22', beak: '#6f7580', leg: '#66788c', comb: '#d0282c' },
  ebenen: {
    hinten: function (P, R, p, l, an) { // schwarze Schwanzspitzen auf eigenen Sicheln
      if (an === 'vorn') return; var i, e, S = l.C.tail, B = T('#1b1c22');
      for (i = 0; i < 4; i++) { e = strahl(P, l.schwanz.x + 0.4, l.schwanz.y - 0.6, -1.68 - i * 0.16 + l.lean * 0.6, 14.8 - i * 0.7, 1.35, S, -0.05); ell(P, e.x, e.y, 1.15, 1.5, -0.3, B.b); }
    },
    kopf: function (P, R, p, l, an) {
      var H = l.H, g = l.ks, C = l.C.haube, B = T('#1b1c22'), w = wipp(p), i, e, S = C;
      if (an === 'vorn') { for (i = -2; i <= 2; i++) { e = strahl(P, H.x + (i * 0.7 + l.yaw) * g, H.y - 3.2 * g, -Math.PI / 2 + i * 0.13 + l.yaw * 0.4 + w * 0.4, (8.2 - Math.abs(i) * 1.3) * g, 1.15 * g, i & 1 ? C.d : S, 0.05 * i); ell(P, e.x, e.y, 0.6 * g, 0.75 * g, 0, B.b); } return; }
      for (i = 0; i < 5; i++) { e = strahl(P, H.x - (2.1 - i * 0.45) * g, H.y - 2.6 * g, -1.62 + i * 0.13 + w * 0.6, (9.2 - Math.abs(i - 2) * 0.9) * g, 1.2 * g, i & 1 ? C.d : S, 0.3); ell(P, e.x, e.y, 0.75 * g, 0.6 * g, 0.5, B.b); }
    }
  }
});

// Lachshuhn: tiefer breiter Kasten, schwarzer Backenbart bis an die Brust, strohgelber Rücken, weißes Dreieck im Flügel.
Z.melde('faverolles', {
  form: { kopf: 1.05, kamm: 'single', kammGross: 1.05, bart: 1.2, zehen: 5, feder: 'weich', hals: { l: 0.88, dick: 1.32 }, rumpf: { l: 1.14, h: 1.26, brust: 1.2, breite: 1.2 }, bein: { l: 0.72, dick: 1.25, federn: 0.42, abstand: 1.25 }, schwanz: { form: 'sichel', l: 0.62, winkel: 0.25, n: 1 } },
  farben: { body: '#25232a', hackle: '#e6cf96', saddle: '#e2c582', wing: '#c9803f', bar: '#1f2a33', tail: '#17191f', sheen: '#2c5148', breast: '#1f1e25', bart: '#24232a', fuss: '#2a2930', beak: '#d8c3a0', leg: '#e2cdb8', comb: '#d0282c' },
  ebenen: {
    fluegel: function (P, R, p, l, an) {
      var W = T('#efe9da'), E, i, a, b; if (an === 'vorn') { [-1, 1].forEach(function (s) { E = fluegel(l, p, an, s); a = auf(E, 0, 0.2); b = auf(E, 0, 0.8); kap(P, a.x, a.y, b.x, b.y, 1.1, 0.7, W.b); }); return; }
      E = fluegel(l, p, an); for (i = 0; i < 4; i++) { a = auf(E, -0.2 - i * 0.02, 0.62 - i * 0.2); b = auf(E, -0.92, 0.2 - i * 0.09); kap(P, a.x, a.y, b.x, b.y, 1.05, 0.55, i & 1 ? W.d : W.b); }
    },
    kopf: function (P, R, p, l, an) { // Backenbart: zwei schwere Quasten, die beim Krähen und Picken nachschwingen
      var H = l.H, g = l.ks, C = l.C.bart, w = wipp(p) - (p.beakOpen || 0) * 0.15, i, S = C;
      if (an === 'vorn') { [-1, 1].forEach(function (s) { for (i = 0; i < 4; i++) strahl(P, H.x + s * 2.9 * g, H.y + (2.4 + i * 0.5) * g, Math.PI / 2 - s * (1.35 - i * 0.3) + w * 0.4, (4.6 - i * 0.2) * g, 1.25 * g, i & 1 ? C.d : S, s * 0.2); }); return; }
      for (i = 0; i < 5; i++) strahl(P, H.x - (1 - i * 0.6) * g, H.y + (2.3 + i * 0.35) * g, 2.75 - i * 0.3 + w, (6 - i * 0.2) * g, 1.35 * g, i & 1 ? C.d : S, -0.14);
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
