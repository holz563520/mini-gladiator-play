// WAS DIE DATEI TUT: Zeichnet die Hahnenrassen der Gruppe P Neue Welt 2 (AT3 Schritt HU4d, HUEHNER_FAHRPLAN.md): Java, Chantecler, Iowa Blue, Cubalaya, Holland. Meldet sie bei zeichner.js an, dort stehen Baukasten und Ebenen.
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
B.melde('java', { // sehr langer schräger Rücken, Kamm beginnt erst über dem Auge
  form: { rumpf: { l: 1.36, h: 1.02, neigung: -0.3, brust: 1.32, breite: 1.12 }, hals: { l: 1, dick: 1.06 }, bein: { l: 0.98, dick: 1.2, abstand: 1.15 }, kamm: 'pea', kammGross: 0.5, lappenGross: 0.9, schwanz: { form: 'sichel', l: 1.18, winkel: -0.38, n: 1 } },
  farben: { body: '#202227', hackle: '#2b2a35', saddle: '#34304a', wing: '#24242c', bar: '#3a3560', tail: '#16171c', sheen: '#40386a', breast: '#1c1d22', beak: '#2c2a2e', leg: '#33353b', comb: '#b8242a', face: '#a82a2e', iris: '#4a2416' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, L.C.saddle, 7, 7); },
    kopf: function (P, R, pose, L, an) { kamm(P, pose, L, an, { n: 5, x0: -4.4, x1: 0.8, hoch: 4.2, fuss: 1, kipp: -0.4, fahne: 1.3, dick: 0.72 }); lid(P, pose, L, an, L.C.face.d, 0.55); }
  }
});
B.melde('chantecler', { // nichts am Kopf, was frieren kann, dafür ein Winterpelz
  form: { rumpf: { l: 1.02, h: 1.2, neigung: -0.1, brust: 1.3, breite: 1.22 }, hals: { l: 0.82, dick: 1.34 }, bein: { l: 0.72, dick: 1.15, abstand: 1.2 }, kopf: 1.04, kamm: 'walnut', kammGross: 0.42, lappen: 1, lappenGross: 0.38, schwanz: { form: 'sichel', l: 0.6, winkel: -0.1 }, feder: 'weich' },
  farben: { body: '#eef0f1', hackle: '#fbfcfc', wing: '#e6e9eb', bar: '#d4dade', tail: '#e2e6e9', sheen: '#f6f8f9', breast: '#f3f5f5', beak: '#e4bb48', leg: '#e6ba38', comb: '#d23a3c', face: '#c8484a', iris: '#b8522a' },
  ebenen: {
    kopf: function (P, R, pose, L, an) { // Pelzkragen bis an die Backen, Kissenkamm liegt flach zwischen Stirnfedern
      var H = L.H, g = L.ks, T = L.C.head, i, S = an === 'seite', C = L.C.comb, k = kopf(L, an);
      if (S) for (i = 0; i < 5; i++) { var a = 1.75 + i * 0.42, r = 3.5 * g; E(P, H.x + Math.cos(a) * r - 0.2 * g, H.y + Math.sin(a) * r, 1.5 * g, 1.3 * g, a, i & 1 ? T.b : T.l); }
      else for (i = -1; i < 2; i += 2) { E(P, H.x + i * 3.7 * g, H.y + 1.4 * g, 1.3 * g, 1.8 * g, 0, T.l); E(P, H.x + i * 3 * g, H.y + 3.5 * g, 1.5 * g, 1.3 * g, 0, T.b); }
      E(P, k.X(1.2), k.Y(-3.1), 1.75 * g, 0.8 * g, 0.2, C.b); E(P, k.X(1), k.Y(-3.4), 0.9 * g, 0.35 * g, 0.2, C.l);
      K(P, H.x + (S ? -2.6 : -1.6) * g, H.y - 2.9 * g, H.x + (S ? -0.5 : -0.9) * g, H.y - 3.9 * g, 1.2 * g, 0.7 * g, T.l); if (!S) K(P, H.x + 2.4 * g, H.y - 2.9 * g, H.x + 1.9 * g, H.y - 3.9 * g, 1.1 * g, 0.7 * g, T.b);
    }
  }
});
B.melde('iowablue', { // weißer Kopf läuft über Grau in blauschwarz gestrichelten Rumpf
  form: { rumpf: { l: 1, h: 0.94, neigung: -0.3, brust: 1.12 }, hals: { l: 1.18, dick: 0.98 }, bein: { l: 1.16, dick: 1 }, kamm: 'single', kammGross: 1.05, schwanz: { form: 'sichel', l: 1.08, winkel: 0.06, n: 1 }, muster: 'pencilled', sporn: { l: 1.25 } },
  farben: { body: '#5b6b80', hackle: '#f1efe8', saddle: '#c9ced4', wing: '#54647a', bar: '#2b3648', tail: '#1b2230', sheen: '#34506e', breast: '#66768b', pattern: '#1a202c', beak: '#5a5a5e', leg: '#566270', comb: ROT, iris: '#f0a020' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, L.C.saddle, 6, 7); },
    kopf: function (P, R, pose, L, an) {
      var T = L.C.pat, G = L.C.saddle, Bl = L.C.body, st = laengs(P, T, 1.7, 0), z = Math.max(0.8, 1.2 / P.s);
      behang(P, pose, L, an, function (x, y, u, v) { var a = st(x, y, u, v), w = v + (h.hash3(Math.floor((x + 40) / z), Math.floor((y + 40) / z), 5) - 0.5) * 0.35; return a || (w > 0.62 ? Bl.b : w > 0.22 ? G.d : w > 0 ? G.b : 0); });
      if (an === 'seite' && !pose.dead && !pose.blink) { var g = L.ks, x = L.H.x + 1.6 * g, y = L.H.y - 0.75 * g; E(P, x, y, 1.45 * g, 1.4 * g, 0, L.C.white); E(P, x, y, 1.1 * g, 1.1 * g, 0, L.C.iris); E(P, x + 0.15, y, 0.55 * g, 0.55 * g, 0, L.C.pupil); K(P, x - 1.5 * g, y - 1.7 * g, x + 1.5 * g, y - 1.1 * g, 0.4 * g, 0.3 * g, T.b); } // hellwacher Habichtsblick
    }
  }
});
var hummer = function (P, pose, L, an) { // breiter Fächer, nach unten getragen
  var C = L.C, S = an === 'seite', s = S ? -1 : (L.yaw || 0) >= 0 ? -1 : 1, w = L.schwanz, t = 0.7 + 0.3 * L.A.tailLen, n = 7, i, a, l, x, y, wi = schwung(pose) * 0.12;
  for (i = 0; i < n; i++) {
    a = S ? 2.36 + i * 0.145 + L.lean * 0.55 + wi : PI / 2 - s * (0.5 + i * 0.13 + wi); l = ((S && L.lean < -0.7 ? 13 : 15.5) - Math.abs(i - 2.5) * 0.7) * t; if (L.A.scruffy && h.hash3(i, 7, L.A.markSeed) < L.A.scruffy) l *= 0.6;
    x = w.x + Math.cos(a) * l; y = w.y + Math.sin(a) * l; if (y > -0.6) y = -0.6;
    K(P, w.x, w.y, x, y, 1.5, 2.1, i & 1 ? function (t, d) { return d > 0.74 ? C.wing.b : t > 0.62 ? C.sheen.b : C.tail.b; } : function (t, d) { return d > 0.74 ? C.wing.d : t > 0.62 ? C.sheen.d : C.tail.d; });
  }
};
B.melde('cubalaya', { // stolz aufgerichtet, Hummerschwanz
  form: { rumpf: { l: 1.02, h: 0.92, neigung: -0.4, brust: 1.18 }, hals: { l: 1.16, dick: 1 }, bein: { l: 1.12, dick: 1.02 }, kamm: 'pea', kammGross: 0.9, lappenGross: 0.7, schwanz: { form: 'peitsche', l: 1.1, winkel: 0.12 }, feder: 'hart', sporn: { zahl: 2, l: 0.9 } },
  farben: { body: '#a8481c', hackle: '#d98a34', saddle: '#c9702a', wing: '#9c3e18', bar: '#26423e', tail: '#2a1a16', sheen: '#2f5a4c', breast: '#b8582a', beak: '#d0b080', leg: '#d8c6a0', comb: '#c4262c', iris: '#d8662a' },
  ebenen: {
    hinten: function (P, R, pose, L, an) { hummer(P, pose, L, an); },
    rumpf: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, L.C.saddle, 6, 6.5, -8.6); }
  }
});
B.melde('holland', { // Bauernhahn: Rücken wie ein flaches Dach, feine graue Bänder, helle Läufe
  form: { rumpf: { l: 1.2, h: 1.02, neigung: -0.02, brust: 1.08, breite: 1.08 }, hals: { l: 0.96, dick: 1.02 }, bein: { l: 1, dick: 1.05, abstand: 1.1 }, kamm: 'single', kammGross: 1.15, lappenGross: 1.1, ohr: { farbe: '#d8605a', gross: 0.8 }, schwanz: { form: 'sichel', l: 0.86, winkel: -0.42 }, muster: 'pencilled' },
  farben: { body: '#c9cacb', hackle: '#dcdcda', wing: '#c0c2c4', bar: '#96999e', tail: '#c2c4c6', sheen: '#d0d2d3', breast: '#cfd0d0', pattern: '#7d828a', beak: '#e4cdb8', leg: '#f0dccf', comb: ROT, iris: '#c8562a' },
  ebenen: {
    hinten: function (P, R, pose, L) { schwanzband(L, 1.6, 0.45); },
    rumpf: function (P, R, pose, L, an) { if (an !== 'seite') return; var a = L.V(-9, -18.8), b = L.V(-1.6, -22), c = L.V(5.4, -19.6), F = L.C.body, T = L.C.pat, f = function (t, d) { return d > 0.8 ? F.d : (t * 5 % 1) < 0.42 ? T.b : F.l; }; K(P, a.x, a.y, b.x, b.y, 1.7, 1.5, f); K(P, b.x, b.y, c.x, c.y, 1.5, 1.7, f); },
    kopf: function (P, R, pose, L, an) { behang(P, pose, L, an, quer(P, L.C.pat, 1.25, 0.1)); lid(P, pose, L, an, L.C.hackle.o, 0.15); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
