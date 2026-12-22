// WAS DIE DATEI TUT: Rassen der Gruppe U „Niederländer“ (AT3 Schritt HU4f, HUEHNER_FAHRPLAN.md): Barnevelder, Welsummer, Breda, Brabanter, Owlbeard. Meldet sich bei zeichner.js an.
(function (root) {
'use strict';
var Z = root.AT3HAHNBILD || (typeof require === 'function' ? require('./zeichner.js') : null); if (!Z) return;
var h = Z.hilfe, K = h.kapsel, E = h.ellipse, PI = Math.PI;
function kragen(P, L, pose, an, T, n, lang, breit, dick) { // Behangfedern unter dem Hals hervor
  var i, a, l, st = 1 + 0.18 * h.clamp(pose.hackle || 0, 0, 1.4), B = L.basis, w = an === 'vorn' ? PI / 2 : Math.atan2(B.y - L.H.y, B.x - L.H.x) + 0.22 * h.clamp(1 - (pose.lean || 0) * 2.5, 0, 2.2), x = an === 'vorn' ? L.hals.x : B.x - Math.cos(w) * 2, y = an === 'vorn' ? L.hals.y + 1 : B.y - Math.sin(w) * 2;
  for (i = 0; i < n; i++) { a = w + (i / (n - 1) - 0.5) * breit; l = lang * st * (1 - 0.12 * (i & 1)); K(P, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, dick, 0.4, i & 1 ? T.b : T.d); }
}
// Doppelt gesäumte Federn: Reihen wie Dachziegel, außen ein schwarzer Bogen, innen ein zweiter. 0 = Grund bleibt stehen
function doppelt(T, rx, ry, s) {
  var z = Math.max(3.5, 5 / s), w = z * 1.2;
  return function (u, v) { var Y = v * ry + 40, X = u * rx + 40, r = Math.floor(Y / z), fy = Y / z - r, fx = (X / w + (r & 1) * 0.5) % 1 - 0.5, q = fx * fx * 3.2 + fy * fy; return u * u + v * v < 0.93 && (q > 0.76 || (q > 0.2 && q < 0.36)) ? (v > 0.42 ? T.o : T.b) : 0; };
}
// Dieselbe doppelte Säumung auf dem Flügel, Lage wie „fluegel“ in zeichner.js (vorn nur ausgebreitet)
function saumfluegel(P, L, pose, an, T) {
  var w = h.clamp(pose.wing || 0, 0, 1.3), fl = pose.flap || 0, ru = L.F.rumpf, q, rx, ry, s;
  var innen = function () { var f = doppelt(T, rx, ry, P.s); return function (u, v) { return u < -0.6 ? 0 : f(u, v); }; };
  if (an === 'vorn') {
    if (w <= 0.3) return; var v = L.V(0, -14).y - L.V(0, -15).y, b = L.breite, len; q = Math.sqrt(b * v); len = (7.2 + w * 3.2) * q; rx = (3.6 + w * 0.6) * q * 0.92; ry = len * 0.92;
    for (s = -1; s <= 1; s += 2) { var phi = -s * (w * 1.85 + Math.sin(fl) * 0.4 * w), dx = -Math.sin(phi), dy = Math.cos(phi), f = doppelt(T, rx, ry, P.s); E(P, s * 6.4 * b + L.yaw + dx * len * 0.78 + s * 2.2 * (1 - w * 0.6), L.schulter.y + dy * len * 0.78, rx, ry, phi + s * 0.1, function (u, z) { return z > 0.6 ? 0 : f(u, z); }); } return;
  }
  q = Math.sqrt(ru.l * ru.h); var th = w * 0.85 + Math.sin(fl) * 0.4 * w, a = th + L.lean * (1 - Math.min(1, w) * 0.35), c = Math.cos(a), n = Math.sin(a); rx = (7.6 + w * 2.4) * q * 0.95; ry = (4.3 + w * 1.4) * q * 0.95;
  E(P, L.schulter.x + (-4.6 * c - 2.4 * n) * q, L.schulter.y + (-4.6 * n + 2.4 * c) * q, rx, ry, L.lean - 0.12 + th * 0.6, innen());
}
function wedel(pose) { return h.clamp(-(pose.lean || 0) * 1.6 - (pose.bob || 0) * 1.2, -1.2, 1.2); } // Kopffedern hinken der Bewegung nach

Z.melde('barnevelder', {
  form: { rumpf: { l: 1.06, h: 1.12, neigung: -0.08, breite: 1.14, brust: 1.14 }, hals: { l: 1, dick: 1.12 }, bein: { l: 0.88, dick: 1.2 }, kamm: 'single', kammGross: 0.9, ohr: { farbe: '#c22c2c', gross: 0.8 }, schwanz: { form: 'steil', l: 0.82, winkel: -0.18, n: 1 }, muster: 'solid' },
  farben: { body: '#8a4520', breast: '#944b22', wing: '#7f3d1b', bar: '#6a3116', saddle: '#7a2f18', hackle: '#2a211d', tail: '#17191d', sheen: '#2b6a54', pattern: '#181412', beak: '#c9a04c', leg: '#dcae3a', comb: '#c8282a', iris: '#cf6a1c' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) {
      var T = L.C.pat, ru = L.F.rumpf, B = L.rumpf, rx, ry; if (an === 'vorn') { rx = 9.4 * ru.breite; ry = 8.8 * (L.V(0, -14).y - L.V(0, -15).y); E(P, B.x, B.y, rx, ry, 0, doppelt(T, rx, ry, P.s)); return; }
      rx = 9.8 * ru.l; ry = 7 * ru.h; E(P, B.x, B.y, rx, ry, L.lean - 0.18, doppelt(T, rx, ry, P.s));
      var S = L.schwanz, i; for (i = 0; i < 4; i++) K(P, S.x + 2.2, S.y - 0.6, S.x - 1.4 - i * 0.5, S.y - 4.4 + i * 1.5, 1.7, 0.7, i & 1 ? L.C.sheen.d : L.C.tail.b); // Bürzel steigt zum Schwanz an: hohler Rücken
    },
    fluegel: function (P, R, pose, L, an) {
      saumfluegel(P, L, pose, an, L.C.pat); kragen(P, L, pose, an, L.C.hackle, 7, an === 'vorn' ? 9.2 : 8.4, 1.8, 1.5);
    }
  }
});

Z.melde('welsummer', {
  form: { rumpf: { l: 1.04, h: 1.02, neigung: -0.26, brust: 1.08 }, hals: { l: 1.08, dick: 1.06 }, bein: { l: 1, dick: 1.08 }, kamm: 'single', kammGross: 1.5, lappenGross: 1.45, ohr: { farbe: '#cc3430', gross: 0.9 }, schwanz: { l: 1.15, winkel: 0.12, n: 2 }, muster: 'solid' },
  farben: { body: '#7c2d16', breast: '#2a1c18', wing: '#94391a', bar: '#1f4a44', saddle: '#d2752a', hackle: '#e2973a', tail: '#15181c', sheen: '#2a7058', pattern: '#a8451e', beak: '#dcb04a', leg: '#e2b43a', comb: '#dc2424', iris: '#d2641a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // rostrote Tupfen auf schwarzer Brust
      var T = L.C.pat, B = L.brust, i, n = an === 'vorn' ? 16 : 11; for (i = 0; i < n; i++) { var a = i * 2.4, r = Math.sqrt((i + 0.5) / n) * 4.9; E(P, B.x + Math.cos(a) * r * (an === 'vorn' ? 1.15 : 1), B.y + Math.sin(a) * r * 1.1, 0.8, 0.55, 0.3, i & 1 ? T.l : T.b); }
    },
    fluegel: function (P, R, pose, L, an) { // goldener Behang mit feuerroten Spitzen, goldene Sattelfedern hängen über den Flügel
      kragen(P, L, pose, an, L.C.saddle, an === 'vorn' ? 9 : 8, an === 'vorn' ? 10 : 9.4, 1.9, 1.5); if (an === 'vorn' || (pose.wing || 0) > 0.6) return;
      var i, V = L.V, T = L.C.hackle; for (i = 0; i < 5; i++) { var a = V(-5.2 - i * 0.9, -19.6 + i * 0.3), b = V(-6.4 - i * 0.95, -14.4 + i * 0.5); K(P, a.x, a.y, b.x, b.y, 0.9, 0.35, i & 1 ? T.b : T.d); }
    }
  }
});

Z.melde('breda', {
  form: { rumpf: { l: 1, h: 1, neigung: -0.2, breite: 1.02 }, hals: { l: 1.16, dick: 0.98 }, bein: { l: 1.05, dick: 1.05, federn: 0.55 }, kamm: 'smooth', kammGross: 0.32, lappenGross: 1.15, ohr: { farbe: '#f2eee4', gross: 0.8 }, haube: { form: 'klein', gross: 0.75 }, schwanz: { l: 1, winkel: -0.05 }, muster: 'laced' },
  farben: { body: '#7d8a9b', breast: '#8793a3', wing: '#74818f', bar: '#5f6b7a', saddle: '#4a5462', hackle: '#465060', haube: '#465060', tail: '#55606e', sheen: '#6f7c8c', fuss: '#7d8a9b', pattern: '#46505e', beak: '#3c4046', leg: '#55616e', comb: '#c4262c', iris: '#c0481c' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { // Geierfersen: steife Federn vom Schenkel schräg nach hinten unten
      var T = L.C.fuss, i, p = L.huefte, s; if (an === 'vorn') { for (s = -1; s <= 1; s += 2) for (i = 0; i < 3; i++) K(P, s * 3.7 + L.yaw * 0.5, p.y + 1.6, s * (5.8 + i * 0.7) + L.yaw * 0.5, p.y + 7.4 - i * 1.7, 1.1, 0.35, i & 1 ? T.d : T.b); return; }
      if ((pose.kick || 0) > 0.4) return; for (i = 0; i < 4; i++) K(P, p.x - 0.6, p.y + 1.8, p.x - 5 - i * 0.7, Math.min(-0.4, p.y + 7.6 - i * 1.5), 1.35, 0.35, i & 1 ? T.d : T.b);
    },
    kopf: function (P, R, pose, L, an) { // statt Kamm eine rote Mulde, dazu der schwere Krähenschnabel
      var g = L.ks, H = L.H, C = L.C.comb, B = L.C.beak, of = h.clamp(pose.beakOpen || 0, 0, 1);
      if (an === 'vorn') { var x = H.x + L.yaw * 0.9, bx = H.x + L.yaw * 2 * g, by = H.y + 0.9 * g; E(P, x, H.y - 3.2 * g, 2.3 * g, 1.3 * g, 0, C.b); E(P, x, H.y - 3.1 * g, 1.4 * g, 0.7 * g, 0, C.o); K(P, bx, by - 1.5 * g, bx + L.yaw * 0.9 * g, by + 1 * g, 1.6 * g, 1 * g, B.b); K(P, bx + L.yaw * 0.9 * g, by + 1 * g, bx + L.yaw * 0.7 * g, by + 2.6 * g, 0.8 * g, 0.3 * g, B.d); return; }
      E(P, H.x + 0.7 * g, H.y - 3 * g, 2.6 * g, 1.2 * g, 0.12, C.b); E(P, H.x + 0.7 * g, H.y - 3.2 * g, 1.7 * g, 0.6 * g, 0.12, C.o); K(P, H.x + 2.2 * g, H.y - 2.3 * g, H.x + 3.1 * g, H.y - 1.9 * g, 0.55 * g, 0.4 * g, C.l);
      K(P, H.x + 3.1 * g, H.y - 0.7 * g, H.x + 5.4 * g, H.y - 0.3 * g, 1.35 * g, 1 * g, B.b); K(P, H.x + 5.4 * g, H.y - 0.3 * g, H.x + 6.7 * g, H.y + 1.4 * g, 0.95 * g, 0.3 * g, B.b); K(P, H.x + 3 * g, H.y + 0.5 * g, H.x + 5.6 * g, H.y + 0.6 * g, 0.28 * g, 0.24 * g, of > 0.05 ? L.C.mouth : B.o); K(P, H.x + 3.2 * g, H.y - 1.3 * g, H.x + 5 * g, H.y - 0.9 * g, 0.3 * g, 0.25 * g, B.l);
    }
  }
});

Z.melde('brabanter', {
  form: { rumpf: { l: 0.96, h: 0.92, neigung: -0.1, breite: 0.95 }, hals: { l: 1.08, dick: 0.95 }, bein: { l: 1.05, dick: 0.9 }, kamm: 'horn', kammGross: 0.7, lappen: 0, ohr: { farbe: '#f4f0e6', gross: 0.7 }, schwanz: { l: 1.05, winkel: 0.05 }, muster: 'spangled' },
  farben: { body: '#c07a26', breast: '#c98430', wing: '#b36e20', bar: '#a4621a', saddle: '#c97a22', hackle: '#cb842c', haube: '#cf8a30', tail: '#b06c20', sheen: '#6a4418', bart: '#211c19', pattern: '#1e1a18', beak: '#b39c74', leg: '#5c6874', comb: '#cc262a', iris: '#c0501c' },
  ebenen: { kopf: function (P, R, pose, L, an) { // schmaler Helmbusch mit schwarzen Spitzen, Bart in drei Teilen
    var g = L.ks, H = L.H, T = L.C.haube, S = L.C.pat, B = L.C.bart, i, s, w = wedel(pose), x, y, x2, y2;
    if (an === 'vorn') {
      for (i = 0; i < 5; i++) { s = i < 4 ? (i & 1 ? -1 : 1) * (i < 2 ? 1.5 : 0.7) : 0; x = H.x + s * 0.8 * g; y = H.y - 2.8 * g; x2 = H.x + (s * 1.25 + w * 0.3) * g; y2 = H.y - (i === 4 ? 11.4 : i < 2 ? 8.8 : 10.4) * g; K(P, x, y, x2, y2, 1.2 * g, 0.65 * g, i & 1 ? T.b : i === 4 ? T.l : T.d); K(P, x + (x2 - x) * 0.72, y + (y2 - y) * 0.72, x2, y2, 0.8 * g, 0.55 * g, S.b); }
      for (s = -1; s <= 1; s += 2) { h.saum(P, 'weich', H.x + s * 3.3 * g, H.y + 2.1 * g, 1.7 * g, 1.9 * g, 0, T, 5, 3 + s, s > 0 ? -1 : 2.1, s > 0 ? 1.6 : 4.2); E(P, H.x + s * 3.3 * g, H.y + 2.1 * g, 1.8 * g, 2 * g, 0, h.fuell(T, { edge: false })); }
      x = H.x + L.yaw * 1.6 * g; K(P, x, H.y + 3.6 * g, x, H.y + 7.4 * g, 1.8 * g, 0.7 * g, B.b); K(P, x - 0.5 * g, H.y + 4.2 * g, x - 0.4 * g, H.y + 6.4 * g, 0.35, 0.3, B.l); return;
    }
    for (i = 0; i < 6; i++) { x = H.x + (-2.4 + i * 0.62) * g; y = H.y - (2 + Math.min(i, 2) * 0.35) * g; x2 = H.x + (-5 + i * 1.12 + w) * g; y2 = H.y - (6.6 + [0, 1.7, 2.9, 3.6, 3.4, 2.4][i]) * g; K(P, x, y, x2, y2, 1.15 * g, 0.6 * g, i & 1 ? T.b : i > 3 ? T.l : T.d); K(P, x + (x2 - x) * 0.74, y + (y2 - y) * 0.74, x2, y2, 0.8 * g, 0.5 * g, S.b); }
    K(P, H.x + 1.9 * g, H.y + 2.9 * g, H.x + (2.3 + w * 0.2) * g, H.y + 7.4 * g, 2 * g, 0.7 * g, B.b); K(P, H.x + 1.6 * g, H.y + 3.4 * g, H.x + 1.9 * g, H.y + 5.4 * g, 0.35, 0.3, B.l);
    h.saum(P, 'weich', H.x - 1 * g, H.y + 2.3 * g, 2.1 * g, 1.9 * g, 0, T, 7, 3, 0.5, 4); E(P, H.x - 1 * g, H.y + 2.3 * g, 2.3 * g, 2 * g, 0.2, h.fuell(T, { edge: false })); K(P, H.x - 2.4 * g, H.y + 3.4 * g, H.x - 0.4 * g, H.y + 3.8 * g, 0.6 * g, 0.5 * g, S.b);
    var R0 = L.C.comb; K(P, H.x + 2 * g, H.y - 2.6 * g, H.x + 2.5 * g, H.y - 5.4 * g, 0.75 * g, 0.4 * g, R0.d); K(P, H.x + 2.8 * g, H.y - 2.3 * g, H.x + 4 * g, H.y - 4.9 * g, 0.85 * g, 0.4 * g, R0.b); // Hörner vor dem Busch
  } }
});

Z.melde('owlbeard', {
  form: { rumpf: { l: 0.96, h: 0.97 }, hals: { l: 0.86, dick: 1.12 }, bein: { l: 0.92, dick: 0.92 }, kopf: 1.14, kamm: 'horn', kammGross: 0.95, lappen: 0, schwanz: { l: 1, winkel: 0.08 }, muster: 'barred' },
  farben: { body: '#ece8dd', breast: '#efebe1', wing: '#e4e0d4', bar: '#cfcabd', saddle: '#f1eee5', hackle: '#f3f0e8', tail: '#dcd8cc', sheen: '#34353b', bart: '#efebe0', pattern: '#2b2c32', beak: '#5a5654', leg: '#66727f', comb: '#cc262a', iris: '#e07a1e' },
  ebenen: { kopf: function (P, R, pose, L, an) { // Eulengesicht: runder Schleier aus Bartfedern mit dunklem Rand, darauf das Auge
    var g = L.ks, H = L.H, T = L.C.bart, S = L.C.pat, i, a, q = 1 + 0.12 * h.clamp(pose.beakOpen || 0, 0, 1), F, s, x, y;
    if (an === 'vorn') {
      for (s = -1; s <= 1; s += 2) { x = H.x + s * 2.9 * g; y = H.y + 1.1 * g; for (i = 0; i < 8; i++) { a = PI / 2 - s * (i - 1.4) * 0.38; K(P, x, y, x + Math.cos(a) * 4 * q * g, y + Math.sin(a) * 4.3 * q * g, 1.2 * g, 0.75 * g, S.b); } }
      K(P, H.x + L.yaw, H.y + 3 * g, H.x + L.yaw, H.y + 5.6 * q * g, 2.4 * g, 1.7 * g, S.b);
      for (s = -1; s <= 1; s += 2) { x = H.x + (s * 2.4 + L.yaw * 0.5) * g; y = H.y + 0.6 * g; E(P, x, y, 3.3 * q * g, 3.5 * q * g, 0, T.b); for (i = 0; i < 6; i++) { a = PI / 2 - s * (i - 1) * 0.5; K(P, x + Math.cos(a) * 2 * g, y + Math.sin(a) * 2 * g, x + Math.cos(a) * 3.1 * g, y + Math.sin(a) * 3.2 * g, 0.28, 0.28, T.d); } }
      E(P, H.x + L.yaw, H.y + 3.4 * g, 2.4 * g, 2.1 * g, 0, T.l);
      for (s = -1; s <= 1; s += 2) { x = H.x + (s * 2.15 * (1 - Math.abs(L.yaw) * 0.25) + L.yaw * 0.9) * g; y = H.y - 0.5 * g; if ((s < 0 && L.yaw > 0.6) || (s > 0 && L.yaw < -0.6)) continue; E(P, x, y + 0.2, 1.75 * g, 1.7 * g, 0, L.C.face.b); h.auge(P, L.C, L.A, { x: x, y: y }, pose, -s, g * 1.2); }
      x = H.x + L.yaw * 2 * g; y = H.y + 0.9 * g; var of = h.clamp(pose.beakOpen || 0, 0, 1); if (of > 0.05) E(P, x + 0.2, y + 1.6 * g, 0.9 * g, (0.7 + of) * g, 0, L.C.mouth); K(P, x, y - 0.6 * g, x + L.yaw * 0.8 * g, y + 1.6 * g, 1 * g, 0.35 * g, L.C.beak.b); return;
    }
    x = H.x + 0.2 * g; y = H.y + 0.9 * g; for (i = 0; i < 11; i++) { a = 0.55 + i * 0.36; K(P, x, y, x + Math.cos(a) * 4.7 * q * g, y + Math.sin(a) * 4.8 * q * g, 1.25 * g, 0.75 * g, S.b); }
    E(P, x, y, 4 * q * g, 4 * q * g, 0, function (u, v) { return v > 0.55 ? T.d : u < 0.1 && v < 0 ? T.l : T.b; });
    for (i = 0; i < 8; i++) { a = 0.8 + i * 0.44; K(P, x + Math.cos(a) * 2.4 * g, y + Math.sin(a) * 2.4 * g, x + Math.cos(a) * 3.6 * g, y + Math.sin(a) * 3.6 * g, 0.28, 0.28, T.o); }
    E(P, H.x + 1.4 * g, H.y - 0.4 * g, 2 * g, 1.8 * g, 0, L.C.face.b); h.auge(P, L.C, L.A, { x: H.x + 1.5 * g, y: H.y - 0.7 * g }, pose, 1, g * 1.25);
    var X = function (d) { return H.x + d * g; }, Y = function (d) { return H.y + d * g; }, o2 = h.clamp(pose.beakOpen || 0, 0, 1); if (o2 > 0.05) { P.poly([[X(3), Y(0.4)], [X(5), Y(0.9 + o2 * 1.8)], [X(2.8), Y(1.7)]], L.C.mouth); P.poly([[X(2.8), Y(0.8)], [X(5.2), Y(1.2 + o2 * 2)], [X(2.6), Y(1.8)]], L.C.beak.d); }
    P.poly([[X(2.9), Y(-1.3)], [X(4.8), Y(-0.7)], [X(6.4), Y(0.9)], [X(5.3), Y(0.9)], [X(2.9), Y(0.8)]], L.C.beak.b);
  } }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
