// WAS DIE DATEI TUT: Rassen der Gruppe S „Deutsche 1“ (AT3 Schritt HU4f, HUEHNER_FAHRPLAN.md): Vorwerk, Lakenvelder, Bielefelder, Augsburger, Creeper. Meldet sich bei zeichner.js an, malt nur, wenn so ein Hahn zu sehen ist.
(function (root) {
'use strict';
var Z = root.AT3HAHNBILD || (typeof require === 'function' ? require('./zeichner.js') : null); if (!Z) return;
var h = Z.hilfe, K = h.kapsel, E = h.ellipse, PI = Math.PI;
// Halskragen: spitze Behangfedern, die unter dem Hals hervor auf Rücken und Brust fallen (Ebene fluegel, also über dem Flügel und unter dem Hals)
function kragen(P, L, pose, an, T, n, lang, breit, dick) {
  var i, a, l, st = 1 + 0.18 * h.clamp(pose.hackle || 0, 0, 1.4), B = L.basis, w = an === 'vorn' ? PI / 2 : Math.atan2(B.y - L.H.y, B.x - L.H.x) + 0.22 * h.clamp(1 - (pose.lean || 0) * 2.5, 0, 2.2), x = an === 'vorn' ? L.hals.x : B.x - Math.cos(w) * 2, y = an === 'vorn' ? L.hals.y + 1 : B.y - Math.sin(w) * 2;
  for (i = 0; i < n; i++) { a = w + (i / (n - 1) - 0.5) * breit; l = lang * st * (1 - 0.12 * (i & 1)); K(P, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, dick, 0.4, i & 1 ? T.b : T.d); }
}
// Querbinden über den Halsbehang (Ebene kopf), enden unter Kehllappen und Gesicht
function halsbinden(P, L, an, T, n, dick) {
  var i, M = L.hals, v = an === 'vorn', dx = v ? 0 : L.H.x - L.basis.x, dy = v ? -1 : L.H.y - L.basis.y, l = Math.hypot(dx, dy) || 1, rx = v ? 6 : 4.4, ry = v ? 6.4 : 5.9; dx /= l; dy /= l;
  for (i = 0; i < n; i++) {
    var t = v ? -5.2 + i * 6 / (n - 1) : -4.8 + i * 6 / (n - 1), r = rx * Math.sqrt(1 - t * t / (ry * ry)) - 0.4, x = M.x + dx * t, y = M.y + dy * t, bx = x - dx * 0.8, by = y - dy * 0.8, vr = v || i < n - 2 ? r : r * 0.4;
    K(P, x + dy * r, y - dx * r, bx, by, dick * 0.8, dick, T.b); K(P, bx, by, x - dy * vr, y + dx * vr, dick, dick * 0.8, T.b);
  }
}

Z.melde('vorwerk', {
  form: { rumpf: { l: 1.02, h: 1.17, breite: 1.18, brust: 1.12 }, hals: { l: 0.93, dick: 1.12 }, bein: { l: 0.86, dick: 1.15 }, kamm: 'single', kammGross: 0.85, ohr: { farbe: '#efe9dc', gross: 0.75 }, schwanz: { l: 0.88, winkel: -0.1 }, muster: 'solid' },
  farben: { body: '#cf8c34', breast: '#d6963d', wing: '#c58030', bar: '#967650', saddle: '#d9983c', hackle: '#1f2126', tail: '#191b20', sheen: '#2b4f46', beak: '#8c8478', leg: '#6b7480', comb: '#c5282a', iris: '#d2701e' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { kragen(P, L, pose, an, L.C.hackle, an === 'vorn' ? 9 : 8, an === 'vorn' ? 9.4 : 8.8, an === 'vorn' ? 2.3 : 1.9, 1.5); },
    hinten: function (P, R, pose, L, an) { // schwarze Deckfedern über dem gelben Bürzel
      if (an === 'vorn') return; var S = L.schwanz, i; for (i = 0; i < 4; i++) K(P, S.x, S.y, S.x - 3.4 - i * 0.5, S.y + 0.2 + i * 1.5, 1.7, 0.6, i & 1 ? L.C.sheen.d : L.C.tail.b);
    }
  }
});

Z.melde('lakenvelder', {
  form: { rumpf: { l: 0.98, h: 0.9, neigung: -0.12, breite: 0.92 }, hals: { l: 1.12, dick: 0.92 }, bein: { l: 1.08, dick: 0.88 }, kamm: 'single', kammGross: 1.25, lappenGross: 1.2, ohr: { farbe: '#f6f3ea', gross: 0.95 }, schwanz: { l: 1.12, winkel: 0.1, n: 1 }, muster: 'solid' },
  farben: { body: '#f0ede4', breast: '#f3f0e8', wing: '#e6e2d6', bar: '#d6d1c4', saddle: '#f4f1e9', hackle: '#17181d', tail: '#14161b', sheen: '#2a5a4c', beak: '#4c4a4e', leg: '#66717f', comb: '#d3262a', iris: '#c8521c' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { // schmaler, langer Latz: das schwarze Ende des Lakens
      var C = L.C.hackle; if (an === 'vorn') { kragen(P, L, pose, an, C, 7, 11.5, 1.15, 1.7); return; }
      kragen(P, L, pose, an, C, 6, 7.6, 1.5, 1.4); if ((pose.wing || 0) > 0.4) return; var i, V = L.V; for (i = 0; i < 5; i++) { var a = V(-4.6 - i * 1.1, -20.2 + i * 0.35), b = V(-6 - i * 1.1, -17.6 + i * 0.5); K(P, a.x, a.y, b.x, b.y, 0.42, 0.25, C.b); } // schwarze Schaftstriche im weißen Sattel
    }
  }
});

Z.melde('bielefelder', {
  form: { rumpf: { l: 1.2, h: 1.16, breite: 1.2 }, hals: { l: 0.98, dick: 1.18 }, bein: { l: 0.88, dick: 1.3, abstand: 1.15 }, kopf: 0.95, kamm: 'single', kammGross: 1, ohr: { farbe: '#c3332f', gross: 0.8 }, schwanz: { l: 0.8, winkel: -0.18, n: 1 }, muster: 'barred' },
  farben: { body: '#b9b3a6', breast: '#c08a4c', wing: '#b06a34', bar: '#8c4a26', saddle: '#d08a38', hackle: '#dda04a', tail: '#a7a299', sheen: '#7f7b75', pattern: '#4d4843', beak: '#dcb455', leg: '#e0b53e', comb: '#cc2a2c', iris: '#cf6a1c' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { // rotgoldene Schulter auf grauem Grund, dieselbe Sperberung läuft durch
      if (an === 'vorn') { kragen(P, L, pose, an, L.C.hackle, 9, 8.8, 2.2, 1.6); return; }
      kragen(P, L, pose, an, L.C.hackle, 7, 8.4, 1.7, 1.6);
    },
    kopf: function (P, R, pose, L, an) { halsbinden(P, L, an, L.C.binde || (L.C.binde = h.tone('#8a5a34')), 5, 0.6); }
  }
});

Z.melde('augsburger', {
  form: { rumpf: { l: 0.98, h: 0.95 }, hals: { l: 1.05, dick: 0.95 }, bein: { l: 1.02, dick: 0.92 }, kamm: 'horn', kammGross: 0.45, lappenGross: 1.25, ohr: { farbe: '#f8f5ec', gross: 1.15 }, schwanz: { l: 1.1, winkel: 0.02, n: 1 }, muster: 'solid' },
  farben: { body: '#1d2025', breast: '#1b1d22', wing: '#20262a', bar: '#2a5a4a', saddle: '#22423a', hackle: '#234a3e', tail: '#14171b', sheen: '#2f7a62', beak: '#5a5450', leg: '#58626e', comb: '#d2262a', iris: '#7a2c16' },
  ebenen: { kopf: function (P, R, pose, L, an) { // vorn ein Kammblatt, hinten teilt es sich in zwei Reihen und bildet einen Becher
    var C = L.C.comb, g = L.ks, H = L.H, c = 0.75 + 0.25 * L.A.combSize, i, x, y, wi = h.clamp(-(pose.lean || 0) * 1.2, -0.7, 0.7), l;
    if (an === 'vorn') {
      var m = H.x + L.yaw * 0.5; for (i = -2; i <= 2; i++) { l = i ? 7.4 : 5.2; K(P, m + i * 0.7, H.y - 3 * g, m + i * 1.75, H.y - (3 + l * 0.72 * c) * g, 1.1, 0.55, C.d); }
      E(P, m, H.y - 5.2 * g, 3 * c, 1.1, 0, C.o); // dunkles Inneres
      for (i = -2; i <= 2; i++) if (i) K(P, m + i * 0.9, H.y - 3 * g, m + i * 1.6, H.y - (3 + 3.2 * c) * g, 1.15, 0.6, i & 1 ? C.b : C.l);
      K(P, m, H.y - 2.6 * g, m, H.y - 6.2 * g * c, 0.95, 0.5, C.b); return;
    }
    x = H.x - 0.7 * g; y = H.y - 2.9 * g;
    for (i = 0; i < 4; i++) K(P, x - 0.4 + i * 0.5, y, x - 3.1 + i * 1.75 + wi, y - (4.9 - Math.abs(i - 1.5) * 0.3) * c * g, 0.95, 0.5, C.d); // ferne Reihe
    E(P, x - 0.4 + wi * 0.5, y - 2.4 * c, 2.7 * c, 0.9, -0.1, C.o);
    for (i = 0; i < 4; i++) K(P, x - 0.6 + i * 0.6, y + 0.3, x - 3.9 + i * 1.9 + wi, y - (3.7 - (i & 1) * 0.5) * c * g, 1.15, 0.55, i & 1 ? C.l : C.b); // nahe Reihe
    K(P, H.x + 1.3 * g, H.y - 2.8 * g, H.x + 2.5 * g, H.y - 5.3 * g * c, 1, 0.5, C.b); K(P, H.x + 2.4 * g, H.y - 2.4 * g, H.x + 3.8 * g, H.y - 4 * g * c, 0.85, 0.45, C.b);
    E(P, H.x + 0.6 * g, H.y - 3 * g, 3.1 * g, 0.9 * g, 0.12, C.b);
  } }
});

Z.melde('krueper', {
  form: { rumpf: { l: 1.14, h: 0.84, neigung: -0.1, breite: 1.05 }, hals: { l: 0.98, dick: 1 }, bein: { l: 0.24, dick: 1.05, abstand: 1.25, schenkel: 0.5 }, kamm: 'single', kammGross: 1.2, lappenGross: 1.1, ohr: { farbe: '#f3efe4', gross: 0.9 }, schwanz: { l: 1.22, winkel: -0.12, n: 1 }, fluegel: { haltung: -0.2 }, muster: 'pencilled' },
  farben: { body: '#dedacf', breast: '#e4e0d6', wing: '#d3cfc3', bar: '#33343b', saddle: '#ebe8de', hackle: '#efece3', tail: '#1a1c21', sheen: '#2c4f47', pattern: '#24252b', beak: '#6a6460', leg: '#6f7a86', comb: '#cd282b', iris: '#c5541c' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { kragen(P, L, pose, an, L.C.hackle, 5, an === 'vorn' ? 9 : 8.2, 1.9, 1.4); },
    kopf: function (P, R, pose, L, an) { // kurze Strichel im hellen Behang
      var T = L.C.pat, i, H = L.H, B = an === 'vorn' ? { x: L.hals.x, y: L.hals.y + 5 } : { x: L.basis.x - 1.4, y: L.basis.y + 2.4 }, dx = H.x - B.x, dy = H.y - B.y;
      for (i = 0; i < 6; i++) { var t = Math.floor(i / 3) * 0.2, q = (i % 3 - 1) * (an === 'vorn' ? 2.6 : 1.9) * (1 - t * 0.6), x = B.x + dx * t + q, y = B.y + dy * t + (i % 3 === 1 ? 0.7 : 0); K(P, x, y, x - dx * 0.09, y - dy * 0.12, 0.42, 0.55, T.b); }
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
