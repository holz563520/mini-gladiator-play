// WAS DIE DATEI TUT: Zeichnung der Hahnenrassen Gruppe K, Kämpfer der Ferne (AT3 Schritt HU4b): Malgache, Pama, Pelung, American Game, Satsumadori. Baukasten und Ebenen siehe zeichner.js.
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || require('./zeichner.js'), h = B.hilfe, K = h.kapsel, O = h.ellipse, TM = {};
function ton(c) { return TM[c] || (TM[c] = h.tone(c)); }
function xy(L, x, y) { return { x: L.H.x + x * L.ks, y: L.H.y + y * L.ks }; }
function wipp(pose) { return h.clamp((pose.stepN || 0) * 0.16 - (pose.lean || 0) * 0.9 + (pose.beakOpen || 0) * 0.35 + Math.sin(pose.flap || 0) * 0.25, -0.9, 0.9); }
function strich(P, L, x, y, x2, y2, r, r2, c) { var a = xy(L, x, y), b = xy(L, x2, y2); K(P, a.x, a.y, b.x, b.y, r * L.ks, r2 * L.ks, c); }
function oval(P, L, x, y, rx, ry, rot, c) { var a = xy(L, x, y); O(P, a.x, a.y, rx * L.ks, ry * L.ks, rot, c); }
function voll(T) { return h.fuell(T, { edge: false }); }
// Punkte am nahen Flügel (u, v von -1 bis 1, u = -1 Schwingenspitze; vorn beide Flügel), macht jede Flügelhaltung des Zeichners mit
function fluegel(L, pose, an, f) {
  var F = L.F, w = h.clamp(pose.wing || 0, 0, 1.3), fl = Math.sin(pose.flap || 0) * 0.4 * w, S = L.schulter, r = F.rumpf, zu = 1 - Math.min(1, w), q, mal = function (cx, cy, rx, ry, rot, s) { var c = Math.cos(rot), n = Math.sin(rot); f(function (u, v) { return { x: cx + u * rx * c - v * ry * n, y: cy + u * rx * n + v * ry * c }; }, s); };
  if (an === 'seite') {
    q = Math.sqrt(r.l * r.h); var th = w * 0.85 + fl + F.haltung * zu, a = th + L.lean * (1 - Math.min(1, w) * 0.35 * (r.neigung ? 1 : 0)), c = Math.cos(a), s = Math.sin(a);
    mal(S.x - 4.6 * q * c - 2.4 * q * s, S.y - 4.6 * q * s + 2.4 * q * c, (7.6 + w * 2.4) * q, (4.3 + w * 1.4) * q * (F.feder === 'hart' ? 0.94 : 1), L.lean - 0.12 + th * 0.6 + F.haltung * 0.4 * zu, 1); return;
  }
  var y0 = L.V(0, -15).y, v = L.V(0, -14).y - y0, b = L.breite; q = Math.sqrt(b * v);
  [-1, 1].forEach(function (s) { // u = -1 bleibt die Spitze
    if (w <= 0.3) { mal(s * 8.2 * b + L.yaw * 0.8, Math.min(y0 + 1.4 * v, 0.4 - 6.4 * v), 6.4 * v, 2.5 * Math.sqrt(b), -Math.PI / 2 - s * 0.12, s); return; }
    var p = -s * (w * 1.85 + fl), l = (7.2 + w * 3.2) * q, dx = -Math.sin(p), dy = Math.cos(p); mal(s * 6.4 * b + L.yaw + dx * l * 0.78 + s * 2.2 * (1 - w * 0.6), y0 - 4.9 * v + dy * l * 0.78, l, (3.6 + w * 0.6) * q, p + s * 0.1 - Math.PI / 2, s);
  });
}
// Spitze Halsfedern über Schulter und Rücken: T und T2 im Wechsel, n Federn, l Länge
function behang(P, L, an, T, T2, n, l, breit) {
  var i, t, d = L.F.hals.dick, M = L.hals, A = L.basis, dx, dy, z;
  if (an === 'seite') { dx = A.x - L.H.x; dy = A.y - L.H.y; } else { dx = 0; dy = 1; }
  z = Math.hypot(dx, dy) || 1; dx /= z; dy /= z;
  for (i = 0; i < n; i++) { t = (i + 0.5) / n * 2 - 1; var a = Math.atan2(dy, dx) - t * (breit || 0.55) * (an === 'seite' ? 1 : 1.2), w = t * (an === 'seite' ? 2.9 : 4.4) * d, x = M.x + dy * w + dx * 1.6, y = M.y - dx * w + dy * 1.6, m = l * (1 - t * t * 0.3); K(P, x, y, x + Math.cos(a) * m, y + Math.sin(a) * m, 1.05 * Math.sqrt(d), 0.35, i & 1 ? T2.b : T.b); if (i & 1) K(P, x, y, x + Math.cos(a) * m * 0.6, y + Math.sin(a) * m * 0.6, 0.35, 0.2, T2.l); }
}
// Einzelne lange Schwanzfedern am Schwanzansatz, dir Bogenmaß im Bild, bg Krümmung je Teil
function sichel(P, L, T, dir, l, bg, r, dy) { var x = L.schwanz.x, y = L.schwanz.y + (dy || 0), i, a = dir, nx, ny; for (i = 0; i < 7; i++) { nx = x + Math.cos(a) * l / 7; ny = y + Math.sin(a) * l / 7; K(P, x, y, nx, ny, r * (1 - i * 0.09), r * (0.91 - i * 0.09), i < 4 ? T.b : T.l); x = nx; y = ny; a += bg; } }

// Madagaskar: Hals und Kropf nackt und rot bis auf die Brust, breite Schultern, Stummelschwanz
B.melde('malgache', {
  form: { rumpf: { l: 1, h: 1, neigung: -0.38, brust: 1.2, breite: 1.22 }, hals: { l: 1.3, dick: 0.95, nackt: 1 }, haut: '#cf3426', bein: { l: 1.25, dick: 1.2, abstand: 1.2 }, kamm: 'pea', kammGross: 0.75, lappenGross: 0.4, braue: 0.7, schwanz: { l: 0.55, winkel: 0.1 }, feder: 'hart' },
  farben: { body: '#a5461d', hackle: '#c4622a', wing: '#94391a', bar: '#4a2016', tail: '#2a1c1c', sheen: '#5a3a2c', breast: '#b0501f', beak: '#d0a860', comb: '#d02c26', face: '#cf3426', leg: '#d8ac48', iris: '#f0a030' },
  ebenen: {
    kopf: function (P, R, pose, L, an) {
      var H = L.C.haut, s = an === 'seite', a = s ? L.V(6.4, -20) : { x: L.basis.x, y: L.basis.y + 1 }, b = s ? L.V(7.6, -14.6) : L.V(L.yaw * 1.6, -15.2), i, t, w = s ? 2.2 : 3;
      K(P, a.x, a.y, b.x, b.y, w, w * 1.5, function (u, d) { return d > 0.9 && u > 0.2 ? H.o : d > 0.66 ? H.d : u > 0.6 && d < 0.3 ? H.l : H.b; }); // Kropf
      for (i = 0; i < 2; i++) { t = 0.15 + i * 0.35; K(P, h.lerp(a.x, b.x, t) - w * 0.5, h.lerp(a.y, b.y, t) + 0.3, h.lerp(a.x, b.x, t) + w * 0.4, h.lerp(a.y, b.y, t), 0.24, 0.18, H.o); }
      for (i = 0; i < 4; i++) { t = i / 3 - 0.5; a = s ? L.V(4.2 + i * 0.7, -16 + i * 1.7) : { x: b.x + t * 9, y: b.y + 4.2 - Math.abs(t) * 3.4 }; K(P, a.x, a.y, a.x + (s ? 0.9 : 0), a.y + 1.3, 0.8, 0.35, i & 1 ? L.C.breast.d : L.C.breast.l); } // Federkante um die Haut
    }
  }
});

// Pama: weißer Pfeil mit langem flachem schwarzem Schwanz
B.melde('pama', {
  form: { rumpf: { l: 1.12, h: 0.7, neigung: 0.02, brust: 0.9, breite: 0.8 }, hals: { l: 1, dick: 0.8, winkel: 0.14 }, kopf: 0.92, bein: { l: 1.08, dick: 0.75 }, kamm: 'single', kammGross: 0.75, lappenGross: 0.7, ohr: { farbe: '#f4f0e4', gross: 0.75 }, schwanz: { form: 'fasan', l: 1.05, winkel: 0.02 }, feder: 'hart' },
  farben: { body: '#ece8dc', hackle: '#f4eed8', saddle: '#efe6c8', wing: '#e6e1d4', bar: '#cfc9ba', tail: '#15171c', sheen: '#2a4a52', breast: '#f0ece2', beak: '#8a8a80', comb: '#d2282c', leg: '#76828c', iris: '#e8842a' },
  ebenen: {
    hinten: function (P, R, pose, L, an) { // schwarze Deckfedern mit weißem Saum
      var i, a = L.schwanz, n = L.yaw >= 0 ? -1 : 1, W = L.C.saddle; for (i = 0; i < 3; i++) { var d = an === 'seite' ? L.lean - 2.75 - i * 0.24 : -1.57 + n * (0.5 + i * 0.35), l = 7 - i; K(P, a.x, a.y, a.x + Math.cos(d) * l, a.y + Math.sin(d) * l, 1.5, 0.95, W.d); K(P, a.x, a.y, a.x + Math.cos(d) * (l - 0.5), a.y + Math.sin(d) * (l - 0.5), 1, 0.5, L.C.tail.b); }
    },
    fluegel: function (P, R, pose, L, an) { fluegel(L, pose, an, function (p) { for (var i = 0; i < 3; i++) { var a = p(-0.98, 0.25 - i * 0.28), b = p(-0.35 - i * 0.08, 0.62 - i * 0.24); K(P, a.x, a.y, b.x, b.y, 0.55, 0.3, L.C.tail[i & 1 ? 'l' : 'b']); } }); },
    kopf: function (P, R, pose, L, an) { behang(P, L, an, L.C.hackle, ton('#e0c98a'), 7, an === 'seite' ? 5.6 : 6, 0.45); if (an === 'seite') strich(P, L, -0.2, -0.7, -2.6, -0.5, 0.3, 0.2, L.C.tail.b); }
  }
});

// Pelung: Sänger mit Rohr von einem Hals, umgeklapptem Riesenkamm und Kehlsack, der beim Krähen anschwillt
B.melde('pelung', {
  form: { rumpf: { l: 1.12, h: 1.12, neigung: -0.24, brust: 1.1, breite: 1.12 }, hals: { l: 1.5, dick: 1.32 }, kopf: 1.08, bein: { l: 1.25, dick: 1.4, abstand: 1.15 }, kamm: 'single', kammGross: 1.15, lappenGross: 1.7, schwanz: { l: 0.95, winkel: -0.35, n: 1 }, muster: 'saddle' },
  farben: { body: '#1e1f26', hackle: '#23242c', saddle: '#c65a1e', wing: '#22242c', bar: '#2c5148', tail: '#14161b', sheen: '#2c6250', breast: '#1a1b21', beak: '#5c5248', comb: '#d42a2a', leg: '#5c6670', iris: '#e87a26' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { if (an !== 'seite') return; for (var i = 0; i < 6; i++) { var a = L.V(-9 + i * 1.7, -18.6), b = L.V(-10.6 + i * 1.7, -13.4 - (i & 1)); K(P, a.x, a.y, b.x, b.y, 0.95, 0.35, i & 1 ? L.C.saddle.l : L.C.saddle.b); } },
    kopf: function (P, R, pose, L, an) {
      var T = L.C.comb, w = wipp(pose), i, s = an === 'seite', o = h.clamp(pose.beakOpen || 0, 0, 1) * (pose.lean < 0 ? 1 : 0.2), n = L.yaw >= 0 ? 1 : -1;
      if (!s) { oval(P, L, L.yaw * 0.6, -4.4, 2.2, 1.9, 0, voll(T)); for (i = 0; i < 4; i++) strich(P, L, L.yaw * 0.5 + n * (0.6 + i * 0.5), -5.2 + i * 0.5, n * (4.5 + w * 0.4 + (i & 1) * 0.5), -4.6 + i * 1.5, 1, 0.55, i & 1 ? T.d : T.b); if (o) { oval(P, L, L.yaw * 0.9, 8.2, 2.6 + o, 1.7 + o, 0, voll(ton('#8e2a34'))); strich(P, L, L.yaw * 0.9 - 1.6, 8, L.yaw * 0.9 + 1.6, 8, 0.25, 0.25, T.o); } return; }
      if (o) oval(P, L, 0.6, 5, 2.2 + o * 1.2, 1.8 + o, 0.2, voll(L.C.face));
      for (i = 3; i >= 0; i--) { var x = 2.6 - i * 1.5, y = -6.4 + i * 0.5, q = x - 4 - i * 0.35 - w * 0.5, e = -3.4 + i * 1.15 + w; strich(P, L, x, -3, x - 1.2, y, 1.05, 0.95, T.o); strich(P, L, x - 1.2, y, q, e, 1.15, 0.6, T.o); strich(P, L, x, -3, x - 1.2, y, 0.8, 0.75, T.b); strich(P, L, x - 1.2, y, q + 0.2, e - 0.3, 0.8, 0.35, i & 1 ? T.b : T.l); } // jede Zacke steigt, knickt um und hängt nach hinten
      oval(P, L, 0, -3.2, 3.4, 1.1, -0.05, T.b);
      h.auge(P, L.C, L.A, xy(L, 1.5, -0.7), pose, 1, L.ks);
    }
  }
});

// Amerikaner: Lehrbuch-Kampfhahn, messingrot, Sichelschwanz hoch wie ein Springbrunnen, weißer Flaum am Ansatz
B.melde('americangame', {
  form: { rumpf: { l: 1, h: 0.92, neigung: -0.3, brust: 1.1, breite: 1 }, hals: { l: 1.12, dick: 0.95 }, bein: { l: 1.12, dick: 0.95 }, sporn: { zahl: 1, l: 1.35 }, kamm: 'single', kammGross: 0.95, lappenGross: 0.85, schwanz: { l: 1.35, winkel: 0.08, n: 1 }, feder: 'hart' },
  farben: { body: '#5c2414', hackle: '#dca032', saddle: '#d08a28', wing: '#9a3516', bar: '#1f4a4a', tail: '#13181c', sheen: '#1f6a50', breast: '#241a18', beak: '#cda868', comb: '#d4282a', leg: '#e0d2a0', iris: '#e8682a' },
  ebenen: {
    hinten: function (P, R, pose, L, an) { // weißer Flaum am Schwanzansatz, zwei höchste Sicheln
      var a = L.schwanz, i, n = L.yaw >= 0 ? -1 : 1, W = ton('#eee9da'), w = wipp(pose) * 0.2;
      if (an === 'seite') { sichel(P, L, L.C.sheen, L.lean - 1.42 + w, 22, -0.3, 1.05, -0.3); for (i = 0; i < 4; i++) { var d = L.lean - 2 - i * 0.42; K(P, a.x, a.y + 0.6, a.x + Math.cos(d) * 4.8, a.y + 0.6 + Math.sin(d) * 4.4, 1.3, 0.6, i & 1 ? W.d : W.b); } }
      else { sichel(P, L, L.C.sheen, -1.57 + n * 0.12, 22, n * 0.27, 1.05, -0.3); O(P, a.x + n, a.y - 1, 2.6, 2.2, 0, W.b); }
    },
    fluegel: function (P, R, pose, L, an) { fluegel(L, pose, an, function (p) { var i, a, b, T = ton('#c4742c'); for (i = 0; i < 3; i++) { a = p(-0.9 + i * 0.06, 0.42 - i * 0.22); b = p(-0.32 - i * 0.12, 0.56 - i * 0.12); K(P, a.x, a.y, b.x, b.y, 0.7, 0.5, i & 1 ? T.d : T.b); } }); },
    kopf: function (P, R, pose, L, an) { behang(P, L, an, L.C.hackle, ton('#a8481a'), 9, an === 'seite' ? 7.6 : 7.8, 0.5); }
  }
});

// Satsumadori: Silberkragen und Radschwanz, beide gehen im Zorn auf
B.melde('satsuma', {
  form: { rumpf: { l: 1.02, h: 0.98, neigung: -0.34, brust: 1.2, breite: 1.1 }, hals: { l: 1.15, dick: 1.05 }, bein: { l: 1.18, dick: 1.2, abstand: 1.15 }, sporn: { zahl: 1, l: 1.6 }, kamm: 'pea', kammGross: 0.95, lappenGross: 0.45, braue: 0.4, schwanz: { form: 'faecher', l: 1.2, winkel: 0.5, n: 1 }, feder: 'hart' },
  farben: { body: '#23242a', hackle: '#ece8dc', saddle: '#e4dfd0', wing: '#d9d4c6', bar: '#1f3a44', tail: '#14161b', sheen: '#25463f', breast: '#191a1f', beak: '#d2b066', comb: '#cc262a', leg: '#dcb648', iris: '#f0b030' },
  ebenen: {
    hinten: function (P, R, pose, L, an) { // im Zorn steht das Rad: weiße Spitzen
      var z = h.clamp((pose.hackle || 0) * 0.9, 0, 1), a = L.schwanz, i, d, l, n = 9, s = an === 'seite', W = L.C.hackle, T = L.C.tail;
      for (i = 0; i < n; i++) { d = s ? L.lean * 0.6 - 1.95 + (i - 4) * (0.12 + 0.14 * z) : -Math.PI / 2 + (i - 4) * (0.13 + 0.17 * z); l = (s ? 12 : 13) + (s ? 3.4 : 6) * z - Math.abs(i - 4) * 0.35; var x = (s ? a.x : L.rumpf.x) + Math.cos(d) * l, y = a.y + Math.sin(d) * l; K(P, s ? a.x : L.rumpf.x, a.y, x, y, 1, 1.55, i & 1 ? T.b : L.C.sheen.b); K(P, x, y, x + Math.cos(d) * 1.1, y + Math.sin(d) * 1.1, 1.1, 0.75, W.b); }
    },
    fluegel: function (P, R, pose, L, an) { // Kragen hinter dem Kopf
      var z = h.clamp(pose.hackle || 0, 0, 1.2), i, d, M = L.hals || { x: h.lerp(L.basis.x, L.H.x, 0.45) - 0.9, y: h.lerp(L.basis.y, L.H.y, 0.45) + 0.6 }, n = 11, l; if (z < 0.12) return;
      for (i = 0; i < n; i++) { d = an === 'seite' ? 1.2 + i * 0.36 : i / n * 6.283 + 0.28; l = (4.6 + 4.6 * z) * (an === 'seite' ? 1 : 1.15); K(P, M.x, M.y, M.x + Math.cos(d) * l, M.y + Math.sin(d) * l * 0.95, 1.7, 0.5, i & 1 ? L.C.hackle.d : L.C.hackle.b); }
    },
    kopf: function (P, R, pose, L, an) { behang(P, L, an, L.C.hackle, ton('#2a2b32'), 9, an === 'seite' ? 6.6 : 7, 0.62); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
