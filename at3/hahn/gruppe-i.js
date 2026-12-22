// WAS DIE DATEI TUT: Rassen der Gruppe I „Zwergkämpfer Japans“ (AT3 Schritt HU4a): Zwerg-Shamo, Yamato-Gunkei, Tuzo, Nankin-Shamo, Yakido. Baukasten und Ebenen siehe Kopf von zeichner.js.
// Lädt erst, wenn ein Hahn daraus zu sehen ist (AT3HAHNBILD.laden). Alles hängt an den Punkten aus „lage“ und bewegt sich mit.
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || require('./zeichner.js'), h = B.hilfe, E = h.ellipse, K = h.kapsel, glatt = { edge: false }, T = {};
function ton(f) { return T[f] || (T[f] = h.tone(f)); }
function brusthaut(P, L, a, S, F, g) { // nackte Haut auf der Brust, die Federn ragen von beiden Seiten ausgefranst hinein
  var i, p, z;
  if (a === 'seite') { p = L.V(6.8, -13.6); E(P, p.x, p.y, 2.5 * g, 4.1 * g, L.lean + 0.25, h.fuell(S, glatt)); for (i = 0; i < 5; i++) { p = L.V(3.8 + (i & 1) * 0.5, -17.4 + i * 1.7); z = L.lean + 0.5; K(P, p.x, p.y, p.x + Math.cos(z) * 2.3, p.y + Math.sin(z) * 2.3, 1.1, 0.3, i & 1 ? F.d : F.b); } }
  else { p = L.V(1, -16); E(P, p.x, p.y, 4.7 * g, 3.4 * g, 0, h.fuell(S, glatt)); for (i = -1; i < 2; i++) K(P, p.x + i * 1.9, p.y - 0.4, p.x + i * 1.5, p.y + 1.6, 0.26, 0.2, S.d); for (i = -3; i <= 3; i++) K(P, p.x + i * 1.55 * g, p.y + (4.3 - Math.abs(i) * 0.55) * g, p.x + i * 1.35 * g, p.y + (1.5 - Math.abs(i) * 0.35 + (i & 1) * 0.7) * g, 1.15, 0.3, i & 1 ? F.d : F.b); }
}
function garnele(P, L, n, l, r) { // Garnelenschwanz: kurze Federn, eng nach unten eingerollt
  for (var i = n - 1; i >= 0; i--) { var a = -2.75 + i * 0.3 + L.lean * 0.35, x = L.schwanz.x, y = L.schwanz.y + i * 0.3, d = l * (0.82 + i * 0.1) / 5; for (var s = 0; s < 5; s++) { var X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; K(P, x, y, X, Y, r * (1 - s * 0.13), r * (0.87 - s * 0.13), h.stricke(i & 1 ? L.C.sheen : L.C.tail)); x = X; y = Y; a -= 0.62; } }
}
function garneleVorn(P, L) { var s = L.yaw >= 0 ? -1 : 1, x = L.schwanz.x, y = L.schwanz.y; for (var i = 0; i < 3; i++) { K(P, x, y, x + s * (3.4 + i * 0.8), y - 2.4 + i * 1.3, 1.5, 1.2, h.stricke(L.C.tail)); K(P, x + s * (3.4 + i * 0.8), y - 2.4 + i * 1.3, x + s * (4.4 + i * 0.5), y + 1.2 + i, 1.2, 0.5, h.stricke(L.C.sheen)); } }

/* ---------- Zwerg-Shamo: Pfahl mit großem Kopf, Garnelenschwanz, Haut scheint durch ---------- */
B.melde('koshamo', {
  form: { rumpf: { l: 0.88, h: 0.86, neigung: -1.2, brust: 1.2, breite: 1.02 }, hals: { l: 1.12, dick: 1.02, winkel: 0.3 }, kopf: 1.32, bein: { l: 0.92, dick: 1.15, abstand: 1.3, schenkel: 1.2 }, sporn: { zahl: 1, l: 0.6 },
    kamm: 'walnut', kammGross: 0.78, lappen: 0, braue: 0.8, feder: 'hart', schwanz: { form: 'keiner' }, fluegel: { haltung: 0.16 }, haut: '#d8584a' },
  farben: { body: '#cf8a4e', hackle: '#c0561f', saddle: '#c0561f', wing: '#b04a1e', bar: '#dca468', tail: '#1c1c20', sheen: '#2e5648', breast: '#dcaa72', beak: '#e6c878', comb: '#cc3030', leg: '#e6c050', iris: '#f6efd8' },
  ebenen: {
    hinten: function (P, R, pose, L, a) { if (a === 'seite') garnele(P, L, 3, 6.6, 1.5); else garneleVorn(P, L); },
    rumpf: function (P, R, pose, L, a) { var S = L.C.haut, p, i; brusthaut(P, L, a, S, L.C.breast, 0.82); // Haut auf der Brust und durchscheinende Flecken
      if (a === 'seite') for (i = 0; i < 3; i++) { p = L.V(-1.5 + i * 2.6, -10.6 - (i & 1)); E(P, p.x, p.y, 0.95, 0.6, L.lean, S.l); } else [-1, 1].forEach(function (s) { p = L.V(s * 5.2, -14.6); E(P, p.x, p.y, 0.7, 1, 0, S.l); }); },
    fluegel: function (P, R, pose, L, a) { if (a !== 'seite' || pose.wing > 0.3) return; var p = L.schulter; E(P, p.x + 0.9, p.y + 0.4, 1.3, 1.7, L.lean, h.fuell(L.C.haut, glatt)); }
  }
});

/* ---------- Yamato: dick, kurz, tief gefaltetes Gesicht mit Hängelappen ---------- */
B.melde('yamato', {
  form: { rumpf: { l: 0.96, h: 1.08, neigung: -0.62, brust: 1.3, breite: 1.28 }, hals: { l: 0.8, dick: 1.25, winkel: 0.1 }, kopf: 1.5, bein: { l: 0.62, dick: 1.8, abstand: 1.5, schenkel: 1 }, sporn: { zahl: 1, l: 0.4 },
    kamm: 'walnut', kammGross: 0.85, lappen: 0, braue: 1.5, feder: 'hart', schwanz: { form: 'keiner' }, haut: '#c4392f' },
  farben: { body: '#1f1a1b', hackle: '#8e2f18', saddle: '#7e2916', wing: '#5e2016', bar: '#24403c', tail: '#17181c', sheen: '#2a5244', breast: '#211b1c', beak: '#d8b468', comb: '#bc2a2a', face: '#cc4438', leg: '#d8ac48', iris: '#f0e2b8' },
  ebenen: {
    hinten: function (P, R, pose, L, a) { if (a === 'seite') garnele(P, L, 3, 7, 1.8); else garneleVorn(P, L); },
    kopf: function (P, R, pose, L, a) { var C = L.C, F = C.face, H = L.H, g = L.ks, i, s, w = Math.min(1.6, (pose.beakOpen || 0) * 1.2 + Math.abs(pose.stepN || 0) * 0.15), f = h.fuell(F, glatt), y = (L.yaw || 0) * 2;
      if (a === 'seite') { E(P, H.x - 1.1 * g, H.y + 2.3 * g, 1.9 * g, 1.7 * g, 0.2, f); E(P, H.x + 0.2 * g, H.y + 3.7 * g + w * 0.4, 2 * g, 1.6 * g, 0.1, f); E(P, H.x + 1.7 * g, H.y + 3.5 * g + w, 1.4 * g, 2.1 * g, -0.1, f);
        for (i = 0; i < 4; i++) K(P, H.x + (-2 + i * 0.95) * g, H.y + (0.9 + i * 0.35) * g, H.x + (-1.6 + i * 1.05) * g, H.y + (3.4 + i * 0.35) * g + w * i * 0.3, 0.26 * g, 0.2 * g, F.o); K(P, H.x + 0.2 * g, H.y + 0.55 * g, H.x + 2.6 * g, H.y + 0.5 * g, 0.42 * g, 0.3 * g, F.d); }
      else for (s = -1; s <= 1; s += 2) { E(P, H.x + s * 3.1 * g, H.y + 1.9 * g, 1.6 * g, 2.2 * g, -s * 0.2, f); E(P, H.x + (y * 0.6 + s * 1.5) * g, H.y + 4.7 * g + w, 1.25 * g, 2.1 * g, s * 0.1, f); K(P, H.x + s * 2.9 * g, H.y + 0.9 * g, H.x + s * 3 * g, H.y + 3.4 * g, 0.24 * g, 0.2 * g, F.o); K(P, H.x + s * 1.7 * g, H.y + 0.8 * g, H.x + s * 3 * g, H.y + 0.6 * g, 0.36 * g, 0.26 * g, F.d); } }
  }
});

/* ---------- Tuzo: poliertes Schwarz, waagrechter kurzer Schwanz ---------- */
B.melde('tuzo', {
  form: { rumpf: { l: 0.88, h: 0.72, neigung: -0.8, brust: 1.12, breite: 0.86 }, hals: { l: 1.42, dick: 0.82, winkel: 0.16 }, kopf: 1.05, bein: { l: 1.3, dick: 0.85, abstand: 1, schenkel: 1.3 }, sporn: { zahl: 1, l: 0.9 },
    kamm: 'walnut', kammGross: 0.62, lappen: 0, feder: 'hart', schwanz: { form: 'peitsche', l: 1.3, winkel: 0.68, n: 1 } },
  farben: { body: '#14151b', hackle: '#171a22', saddle: '#171a22', wing: '#15171e', bar: '#1a2030', tail: '#111217', sheen: '#1e2a3c', breast: '#14151b', beak: '#24222a', comb: '#a81e2c', face: '#b02a34', leg: '#5a5c50', iris: '#f8f4e4' },
  ebenen: {
    fluegel: function (P, R, pose, L, a) { var G = ton('#6f86b4'), p, q; // Glanzlichter wie auf Lack
      if (a === 'seite') { if (!(pose.wing > 0.3)) { p = L.V(1.6, -19.2); q = L.V(-5.6, -18.2); K(P, p.x, p.y, q.x, q.y, 0.42, 0.18, G.b); p = L.V(0.2, -17.4); q = L.V(-3.4, -16.8); K(P, p.x, p.y, q.x, q.y, 0.26, 0.14, G.d); } p = L.V(8.4, -16.4); q = L.V(7.8, -12.6); K(P, p.x, p.y, q.x, q.y, 0.42, 0.2, G.b); }
      else { p = L.V(-2.6, -17); q = L.V(-3.4, -11.6); K(P, p.x, p.y, q.x, q.y, 0.5, 0.22, G.b); p = L.V(3.4, -16.4); q = L.V(3.8, -13); K(P, p.x, p.y, q.x, q.y, 0.3, 0.18, G.d); } },
    kopf: function (P, R, pose, L, a) { var G = ton('#6f86b4'), H = L.H, b = L.basis, s = a === 'seite' ? 0.2 : -1.4; K(P, h.lerp(H.x, b.x, 0.45) + s, h.lerp(H.y, b.y, 0.45) + 1, h.lerp(H.x, b.x, 0.85) + s, h.lerp(H.y, b.y, 0.85) + 0.6, 0.4, 0.2, G.b); }
  }
});

/* ---------- Nankin-Shamo: weiß mit gelbem Schimmer, Schwanenhals, abfallender Rücken ---------- */
B.melde('nankinshamo', {
  form: { rumpf: { l: 0.9, h: 0.7, neigung: -0.56, brust: 0.92, breite: 0.8 }, hals: { l: 1.72, dick: 0.7, winkel: -0.12 }, kopf: 1.05, bein: { l: 1.15, dick: 0.8, abstand: 0.95, schenkel: 1.2 }, sporn: { zahl: 1, l: 0.7 },
    kamm: 'pea', kammGross: 0.7, lappen: 0, feder: 'hart', schwanz: { form: 'fasan', l: 0.8, winkel: -0.8 }, fluegel: { haltung: -0.12 } },
  farben: { body: '#efe8d2', hackle: '#ecd28a', saddle: '#ecd694', wing: '#f1ebd8', bar: '#e2d3a2', tail: '#f3eede', sheen: '#e6dab2', breast: '#f0e9d6', beak: '#e8c45c', comb: '#d03434', leg: '#ecc24a', iris: '#e08a24' },
  ebenen: {
    fluegel: function (P, R, pose, L, a) { if (a !== 'seite' || pose.wing > 0.3) return; for (var i = 0; i < 5; i++) { var p = L.V(-8 + i * 1.3, -18.8); K(P, p.x, p.y, p.x - 1.9, p.y + 3.6 - i * 0.25, 0.9, 0.25, i & 1 ? L.C.saddle.d : L.C.saddle.b); } },
    kopf: function (P, R, pose, L, a) { var C = L.C, H = L.H, b = L.hals, i; // schmale gelbe Halsfedern
      for (i = 0; i < 4; i++) { var t = 0.55 + i * 0.28, x = h.lerp(H.x, b.x, t) - 0.9 + (i & 1) * 1.2, y = h.lerp(H.y, b.y, t) + 1; K(P, x, y, x - (a === 'seite' ? 0.5 : 0), y + 2.4, 0.45, 0.18, C.hackle.d); } }
  }
});

/* ---------- Yakido: Muskelpaket, Fächerschwanz, mächtige Schenkel, schwarzer Lauf mit gelben Zehen ---------- */
B.melde('yakido', {
  form: { rumpf: { l: 1, h: 0.94, neigung: -0.62, brust: 1.35, breite: 1.25 }, hals: { l: 1.15, dick: 1.12, winkel: 0.06 }, kopf: 1.08, bein: { l: 1.1, dick: 1.3, abstand: 1.45, schenkel: 1.45 }, sporn: { zahl: 1, l: 1 },
    kamm: 'pea', kammGross: 1.15, lappen: 1, lappenGross: 0.45, braue: 0.6, feder: 'hart', schwanz: { form: 'faecher', l: 0.78, winkel: 0.12 }, fluegel: { haltung: 0.2 } },
  farben: { body: '#1d1f22', hackle: '#25282c', saddle: '#25282c', wing: '#202327', bar: '#31424a', tail: '#16181b', sheen: '#2a4a48', breast: '#1e2023', beak: '#c8a050', comb: '#dc2626', face: '#e03a30', leg: '#d8a838', iris: '#f4d060' },
  ebenen: {
    rumpf: function (P, R, pose, L, a) { var C = L.C, p = L.V(6.6, -17.6), q = L.V(5.4, -11.4); if (a === 'seite') { E(P, p.x, p.y, 2.9, 2.6, L.lean, C.breast.l); K(P, p.x + 1.4, p.y + 2.6, q.x - 1, q.y - 1.6, 0.34, 0.3, C.breast.o); }
      else [-1, 1].forEach(function (s) { p = L.V(s * 3 + 0.6, -16.4); E(P, p.x, p.y, 2.6, 2.4, -s * 0.2, C.breast.l); q = L.V(0.6, -14); K(P, p.x + s * 1.4, p.y + 2.8, q.x, q.y + 1.2, 0.32, 0.3, C.breast.o); }); },
    fluegel: function (P, R, pose, L, a) { var C = L.C, p = L.huefte, z = L.F.bein.schenkel, S = ton('#565c62'); // Schenkelmuskel mit Kante, dunkle Stulpe am Lauf
      if (a === 'seite') { E(P, p.x + 0.5, p.y + 1.9, 3.9, 4, 0.15, h.fuell(C.body, {})); K(P, p.x + 2.2, p.y + 0.2, p.x + 1.7, p.y + 3.6, 0.42, 0.24, S.b); K(P, p.x - 0.4, p.y + 1, p.x + 0.2, p.y + 4.4, 0.24, 0.2, S.d); }
      else [-1, 1].forEach(function (s) { var x = s * 3.4 * L.F.bein.abstand * Math.sqrt(L.breite) + L.yaw * 0.5; E(P, x, p.y + 1.2, 3.4, 4, 0, h.fuell(C.body, {})); K(P, x + s, p.y - 0.8, x + s * 0.8, p.y + 3, 0.4, 0.24, S.b); }); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
