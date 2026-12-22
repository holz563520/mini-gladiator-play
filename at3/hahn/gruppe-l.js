// WAS DIE DATEI TUT: Zeichnung der Hahnenrassen Gruppe L, Langkräher (AT3 Schritt HU4b): Denizli, Tomaru, Koeyoshi, Bergischer Kräher, Drenica. Baukasten und Ebenen siehe zeichner.js.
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

// Denizli: Schwanenhals, Augen wie mit Kohle umrandet, schwarz und silber gemischt
B.melde('denizli', {
  form: { rumpf: { l: 1.02, h: 0.92, neigung: -0.24, brust: 1.05 }, hals: { l: 1.62, dick: 0.86 }, bein: { l: 1.2, dick: 1 }, kamm: 'single', kammGross: 1.25, lappenGross: 1.2, ohr: { farbe: '#efe6dc', gross: 0.8 }, schwanz: { l: 1.05, winkel: -0.15, n: 1 }, muster: 'columbian' },
  farben: { body: '#23242a', hackle: '#dedbd0', saddle: '#d5d1c5', wing: '#8e8d8c', bar: '#24262c', tail: '#17191e', sheen: '#2d5a50', breast: '#24252b', pattern: '#24252b', beak: '#4c4a4c', comb: '#d2282c', leg: '#4e5964', iris: '#c8702a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // silberne Säume auf schwarzer Brust
      var i, a, s = an === 'seite', T = L.C.saddle; for (i = 0; i < 9; i++) { a = s ? L.V(3 + (i % 3) * 2.3 + (i / 3 | 0) * 0.5, -17.4 + (i / 3 | 0) * 2.7) : L.V(-4.4 + (i % 3) * 4 + ((i / 3 | 0) & 1) * 1.4, -19 + (i / 3 | 0) * 3.4); K(P, a.x, a.y, a.x + 0.5, a.y + 1.2, 0.5, 0.22, T.b); }
    },
    kopf: function (P, R, pose, L, an) {
      var S = ton('#17141a'), i, E, g = L.ks, zu = pose.blink || pose.dead, D = Object.assign({}, L.C, { brow: L.C.white });
      if (an === 'seite') { E = xy(L, 1.5, -0.7); O(P, E.x, E.y, 1.9 * g, 1.75 * g, 0, S.b); strich(P, L, 0.6, -0.8, -2.4, -1.7, 0.6, 0.2, S.b); strich(P, L, 1.4, 0.4, 0.8, 2, 0.4, 0.2, S.b); h.auge(P, zu ? D : L.C, L.A, E, pose, 1, g); }
      else for (i = -1; i <= 1; i += 2) { if (i * L.yaw < -0.6) continue; E = xy(L, i * 2.15 * (1 - Math.abs(L.yaw) * 0.25) + L.yaw * 0.9, -0.5); O(P, E.x, E.y, 1.8 * g, 1.7 * g, 0, S.b); K(P, E.x, E.y - 0.4 * g, E.x + i * 2 * g, E.y - 1.3 * g, 0.55 * g, 0.2 * g, S.b); h.auge(P, zu ? D : L.C, L.A, E, pose, -i, g); }
    }
  }
});

// Tomaru: lang und hochbeinig, Käferglanz in Grün und Violett, Kamm wie ein Beilblatt
B.melde('tomaru', {
  form: { rumpf: { l: 1.3, h: 0.98, neigung: -0.14, brust: 1.05 }, hals: { l: 1.22, dick: 1.02 }, bein: { l: 1.42, dick: 1.12 }, kamm: 'single', kammGross: 1.5, lappenGross: 1.35, schwanz: { l: 1.25, winkel: -0.32, n: 3 } },
  farben: { body: '#1a2422', hackle: '#1f5a42', saddle: '#1f6a4a', wing: '#1c2a28', bar: '#4a2c66', tail: '#12201c', sheen: '#28835c', breast: '#18201f', beak: '#3a383c', comb: '#c8242c', face: '#a3222e', leg: '#3e464c', iris: '#5a2a1a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { var i, a, b, T = ton('#3aa06e'); for (i = 0; i < 5; i++) { if (an === 'seite') { a = L.V(-9 + i * 1.8, -18); b = L.V(-10.4 + i * 1.8, -13.6 - (i & 1) * 0.8); } else { a = L.V(-5 + i * 2.5 + L.yaw, -20 + Math.abs(i - 2)); b = { x: a.x, y: a.y + 1.6 }; } K(P, a.x, a.y, b.x, b.y, 0.6, 0.25, i & 1 ? T.b : L.C.saddle.b); } },
    fluegel: function (P, R, pose, L, an) { fluegel(L, pose, an, function (p) { var i, a, b, G = ton('#2f9164'), V = ton('#6a3f92'); for (i = 0; i < 4; i++) { a = p(0.45 - i * 0.3, -0.5 + (i & 1) * 0.12); b = p(0.18 - i * 0.3, -0.28 + (i & 1) * 0.12); K(P, a.x, a.y, b.x, b.y, 0.75, 0.45, i & 1 ? G.l : G.b); } a = p(0.3, 0.2); b = p(-0.5, 0.26); K(P, a.x, a.y, b.x, b.y, 0.4, 0.3, V.l); }); },
    kopf: function (P, R, pose, L, an) { // glattes Kammblatt über den Zacken
      var T = L.C.comb; behang(P, L, an, L.C.hackle, ton('#36a070'), 8, an === 'seite' ? 6.8 : 7, 0.5);
      if (an === 'seite') { oval(P, L, -0.4, -4, 4.1, 1.9, 0.12, voll(T)); strich(P, L, -3, -4.6, -6.4, -4.4, 1.5, 0.35, T.d); for (var i = 0; i < 5; i++) strich(P, L, 2.4 - i * 1.4, -4.8 - (i ? 0.5 : 0), 2 - i * 1.55, -6.3 - (i === 2 ? 0.7 : i === 1 || i === 3 ? 0.4 : -0.3), 0.8, 0.3, i & 1 ? T.b : T.l); }
      else { oval(P, L, L.yaw * 0.4, -5, 1.7 + Math.abs(L.yaw), 3.1, 0, voll(T)); strich(P, L, L.yaw * 0.4, -7.4, L.yaw * 0.6, -4, 0.35, 0.3, T.l); }
    }
  }
});

// Koeyoshi: Kämpferstatur in Silberweiß, schwerer Kopf, lange Wamme, die beim Krähen schwillt
B.melde('koeyoshi', {
  form: { rumpf: { l: 1.08, h: 1.12, neigung: -0.52, brust: 1.2, breite: 1.16 }, hals: { l: 1.35, dick: 1.18 }, kopf: 1.22, bein: { l: 1.42, dick: 1.4, abstand: 1.2 }, kamm: 'pea', kammGross: 1.1, lappen: 0, braue: 0.75, schwanz: { form: 'fasan', l: 0.8, winkel: 0.18 }, feder: 'hart' },
  farben: { body: '#e6e2d6', hackle: '#f2eee2', saddle: '#efe9da', wing: '#ddd8ca', bar: '#1c1e24', tail: '#17191f', sheen: '#39434a', breast: '#1b1c21', beak: '#dcb858', comb: '#c4262a', face: '#c43438', leg: '#dfba48', iris: '#f0c860' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // schwarze Brust läuft in Tropfen auf den weißen Bauch
      var i, a, T = L.C.breast, s = an === 'seite'; for (i = 0; i < 6; i++) { a = s ? L.V(1.6 - (i % 3) * 1.8, -10.8 - (i > 2 ? 2.2 : 0) + (i % 3) * 0.5) : L.V((i < 3 ? -6.6 : 6.6) + (i % 3 === 1 ? 0.7 : 0), -17 + (i % 3) * 3.2); K(P, a.x, a.y, a.x - (s ? 0.9 : 0), a.y + 0.9, 0.55, 0.3, T.b); }
    },
    kopf: function (P, R, pose, L, an) {
      var T = L.C.comb, o = h.clamp(pose.beakOpen || 0, 0, 1) * ((pose.lean || 0) < 0 ? 1 : 0.2), w = wipp(pose), s = an === 'seite'; behang(P, L, an, L.C.hackle, ton('#b9b8b4'), 9, s ? 7.8 : 8, 0.5);
      if (s) { strich(P, L, 1.9, 2.3, 1.2 - w * 0.7, 6 + o * 0.8, 1.3 + o * 0.5, 1.5 + o * 1.1, voll(T)); strich(P, L, 1.4, 3.2, 0.7 - w * 0.6, 6.2, 0.25, 0.2, T.o); strich(P, L, -1.4, 1.2, 1, 2.4, 0.8, 0.8, L.C.face.b); }
      else { strich(P, L, L.yaw * 1.6, 3.5, L.yaw * 1.4 + w * 0.6, 6.6 + o * 0.8, 1.25 + o * 0.5, 1.6 + o * 1.2, voll(T)); strich(P, L, L.yaw * 1.6, 4.2, L.yaw * 1.4 + w * 0.6, 7, 0.25, 0.2, T.o); }
    }
  }
});

// Bergischer Kräher: gewölbter Rücken, goldene Dobbelung auf Schwarz, Kamm weht nach hinten
B.melde('bergcrower', {
  form: { rumpf: { l: 1.08, h: 1.02, neigung: 0.04, brust: 1 }, hals: { l: 1.42, dick: 0.92 }, bein: { l: 1.12, dick: 0.95 }, kamm: 'single', kammGross: 1.05, lappenGross: 1.3, ohr: { farbe: '#f3efe4', gross: 1 }, schwanz: { l: 1.02, winkel: -0.38, n: 1 }, muster: 'laced' },
  farben: { body: '#201d1e', hackle: '#a8641e', saddle: '#9a5a1c', wing: '#221e1e', bar: '#2c2a2c', tail: '#15181a', sheen: '#24523f', breast: '#211d1d', pattern: '#d0902e', beak: '#4a4246', comb: '#d2282c', leg: '#66788a', iris: '#d8602a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { if (an !== 'seite') return; var a = L.V(-2.6, -18.6), q = L.F.rumpf; O(P, a.x, a.y, 7.4 * q.l, 5.6 * q.h, L.lean - 0.12, h.fuell(L.C.body, { muster: 'laced', pt: L.C.pat, rx: 7.4, ry: 5.6, s: P.s, seed: 3 })); for (var i = 0; i < 6; i++) { a = L.V(-10 + i * 1.6, -19.4 - Math.sin(i * 0.5) * 1.6); var b = L.V(-11.4 + i * 1.6, -14.8); K(P, a.x, a.y, b.x, b.y, 0.8, 0.3, i & 1 ? L.C.saddle.d : L.C.saddle.l); } },
    kopf: function (P, R, pose, L, an) {
      var T = L.C.comb, w = wipp(pose), i; behang(P, L, an, L.C.hackle, ton('#e2ac44'), 9, an === 'seite' ? 7 : 7.4, 0.5);
      if (an === 'seite') for (i = 0; i < 3; i++) strich(P, L, -1.4 - i * 0.5, -3.9 + i * 0.6, -5.2 - (i === 1 ? 0.8 : 0) - w * 0.3, -5.4 + i * 1.7 + w, 1.15, 0.45, i & 1 ? T.d : T.b);
      else { i = L.yaw >= 0 ? -1 : 1; strich(P, L, L.yaw * 0.3, -4.6, i * 2.6, -5.8 + w * 0.5, 1.2, 0.5, T.d); }
    }
  }
});

// Drenica: ganz schwarz, zerzauster Schopf hinter einem V aus zwei Hörnern, Stoppelbart
B.melde('drenica', {
  form: { rumpf: { l: 0.98, h: 0.84, neigung: -0.2, brust: 0.95, breite: 0.9 }, hals: { l: 1.28, dick: 0.82 }, bein: { l: 1.2, dick: 0.85 }, kamm: 'horn', kammGross: 1.25, lappenGross: 0.75, haube: { form: 'klein', gross: 1.15 }, bart: 0.45, schwanz: { form: 'steil', l: 1.05, winkel: 0.02 } },
  farben: { body: '#1c1c22', hackle: '#24242c', wing: '#20212a', bar: '#2a2c38', tail: '#131419', sheen: '#30344a', breast: '#1a1a20', haube: '#2a2a34', bart: '#3a3a48', beak: '#2e2c32', comb: '#c4262c', face: '#b02a30', leg: '#3c4048', iris: '#e06a28' },
  ebenen: {
    kopf: function (P, R, pose, L, an) {
      var T = L.C.haube, w = wipp(pose), i, d, l, s = an === 'seite', n; // jede Strähne in eine andere Richtung
      if (s) for (i = 0; i < 6; i++) { d = 2.75 + i * 0.3 + (i & 1 ? 0.16 : -0.1) + w * 0.3; l = 4.2 + (i * 7 % 3); strich(P, L, -1.5, -1.9, -1.5 + Math.cos(d) * l, -1.9 + Math.sin(d) * l, 0.85, 0.22, i & 1 ? T.l : T.b); }
      else for (i = 0; i < 6; i++) { n = i < 3 ? -1 : 1; d = -Math.PI / 2 + n * (0.62 + (i % 3) * 0.36) + w * 0.15; l = 3.4 + (i * 5 % 3) * 0.8; strich(P, L, n * 1.9, -2.2, n * 1.9 + Math.cos(d) * l, -2.2 + Math.sin(d) * l, 0.85, 0.22, i & 1 ? T.l : T.b); }
      if (!s) for (i = -1; i <= 1; i += 2) strich(P, L, L.yaw + i * 0.5, -3.2, L.yaw + i * 2.7, -7.8, 0.95, 0.35, i * L.yaw >= 0 ? L.C.comb.l : L.C.comb.b); // das V
      for (i = 0; i < 3; i++) strich(P, L, s ? 0.2 + i * 0.8 : L.yaw + (i - 1) * 1.1, s ? 3.6 : 4.4, (s ? i * 0.9 - 0.2 : L.yaw + (i - 1) * 1.5) - w * 0.4, 5.6 + (i & 1) * 0.6, 0.6, 0.2, i & 1 ? T.b : T.l);
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
