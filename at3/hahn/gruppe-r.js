// WAS DIE DATEI TUT: Zeichnet fünf Hühnerrassen der Gruppe R (AT3 Schritt HU4e, HUEHNER_FAHRPLAN.md): Valdarno, Polverara, Kastilier, Penedesenca, Utrerana.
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
function glanz(P, L, pose, an, hex, l) { // schillernde Federkanten auf Flügel und Brust, sonst ist Schwarz nur ein Loch
  var c = T(hex), v = an === 'vorn', q = Math.sqrt(L.F.rumpf.l * L.F.rumpf.h);
  if (v) return reihen(L.brust.x, L.brust.y, 6.6, 7, 0, 4, 5, function (x, y) { K(P, x - 0.8, y, x + 0.8, y, 0.32, 0.25, c.b); });
  var w = fluegel(L, pose); reihen(w.x + 0.6, w.y, w.rx, w.ry * 0.95, w.rot, 5, 4, function (x, y, n) { feder(P, x, y, w.rot + 3, l, 0.42, n % 3 ? c.b : c.l); });
}

/* ---------- Valdarno: lang und schlank, turmhoher Dornenkamm, rote Ohren im weißen Rahmen, blauer Glanz ---------- */
B.melde('valdarno', {
  form: { rumpf: { l: 1.2, h: 0.82, neigung: 0, breite: 0.9 }, hals: { l: 1.16, dick: 0.88 }, bein: { l: 1.12, dick: 0.85 }, kamm: 'pea', kammGross: 0.3, lappenGross: 1.35, schwanz: { form: 'sichel', l: 1.3, winkel: -0.05, n: 1 } },
  farben: { body: '#1c1e27', hackle: '#20263a', wing: '#1f222d', bar: '#28365a', tail: '#14161f', sheen: '#33508c', breast: '#181a22', beak: '#4a4648', leg: '#3f464e', comb: '#d9212a', iris: '#d0521e' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { glanz(P, L, pose, an, '#3a5aa0', 2.4); },
    kopf: function (P, R, pose, L, an) {
      halsreihen(L, pose, an, 4, 6, function (x, y, n, w) { feder(P, x, y, w, 2.8, 0.45, n & 1 ? T('#34508e').b : T('#141722').b); }); kamm(P, L, pose, an, { n: 5, h: 7.4, b: 1.15, dick: 0.95, spitz: 0.26, fahne: 0.9 });
      var H = L.H, g = L.ks, f = function (x) { E(P, x, H.y + 1.9 * g, 1.55 * g, 1.85 * g, 0, T('#f4f0e6').b); E(P, x, H.y + 1.8 * g, 0.9 * g, 1.15 * g, 0, T('#d0303a').b); };
      if (an === 'seite') f(H.x - 1.2 * g); else { f(H.x - 3.6 * g + (L.yaw || 0) * 0.3); f(H.x + 3.6 * g + (L.yaw || 0) * 0.3); }
    }
  }
});

/* ---------- Polverara: Sturmhaube nach vorn, Hörnerkamm, Bart, Stelzbeine; steht wie auf einem Ast ---------- */
B.melde('polverara', {
  form: { rumpf: { l: 0.98, h: 0.88, neigung: -0.42, brust: 1.05 }, hals: { l: 1.1, dick: 1 }, bein: { l: 1.35, dick: 0.9, abstand: 1.05 }, kamm: 'horn', kammGross: 0.95, lappen: 1, lappenGross: 0.6, bart: 0.72, ohr: { farbe: '#f4f0e6', gross: 0.7 }, schwanz: { form: 'faecher', l: 1.35, winkel: 0.35 }, fluegel: { haltung: -0.15 } },
  farben: { body: '#23212a', hackle: '#2a2734', wing: '#26242e', bar: '#3c3454', tail: '#191820', sheen: '#4d3f74', breast: '#1f1d26', haube: '#2c2838', bart: '#40385a', beak: '#3c383c', leg: '#4c555e', comb: '#cc2029', iris: '#d8641e' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { glanz(P, L, pose, an, '#5a4a8a', 2); },
    kopf: function (P, R, pose, L, an) { // Haube hinter den Hörnern, kippt nach vorn und wippt
      var H = L.H, g = L.ks, i, a, wi = (pose.stepN || 0) * 0.04 - (pose.lean || 0) * 0.25 + (pose.headY || 0) * 0.02, c = [T('#3a3450'), T('#2a2638'), T('#544a78')];
      halsreihen(L, pose, an, 4, 5, function (x, y, n, w) { feder(P, x, y, w, 2.6, 0.45, n & 1 ? T('#54477e').b : T('#17151d').b); });
      if (an === 'seite') { for (i = 0; i < 7; i++) { a = -2.2 + i * 0.22 + wi; var x = H.x - 1.7 * g, y = H.y - 2.4 * g, l = (6.2 - Math.abs(i - 4) * 0.45) * g, x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; K(P, x, y, x2, y2, 1.15 * g, 0.85 * g, c[i % 3].b); K(P, x2, y2, x2 + 1.7 * g, y2 + 0.5 * g, 0.85 * g, 0.35 * g, c[i % 3].l); }
        K(P, H.x + 1.6 * g, H.y - 2.4 * g, H.x + 3.2 * g, H.y - 6.6 * g, 0.95 * g, 0.3 * g, L.C.comb.b); K(P, H.x + 2 * g, H.y - 2.2 * g, H.x + 5 * g, H.y - 5.4 * g, 0.9 * g, 0.3 * g, L.C.comb.l); E(P, H.x + 1.9 * g, H.y - 2.2 * g, 1.3 * g, 0.8 * g, 0, L.C.comb.b); }
      else { for (i = 0; i < 7; i++) { a = -Math.PI / 2 + (i - 3) * 0.26 + wi; K(P, H.x + (i - 3) * 0.5 * g, H.y - 2.8 * g, H.x + Math.cos(a) * 6.4 * g, H.y - 2.8 * g + Math.sin(a) * (5.6 - Math.abs(i - 3) * 0.3) * g, 1.2 * g, 0.5 * g, c[i % 3].b); }
        for (i = -1; i <= 1; i += 2) K(P, H.x + (0.4 * i + (L.yaw || 0)) * g, H.y - 2.6 * g, H.x + (2 * i + (L.yaw || 0)) * g, H.y - 5.6 * g, 0.9 * g, 0.32 * g, i > 0 ? L.C.comb.l : L.C.comb.b); }
    }
  }
});

/* ---------- Kastilier: stramm wie ein Fechter, Mandelohren, knapper gerader Kamm, Käfergrün ---------- */
B.melde('castellana', {
  form: { rumpf: { l: 1, h: 0.84, neigung: -0.24, brust: 1.18, breite: 0.94 }, hals: { l: 1.12, dick: 0.95, winkel: -0.1 }, bein: { l: 1.15, dick: 0.9 }, sporn: { l: 1.5 }, kamm: 'pea', kammGross: 0.3, lappenGross: 1.05, schwanz: { form: 'steil', l: 1.1, winkel: -0.62, n: 1 }, feder: 'hart' },
  farben: { body: '#16211f', hackle: '#17352c', wing: '#17312a', bar: '#1f6a50', tail: '#101a18', sheen: '#1f8560', breast: '#141c1b', beak: '#3f3c3e', leg: '#4a5057', comb: '#c81e28', iris: '#8a3518' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { glanz(P, L, pose, an, '#2aa074', 2.8); if (an === 'seite') sattel(P, L, 7, 6.6, T('#27966c').b, T('#123028').b); },
    kopf: function (P, R, pose, L, an) {
      lanzen(P, L, pose, an, 5, 6, 3.2, [T('#17513e'), T('#1f7a59'), T('#2fa87c')]); kamm(P, L, pose, an, { n: 6, h: 3.1, b: 1, dick: 0.8, spitz: 0.3 });
      var H = L.H, g = L.ks, c = T('#f8f5ec'), f = function (x, s) { E(P, x, H.y + 1.3 * g, 1.2 * g, 1.3 * g, 0, c.b); K(P, x, H.y + 1.7 * g, x - 0.7 * s * g, H.y + 4.8 * g, 1.15 * g, 0.25 * g, c.b); K(P, x + 0.3 * g, H.y + 1 * g, x, H.y + 3 * g, 0.35 * g, 0.2 * g, c.l); };
      if (an === 'seite') f(H.x - 1.3 * g, 1); else { f(H.x - 3.7 * g, -0.6); f(H.x + 3.7 * g, 0.6); }
    }
  }
});

/* ---------- Penedesenca: Nelkenkamm, vorn ein Blatt, hinten blühen die Seitenzacken; rebhuhnbraun ---------- */
B.melde('penedesenca', {
  form: { rumpf: { l: 1, h: 0.94, neigung: -0.1 }, hals: { l: 1.02, dick: 1 }, bein: { l: 1, dick: 0.9 }, kamm: 'pea', kammGross: 0.3, lappenGross: 1.15, ohr: { farbe: '#f6f2e8', gross: 1.35 }, schwanz: { form: 'steil', l: 1.18, winkel: -0.3, n: 1 } },
  farben: { body: '#7a4a28', hackle: '#d07a26', saddle: '#b8521c', wing: '#94431d', bar: '#274a48', tail: '#1a1f1d', sheen: '#2c6a4c', breast: '#2e2420', beak: '#8f8478', leg: '#a9a79f', comb: '#d4242c', iris: '#c8581e' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { var v = an === 'vorn', q = 0.97; reihen(L.brust.x, L.brust.y, v ? 6.6 : 5.6, v ? 7.4 : 5.9, L.lean, 4, 5, function (x, y) { E(P, x, y, 1.05, 0.8, 0, T('#a8622c').b); E(P, x, y - 0.35, 0.7, 0.45, 0, T('#2e2420').b); }); if (!v) reihen(L.rumpf.x - 2.4, L.rumpf.y + 2.2, 7.4 * q, 4.6, L.lean, 6, 4, function (x, y) { K(P, x - 0.9, y, x + 0.5, y + 0.6, 0.35, 0.3, T('#3a2214').b); }); },
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, 8, 6.8, T('#d9782a').b, T('#6a2a14').b); },
    kopf: function (P, R, pose, L, an) {
      halsreihen(L, pose, an, 5, 6, function (x, y, n, w) { feder(P, x, y, w, 3, 0.75, T(n & 1 ? '#e89a3c' : '#c86a20').b); feder(P, x, y, w, 2.2, 0.28, T('#3a2012').b); });
      kamm(P, L, pose, an, { n: 5, h: 3.4, b: 1, dick: 0.9, spitz: 0.45 });
      var H = L.H, g = L.ks, C = L.C.comb, cs = L.A.combSize, i, a, x = H.x - 3 * g, y = H.y - 3.4 * g, c = 0.6 * (L.yaw || 0); // die Blüte
      if (an === 'seite') { for (i = 0; i < 6; i++) { a = -3.55 + i * 0.5; K(P, x, y, x + Math.cos(a) * 3.4 * cs * g, y + Math.sin(a) * 3.2 * cs * g, 0.95 * g, 0.62 * g, i & 1 ? C.d : C.l); } E(P, x, y, 1.6 * g, 1.4 * g, 0, C.b); E(P, x, y, 0.7 * g, 0.6 * g, 0, C.o); }
      else for (i = -1; i <= 1; i += 2) { K(P, H.x + c, H.y - 3.7 * g, H.x + (i * 4.3 * cs) * g + c, H.y - 4.7 * g, 1.1 * g, 0.6 * g, C.d); K(P, H.x + c, H.y - 3.7 * g, H.x + (i * 3.5 * cs) * g + c, H.y - 6.3 * g, 1 * g, 0.55 * g, C.b); }
    }
  }
});

/* ---------- Utrerana: gestreckter Bauernhahn, Silberbehang, dunkle Strichelbrust, schwarzer Schwanz ---------- */
B.melde('utrerana', {
  form: { rumpf: { l: 1.16, h: 0.9, neigung: 0.04 }, hals: { l: 1.18, dick: 0.95, winkel: 0.24 }, bein: { l: 1.1, dick: 0.9 }, kamm: 'pea', kammGross: 0.3, lappenGross: 1.3, ohr: { farbe: '#ecd9a0', gross: 1.05 }, schwanz: { form: 'sichel', l: 1.1, winkel: -0.3, n: 1 } },
  farben: { body: '#cfccc4', hackle: '#f1eee5', saddle: '#efece2', wing: '#e6e3da', bar: '#2c3a40', tail: '#16191d', sheen: '#2d5a52', breast: '#c4c0b8', beak: '#8a8580', leg: '#68737f', comb: '#d2262c', iris: '#c8541e' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) {
      var v = an === 'vorn', d = T('#22242a').b, w = v ? Math.PI / 2 : L.lean + 2.1, f = function (x, y, n) { feder(P, x, y - 0.8, w + (n % 3 - 1) * 0.15, 2.2, 0.62, d); };
      reihen(L.brust.x, L.brust.y, v ? 7 : 5.8, v ? 7.6 : 6, L.lean, v ? 6 : 5, 6, f); if (!v) reihen(L.rumpf.x - 1, L.rumpf.y + 3, 8.4, 4, L.lean, 6, 3, f);
    },
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, 9, 7.6, T('#fbf9f2').b, T('#b9b5aa').b); },
    kopf: function (P, R, pose, L, an) { halsreihen(L, pose, an, 5, 7, function (x, y, n, w, t) { feder(P, x, y, w, 3.2, 0.4, T(t > 0.7 ? '#6a6864' : n & 1 ? '#ffffff' : '#c2beb3').b); }); kamm(P, L, pose, an, { n: 5, h: 4.6, b: 1.2, dick: 1.05, spitz: 0.5, fahne: 1.4 }); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
