// WAS DIE DATEI TUT: Zeichnet fünf Hühnerrassen der Gruppe H (AT3 Schritt HU4e, HUEHNER_FAHRPLAN.md): Bankivahuhn, Sonnerathuhn, Gabelschwanzhuhn, Islandhuhn, Fayoumi.
// Meldet sich beim Baukasten in zeichner.js an, lädt erst, wenn eine dieser Rassen zu sehen ist. Der Malhilfen-Teil oben ist in gruppe-h, -q und -r gleich (jede Datei lädt allein).
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || (typeof module !== 'undefined' && module.exports ? require('./zeichner.js') : null); if (!B) return;
var h = B.hilfe, K = h.kapsel, E = h.ellipse, TON = {};
function T(hex) { return TON[hex] || (TON[hex] = h.tone(hex)); }
// Versetzte Federreihen auf einer gedrehten Ellipse: f(x, y, Nummer, u, v)
function reihen(cx, cy, rx, ry, rot, nx, ny, f) {
  var c = Math.cos(rot), s = Math.sin(rot), r, i, u, v;
  for (r = 0; r < ny; r++) for (i = 0; i < nx; i++) {
    v = -0.8 + 1.6 * (r + 0.5) / ny; u = -1 + 2 * (i + 0.25 + (r & 1) * 0.5) / nx; if (u * u + v * v > 0.74) continue;
    f(cx + u * rx * c - v * ry * s, cy + u * rx * s + v * ry * c, r * 31 + i, u, v);
  }
}
// Halsbehang: Federreihen vom Kopf zur Schulter, Gesicht und Kehllappen bleiben frei. f(x, y, Nummer, Richtung zur Schulter, Lage 0 oben … 1 unten)
function halsreihen(L, pose, an, nx, ny, f) {
  var H = L.H, g = L.ks, A = L.A, F = L.F, fl = Math.min(1.4, Math.max(0, pose.hackle || 0)), hl = A.hackleLen * (F.feder === 'hart' ? 0.88 : 1), d = F.hals.dick, S = an === 'seite', yaw = L.yaw || 0;
  var ax = Math.atan2(L.basis.y - H.y, L.basis.x - H.x), rx = (S ? 3.9 + fl * 1.3 : 5.4 + fl * 1.6) * Math.sqrt(hl) * d, ry = S ? 6.1 * hl * Math.max(0.75, F.hals.l) : 6.6 * hl * Math.max(0.8, (1 + F.hals.l) / 2);
  var wx = H.x + (S ? 2 * g : yaw * 2 * g), wy = H.y + 3.9 * g, wr = 2.7 * g * Math.sqrt(F.lappenGross);
  reihen(L.hals.x, L.hals.y, rx, ry, S ? ax - Math.PI / 2 : 0, nx, ny, function (x, y, n, u, v) {
    if (Math.hypot(x - H.x, y - H.y) < (S ? 3.9 : 4.5) * g || F.lappen && Math.hypot(x - wx, y - wy) < wr) return;
    f(x, y, n, S ? ax : Math.PI / 2 + u * 0.35, (v + 1) / 2);
  });
}
// Lage des nahen Flügels in der Seitenansicht (wie in zeichner.js)
function fluegel(L, pose) {
  var F = L.F, q = Math.sqrt(F.rumpf.l * F.rumpf.h), w = Math.min(1.3, Math.max(0, pose.wing || 0)), e = 1 - Math.min(1, w), ne = F.rumpf.neigung, th = w * 0.85 + Math.sin(pose.flap || 0) * 0.4 * w + F.haltung * e, a = th + L.lean * (1 - Math.min(1, w) * 0.35 * (ne ? 1 : 0));
  var c = Math.cos(a), s = Math.sin(a), ox = -4.6 * q, oy = 2.4 * q;
  return { x: L.schulter.x - 1.2 + ox * c - oy * s, y: L.schulter.y - 0.8 + ox * s + oy * c, rx: (7.6 + w * 2.4) * q, ry: (4.3 + w * 1.4) * q * (F.feder === 'hart' ? 0.94 : 1), rot: L.lean - 0.12 + th * 0.6 + F.haltung * 0.4 * e };
}
function feder(P, x, y, w, l, r, f) { K(P, x, y, x + Math.cos(w) * l, y + Math.sin(w) * l, r, r * 0.35, f); }
// Schmale Lanzettfedern des Behangs in wechselnden Tönen
function lanzen(P, L, pose, an, nx, ny, l, toene) { halsreihen(L, pose, an, nx, ny, function (x, y, n, w, t) { var c = toene[Math.min(toene.length - 1, Math.floor(t * toene.length))]; feder(P, x, y, w + (n % 3 - 1) * 0.08, l, 0.55, n & 1 ? c.l : c.d); }); }
// Sattelbehang: lange Federn fallen vom Rücken über Flügelende und Flanke (nur Seite, Ebene fluegel)
function sattel(P, L, n, l, a, b) { for (var i = 0; i < n; i++) { var p = L.V(-3.4 - i * 5.2 / n, -20.3 + i * 1.4 / n); feder(P, p.x, p.y, L.lean + 2.25 - i * 0.07, l * (i & 1 ? 0.8 : 1), 0.8, i & 1 ? a : b); } }
// Einzelkamm nach Maß. o: n Zacken, h Höhe, b Breite, dick, spitz, fahne (Kammfahne hinten), kippt (hinterste Zacken fallen um)
function kamm(P, L, pose, an, o) {
  var H = L.H, g = L.ks, C = L.C.comb, cs = L.A.combSize, i, n = o.n, x, z, hoch, b = o.b || 1, d = o.dick || 1, sp = o.spitz || 0.45, schlaff = L.A.combType === 'floppy', wipp = (pose.stepN || 0) * 0.12 + (pose.lean || 0) * -0.8, yaw = L.yaw || 0;
  // Zacken: unten breit, oben spitz, vorn leicht nach vorn, hinten nach hinten gefächert, dazwischen Lücken
  var S = an === 'seite', cw = 0.32 + Math.abs(yaw) * 0.85, br = S ? 5.2 * b : 4.4 * cw * b, r = Math.min(1.25, br / (n - 1) * 0.5) * d, ri = yaw < 0 ? -1 : 1, mx = H.x + (S ? -0.1 : yaw * 0.5) * g, y0 = H.y - (S ? 3 : 3.4) * g, bl = Math.min(1.5, o.h * 0.24) * g;
  E(P, mx, y0 - bl * 0.4, (br / 2 + 0.6) * g, 1.1 * g + bl * 0.5, 0, C.b);
  if (S && o.fahne) K(P, H.x - 2 * g, H.y - 2.9 * g, H.x - (3.4 + o.fahne) * g, H.y - 2.3 * g, 1.2 * g, 0.45 * g, C.d);
  for (i = n - 1; i >= 0; i--) {
    z = i / (n - 1); x = mx + (0.5 - z) * br * g * ri; hoch = o.h * cs * (0.55 + 0.45 * Math.sin(Math.PI * (0.12 + z * 0.8))) * g;
    if (schlaff || o.kippt && i >= n - o.kippt) { var ky = y0 - (0.4 + o.h * 0.4) * g; K(P, x, y0, x - 1.4 * g, ky, r * g, 0.9 * r * g, C.b); K(P, x - 1.4 * g, ky, x - (3 + wipp) * g, ky + 3 * g, 0.9 * r * g, sp * g, i & 1 ? C.d : C.b); }
    else K(P, x, y0 - bl * 0.6, x + ((0.45 - z) * (S ? 2.6 : 1.6) * b * ri - wipp * 0.4) * g, y0 - hoch, r * g, Math.min(sp, r * 0.5) * g, i & 1 ? C.b : C.l);
  }
  K(P, mx - (br / 2 - 0.4) * g, y0 + 0.5 * g, mx + (br / 2 - 0.4) * g, y0 + 0.6 * g, 0.35 * g, 0.35 * g, C.d);
}
// Sichelfedern des Baukastens nachgehen und an jeder Spitze malen (nur Formen sichel und steil, Seite)
function spitzen(P, R, L, f) {
  var s = L.F.schwanz, A = L.A, n = A.tailFeathers + (s.n || 0), sl = s.l * B.mass(R).schwanz, t = A.tailLen, st = s.form === 'steil', la = 0.6 + 0.4 * t, W = L.lean - L.F.rumpf.neigung * 0.65, i, j;
  for (i = n - 1; i >= 0; i--) {
    var a = (st ? -1.5 + W * 0.6 - i * 0.09 : -1.98 + W + i * 0.17) + s.winkel, l = st ? (14 + 1.3 * i) * la * sl : (11 + 1.6 * i) * t * sl, x = L.schwanz.x, y = L.schwanz.y + i * 0.5;
    if (A.scruffy && h.hash3(i, 7, A.markSeed) < A.scruffy) l *= 0.55;
    for (j = 0; j < 7; j++) { x += Math.cos(a) * l / 7; y += Math.sin(a) * l / 7; a += st ? -0.075 : -0.21; }
    f(x, y, i, a);
  }
}

/* ---------- Bankivahuhn: die Stammform, Feuerbehang in Lanzetten, weißer Bürzelfleck, lange Sporen ---------- */
B.melde('redjungle', {
  form: { rumpf: { l: 1, h: 0.76, breite: 0.86, neigung: 0.06 }, hals: { l: 1.12, dick: 0.92 }, kopf: 0.92, bein: { l: 1.12, dick: 0.86 }, sporn: { l: 1.9 }, kamm: 'pea', kammGross: 0.3, lappenGross: 0.85, ohr: { farbe: '#f0e6dc', gross: 0.6 }, schwanz: { form: 'fasan', l: 0.95, n: 1, winkel: 0.12 }, feder: 'hart' },
  farben: { body: '#1b1a1e', breast: '#17181d', hackle: '#e2761a', saddle: '#d9541a', wing: '#8c2015', bar: '#1f5560', tail: '#12241f', sheen: '#1f7a55', beak: '#5c5048', leg: '#6b737c', comb: '#d3221f', iris: '#d8641c' },
  ebenen: {
    hinten: function (P, R, pose, L) { var p = L.V(-7.6, -14.4), q = L.V(-6.8, -12.6), w = L.lean; E(P, p.x, p.y, 3.4, 2.6, 0.3 + w, T('#f0ece2').b); feder(P, p.x, p.y, 2.75 + w, 4, 1.4, T('#f0ece2').l); feder(P, q.x, q.y, 2.5 + w, 3.8, 1.2, T('#f0ece2').d); },
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, 9, 7.5, T('#f08a22').b, T('#b8331a').b); },
    kopf: function (P, R, pose, L, an) { lanzen(P, L, pose, an, 5, 6, 4.2, [T('#c23c16'), T('#e8791c'), T('#f3a32c'), T('#f8c648')]); kamm(P, L, pose, an, { n: 5, h: 3.1, b: 0.95, dick: 0.8, spitz: 0.35, fahne: 0.4 }); }
  }
});

/* ---------- Sonnerathuhn: grau gestrichelt, gelbe Lackplättchen am Hals, violettschwarze Sicheln, rote Beine ---------- */
function strichel(P, L, an, hell, dunkel) {
  var v = an === 'vorn', q = Math.sqrt(L.F.rumpf.l * L.F.rumpf.h), b = L.breite, w = v ? Math.PI / 2 : L.lean + 2.5;
  var f = function (x, y) { feder(P, x, y, w, 2.3, 0.62, dunkel); feder(P, x, y, w, 1.9, 0.27, hell); };
  if (!v) reihen(L.rumpf.x - 1, L.rumpf.y + 1, 9 * q, 5.8 * q, L.lean, 6, 4, f);
  reihen(L.brust.x, L.brust.y, (v ? 6.8 * b : 5.2 * q), (v ? 7 : 5.4) * q, L.lean, v ? 5 : 4, 5, f);
}
B.melde('greyjungle', {
  form: { rumpf: { l: 1.04, h: 0.78, breite: 0.86, neigung: -0.08 }, hals: { l: 1.18, dick: 0.95 }, kopf: 0.92, bein: { l: 1.12, dick: 0.86 }, sporn: { l: 1.5 }, kamm: 'pea', kammGross: 0.3, lappenGross: 0.95, schwanz: { form: 'sichel', l: 1.45, winkel: -0.22, n: 1 }, feder: 'hart' },
  farben: { body: '#8d9098', breast: '#7e828b', hackle: '#2b272d', saddle: '#74777f', wing: '#7f7a78', bar: '#b0531f', tail: '#1a1722', sheen: '#4b3a78', beak: '#c08a4a', leg: '#cf5340', comb: '#cf2a2a', iris: '#d8772a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { strichel(P, L, an, T('#d9dbe0').l, T('#4a4c55').b); },
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, 7, 6.5, T('#e0a43a').b, T('#5a5c66').b); },
    kopf: function (P, R, pose, L, an) {
      halsreihen(L, pose, an, 5, 7, function (x, y, n, w, t) { var c = T(t > 0.72 ? '#e8892a' : t < 0.3 ? '#f4efe0' : '#f2c531'); E(P, x, y, 0.95, 0.6, w, c.d); E(P, x - 0.15, y - 0.15, 0.62, 0.36, w, c.l); });
      kamm(P, L, pose, an, { n: 7, h: 2, b: 1.05, dick: 0.6, spitz: 0.4 });
    }
  }
});

/* ---------- Gabelschwanzhuhn: Schuppenhals wie ein Fisch, glatter zweifarbiger Kamm, ein bunter Kehllappen, goldene Lanzetten ---------- */
B.melde('greenjungle', {
  form: { rumpf: { l: 1.06, h: 0.74, breite: 0.84, neigung: 0.1 }, hals: { l: 1.02, dick: 0.9 }, kopf: 0.95, bein: { l: 0.98, dick: 0.86 }, sporn: { l: 1.3 }, kamm: 'smooth', kammGross: 1, lappen: 1, lappenGross: 1.15, schwanz: { form: 'fasan', l: 1.1, winkel: -0.1, n: 1 }, feder: 'hart' },
  farben: { body: '#1b2421', breast: '#17201e', hackle: '#1c6b48', saddle: '#1f5a40', wing: '#c56a18', bar: '#e39a2a', tail: '#10251f', sheen: '#1f8a6a', beak: '#6a5f58', leg: '#dcb8a4', comb: '#4aa3a8', face: '#d2607a', iris: '#e0b23a' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) {
      if (an !== 'seite') return; var w = fluegel(L, pose);
      reihen(w.x + 0.8, w.y - 0.6, w.rx * 0.95, w.ry * 0.8, w.rot, 6, 4, function (x, y, n) { feder(P, x, y, w.rot + 2.75, 3.6, 0.55, n & 1 ? T('#f2b53a').b : T('#8a3612').b); }); sattel(P, L, 7, 6.5, T('#2aa57a').b, T('#c9a02c').b);
    },
    kopf: function (P, R, pose, L, an) {
      halsreihen(L, pose, an, 5, 8, function (x, y, n, w, t) { E(P, x, y, 1.2, 1.05, 0, T('#0f3328').b); E(P, x, y - 0.25, 0.85, 0.65, 0, T(t > 0.65 ? '#c8a838' : n % 3 ? '#27a06c' : '#2c7fae').b); });
      var H = L.H, g = L.ks, cs = L.A.combSize, r = Math.sqrt(cs), v = an === 'vorn', yaw = L.yaw || 0, y = H.y + (v ? -4.4 : -4) * g - cs * g * 0.7;
      E(P, H.x + (v ? yaw * 0.5 : -0.5) * g, y, (v ? 0.7 + 1.6 * (0.32 + Math.abs(yaw) * 0.85) : 3) * r * g, 1.9 * cs * g, -0.12, T('#c2336e').b); E(P, H.x + (v ? yaw * 0.5 : -0.8) * g, y - 0.6 * cs * g, (v ? 0.8 : 1.9) * r * g, 0.8 * cs * g, -0.12, T('#e0568a').l);
      var bx = H.x + (v ? yaw * 2 : 1.9) * g, by = H.y + (v ? 4.6 : 4.2) * g, s = (pose.stepN || 0) * 0.1; // Kehllappen: oben rot, Mitte gelb, Rand blau
      E(P, bx - s, by + 0.5 * g, 1.7 * g, 2.5 * g, 0.1, T('#3d6fc4').b); E(P, bx - s * 0.7, by - 0.1 * g, 1.4 * g, 1.7 * g, 0.1, T('#ecc53a').b); E(P, bx, by - 0.8 * g, 1.3 * g, 1.2 * g, 0.1, T('#d13a48').b);
    }
  }
});

/* ---------- Islandhuhn: Winterkleid, kleine Haube, kurze Beine, jeder anders gescheckt ---------- */
var FLECK = ['#2b2626', '#8a4a24', '#f2ece0', '#5b5f68', '#d49a4a'];
function schecken(P, L, cx, cy, rx, ry, rot, n, z) {
  var sd = L.A.markSeed % 9973, i, c = Math.cos(rot), s = Math.sin(rot);
  for (i = 0; i < n; i++) {
    var a = h.hash3(i, z, sd) * 6.283, d = Math.sqrt(h.hash3(i, z + 1, sd)) * 0.62, u = Math.cos(a) * d * rx, v = Math.sin(a) * d * ry, r = (0.16 + 0.16 * h.hash3(i, z + 2, sd)) * rx, t = T(FLECK[Math.floor(h.hash3(i, z + 3, sd) * 5) % 5]), x = cx + u * c - v * s, y = cy + u * s + v * c;
    E(P, x, y, r, r * 0.75, rot + a, t.b); E(P, x + r * 0.55, y + r * 0.3, r * 0.6, r * 0.5, 0, t.d); E(P, x - r * 0.4, y - r * 0.25, r * 0.45, r * 0.3, 0, t.l);
  }
}
B.melde('icelandic', {
  form: { rumpf: { l: 1.04, h: 1.12, breite: 1.12, brust: 1.1 }, hals: { l: 0.92, dick: 1.2 }, bein: { l: 0.62, dick: 0.95, abstand: 1.1 }, kamm: 'pea', kammGross: 0.3, haube: { form: 'klein', gross: 1.25 }, ohr: { farbe: '#efe6cf', gross: 0.75 }, schwanz: { form: 'sichel', l: 1.05 }, feder: 'weich' },
  farben: [
    { body: '#efe8da', hackle: '#d98f3a', wing: '#e2d6c0', bar: '#7a4a2a', tail: '#26282c', sheen: '#3c5a54', breast: '#f3ede0', haube: '#c97f30', beak: '#c9a25a', leg: '#8b9486', comb: '#cc2c2c' },
    { body: '#3a3436', hackle: '#e9dfc8', wing: '#4a4040', bar: '#d9c9a4', tail: '#1c1e22', sheen: '#35584f', breast: '#322c2f', haube: '#f0e8d6', beak: '#8a7a60', leg: '#6f7a80', comb: '#cc2c2c' },
    { body: '#a5622f', hackle: '#f0dfb4', wing: '#8f4f26', bar: '#efe6d4', tail: '#efe8da', sheen: '#d9c9aa', breast: '#b36f3a', haube: '#f0dfb4', beak: '#c9a25a', leg: '#c8b04e', comb: '#c8282c' },
    { body: '#7d858f', hackle: '#caa35a', wing: '#6e7680', bar: '#e9e4d8', tail: '#4b525c', sheen: '#66707c', breast: '#8d959e', haube: '#b98d42', beak: '#7a7468', leg: '#7c868c', comb: '#cc2c2c' }
  ],
  ebenen: {
    rumpf: function (P, R, pose, L, an) { var v = an === 'vorn', b = L.breite; schecken(P, L, L.rumpf.x, L.rumpf.y, v ? 8.8 * b : 9.5, v ? 8.6 : 7, L.lean, 5, 20); schecken(P, L, L.brust.x, L.brust.y, v ? 6 * b : 5.4, v ? 6.6 : 5.6, L.lean, 3, 40); },
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') { var w = fluegel(L, pose); schecken(P, L, w.x + 1, w.y, w.rx * 0.8, w.ry, w.rot, 3, 60); } },
    kopf: function (P, R, pose, L, an) {
      halsreihen(L, pose, an, 4, 5, function (x, y, n, w) { feder(P, x, y, w, 2.6, 0.85, n % 3 ? L.C.hackle.l : L.C.hackle.d); });
      if (an === 'seite') { var H = L.H, g = L.ks, i, wi = (pose.stepN || 0) * 0.05 + (pose.lean || 0) * 0.3; for (i = 0; i < 5; i++) feder(P, H.x - 1.6 * g, H.y - 1.8 * g, 3.05 + i * 0.27 + wi, (4.6 - Math.abs(i - 2) * 0.5) * g, 1.15 * g, i & 1 ? L.C.haube.d : L.C.haube.l); } // Schopf hinter dem Kamm
      kamm(P, L, pose, an, { n: 5, h: 3, b: 0.95, dick: 0.95, spitz: 0.6 });
    }
  }
});

/* ---------- Fayoumi: läuft wie ein Rennvogel, Brust vorn, Schwanz senkrecht, dunkle Augen, Silberhals über Bänderung ---------- */
B.melde('fayoumi', {
  form: { rumpf: { l: 0.92, h: 0.84, neigung: -0.3, brust: 1.2, breite: 0.92 }, hals: { l: 1.22, dick: 0.9, winkel: -0.12 }, kopf: 0.95, bein: { l: 1.12, dick: 0.86 }, sporn: { l: 1.2 }, kamm: 'pea', kammGross: 0.3, lappenGross: 0.8, ohr: { farbe: '#e8dccb', gross: 0.7 }, schwanz: { form: 'steil', l: 1.02, winkel: -0.1 }, feder: 'hart', muster: 'pencilled' },
  farben: { body: '#dedbd0', pattern: '#1f2026', breast: '#d2cfc4', hackle: '#f1eee4', saddle: '#eceadf', wing: '#d3d0c5', bar: '#2a2c33', tail: '#17191e', sheen: '#2a4f49', beak: '#4a4246', leg: '#59636e', comb: '#c4242a', face: '#8e2f3c', iris: '#2a1712' },
  ebenen: {
    hinten: function (P, R, pose, L, an) { if (an === 'seite') spitzen(P, R, L, function (x, y, i) { E(P, x, y, 1, 0.7, 0, T('#d8d5c8').b); }); },
    kopf: function (P, R, pose, L, an) {
      lanzen(P, L, pose, an, 5, 6, 3, [T('#f6f4ec'), T('#dedace'), T('#c4c1b8')]); kamm(P, L, pose, an, { n: 6, h: 2.7, b: 0.95, dick: 0.75, spitz: 0.4, fahne: 0.5 });
      if (pose.blink || pose.dead) return; var H = L.H, g = L.ks; // großes dunkles Auge mit Lidstrich
      if (an === 'seite') { K(P, H.x - 0.2 * g, H.y - 0.2 * g, H.x - 2.2 * g, H.y + 0.6 * g, 0.4 * g, 0.2 * g, T('#2a1418').b); E(P, H.x + 1.5 * g, H.y - 0.7 * g, 1.35 * g, 1.2 * g, 0, T('#1c0f0e').b); P.dot(H.x + 1.1 * g, H.y - 1.1 * g, T('#f4f0e6').b, 0.3); }
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
