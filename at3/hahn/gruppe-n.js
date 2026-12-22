// WAS DIE DATEI TUT: Zeichnet die fünf Schwergewichte (Gruppe N, AT3 Schritt HU4c): Malines, Croad Langshan, German Langshan, Australorp, Sussex. Baukasten, Farben und Ebenen siehe Kopf von zeichner.js.
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || require('./zeichner.js'), h = B.hilfe, E = h.ellipse, K = h.kapsel, TT = {}, ton = function (c) { return TT[c] || (TT[c] = h.tone(c)); };
var ruht = function (pose) { return (pose.wing || 0) < 0.15; };
function reihe(P, L, x0, y0, x1, y1, n, l, r, f, bauch) { for (var i = 0; i < n; i++) { var t = n > 1 ? i / (n - 1) : 0.5, p = L.V(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (bauch || 0) * 4 * t * (1 - t)); K(P, p.x - l * 0.5, p.y - l * 0.25, p.x + l * 0.15, p.y + l * 0.35, r, r * 0.6, f); } }
// grobe, wolkige Sperberung als eine durchsichtige Lage: nur die dunklen Bänder werden gemalt (Füllwert 0 = frei)
function wolke(T, rx, ry, z, w, frei) { return function (u, v) { var d = u * u + v * v; if (d > 0.86 || frei && frei(u, v)) return 0; var X = u * rx, Y = v * ry, a = (Y + X * w + Math.sin(X * 1.1 + Y * 0.3) * 0.55 + 60) / z; return a - Math.floor(a) < 0.45 ? (v > 0.42 ? T.d : T.b) : 0; }; }

// Malines: der größte Sack der Liste, wolkig gesperbert, befiederte Läufe
B.melde('malines', {
  form: { rumpf: { l: 1.24, h: 1.36, breite: 1.42, neigung: 0.02, brust: 1.3 }, hals: { l: 0.95, dick: 1.4 }, kopf: 0.92, bein: { l: 0.85, dick: 1.7, federn: 0.55, abstand: 1.45 }, kamm: 'single', kammGross: 0.95, lappenGross: 1.1, schwanz: { form: 'sichel', l: 0.55, winkel: 0.12 } },
  farben: { body: '#b9b8b4', hackle: '#cfcdc7', saddle: '#c6c4be', wing: '#adaca8', bar: '#8c8c8c', tail: '#7c7d80', sheen: '#b0b0ae', breast: '#c0bfba', fuss: '#a5a4a0', pattern: '#55575e', beak: '#eadccb', leg: '#ecd9cc', comb: '#cc2a2c', iris: '#c8561e' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { var T = L.C.pat, f = L.F.rumpf, b = L.breite, v = f.h;
      if (an === 'seite') E(P, L.rumpf.x, L.rumpf.y, 10 * f.l, 7.2 * f.h, L.lean - 0.18, wolke(T, 10 * f.l, 7.2 * f.h, 3.5, 0.16)), E(P, L.brust.x + 1, L.brust.y, 7, 7.6, L.lean, wolke(T, 7, 7.6, 3.5, -0.2, function (u) { return u < -0.2; }));
      else E(P, L.rumpf.x, L.rumpf.y, 9.6 * b, 9 * v, 0, wolke(T, 9.6 * b, 9 * v, 3.5, 0)); },
    fluegel: function (P, R, pose, L, an) { // Bänder folgen dem Flügel in jeder Haltung (Lage wie „fluegel“ in zeichner.js)
      var w = h.clamp(pose.wing || 0, 0, 1.3), fl = Math.sin(pose.flap || 0) * 0.4 * w, l = L.F.rumpf.l, v = L.F.rumpf.h, b = L.breite, q, a, c, s, S, T = L.C.pat;
      if (an === 'seite') {
        var o = L.huefte; if (w < 0.3) E(P, o.x, o.y, 4.4, 4, 0, wolke(T, 4.4, 4, 2.8, 0.1));
        q = Math.sqrt(l * v); a = w * 0.85 + fl + L.lean * (1 - Math.min(1, w) * 0.35); c = Math.cos(a); s = Math.sin(a); S = L.schulter;
        E(P, S.x + (-4.6 * c - 2.4 * s) * q, S.y + (-4.6 * s + 2.4 * c) * q, (7.6 + w * 2.4) * q, (4.3 + w * 1.4) * q, L.lean - 0.12 + (w * 0.85 + fl) * 0.6, wolke(T, 7.6 * q, 4.3 * q, 3.1, 0.5)); return;
      }
      q = Math.sqrt(b * v); var y0 = L.rumpf.y, len = (7.2 + w * 3.2) * q, bx = L.rumpf.x, i;
      for (i = -1; i < 2; i += 2) (function (i) { // vorn: nur, was neben dem Rumpf hervorschaut
        var zu = w <= 0.3, p = -i * (w * 1.85 + fl), cx = zu ? i * 8.2 * b + L.yaw * 0.8 : i * 6.4 * b + L.yaw - Math.sin(p) * len * 0.78 + i * 2.2 * (1 - w * 0.6), cy = zu ? y0 + 1.4 * v : y0 - 4.9 * v + Math.cos(p) * len * 0.78, rx = zu ? 2.5 * Math.sqrt(b) : (3.6 + w * 0.6) * q, ry = zu ? 6.4 * v : len, r = zu ? -i * 0.12 : p + i * 0.1, cr = Math.cos(r), sr = Math.sin(r);
        E(P, cx, cy, rx, ry, r, wolke(T, rx, ry, 3.1, 0.1, function (u, z) { if (z > 0.66) return 1; var X = (cx + u * rx * cr - z * ry * sr - bx) / (9.6 * b), Y = (cy + u * rx * sr + z * ry * cr - y0) / (9 * v); return X * X + Y * Y < 1; }));
      })(i);
    },
    kopf: function (P, R, pose, L, an) { var a = L.hals, H = L.H, g = L.ks, sx = an === 'seite', rx = sx ? 4.8 : 7, ry = sx ? 5.4 : 6; // Kragen, Gesicht und Lappen bleiben frei
      E(P, a.x, a.y, rx, ry, sx ? 0.35 : 0, wolke(L.C.pat, rx, ry, 2.7, 0.1, function (u, v) { return sx ? u > 0.3 && v < 0.6 || v < -0.65 : v < 0.25 - Math.abs(u) * 0.7 || Math.abs(u) < 0.4 && a.y + v * ry < H.y + 6.4 * g; })); }
  }
});

// Croad Langshan: Rücken als tiefes U, Schwanz so hoch wie der Kopf
B.melde('croadlangshan', {
  form: { rumpf: { l: 0.98, h: 1.14, breite: 1.12, brust: 1.2 }, hals: { l: 1.22, dick: 1.12, winkel: -0.06 }, bein: { l: 1.22, dick: 1.3, federn: 0.32, abstand: 1.1 }, kamm: 'single', kammGross: 1, lappenGross: 1.05, schwanz: { form: 'steil', l: 0.98, winkel: 0.12, n: 2 } },
  farben: { body: '#1a2022', hackle: '#1d3a30', saddle: '#1c3a30', wing: '#1c2426', bar: '#1f6a4c', tail: '#121816', sheen: '#23805a', breast: '#181d1f', fuss: '#20282a', beak: '#5a5450', leg: '#4c4e5c', comb: '#cc2628', iris: '#5a2a18' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // Sattel steigt in den Schwanz: das U
      if (an !== 'seite') return; var C = L.C, i, a, b, f = h.stricke(C.saddle);
      for (i = 0; i < 5; i++) { a = L.V(-3.4 - i * 1, -18.8 + i * 0.6); b = L.V(-9.6 - i * 0.5, -28.4 + i * 2.7); K(P, a.x, a.y, b.x, b.y, 2, 0.75, f); }
    },
    fluegel: function (P, R, pose, L, an) { var S = L.C.sheen; if (an === 'seite') { if (ruht(pose)) { reihe(P, L, -5.4, -17, 2.8, -18, 6, 2, 0.6, S.b); reihe(P, L, -6.6, -15, 1.4, -15.8, 6, 2, 0.55, S.d); } } else { reihe(P, L, -4.6, -14, 4.6, -14, 6, 1.5, 0.5, S.d, 2.2); reihe(P, L, -3.6, -11, 3.6, -11, 5, 1.5, 0.45, S.d, 2); } }
  }
});

// Deutsches Langschan: Weinglas auf Stelzen
B.melde('germanlangshan', {
  form: { rumpf: { l: 0.96, h: 0.96, breite: 0.96, neigung: 0.1, brust: 1.2 }, hals: { l: 1.35, dick: 0.95, winkel: -0.04 }, kopf: 0.9, bein: { l: 2.35, dick: 1.12, abstand: 0.95, schenkel: 1.75 }, kamm: 'single', kammGross: 0.8, lappenGross: 0.8, schwanz: { form: 'sichel', l: 0.42, winkel: 0.1 }, feder: 'hart', muster: 'columbian' },
  farben: { body: '#1f1e24', hackle: '#d08a36', saddle: '#26252b', wing: '#222129', bar: '#24483f', tail: '#17181c', sheen: '#2a584a', breast: '#1f1c1e', pattern: '#2a1a14', beak: '#4a4444', leg: '#4a505a', comb: '#c8282a', iris: '#4a2414' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // braune Brust: helle Säume in Reihen
      var T = L.C.hackle, i; for (i = 0; i < 4; i++) if (an === 'seite') reihe(P, L, 4 - i * 0.2, -18 + i * 2.2, 9.6 - i * 0.7, -17.4 + i * 2.2, 4, 1.1, 0.5, i & 1 ? T.d : T.b, 0.5); else reihe(P, L, -4.4 + i * 0.3, -16 + i * 2.4, 4.4 - i * 0.3, -16 + i * 2.4, 5, 1.2, 0.5, i & 1 ? T.d : T.b, 1.6);
    }
  }
});

// Australorp: runde Lackkugel, violettgrüner Schimmer, tiefdunkle Augen
B.melde('australorp', {
  form: { rumpf: { l: 1.1, h: 1.16, breite: 1.2, neigung: -0.16, brust: 1.35 }, hals: { l: 1, dick: 1.2 }, kopf: 0.96, bein: { l: 0.88, dick: 1.25, abstand: 1.15 }, kamm: 'single', kammGross: 1.05, lappenGross: 1.15, schwanz: { form: 'sichel', l: 0.74, winkel: -0.05, n: 3 } },
  farben: { body: '#1f1b2a', hackle: '#2a2a48', saddle: '#33264c', wing: '#221e30', bar: '#5a3486', tail: '#181624', sheen: '#5a3a8a', breast: '#1e1a28', beak: '#2a272e', leg: '#565a66', comb: '#d2282a', face: '#c8302c', iris: '#0e0a0c' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { var v = L.C.sheen, g = ton('#1f7a62'); if (an === 'seite') { reihe(P, L, 4, -17.6, 9.8, -16.8, 5, 1.6, 0.5, v.d, 0.6); reihe(P, L, 3.4, -14.6, 9.8, -13.6, 5, 1.6, 0.5, g.d, 0.6); reihe(P, L, -8.4, -11, 7, -11, 7, 1.8, 0.5, v.d, 1); } else { reihe(P, L, -5, -14.6, 5, -14.6, 6, 1.6, 0.5, v.d, 2); reihe(P, L, -4.4, -12, 4.4, -12, 6, 1.6, 0.5, g.d, 2); reihe(P, L, -3.4, -9.6, 3.4, -9.6, 5, 1.5, 0.45, v.d, 1.6); } },
    fluegel: function (P, R, pose, L, an) { if (an !== 'seite' || !ruht(pose)) return; var g = ton('#1f7a62'), v = L.C.bar; reihe(P, L, -5, -18.6, 3, -19.2, 6, 2, 0.6, g.b); reihe(P, L, -6, -16.8, 2.6, -17.6, 6, 2, 0.65, v.l); reihe(P, L, -7, -14.8, 1.2, -15.4, 6, 2, 0.55, g.d); }
  }
});

// Sussex: Gutsherr mit brettflachem Rücken, weiß mit gestreiftem Kragen und schwarzem Schwanz
B.melde('sussex', {
  form: { rumpf: { l: 1.26, h: 1.12, breite: 1.24, neigung: 0, brust: 1.3 }, hals: { l: 1.08, dick: 1.16 }, bein: { l: 0.84, dick: 1.3, abstand: 1.25 }, kamm: 'single', kammGross: 1.15, lappenGross: 1.2, schwanz: { form: 'sichel', l: 0.98, winkel: -0.05 }, muster: 'columbian' },
  farben: { body: '#f0ece2', hackle: '#faf7ee', saddle: '#f4f0e6', wing: '#e8e3d8', bar: '#dad4c8', tail: '#17191e', sheen: '#2a4c44', breast: '#f3efe5', pattern: '#1c1d23', beak: '#d8c4b0', leg: '#eed6ca', comb: '#d02628', iris: '#d0641e' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // gerade Rückenlinie vom Hals bis zum Schwanz
      if (an !== 'seite') return; var a = L.V(-9.6, -20.2), b = L.V(3.4, -20.4), C = L.C; K(P, a.x, a.y, b.x, b.y, 1.9, 2, C.saddle.b); K(P, a.x, a.y - 1, b.x, b.y - 1, 0.7, 0.7, C.saddle.l);
    },
    fluegel: function (P, R, pose, L, an) { // feine Federkanten
      if (an !== 'seite' || !ruht(pose)) return; reihe(P, L, -5.6, -16.6, 2, -17.4, 5, 2, 0.4, L.C.bar.d);
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
