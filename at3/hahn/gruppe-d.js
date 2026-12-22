// WAS DIE DATEI TUT: Zeichnet die Hahnenrassen der Gruppe D Hofhähne (AT3 Schritt HU4d, HUEHNER_FAHRPLAN.md): Leghorn, Minorca, Rhode Island Red, Plymouth Rock, Dorking. Meldet sie bei zeichner.js an, dort stehen Baukasten und Ebenen.
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || require('./zeichner.js'), h = B.hilfe, K = h.kapsel, E = h.ellipse, PI = Math.PI;
// Gemeinsame Kniffe der Gruppen d, o und p (in jeder Datei gleich, damit jede allein lädt)
function schwung(p) { return p.dead ? 0.5 : h.clamp(-(p.lean || 0) * 1.1 + (p.stepN || 0) * 0.12 + Math.sin(p.flap || 0) * 0.5 * (p.wing || 0), -1, 1); } // Kamm und Lappen hinken der Bewegung nach
function kopf(L, an) { // Kopfkoordinaten; von vorn seitlich gestaucht
  var S = an === 'seite', y = L.yaw || 0, w = S ? 1 : (y < 0 ? -1 : 1) * (0.3 + Math.abs(y) * 0.5), g = L.ks;
  return { S: S, g: g, w: w, X: function (x) { return L.H.x + (S ? x : y * 0.5 + x * w) * g; }, Y: function (v) { return L.H.y + (S ? v : v - 0.6) * g; } };
}
// Einzelkamm: n Zacken von x0 (hinten) bis x1, hoch, fuss (Höhe des Blatts), kipp (minus = nach hinten), fahne (Lappen, der dem Nacken folgt)
function kamm(P, pose, L, an, o) {
  var k = kopf(L, an), X = k.X, Y = k.Y, g = k.g, C = L.C.comb, cs = L.A.combSize, sw = schwung(pose), fl = L.A.combType === 'floppy', i, t, x, z, n = o.n;
  var f = function (t, d) { return d > 0.8 ? C.d : t > 0.3 && d < 0.4 ? C.l : C.b; };
  if (o.fahne && k.S) K(P, X(o.x0 + 0.8), Y(-2.9), X(o.x0 - o.fahne), Y(-1.9 + sw * 0.4), o.fuss * g, 0.6 * g, C.d);
  for (i = 0; i < n; i++) { t = i / (n - 1); x = h.lerp(o.x0, o.x1, t); z = o.hoch * cs * (0.32 + 0.68 * Math.sin(PI * (0.12 + 0.74 * t))); K(P, X(x), Y(-3), X(x + z * (o.kipp || 0) + sw * 0.5 + (fl ? 2.4 : 0)), Y(-3 - z * (fl ? 0.5 : 1)), (o.dick || 1) * g, 0.38 * g, f); }
  K(P, X(o.x0), Y(-3), X(o.x1), Y(-2.9), o.fuss * (k.S ? 1 : 0.8) * g, o.fuss * (k.S ? 0.75 : 0.8) * g, C.b);
}
// Zeichnung nur auf dem Halsbehang, nie auf Gesicht, Lappen, Ohr oder Schnabel. fn(x, y, u, v) → Farbe oder 0; v = 1 ist unten am Hals
function behang(P, pose, L, an, fn) {
  var F = L.F, H = L.H, g = L.ks, S = an === 'seite', fl = h.clamp(pose.hackle || 0, 0, 1.4), hl = L.A.hackleLen, m = L.hals, yw = L.yaw || 0;
  var rx = (S ? 3.9 + fl * 1.3 : 5.4 + fl * 1.6) * Math.sqrt(hl) * F.hals.dick, ry = S ? 6.1 * hl * Math.max(0.75, F.hals.l) : 6.6 * hl * Math.max(0.8, (1 + F.hals.l) / 2), rot = S ? Math.atan2(H.y - L.basis.y, H.x - L.basis.x) + PI / 2 : 0;
  var c = Math.cos(rot), s = Math.sin(rot), r = (S ? 3.6 : 4.3) * g, lx = (S ? 1.8 : yw * 2) * g, ly = (S ? 3.5 : 3.9) * g + Math.max(0, F.lappenGross - 1) * 1.6 * g, lb = 2.4 * g, lh = 2.2 * L.A.combSize * F.lappenGross * g + 0.3, og = F.ohr ? F.ohr.gross : 0;
  E(P, m.x, m.y, rx * 0.97, ry * 0.97, rot, function (u, v) {
    var x = u * rx, y = v * ry, a = m.x + x * c - y * s - H.x, b = m.y + x * s + y * c - H.y, p, q;
    if (a * a + b * b < r * r) return 0;
    p = (a - lx) / lb; q = (b - ly) / lh; if (F.lappen && p * p + q * q < 1) return 0;
    if (S && a > 2.2 * g && b > -1.6 * g && b < 2.4 * g) return 0;
    if (og) { p = (S ? a + g : Math.abs(a) - 3.7 * g) / (1.2 * og * g); q = (b - (0.9 + 0.7 * og) * g) / (1.5 * og * g); if (p * p + q * q < 1) return 0; }
    return fn(x, y, u, v);
  });
}
function quer(P, T, z, bogen, wackel) { z = Math.max(z, 2.4 / P.s); return function (x, y, u, v) { return ((y - Math.abs(x) * bogen + (wackel ? Math.sin(x * 1.7) * wackel : 0) + 60) / z % 1) < 0.46 ? (v > 0.5 ? T.d : T.b) : 0; }; } // Querbänder
function laengs(P, T, z, ab) { z = Math.max(z, 2.6 / P.s); return function (x, y, u, v) { return v > ab && Math.abs((x + 60) / z % 1 - 0.5) < 0.12 + 0.16 * (v - ab) ? (v > 0.6 ? T.d : T.b) : 0; }; } // Schaftstriche
// Muster der Schwanzfedern: einmal je Tier an dessen eigene Farbtöne gehängt (schon beim Messen, also vor dem ersten Bild)
function schwanzband(L, je, teil) { var b, C = L.C, T = C.pat; if (C._band) return; C._band = 1; [C.tail, C.sheen].forEach(function (A) { A._f = function (t, d) { return d > 0.8 ? A.o : (b = t * je % 1) > 0.3 && b < 0.3 + teil ? T.b : d > 0.4 ? A.b : A.l; }; }); }
function schwanzsaum(L, S, ab) { var C = L.C; if (C._band) return; C._band = 1; [C.tail, C.sheen].forEach(function (A) { A._f = function (t, d) { return d > ab ? S.b : d > 0.35 ? A.b : A.l; }; }); }
function sattel(P, L, T, n, l, x0) { for (var i = 0; i < n; i++) { var a = L.V((x0 || -8) + i * 1.75, -19.6 - (i > 1 ? 0.5 : 0)), w = 2.05 + L.lean * 0.7 - i * 0.07, z = l * (i & 1 ? 0.8 : 1) * (i ? 1 : 0.7); K(P, a.x, a.y, a.x + Math.cos(w) * z, a.y + Math.sin(w) * z, 1.05, 0.28, i & 1 ? T.d : h.stricke(T)); } } // lange spitze Sattelfedern über die Flanke
function fluegel(P, pose, L, fn) { // auf den nahen Flügel (Seite), gleiche Lage wie im Zeichner
  var F = L.F, q = Math.sqrt(F.rumpf.l * F.rumpf.h), w = h.clamp(pose.wing || 0, 0, 1.3), w1 = 1 - Math.min(1, w), S = L.schulter, th = w * 0.85 + Math.sin(pose.flap || 0) * 0.4 * w + F.haltung * w1, a = th + L.lean * (1 - Math.min(1, w) * 0.35 * (F.rumpf.neigung ? 1 : 0)), c = Math.cos(a), s = Math.sin(a), ox = -4.6 * q, oy = 2.4 * q;
  E(P, S.x + ox * c - oy * s, S.y + ox * s + oy * c, (7.6 + w * 2.4) * q * 0.97, (4.3 + w * 1.4) * q * 0.94, L.lean - 0.12 + th * 0.6 + (F.haltung ? F.haltung * 0.4 * w1 : 0), fn);
}
function lid(P, pose, L, an, T, tief) { if (an !== 'seite' || pose.dead || pose.blink) return; var g = L.ks, x = L.H.x + 1.5 * g, y = L.H.y - (1.25 - tief) * g; K(P, x - 1.1 * g, y - 0.1, x + 1.1 * g, y + 0.1, 0.45 * g, 0.4 * g, T); } // schweres Lid
var ROT = '#cf2a2c', GELB = '#d9b545';
B.melde('leghorn', { // schlank, fünfzackiger Kamm mit Fahne, voller hoher Schwanz
  form: { rumpf: { l: 1, h: 0.88, neigung: -0.16, brust: 1.05 }, hals: { l: 1.1, dick: 0.92 }, bein: { l: 1.12, dick: 0.92 }, kamm: 'pea', kammGross: 0.5, lappenGross: 1.35, ohr: { farbe: '#fffdf4', gross: 1.15 }, schwanz: { form: 'sichel', l: 1.22, winkel: -0.1, n: 2 } },
  farben: { body: '#eeeae0', hackle: '#faf7ef', wing: '#e8e3d7', bar: '#d9d4c8', tail: '#e4dfd3', sheen: '#fbf9f3', breast: '#f1ede4', beak: '#e2bd50', leg: '#e2b93a', comb: '#d8282a', iris: '#d8782a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, L.C.hackle, 5, 6.5); },
    kopf: function (P, R, pose, L, an) { kamm(P, pose, L, an, { n: 5, x0: -3.5, x1: 2.9, hoch: 6.4, fuss: 1.15, kipp: -0.12, fahne: 2, dick: 0.8 }); }
  }
});
B.melde('minorca', { // Riesenkamm, Tellerohren, lange Lappen, abfallender Rücken
  form: { rumpf: { l: 1.12, h: 0.96, neigung: -0.34, brust: 1.05 }, hals: { l: 1.12 }, bein: { l: 1.2, dick: 1 }, kamm: 'pea', kammGross: 0.5, lappen: 0, ohr: { farbe: '#fbf8ee', gross: 1.75 }, schwanz: { form: 'sichel', l: 1.1, winkel: -0.2, n: 1 } },
  farben: { body: '#23262d', hackle: '#2b3a3a', wing: '#262d36', bar: '#2c5549', tail: '#171b21', sheen: '#2f7360', breast: '#1f2127', beak: '#4a474c', leg: '#5c6674', comb: '#dc2628', iris: '#8a3a1c' },
  ebenen: {
    kopf: function (P, R, pose, L, an) {
      var k = kopf(L, an), g = k.g, sw = schwung(pose), C = L.C, la = L.A.combSize, i, x, y;
      if (k.S) { // Lappen hängen als zwei lange Zungen, das Ohr hat Falten
        K(P, k.X(1), k.Y(2.4), k.X(0.9 - sw), k.Y(3 + 4.2 * la), 0.8 * g, 1.2 * g, C.comb.d); K(P, k.X(2), k.Y(2.2), k.X(2.1 - sw * 1.3), k.Y(3 + 4.6 * la), 0.9 * g, 1.35 * g, function (t, d) { return d > 0.8 ? C.comb.d : d < 0.35 ? C.comb.l : C.comb.b; });
        x = k.X(-1); y = k.Y(2.1); K(P, x - 0.5 * g, y - 0.9 * g, x - 0.7 * g, y + 1 * g, 0.2, 0.2, C.ohr.d);
      } else for (i = -1; i < 2; i += 2) K(P, L.H.x + (L.yaw * 2 + i * 1.15) * g, L.H.y + 3 * g, L.H.x + (L.yaw * 2 + i * 1.35) * g, L.H.y + (3.4 + 4.6 * la) * g, 0.8 * g, 1.2 * g, i < 0 ? C.comb.d : C.comb.b);
      kamm(P, pose, L, an, { n: 6, x0: -4.3, x1: 3.8, hoch: 8.6, fuss: 1.5, kipp: -0.08, fahne: 2.4, dick: 0.95 });
    }
  }
});
B.melde('rhodered', { // Backstein: waagrecht, eckig
  form: { rumpf: { l: 1.2, h: 1, neigung: 0.13, brust: 1.12, breite: 1.08 }, hals: { l: 0.95, dick: 1.05 }, bein: { l: 0.9, dick: 1.15, abstand: 1.15 }, kamm: 'single', kammGross: 1, schwanz: { form: 'sichel', l: 0.78, winkel: -0.3 } },
  farben: { body: '#6e2016', hackle: '#8c2c18', saddle: '#7e2616', wing: '#6a1e15', bar: '#571812', tail: '#18211f', sheen: '#25584a', breast: '#74241a', beak: '#a8683a', leg: '#cfa23c', comb: ROT, iris: '#c8562a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) {
      if (an !== 'seite') return; var C = L.C.body, a = L.V(-6.4, -12.6), b = L.V(-8, -20), c = L.V(5, -20.6), d = L.V(4.6, -10.6);
      E(P, a.x, a.y, 4.6, 4.7, L.lean, function (u, v) { return v > 0.45 ? C.d : C.b; }); E(P, d.x, d.y, 4.4, 3.6, L.lean, function (u, v) { return v > 0.35 ? C.d : C.b; }); // hintere und vordere Unterkante
      K(P, b.x, b.y, c.x, c.y, 2, 1.8, L.C.saddle.b); sattel(P, L, L.C.saddle, 4, 5);
    },
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') { var T = L.C.tail, G = L.C.sheen; fluegel(P, pose, L, function (u, v) { return u < 0.05 && v > 0.12 && v < 0.62 && u * u + v * v < 0.8 ? (v < 0.3 ? G.b : T.b) : 0; }); } },
    kopf: function (P, R, pose, L, an) { lid(P, pose, L, an, L.C.face.d, 0.35); }
  }
});
B.melde('plymouthrock', { // breit, scharf gebändert bis in Hals und Schwanz
  form: { rumpf: { l: 1.08, h: 1.13, neigung: -0.06, brust: 1.22, breite: 1.2 }, hals: { l: 1, dick: 1.12 }, bein: { l: 0.95, dick: 1.25, abstand: 1.2 }, kamm: 'single', kammGross: 1.15, schwanz: { form: 'sichel', l: 0.92, winkel: -0.08 }, muster: 'barred' },
  farben: { body: '#dfddd6', hackle: '#ebe9e2', wing: '#d9d7d0', bar: '#8a8a8c', tail: '#dcdad3', sheen: '#e6e4dd', breast: '#e1dfd8', pattern: '#25262c', beak: '#e0b83e', leg: '#e4b730', comb: ROT, iris: '#c8562a' },
  ebenen: {
    hinten: function (P, R, pose, L) { schwanzband(L, 1, 0.5); },
    kopf: function (P, R, pose, L, an) { behang(P, pose, L, an, quer(P, L.C.pat, 1.9, 0.22)); }
  }
});
B.melde('dorking', { // langer tiefer Kasten auf kurzen Beinen, Silberhals, fünf Zehen
  form: { rumpf: { l: 1.32, h: 1.14, neigung: 0.04, brust: 1.2, breite: 1.18 }, hals: { l: 0.92, dick: 1.2 }, bein: { l: 0.45, dick: 1.15, abstand: 1.2 }, zehen: 5, kamm: 'pea', kammGross: 0.5, lappenGross: 1.25, schwanz: { form: 'sichel', l: 1.12, winkel: -0.12, n: 1 } },
  farben: { body: '#2a2b30', hackle: '#eeeade', saddle: '#e4e0d2', wing: '#d9d6cb', bar: '#d2cec2', tail: '#1a1e23', sheen: '#2f6354', breast: '#1d1e22', beak: '#d8c9ae', leg: '#ecd9cd', comb: '#d42a30', iris: '#d8782a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, L.C.saddle, 6, 7); },
    fluegel: function (P, R, pose, L, an) { if (an !== 'seite') return; var T = L.C.sheen, D = L.C.tail, W = L.C.hackle; fluegel(P, pose, L, function (u, v) { var d = u * u + v * v; if (d > 0.84) return 0; return u > -0.22 + v * 0.2 && u < 0.1 + v * 0.2 ? (v < -0.1 ? T.d : D.b) : u <= -0.22 + v * 0.2 && v > -0.25 && u > -0.75 ? W.b : 0; }); }, // stahlgrüne Binde, weißes Flügeldreieck
    kopf: function (P, R, pose, L, an) { behang(P, pose, L, an, laengs(P, L.C.body, 1.7, 0.45)); kamm(P, pose, L, an, { n: 5, x0: -3.4, x1: 2.9, hoch: 5.6, fuss: 1.4, kipp: -0.35, fahne: 1.2, dick: 0.9 }); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
