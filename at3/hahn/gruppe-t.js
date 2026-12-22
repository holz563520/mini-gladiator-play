// WAS DIE DATEI TUT: Rassen der Gruppe T „Deutsche 2“ (AT3 Schritt HU4f, HUEHNER_FAHRPLAN.md): Thuringian Bearded, Ramelsloher, Westphalian Totleger, Rhinelander, German Reichshuhn. Meldet sich bei zeichner.js an.
(function (root) {
'use strict';
var Z = root.AT3HAHNBILD || (typeof require === 'function' ? require('./zeichner.js') : null); if (!Z) return;
var h = Z.hilfe, K = h.kapsel, E = h.ellipse, PI = Math.PI;
// Kasten: füllt die runde Rumpfellipse hinten unten und vorn unten zu einem Rechteck auf (Ebene rumpf, unter Schenkel und Flügel)
function kasten(P, L, an, T, r, tief) {
  if (an === 'vorn') { [-1, 1].forEach(function (s) { var p = L.V(s * 5.6, -10.6 + tief); E(P, p.x, p.y, r, r * 0.9, 0, h.fuell(T, { edge: false })); }); return; }
  var a = L.V(-6.4, -11.6 + tief), b = L.V(4.4, -10.6 + tief); K(P, a.x, a.y, b.x, b.y, r, r, h.fuell(T, { edge: false })); K(P, a.x, a.y + r * 0.55, b.x, b.y + r * 0.55, r * 0.42, r * 0.42, T.d);
}
function kragen(P, L, pose, an, T, n, lang, breit, dick, U) { // Behangfedern unter dem Hals hervor
  var i, a, l, st = 1 + 0.18 * h.clamp(pose.hackle || 0, 0, 1.4), B = L.basis, w = an === 'vorn' ? PI / 2 : Math.atan2(B.y - L.H.y, B.x - L.H.x) + 0.22 * h.clamp(1 - (pose.lean || 0) * 2.5, 0, 2.2), x = an === 'vorn' ? L.hals.x : B.x - Math.cos(w) * 2, y = an === 'vorn' ? L.hals.y + 1 : B.y - Math.sin(w) * 2;
  for (i = 0; i < n; i++) { a = w + (i / (n - 1) - 0.5) * breit; l = lang * st * (1 - 0.12 * (i & 1)); var X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; K(P, x, y, X, Y, dick, 0.5, i & 1 ? T.b : T.d); if (U) K(P, x + (X - x) * 0.6, y + (Y - y) * 0.6, X, Y, 0.5, 0.3, U.b); }
}

Z.melde('thuringian', {
  form: { rumpf: { l: 0.98, h: 0.98 }, hals: { l: 0.9, dick: 1.12 }, bein: { l: 0.88, dick: 0.95 }, kopf: 1.08, kamm: 'single', kammGross: 0.55, lappen: 0, bart: 0.75, schwanz: { l: 0.95, winkel: 0.05 }, muster: 'spangled' },
  farben: { body: '#e6c468', breast: '#ebcb72', wing: '#dcb75a', bar: '#d2aa4c', saddle: '#efd07a', hackle: '#eccb70', tail: '#d9b65c', sheen: '#6a5630', bart: '#26231f', pattern: '#26231f', beak: '#c2ae86', leg: '#66707c', comb: '#cf2a2a', iris: '#b8481a' },
  ebenen: { kopf: function (P, R, pose, L, an) { // dicke schwarze Pausbacken, blasen sich beim Krähen auf
    var T = L.C.bart, g = L.ks, H = L.H, q = 1 + 0.16 * h.clamp(pose.beakOpen || 0, 0, 1), i, s;
    if (an === 'vorn') { for (s = -1; s <= 1; s += 2) { h.saum(P, 'weich', H.x + s * 3.9 * g, H.y + 3.1 * g, 2.3 * q * g, 2.3 * q * g, 0, T, 7, 5 + s, s > 0 ? -1.3 : 1.8, s > 0 ? 1.7 : 4.8); E(P, H.x + s * 3.9 * g, H.y + 3.1 * g, 2.4 * q * g, 2.4 * q * g, 0, h.fuell(T, { edge: false })); K(P, H.x + s * 3.2 * g, H.y + 2.1 * g, H.x + s * 4.6 * g, H.y + 1.8 * g, 0.4, 0.3, T.l); } return; }
    h.saum(P, 'weich', H.x - 0.5 * g, H.y + 2.5 * g, 3.1 * q * g, 2.8 * q * g, 0, T, 11, 5, 0.1, 4.2); E(P, H.x - 0.5 * g, H.y + 2.5 * g, 3.2 * q * g, 2.8 * q * g, 0, h.fuell(T, { edge: false }));
    for (i = 0; i < 3; i++) K(P, H.x + (0.6 - i * 1.3) * g, H.y + (1.3 + i * 0.2) * g, H.x + (0 - i * 1.4) * g, H.y + (3.3 + i * 0.1) * g, 0.32, 0.25, T.l);
  } }
});

Z.melde('ramelsloher', {
  form: { rumpf: { l: 1.18, h: 0.98, neigung: 0.03 }, hals: { l: 1.08, dick: 0.95 }, bein: { l: 1, dick: 1 }, kamm: 'single', kammGross: 0.95, lappenGross: 1.1, ohr: { farbe: '#a9bccb', gross: 0.95 }, schwanz: { l: 1, winkel: -0.42, n: 1 }, muster: 'solid' },
  farben: { body: '#f0eee8', breast: '#f4f2ec', wing: '#e4e2dc', bar: '#d3d2ce', saddle: '#f5f3ee', hackle: '#f7f5f0', tail: '#e9e7e2', sheen: '#ffffff', beak: '#6d8498', leg: '#5f7a92', comb: '#c9262c', iris: '#23150f' },
  ebenen: { kopf: function (P, R, pose, L, an) { // schwarzer Lidrand mit Lidstrich, darin das dunkle Auge
    var g = L.ks, H = L.H, S = L.C.outline, w = L.C.white, lid = pose.blink || pose.dead, i, s;
    if (an === 'vorn') { for (s = -1; s <= 1; s += 2) { if ((s < 0 && L.yaw > 0.6) || (s > 0 && L.yaw < -0.6)) continue; var x = H.x + (s * 2.15 * (1 - Math.abs(L.yaw) * 0.25) + L.yaw * 0.9) * g, y = H.y - 0.5 * g; if (lid) K(P, x - 1.4 * g, y, x + 1.4 * g, y, 0.5, 0.5, S); else { E(P, x, y, 1.35 * g, 1.2 * g, 0, S); K(P, x, y - 0.3, x + s * 2.1 * g, y - 1 * g, 0.55, 0.25, S); P.dot(x - 0.35, y - 0.4, w, 0.24); } } return; }
    var X = H.x + 1.5 * g, Y = H.y - 0.7 * g; if (lid) { K(P, X - 1.5 * g, Y, X + 1.3 * g, Y, 0.5, 0.45, S); return; }
    E(P, X, Y, 1.35 * g, 1.15 * g, 0, S); K(P, X - 0.4, Y - 0.2, X - 2.7 * g, Y - 0.9 * g, 0.6, 0.25, S); P.dot(X + 0.35, Y - 0.35, w, 0.26);
    K(P, H.x + 3 * g, H.y - 0.5 * g, H.x + 5 * g, H.y + 0.1 * g, 0.28, 0.2, L.C.beak.l);
  } }
});

Z.melde('totleger', {
  form: { rumpf: { l: 1.06, h: 0.86, breite: 0.95 }, hals: { l: 1.02, dick: 1 }, bein: { l: 0.98, dick: 0.88 }, kamm: 'rose', kammGross: 1.05, ohr: { farbe: '#f8f5ec', gross: 1 }, schwanz: { form: 'fasan', l: 1, winkel: 0.2, n: 1 }, muster: 'pencilled' },
  farben: { body: '#dcd9d0', breast: '#e2dfd6', wing: '#d0cdc4', bar: '#26272d', saddle: '#eceae3', hackle: '#f1efe9', tail: '#191b20', sheen: '#2d5c50', pattern: '#1f2026', beak: '#77716a', leg: '#7b8794', comb: '#cb262a', iris: '#9c3416' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // Brust in breiten schwarzen Querbändern statt feiner Strichel
      var T = L.C.pat, B = L.brust, i, x, y, r; for (i = 0; i < 5; i++) { y = (i - 2) * 2.2; r = Math.sqrt(Math.max(0, 27 - y * y)) * (an === 'vorn' ? 1.08 : 0.86); x = B.x + (an === 'vorn' ? 0 : 0.6); K(P, x - r, B.y + y - 0.6, x, B.y + y + 0.5, 0.58, 0.62, T.b); K(P, x, B.y + y + 0.5, x + r, B.y + y - 0.6, 0.62, 0.58, T.b); }
    },
    fluegel: function (P, R, pose, L, an) { kragen(P, L, pose, an, L.C.hackle, an === 'vorn' ? 9 : 7, an === 'vorn' ? 9.6 : 9, 2, 1.5); },
    hinten: function (P, R, pose, L, an) { if (an === 'vorn') return; var S = L.schwanz, i, l = L.lean; for (i = 0; i < 3; i++) K(P, S.x + 1, S.y - 0.6, S.x - (5.6 + i) * Math.cos(l) , S.y - 1.6 + i * 1.7 - 5 * Math.sin(l), 1.5, 0.45, i & 1 ? L.C.saddle.b : L.C.sheen.b); }
  }
});

Z.melde('rhinelander', {
  form: { rumpf: { l: 1.04, h: 1.18, breite: 1.2, brust: 1.12 }, hals: { l: 0.9, dick: 1.15 }, bein: { l: 0.66, dick: 1.12, abstand: 1.2 }, kopf: 0.97, kamm: 'rose', kammGross: 0.72, lappenGross: 0.85, ohr: { farbe: '#fbf8f0', gross: 1.45 }, schwanz: { l: 0.85, winkel: -0.15, n: 1 }, muster: 'solid' },
  farben: { body: '#1e1f24', breast: '#1a1b20', wing: '#24262c', bar: '#2c3b44', saddle: '#262a30', hackle: '#25282e', tail: '#15161a', sheen: '#2c4c58', beak: '#4b4744', leg: '#545c66', comb: '#c4262a', iris: '#8a3216' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { kasten(P, L, an, L.C.body, 3.7, 0.4); },
    kopf: function (P, R, pose, L, an) { // kreisrunde weiße Ohrscheibe mit Rand
      var g = L.ks, H = L.H, T = L.C.ohr, s; if (an === 'vorn') { for (s = -1; s <= 1; s += 2) { E(P, H.x + (s * 3.9 + L.yaw * 0.3) * g, H.y + 1.9 * g, 1.65 * g, 1.75 * g, 0, T.d); E(P, H.x + (s * 3.9 + L.yaw * 0.3) * g, H.y + 1.7 * g, 1.3 * g, 1.35 * g, 0, T.l); } return; }
      E(P, H.x - 1.2 * g, H.y + 1.9 * g, 1.9 * g, 1.9 * g, 0, T.d); E(P, H.x - 1.2 * g, H.y + 1.7 * g, 1.55 * g, 1.5 * g, 0, T.l);
    }
  }
});

Z.melde('reichshuhn', {
  form: { rumpf: { l: 1.28, h: 1.02, breite: 1.12, brust: 1.08 }, hals: { l: 1, dick: 1.12 }, bein: { l: 0.88, dick: 1.18, abstand: 1.1 }, kamm: 'rose', kammGross: 0.95, ohr: { farbe: '#c22c2c', gross: 0.8 }, schwanz: { form: 'faecher', l: 1.2, winkel: 0.12, n: 1 }, muster: 'columbian' },
  farben: { body: '#efebe0', breast: '#f2efe5', wing: '#e6e1d4', bar: '#d8d3c5', saddle: '#f3f0e7', hackle: '#f1eee4', tail: '#1b1d22', sheen: '#2c4c46', pattern: '#1e2025', beak: '#d6bfa0', leg: '#e3bfa6', comb: '#c9282a', iris: '#c4561c' },
  ebenen: {
    hinten: function (P, R, pose, L, an) { // schwarze Schwanzdecken mit weißem Saum
      if (an === 'vorn') return; var S = L.schwanz, i, a; for (i = 0; i < 4; i++) { a = PI + 0.75 + L.lean - i * 0.36; var x = S.x + Math.cos(a) * 5.4, y = S.y + Math.sin(a) * 5.4; E(P, x, y, 2.5, 1.6, a, L.C.body.l); E(P, x + 0.5, y, 1.9, 1.05, a, L.C.tail.b); }
    },
    rumpf: function (P, R, pose, L, an) { kasten(P, L, an, L.C.body, 3.5, 0); },
    fluegel: function (P, R, pose, L, an) { kragen(P, L, pose, an, L.C.hackle, an === 'vorn' ? 8 : 7, 8.8, 2, 1.5, L.C.pat); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
