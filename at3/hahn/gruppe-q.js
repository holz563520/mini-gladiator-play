// WAS DIE DATEI TUT: Zeichnet fünf Hühnerrassen der Gruppe Q (AT3 Schritt HU4e, HUEHNER_FAHRPLAN.md): Ancona, Andalusier, Spanier, Becherkammhuhn, Prat-Huhn.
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

/* ---------- Ancona: jede fünfte Feder mit weißer Spitze, hinterster Kammzacken klappt um, gefleckte gelbe Beine ---------- */
function tupfen(P, L, an, pose, w) { // kleine weiße V an den Federenden
  var v = an === 'vorn', q = Math.sqrt(L.F.rumpf.l * L.F.rumpf.h), b = L.breite, c = T('#f4f0e6').l, sd = L.A.markSeed % 997;
  var f = function (x, y, n) { if (h.hash3(n, 4, sd) < 0.25) return; K(P, x - 0.75, y - 0.55, x, y + 0.35, 0.38, 0.45, c); K(P, x + 0.75, y - 0.55, x, y + 0.35, 0.38, 0.45, c); };
  if (w) return reihen(w.x, w.y, w.rx * 0.9, w.ry * 0.95, w.rot, 5, 3, f);
  reihen(L.rumpf.x, L.rumpf.y + (v ? 0 : 1.4), (v ? 9 * b : 9.4 * q), (v ? 8.6 : 6.4) * q, L.lean, v ? 6 : 6, v ? 6 : 4, f); if (!v) reihen(L.brust.x + 0.6, L.brust.y, 5 * q, 5.4 * q, L.lean, 3, 4, f);
}
B.melde('ancona', {
  form: { rumpf: { l: 1.02, h: 0.9, neigung: -0.08 }, hals: { l: 1.05, dick: 0.95 }, bein: { l: 1.05, dick: 0.88 }, kamm: 'pea', kammGross: 0.3, lappenGross: 1.15, ohr: { farbe: '#f1ecd9', gross: 1.05 }, schwanz: { form: 'sichel', l: 1.25, winkel: 0.1, n: 1 } },
  farben: { body: '#20242a', hackle: '#252d30', wing: '#22272d', bar: '#264039', tail: '#171b20', sheen: '#2c6152', breast: '#1c1f25', beak: '#d8b452', leg: '#dcb440', comb: '#d2262a', iris: '#d2622a' },
  ebenen: {
    hinten: function (P, R, pose, L, an) { if (an === 'seite') spitzen(P, R, L, function (x, y, i, a) { K(P, x, y, x - Math.cos(a) * 1.4, y - Math.sin(a) * 1.4, 0.75, 0.95, T('#f4f0e6').b); }); },
    rumpf: function (P, R, pose, L, an) { tupfen(P, L, an, pose); },
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') tupfen(P, L, an, pose, fluegel(L, pose)); },
    kopf: function (P, R, pose, L, an) { halsreihen(L, pose, an, 4, 6, function (x, y, n) { if (n % 3 === 0) E(P, x, y, 0.55, 0.75, 0, T('#f4f0e6').b); }); kamm(P, L, pose, an, { n: 5, h: 4.4, b: 1.2, dick: 1, spitz: 0.5, kippt: 2 }); }
  }
});

/* ---------- Andalusier: hoch und elegant, schieferblau, jede Feder dunkel gesäumt, tintenschwarzer Mantel ---------- */
B.melde('andalusian', {
  form: { rumpf: { l: 1.04, h: 0.9, neigung: -0.26, brust: 1.12 }, hals: { l: 1.3, dick: 0.9 }, bein: { l: 1.3, dick: 0.88 }, kamm: 'pea', kammGross: 0.3, lappenGross: 1.45, ohr: { farbe: '#f6f3ea', gross: 1.25 }, schwanz: { form: 'steil', l: 1.15, winkel: -0.02, n: 1 }, muster: 'laced' },
  farben: { body: '#8ea2b8', pattern: '#27303f', breast: '#96aabf', hackle: '#232a3a', saddle: '#2b3447', wing: '#8094ab', bar: '#4b5d75', tail: '#2c3546', sheen: '#6d829c', beak: '#5c646e', leg: '#66717f', comb: '#d4272c', iris: '#a83a20' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, 7, 7, T('#1d2333').b, T('#3a4660').b); },
    kopf: function (P, R, pose, L, an) { lanzen(P, L, pose, an, 5, 7, 3.4, [T('#1e2433'), T('#2b3550'), T('#38486a')]); kamm(P, L, pose, an, { n: 5, h: 5, b: 1.15, dick: 1, spitz: 0.38, fahne: 1.1 }); }
  }
});

/* ---------- Spanier: das ganze Gesicht eine kreideweiße Maske, die bis unter die Kehle hängt ---------- */
B.melde('blackspanish', {
  form: { rumpf: { l: 1.08, h: 1.04, neigung: -0.1 }, hals: { l: 1.12, dick: 1.05 }, kopf: 1.2, bein: { l: 1.15, dick: 0.95 }, kamm: 'pea', kammGross: 0.3, lappen: 0, schwanz: { form: 'sichel', l: 1.3, winkel: -0.42 } },
  farben: { body: '#1d1d24', hackle: '#22232b', wing: '#212128', bar: '#28343e', tail: '#16161c', sheen: '#33465a', breast: '#191920', beak: '#3a3638', leg: '#59626c', comb: '#cf2028', face: '#f3efe6', iris: '#5a2a18' },
  ebenen: {
    kopf: function (P, R, pose, L, an) {
      var H = L.H, g = L.ks, W = T('#f3efe6'), Lp = T('#d02a30'), s = (pose.stepN || 0) * 0.14 + (pose.lean || 0) * -0.5, C = L.C, e = { x: H.x + 1.5 * g, y: H.y - 0.7 * g }, i, yaw = L.yaw || 0;
      kamm(P, L, pose, an, { n: 6, h: 4.2, b: 1.15, dick: 0.95, spitz: 0.45, fahne: 0.6 });
      if (an === 'seite') {
        E(P, H.x - 0.3 * g + s * 0.5, H.y + 4.6 * g, 3 * g, 4.6 * g, 0.12, W.d); E(P, H.x - 0.2 * g, H.y + 1.7 * g, 3.5 * g, 3.8 * g, 0, W.b); E(P, H.x - 0.2 * g + s * 0.4, H.y + 4.2 * g, 2.4 * g, 4 * g, 0.12, W.b); E(P, H.x + 0.9 * g, H.y - 0.6 * g, 2.2 * g, 2 * g, 0, W.l);
        K(P, H.x - 1.4 * g, H.y + 1.6 * g, H.x - 1 * g + s * 0.4, H.y + 6.6 * g, 0.32 * g, 0.25 * g, W.d); K(P, H.x + 0.5 * g, H.y + 2.6 * g, H.x + 0.4 * g + s * 0.4, H.y + 7 * g, 0.3 * g, 0.25 * g, W.d);
        E(P, H.x + 2.6 * g + s, H.y + 4.2 * g, 1.1 * g, 2.5 * g, -0.05, Lp.b); E(P, H.x + 2.9 * g + s, H.y + 3.6 * g, 0.5 * g, 1.3 * g, 0, Lp.l); h.auge(P, C, L.A, e, pose, 1, g);
      } else {
        for (i = -1; i <= 1; i += 2) { E(P, H.x + (i * 2.7 + yaw * 0.5) * g, H.y + 3.4 * g, 1.9 * g, 4.9 * g, i * -0.08, i < 0 === yaw >= 0 ? W.d : W.b); E(P, H.x + (i * 2.6 + yaw * 0.6) * g, H.y + 0.6 * g, 1.7 * g, 2.6 * g, 0, W.b); }
        for (i = -1; i <= 1; i += 2) { E(P, H.x + (yaw * 2 + i * 0.95) * g, H.y + 5.2 * g, 0.95 * g, 2.4 * g, 0, i < 0 ? Lp.d : Lp.b); h.auge(P, C, L.A, { x: H.x + (i * 2.15 * (1 - Math.abs(yaw) * 0.25) + yaw * 0.9) * g, y: H.y - 0.5 * g }, pose, -i, g); }
      }
    }
  }
});

/* ---------- Becherkammhuhn: Kamm als Krone im Kreis, weidengrüne Beine, Goldrot mit Tupfenkragen ---------- */
B.melde('buttercup', {
  form: { rumpf: { l: 0.96, h: 0.94, breite: 1 }, hals: { l: 0.96, dick: 1.02 }, bein: { l: 0.95, dick: 0.9 }, kamm: 'pea', kammGross: 0.3, ohr: { farbe: '#efe0c8', gross: 0.75 }, schwanz: { form: 'faecher', l: 1.45, winkel: 0.4 } },
  farben: { body: '#c9702a', hackle: '#e99a34', saddle: '#e08a2c', wing: '#b85a20', bar: '#d9822e', tail: '#17201e', sheen: '#24604e', breast: '#d27c34', beak: '#c8a060', leg: '#7d9a4c', comb: '#d8262a', iris: '#c8641e' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { if (an === 'seite') reihen(L.rumpf.x - 3.4, L.rumpf.y + 1.8, 6, 5, L.lean, 5, 4, function (x, y) { E(P, x, y, 0.85, 0.6, L.lean + 0.5, T('#2a1c16').b); }); else reihen(L.brust.x, L.brust.y + 2.4, 6.4, 5, 0, 5, 3, function (x, y) { E(P, x, y, 0.8, 0.6, 0, T('#8a4218').b); }); },
    kopf: function (P, R, pose, L, an) {
      halsreihen(L, pose, an, 4, 5, function (x, y, n, w, t) { feder(P, x, y, w, 2.6, 0.55, n & 1 ? T('#f6bd58').b : T('#c8701e').b); });
      var H = L.H, g = L.ks, C = L.C.comb, cs = L.A.combSize, v = an === 'vorn', x = H.x + (v ? (L.yaw || 0) * 0.8 : 0.2) * g, y = H.y - 4.4 * g, b = 3.7 * Math.sqrt(cs) * g, m = 7, i, u, hz = 2.9 * cs * g, sch = L.A.combType === 'floppy' ? 1.5 * g : 0;
      for (i = 0; i < m; i++) { u = -1 + 2 * i / (m - 1); K(P, x + u * b * 0.92, y - 0.7 * g, x + u * b * 1.12 + sch, y - 0.7 * g - hz * (1 - 0.18 * u * u) + sch, 0.75 * g, 0.4 * g, C.d); } // Zacken hinten
      K(P, H.x, H.y - 2.4 * g, x, y + 0.4 * g, 2.1 * g, 2.6 * g, C.b); E(P, x, y - 0.4 * g, b * 1.08, 1.7 * g, 0, C.b); E(P, x, y - 0.75 * g, b * 0.8, 0.95 * g, 0, C.o); // Becher mit dunkler Mitte
      for (i = 0; i < 5; i++) { u = -1 + i / 2; K(P, x + u * b * 0.95, y + 0.3 * g * (1 - u * u), x + u * b * 1.2 + sch, y - hz * (0.62 - 0.02 * u * u) + sch, 0.85 * g, 0.42 * g, i & 1 ? C.b : C.l); } // Zacken vorn
    }
  }
});

/* ---------- Prat-Huhn: runder goldgelber Rumpf, schwarzgrüner Schwanz, sechs breite Kammzacken, himmelblaue Beine ---------- */
B.melde('catalana', {
  form: { rumpf: { l: 1.08, h: 1.12, breite: 1.12, brust: 1.12 }, hals: { l: 1, dick: 1.12 }, bein: { l: 0.98, dick: 1.1, abstand: 1.1 }, kamm: 'pea', kammGross: 0.3, lappenGross: 1.35, ohr: { farbe: '#f4efe0', gross: 1.1 }, schwanz: { form: 'sichel', l: 0.86, winkel: -0.14, n: 1 } },
  farben: { body: '#e2ab4c', hackle: '#c96a24', saddle: '#c2611f', wing: '#d08c34', bar: '#a8501c', tail: '#15231f', sheen: '#1f6f56', breast: '#ecbd62', beak: '#8a7f78', leg: '#6b8fb4', comb: '#d2232a', iris: '#c8621e' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { var v = an === 'vorn'; reihen(L.brust.x, L.brust.y + (v ? 1 : 0), v ? 7 : 5.6, v ? 7.4 : 6, L.lean, 4, 5, function (x, y) { K(P, x - 0.8, y, x, y + 0.6, 0.3, 0.3, T('#c98a34').b); K(P, x + 0.8, y, x, y + 0.6, 0.3, 0.3, T('#c98a34').b); }); },
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') sattel(P, L, 8, 6.8, T('#e08a34').b, T('#9c4416').b); },
    kopf: function (P, R, pose, L, an) { lanzen(P, L, pose, an, 5, 6, 3.2, [T('#b85a1e'), T('#d97e2c'), T('#eda04a')]); kamm(P, L, pose, an, { n: 6, h: 4.7, b: 1.4, dick: 1.12, spitz: 0.72, fahne: 0.8 }); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
