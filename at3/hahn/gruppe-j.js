// WAS DIE DATEI TUT: Zeichnung der Hahnenrassen Gruppe J, Kämpfer Europas (AT3 Schritt HU4b): Bruges, Liège, Spanish Game, Kraienkoppe, North French. Baukasten und Ebenen siehe zeichner.js.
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

// Brügge: schieferblauer Klotz, schwarzviolette Gesichtsmaske, schwerer Kiefer, gespaltene Brust
B.melde('bruges', {
  form: { rumpf: { l: 1.1, h: 1.28, neigung: -0.16, brust: 1.35, breite: 1.32 }, hals: { l: 0.95, dick: 1.3 }, kopf: 1.12, bein: { l: 0.95, dick: 1.75, abstand: 1.4, schenkel: 1.15 }, kamm: 'pea', kammGross: 1.05, lappenGross: 0.65, braue: 0.9, schwanz: { l: 0.72, winkel: -0.25 }, feder: 'hart', sporn: { zahl: 1, l: 1.2 } },
  farben: { body: '#66788c', hackle: '#42505f', wing: '#5a6b7e', bar: '#33404e', tail: '#2a333e', sheen: '#4b5c70', breast: '#7587a0', beak: '#3c3a40', comb: '#7a2438', face: '#33202e', leg: '#4a5058', iris: '#d8662a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // dunkle Federsäume auf der Brust, Kiel in der Mitte
      var i, j, a, T = L.C.hackle, s = an === 'seite';
      for (j = 0; j < 3; j++) for (i = 0; i < 4 - (s ? j & 1 : 0); i++) { a = s ? L.V(3.2 + i * 2 + (j & 1), -17 + j * 3) : L.V(-4.2 + i * 2.8 + (j & 1 ? 1.2 : 0), -18 + j * 3.6); K(P, a.x - 0.95, a.y, a.x, a.y + 0.75, 0.3, 0.36, L.C.breast.d); K(P, a.x, a.y + 0.75, a.x + 0.95, a.y, 0.36, 0.3, L.C.breast.d); }
      if (!s) { a = L.V(1.4 * L.yaw, -12.5); K(P, a.x, a.y, a.x, L.V(0, -7.6).y, 0.5, 0.35, T.l); }
    },
    kopf: function (P, R, pose, L, an) {
      var T = L.C.face, i;
      if (an === 'seite') { oval(P, L, 0.2, 2.5, 2.7, 1.5, 0.25, voll(T)); strich(P, L, -1.6, 0.4, 0, 2.1, 0.5, 0.35, T.o); strich(P, L, -0.6, 2.9, 1.6, 3.2, 0.25, 0.2, T.l); oval(P, L, -1.9, 0.9, 0.7, 0.9, 0, L.C.comb.b); }
      else for (i = -1; i <= 1; i += 2) { oval(P, L, i * 2.9 + L.yaw * 0.6, 2, 1.5, 1.7, 0, voll(T)); strich(P, L, i * 2.4, 2.8, i * 3.4, 2.2, 0.25, 0.2, T.l); }
    }
  }
});

// Lüttich: Turm mit Goldmantel über dunkelblauem Leib, helles stechendes Auge unter schwerer Braue
B.melde('liege', {
  form: { rumpf: { l: 1.02, h: 1.05, neigung: -0.5, brust: 1.35, breite: 1.1 }, hals: { l: 1.7, dick: 1.08, winkel: 0.1 }, kopf: 1.05, bein: { l: 1.95, dick: 1.3, abstand: 1.2 }, kamm: 'pea', kammGross: 0.9, lappenGross: 0.5, braue: 1.15, schwanz: { l: 1, winkel: 0.42, n: 1 }, feder: 'hart' },
  farben: { body: '#26344e', hackle: '#d79a2c', saddle: '#c08426', wing: '#2c3d5c', bar: '#182238', tail: '#161c2a', sheen: '#345078', breast: '#2f4060', beak: '#4a4038', comb: '#8c2430', face: '#4a1f2a', leg: '#4c5664', iris: '#f4e9b0' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // Goldtropfen, die aus dem Hals auf die Brust laufen
      var i, a, T = L.C.hackle, s = an === 'seite'; for (i = 0; i < 6; i++) { a = s ? L.V(3.4 + (i % 3) * 2, -15 + (i / 3 | 0) * 2.6 + (i & 1)) : L.V(-4 + (i % 3) * 4 + (i > 2 ? 1 : 0), -17.5 + (i / 3 | 0) * 3.4); K(P, a.x, a.y, a.x - (s ? 0.4 : 0), a.y + 1.1, 0.45, 0.2, T.b); }
    },
    kopf: function (P, R, pose, L, an) {
      behang(P, L, an, L.C.hackle, ton('#7a4414'), 9, an === 'seite' ? 7.4 : 7.8, 0.45);
      if (an === 'seite') { strich(P, L, -0.9, -2.5, 3.2, -1.3, 0.75, 0.4, L.C.face.d); strich(P, L, 2.4, 1.7, 0.2, 2.6, 0.3, 0.25, L.C.face.o); }
      else for (var i = -1; i <= 1; i += 2) strich(P, L, i * 3.5 + L.yaw * 0.6, -2.6, i * 0.7 + L.yaw * 1.4, -1.3, 0.7, 0.45, L.C.face.d);
    }
  }
});

// Spanier: Flamme auf Nadelsporen, wenige weit offene Sicheln
B.melde('spanishgame', {
  form: { rumpf: { l: 1, h: 0.76, neigung: -0.22, brust: 0.95, breite: 0.84 }, hals: { l: 1.15, dick: 0.78 }, kopf: 0.92, bein: { l: 1.2, dick: 0.78 }, sporn: { zahl: 1, l: 2.1 }, kamm: 'single', kammGross: 0.62, lappenGross: 0.6, schwanz: { l: 1.05, winkel: -0.25 }, feder: 'hart' },
  farben: { body: '#b5301a', hackle: '#ea6a22', saddle: '#e2551c', wing: '#a32818', bar: '#5a1712', tail: '#3a1416', sheen: '#8c2418', breast: '#c23a1c', beak: '#e0b86a', comb: '#d2282a', leg: '#dcb858', iris: '#f08a28' },
  ebenen: {
    hinten: function (P, R, pose, L, an) { // offene Sicheln mit Luft dazwischen
      var T = L.C.sheen, G = ton('#c8401c'), w = wipp(pose) * 0.25, n = L.yaw >= 0 ? -1 : 1;
      if (an === 'seite') { var d = L.lean - 1.75 + w; sichel(P, L, G, d, 21, -0.27, 0.85, 0); sichel(P, L, T, d - 0.32, 20, -0.26, 0.8, 0.5); sichel(P, L, G, d - 0.66, 18, -0.24, 0.75, 1); }
      else { sichel(P, L, G, -1.45 + n * 0.3, 21, n * 0.24, 0.85, 0); sichel(P, L, T, -1.45 + n * 0.62, 18, n * 0.24, 0.8, 0.6); }
    },
    kopf: function (P, R, pose, L, an) { behang(P, L, an, ton('#f59a34'), L.C.hackle, 7, an === 'seite' ? 6.2 : 6.4, 0.5); }
  }
});

// Kraienköppe: kantiger Schädel, Silbermantel, langer voller Schwanz, weißes Flügeldreieck
B.melde('kraienkoppe', {
  form: { rumpf: { l: 1.2, h: 0.94, neigung: -0.08, brust: 1.05 }, hals: { l: 1.08, dick: 0.98 }, kopf: 1.06, bein: { l: 1.02, dick: 1.05 }, kamm: 'walnut', kammGross: 0.85, lappenGross: 0.45, braue: 0.35, schwanz: { l: 1.35, winkel: -0.3, n: 3 }, feder: 'normal' },
  farben: { body: '#26272d', hackle: '#ebe6d6', saddle: '#e2dccb', wing: '#8f8b86', bar: '#2b4668', tail: '#191c22', sheen: '#2f6056', breast: '#1f2025', beak: '#c8a662', comb: '#c4282c', leg: '#dab44a', iris: '#e87a26' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) {
      fluegel(L, pose, an, function (p) { var i, a, b, T = ton('#f2eee2'); for (i = 0; i < 3; i++) { a = p(-0.86 + i * 0.05, 0.5 - i * 0.24); b = p(-0.3 - i * 0.12, 0.5 - i * 0.12); K(P, a.x, a.y, b.x, b.y, 0.75, 0.55, i ? T.b : T.d); } });
    },
    kopf: function (P, R, pose, L, an) {
      behang(P, L, an, L.C.hackle, ton('#8d8c8c'), 8, an === 'seite' ? 7 : 7.2, 0.5);
      if (an === 'seite') { // Kante über dem Auge, gerade Kinnlade
        strich(P, L, -2.9, -2.1, -2.7, 1.9, 0.75, 0.7, L.C.head.d); strich(P, L, -0.4, 2.4, 2.6, 2, 0.6, 0.45, L.C.face.b); strich(P, L, -0.4, 3, 2.4, 2.6, 0.22, 0.2, L.C.face.o);
      } else for (var i = -1; i <= 1; i += 2) { strich(P, L, i * 3.55, -1.7, i * 3.45, 1.9, 0.55, 0.6, L.C.head[i === (L.yaw >= 0 ? 1 : -1) ? 'b' : 'd']); strich(P, L, i * 3.3, 2.8, i * 1.8 + L.yaw, 3.3, 0.5, 0.4, L.C.face.b); }
    }
  }
});

// Nordfranzose: Schrank mit nackter roter Kehle und breitem Fächerschwanz
B.melde('northfrench', {
  form: { rumpf: { l: 1.06, h: 1.12, neigung: -0.42, brust: 1.3, breite: 1.3 }, hals: { l: 1.12, dick: 1.2 }, kopf: 1.02, bein: { l: 1.2, dick: 1.45, abstand: 1.3 }, sporn: { zahl: 1, l: 1.3 }, kamm: 'pea', kammGross: 1.1, lappenGross: 0.4, braue: 0.6, schwanz: { form: 'faecher', l: 1.1, winkel: 0.35 }, feder: 'hart' },
  farben: { body: '#27221f', hackle: '#dba23a', saddle: '#c9702a', wing: '#8a3318', bar: '#20262e', tail: '#16191f', sheen: '#2c5a4c', breast: '#1c1a1b', beak: '#5a4c40', comb: '#cc2c2c', face: '#c23434', leg: '#59626c', iris: '#ea8a2a' },
  ebenen: {
    kopf: function (P, R, pose, L, an) {
      var H = ton('#c8362e'), A = L.basis, k = xy(L, an === 'seite' ? 1.3 : L.yaw * 1.5, an === 'seite' ? 2.6 : 5.2), s = an === 'seite', z = s ? h.lerp(k.x, A.x + 3.2, 0.72) : h.lerp(k.x, A.x, 0.7), y = h.lerp(k.y, A.y, 0.72), i, t;
      behang(P, L, an, L.C.hackle, ton('#8a4a18'), 8, s ? 7 : 7.4, 0.5);
      K(P, k.x, k.y, z, y, (s ? 1.9 : 2.5) * L.ks, s ? 1.1 : 2, voll(H)); // Kehle, faltig
      for (i = 0; i < 3; i++) { t = 0.3 + i * 0.28; K(P, h.lerp(k.x, z, t) - 0.9, h.lerp(k.y, y, t), h.lerp(k.x, z, t) + 0.9, h.lerp(k.y, y, t) + 0.3, 0.25, 0.2, H.o); }
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
