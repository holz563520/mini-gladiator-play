// WAS DIE DATEI TUT: Zeichnet die Hahnenrassen der Gruppe O Neue Welt 1 (AT3 Schritt HU4d, HUEHNER_FAHRPLAN.md): Wyandotte, New Hampshire, Dominique, Delaware, Buckeye. Meldet sie bei zeichner.js an, dort stehen Baukasten und Ebenen.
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
var ROT = '#cf2a2c';
B.melde('wyandotte', { // lauter Rundungen, jede Feder gesäumt, Rosenkamm folgt dem Schädel
  form: { rumpf: { l: 0.98, h: 1.24, neigung: -0.04, brust: 1.2, breite: 1.24 }, hals: { l: 0.84, dick: 1.28 }, bein: { l: 0.78, dick: 1.15, abstand: 1.2 }, kamm: 'rose', kammGross: 0.3, lappenGross: 0.95, schwanz: { form: 'sichel', l: 0.62, winkel: 0.05, n: 3 }, muster: 'laced' },
  farben: { body: '#e9e6dc', hackle: '#f3f0e6', wing: '#e6e2d8', bar: '#c9c6bc', tail: '#22262b', sheen: '#2f5a4e', breast: '#ece9df', pattern: '#1b1c21', beak: '#c9a55a', leg: '#e0b53a', comb: ROT, iris: '#c8562a' },
  ebenen: {
    kopf: function (P, R, pose, L, an) {
      behang(P, pose, L, an, laengs(P, L.C.pat, 1.9, -0.25));
      var k = kopf(L, an), g = k.g, C = L.C.comb, i, cs = Math.sqrt(L.A.combSize);
      if (k.S) { K(P, k.X(2.4), k.Y(-2.4), k.X(-0.6), k.Y(-3.7), 0.9 * cs * g, 1.35 * cs * g, C.b); K(P, k.X(-0.6), k.Y(-3.6), k.X(-4.3), k.Y(-1.9), 1.3 * cs * g, 0.4 * g, C.d); }
      else E(P, k.X(0.4), k.Y(-3), 3.1 * cs * g, 1.35 * cs * g, 0, C.b);
      for (i = 0; i < 5; i++) E(P, k.S ? k.X(1.9 - i * 0.95) : L.H.x + (L.yaw + (i - 2) * 1.05) * g, k.Y(k.S ? -3.1 - Math.sin(i * 0.8) * 0.6 : -3.7 - (i & 1) * 0.5), 0.48 * g, 0.42 * g, 0, C.l); // Perlen
    }
  }
});
B.melde('newhampshire', { // breite Brust, Rücken schwingt in den Schwanz hinauf, Goldhals
  form: { rumpf: { l: 1.04, h: 1.05, neigung: -0.12, brust: 1.42, breite: 1.16 }, hals: { l: 1.02, dick: 1.14 }, bein: { l: 1, dick: 1.12, abstand: 1.15 }, kamm: 'single', kammGross: 1.4, lappenGross: 1.25, schwanz: { form: 'sichel', l: 0.95, winkel: 0.22, n: 1 } },
  farben: { body: '#b4511f', hackle: '#eaa03a', saddle: '#c9682a', wing: '#a84618', bar: '#8f3812', tail: '#1b1f22', sheen: '#2f6a50', breast: '#c25e28', beak: '#b5743c', leg: '#d8a93a', comb: '#d8282a', iris: '#d8662a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { if (an !== 'seite') return; var a = L.V(-3, -19.4), b = L.V(-8.2, -20.4), c = L.V(-9.8, -23), T = L.C.saddle; K(P, a.x, a.y, b.x, b.y, 2.7, 2.6, T.b); K(P, b.x, b.y, c.x, c.y, 2.6, 1.2, T.b); sattel(P, L, T, 5, 5.4); },
    kopf: function (P, R, pose, L, an) { behang(P, pose, L, an, laengs(P, L.C.tail, 1.8, 0.5)); }
  }
});
B.melde('dominique', { // Rosenkamm mit langem Dorn, hoher voller Schwanz, verwaschene Bänder
  form: { rumpf: { l: 0.95, h: 0.98, neigung: -0.24, brust: 1.12 }, hals: { l: 1.08, dick: 1.04 }, bein: { l: 1.02 }, kamm: 'rose', kammGross: 0.4, schwanz: { form: 'sichel', l: 1.12, winkel: -0.04, n: 2 }, muster: 'barred' },
  farben: { body: '#a9adb3', hackle: '#c3c6c9', wing: '#a2a6ad', bar: '#74787f', tail: '#a4a8ae', sheen: '#b4b8bd', breast: '#afb3b8', pattern: '#545963', beak: '#e0b83e', leg: '#e2b434', comb: '#c8262e', iris: '#c8562a' },
  ebenen: {
    hinten: function (P, R, pose, L) { schwanzband(L, 1, 0.45); },
    kopf: function (P, R, pose, L, an) {
      behang(P, pose, L, an, quer(P, L.C.pat, 2.5, -0.3, 0.55));
      var k = kopf(L, an), g = k.g, C = L.C.comb, i, cs = Math.sqrt(L.A.combSize), sw = schwung(pose);
      if (k.S) { K(P, k.X(-1), k.Y(-3.8), k.X(-6.9), k.Y(-6 + sw * 0.5), 1.15 * cs * g, 0.28 * g, C.d); E(P, k.X(0.5), k.Y(-3.6), 3.3 * cs * g, 1.5 * cs * g, -0.12, h.fuell(C, { edge: false })); }
      else { K(P, k.X(-1), k.Y(-3.8), k.X(-5.5), k.Y(-6.2), 1 * g, 0.28 * g, C.d); E(P, k.X(0.6), k.Y(-3.4), 2.7 * cs * g, 1.5 * cs * g, 0, h.fuell(C, { edge: false })); }
      for (i = 0; i < 4; i++) K(P, k.X(2.3 - i * 1.3), k.Y(-4.3), k.X(2.3 - i * 1.3), k.Y(-5.3), 0.42 * g, 0.25 * g, C.b); // kleine Spitzen
    }
  }
});
B.melde('delaware', { // gestreckt, weiß, nur Hals, Flügelspitzen und Schwanz gebändert
  form: { rumpf: { l: 1.18, h: 1, neigung: -0.08, brust: 1.12, breite: 1.08 }, hals: { l: 1.04, dick: 1.04 }, bein: { l: 1.02, dick: 1.08, abstand: 1.1 }, kamm: 'single', kammGross: 1.2, lappenGross: 1.15, schwanz: { form: 'sichel', l: 0.95, winkel: -0.18 } },
  farben: { body: '#efebe1', hackle: '#f6f3ea', saddle: '#f1ede3', wing: '#e9e5da', bar: '#dcd8cd', tail: '#dedbd2', sheen: '#eae7de', breast: '#f2eee5', pattern: '#4b4e57', beak: '#d8a94a', leg: '#e2b434', comb: '#d8282a', iris: '#c8562a' },
  ebenen: {
    hinten: function (P, R, pose, L) { schwanzband(L, 1, 0.36); },
    fluegel: function (P, R, pose, L, an) { if (an !== 'seite') return; var T = L.C.pat, W = L.C.wing; fluegel(P, pose, L, function (u, v) { return u < -0.42 && u * u + v * v < 0.96 ? ((u + 2) * 5.2 % 1 < 0.45 ? T.b : W.l) : 0; }); },
    kopf: function (P, R, pose, L, an) { var q = quer(P, L.C.pat, 1.7, 0.2); behang(P, pose, L, an, function (x, y, u, v) { return v > -0.35 ? q(x, y, u, v) : 0; }); }
  }
});
B.melde('buckeye', { // Schultern wie ein Preisboxer, Erbsenkamm, schieferdunkler Flaum
  form: { rumpf: { l: 1, h: 1.08, neigung: -0.34, brust: 1.5, breite: 1.28 }, hals: { l: 1.05, dick: 1.22 }, bein: { l: 1.05, dick: 1.45, abstand: 1.4, schenkel: 1.12 }, kopf: 1.06, kamm: 'pea', kammGross: 0.95, lappenGross: 0.6, braue: 0.55, schwanz: { form: 'sichel', l: 0.82, winkel: 0 }, sporn: { l: 1.3 } },
  farben: { body: '#5a2413', hackle: '#7c3316', saddle: '#6c2b13', wing: '#54200f', bar: '#3a140a', tail: '#191a1c', sheen: '#3a3f42', breast: '#642a17', beak: '#b58a42', leg: '#e2b02c', comb: '#c0242a', iris: '#e08a2a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) {
      var S = h.tone('#444b55'), a;
      if (an === 'seite') { a = L.V(-5.4, -11.8); h.saum(P, 'weich', a.x, a.y, 2.9, 2.7, 0, S, 7, L.A.markSeed, 1, 4); E(P, a.x, a.y, 3.1, 2.9, 0, S.b); sattel(P, L, L.C.saddle, 5, 5.2); }
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
