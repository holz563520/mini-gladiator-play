// WAS DIE DATEI TUT: Rassen der Gruppe A „Kämpfer des Ostens“ (AT3 Schritt HU4a): Shamo, Asil, Malaie, Thai-Kämpfer, Ga Noi. Baukasten und Ebenen siehe Kopf von zeichner.js.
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

/* ---------- Shamo: senkrecht, nackte rote Brusthaut, nackter Flügelbug ---------- */
B.melde('shamo', {
  form: { rumpf: { l: 1, h: 0.9, neigung: -1, brust: 1.2, breite: 1.12 }, hals: { l: 1.45, dick: 0.92, winkel: 0.12 }, kopf: 1.02, bein: { l: 1.35, dick: 1.3, abstand: 1.25, schenkel: 1.35 }, sporn: { zahl: 1, l: 1.1 },
    kamm: 'pea', kammGross: 0.8, lappen: 0, braue: 0.65, feder: 'hart', schwanz: { form: 'peitsche', l: 0.86, winkel: -0.3 }, fluegel: { haltung: 0.1 }, haut: '#c63d33' },
  farben: { body: '#1d1a1d', hackle: '#a8401c', saddle: '#96361a', wing: '#7c2818', bar: '#20383c', tail: '#15171c', sheen: '#28564a', breast: '#1f1a1c', beak: '#cfa95e', comb: '#c2262a', leg: '#d8b04a', iris: '#efe2b0' },
  ebenen: {
    rumpf: function (P, R, pose, L, a) { brusthaut(P, L, a, L.C.haut, L.C.breast, 1); },
    fluegel: function (P, R, pose, L, a) { if (a !== 'seite' || pose.wing > 0.3) return; var p = L.schulter; E(P, p.x + 1.1, p.y + 0.3, 1.5, 1.8, L.lean, h.fuell(L.C.haut, glatt)); }
  }
});

/* ---------- Asil: gedrungen, Stiernacken, dreireihiger Kamm, breitbeinig ---------- */
B.melde('asil', {
  form: { rumpf: { l: 0.98, h: 1.02, neigung: -0.36, brust: 1.35, breite: 1.28 }, hals: { l: 0.98, dick: 1.22, winkel: 0.05 }, kopf: 1.12, bein: { l: 0.95, dick: 1.35, abstand: 1.75, schenkel: 1.1 }, sporn: { zahl: 1, l: 1.2 },
    kamm: 'pea', kammGross: 0.95, lappen: 0, braue: 0.35, feder: 'hart', schwanz: { form: 'fasan', l: 0.62, winkel: 0.18 } },
  farben: { body: '#8c3d1c', hackle: '#b2561f', saddle: '#a84e1e', wing: '#7a2f18', bar: '#93431f', tail: '#1b1c20', sheen: '#2f5a4a', breast: '#8a3a1c', beak: '#efe3c0', comb: '#c4282a', leg: '#e2cf94', iris: '#f2ead0' },
  ebenen: {
    rumpf: function (P, R, pose, L, a) { // gespaltener Brustmuskel
      var C = L.C, p, q; if (a === 'seite') { p = L.V(7.6, -18); q = L.V(6.6, -10); K(P, p.x, p.y, q.x, q.y, 0.35, 0.35, C.breast.d); p = L.V(9, -15.6); E(P, p.x, p.y, 1, 2.6, L.lean, C.breast.l); }
      else { p = L.V(0.9, -17); q = L.V(0.6, -8.8); K(P, p.x, p.y, q.x, q.y, 0.4, 0.4, C.breast.o); E(P, p.x - 3, p.y + 2, 1.6, 2.4, 0.3, C.breast.l); E(P, p.x + 3, p.y + 2, 1.6, 2.4, -0.3, C.breast.l); }
    },
    kopf: function (P, R, pose, L, a) { // Stiernacken mit Falten, drei klare Kammreihen
      var C = L.C, H = L.H, g = L.ks, i, j; if (a === 'seite') { E(P, L.hals.x - 1.9, L.hals.y - 1, 3 * g, 4.4 * g, 0.35, h.fuell(C.hackle, glatt)); for (i = 0; i < 3; i++) K(P, H.x - (3 + i * 0.75) * g, H.y + (1.5 + i * 1.7) * g, H.x - (1.2 + i * 0.6) * g, H.y + (2.3 + i * 1.7) * g, 0.32 * g, 0.2 * g, C.hackle.o);
        for (i = 0; i < 5; i++) for (j = 0; j < 2; j++) E(P, H.x + (-1.6 + i * 1.1) * g, H.y + (-3.2 - j * 1.15 + Math.abs(i - 2) * 0.2) * g, 0.62 * g, 0.62 * g, 0, j ? C.comb.l : C.comb.d); }
      else for (i = -1; i <= 1; i++) for (j = 0; j < 3; j++) E(P, H.x + (L.yaw + i * 1.35) * g, H.y + (-2.9 - j * 1.05 - (i ? 0 : 0.6)) * g, 0.72 * g, 0.62 * g, 0, i ? C.comb.d : C.comb.l);
    }
  }
});

/* ---------- Malaie: Stelzen, Rücken in drei Bögen, Augenwülste, Mundwinkel nach unten ---------- */
B.melde('malay', {
  form: { rumpf: { l: 1.02, h: 0.92, neigung: -0.52, brust: 1.05, breite: 1.05 }, hals: { l: 1.5, dick: 1, winkel: -0.04 }, kopf: 1.28, bein: { l: 2.3, dick: 1.2, abstand: 1.2, schenkel: 1.6 }, sporn: { zahl: 1, l: 0.7 },
    kamm: 'walnut', kammGross: 0.95, lappen: 0, braue: 1.35, feder: 'hart', schwanz: { form: 'fasan', l: 0.75, winkel: -0.6 } },
  farben: { body: '#8e3a1a', hackle: '#a64a1e', saddle: '#b2551f', wing: '#93391a', bar: '#1f3a40', tail: '#16181d', sheen: '#2c5c4e', breast: '#1d1a1c', beak: '#e0bd62', comb: '#b8262a', leg: '#e0b83e', iris: '#f3efdc' },
  ebenen: {
    rumpf: function (P, R, pose, L, a) { if (a !== 'seite') return; var C = L.C, p = L.V(-6.4, -19.8), q = L.V(0.4, -21); // Sattelbogen und Schulterbogen
      E(P, p.x, p.y, 4.6, 3.7, L.lean + 0.1, h.fuell(C.saddle, glatt)); E(P, q.x, q.y, 4.4, 3.6, L.lean + 0.1, h.fuell(C.wing, glatt)); },
    kopf: function (P, R, pose, L, a) { var C = L.C, H = L.H, g = L.ks, s = a === 'seite', y = L.yaw || 0;
      if (s) { E(P, h.lerp(H.x, L.basis.x, 0.4) - 1.5, h.lerp(H.y, L.basis.y, 0.4), 2.9, 4.4, 0.2, h.fuell(C.hackle, glatt)); K(P, H.x - 2.6 * g, H.y - 0.6 * g, H.x - 1.4 * g, H.y + 0.9 * g, 0.9 * g, 0.7 * g, C.hackle.b); K(P, H.x + 3 * g, H.y + 1.1 * g, H.x + 1 * g, H.y + 2.5 * g, 0.36 * g, 0.3 * g, C.face.o); E(P, H.x + 0.9 * g, H.y + 3.3 * g, 1.5 * g, 1 * g, -0.3, C.face.b); }
      else { K(P, H.x + (y * 2 - 1) * g, H.y + 2.9 * g, H.x + (y * 2 - 2.3) * g, H.y + 4.1 * g, 0.34 * g, 0.26 * g, C.face.o); K(P, H.x + (y * 2 + 1) * g, H.y + 2.9 * g, H.x + (y * 2 + 2.3) * g, H.y + 4.1 * g, 0.34 * g, 0.26 * g, C.face.o); } }
  }
});

/* ---------- Thai: schlank, langer Sichelschwanz, blutroter Behang bis unter den Flügel ---------- */
function straehnen(P, L, F) { // Sattelbehang: hängt immer schräg nach hinten unten
  for (var i = 0; i < 9; i++) { var p = L.V(-8.8 + i * 0.95, -19.8 + (i & 1) * 0.6), l = 8.4 - Math.abs(i - 3) * 0.55 - (i & 1) * 1.1; K(P, p.x, p.y, p.x - 1.9 + i * 0.12, p.y + l, 1.05, 0.24, i & 1 ? F.d : i === 2 ? F.l : F.b); }
}
B.melde('thai', {
  form: { rumpf: { l: 0.9, h: 0.8, neigung: -0.55, brust: 1.05, breite: 0.94 }, hals: { l: 1.32, dick: 0.95 }, kopf: 0.98, bein: { l: 1.35, dick: 0.95, abstand: 1.1, schenkel: 1.25 }, sporn: { zahl: 1, l: 1.5 },
    kamm: 'walnut', kammGross: 0.8, lappen: 0, feder: 'hart', schwanz: { form: 'sichel', l: 1.75, winkel: -0.12, n: 2 } },
  farben: { body: '#1b1a20', hackle: '#a3161c', saddle: '#a3161c', wing: '#1f1d25', bar: '#28304a', tail: '#14151b', sheen: '#2b4c5c', breast: '#1c1a20', beak: '#8d8578', comb: '#c4222a', leg: '#66707c', iris: '#f0e4b4' },
  ebenen: {
    fluegel: function (P, R, pose, L, a) { if (a === 'seite') { if (!(pose.wing > 0.3)) straehnen(P, L, L.C.saddle); } },
    vorn: function (P, R, pose, L, a) { if (a !== 'vorn') return; for (var i = -3; i <= 3; i++) K(P, L.hals.x + i * 1.2, L.hals.y + 1.5, L.basis.x + i * 1.75, L.basis.y + 7.6 - Math.abs(i) * 0.8, 1.05, 0.28, i & 1 ? L.C.hackle.d : L.C.hackle.b); }
  }
});

/* ---------- Ga Noi: nackter Hals und nackte Schenkel, Sehnen, wenige Federn ---------- */
B.melde('ganoi', {
  form: { rumpf: { l: 0.95, h: 0.8, neigung: -0.6, brust: 1.05, breite: 0.98 }, hals: { l: 1.5, dick: 1.02, nackt: 2, winkel: 0.02 }, kopf: 0.98, bein: { l: 1.35, dick: 1.12, abstand: 1.3, schenkel: 1.5 }, sporn: { zahl: 1, l: 1.2 },
    kamm: 'pea', kammGross: 0.75, lappen: 0, braue: 0.4, feder: 'hart', schwanz: { form: 'peitsche', l: 1.35, winkel: 0.12 }, haut: '#c8453a' },
  farben: { body: '#1c1b20', hackle: '#23222a', wing: '#1e1d24', bar: '#2c3a44', tail: '#15161b', sheen: '#2b4650', breast: '#1d1b20', beak: '#7a7066', comb: '#b8262a', face: '#c03a32', leg: '#4a4750', iris: '#f0dca0' },
  ebenen: {
    rumpf: function (P, R, pose, L, a) { if (a === 'vorn') { var C = L.C, w = L.breite, i; [-1, 1].forEach(function (s) { var x = s * 3.4 * L.F.bein.abstand * Math.sqrt(w) + L.yaw * 0.5, y = L.huefte.y; E(P, x, y + 2, 2.6, 3.4, 0, h.fuell(C.haut, glatt)); K(P, x, y + 3.5, x, y + 5.4, 1.7, 1.2, C.haut.b); K(P, x + 0.5, y + 1.2, x + 0.2, y + 5.2, 0.28, 0.22, C.haut.o); for (i = 0; i < 3; i++) K(P, x + (i - 1) * 1.7, y - 1, x + (i - 1) * 1.8, y + 0.9 + (i & 1) * 0.6, 1.1, 0.3, C.body[i & 1 ? 'b' : 'd']); }); for (i = 0; i < 4; i++) { var p = L.V(-1.6 + i, -10.4 + (i & 1)); K(P, p.x, p.y, p.x, p.y + 1.4, 0.8, 0.3, C.breast.d); } } },
    fluegel: function (P, R, pose, L, a) { if (a !== 'seite') return; var C = L.C, p = L.huefte, z = L.F.bein.schenkel; // Schenkel unter dem Flügelrand
      E(P, p.x + 0.3, p.y + 1.7, 2.9, 3.4, 0.1, h.fuell(C.haut, glatt)); K(P, p.x + 0.4, p.y + 3, p.x + 0.6, p.y + 3.4 * z, 1.9, 1.2, h.fuell(C.haut, glatt)); K(P, p.x + 1.4, p.y + 0.4, p.x + 1, p.y + 3.2 * z, 0.26, 0.22, C.haut.l); K(P, p.x - 0.7, p.y + 1.2, p.x + 0.1, p.y + 3.2 * z, 0.28, 0.22, C.haut.o);
      for (var i = 0; i < 5; i++) K(P, p.x - 2.6 + i * 1.25, p.y - 1.4, p.x - 2.9 + i * 1.25, p.y + 0.5 + (i & 1) * 0.7, 0.85, 0.3, C.body[i & 1 ? 'd' : 'b']); },
    kopf: function (P, R, pose, L, a) { var C = L.C, H = L.H, b = L.basis, s = a === 'seite' ? -1 : 0; // zwei Halssehnen
      K(P, h.lerp(H.x, b.x, 0.38) + 1.1 + s * 0.2, h.lerp(H.y, b.y, 0.38), b.x + 1.2, b.y - 0.8, 0.32, 0.4, C.haut.l); K(P, h.lerp(H.x, b.x, 0.42) - 0.8, h.lerp(H.y, b.y, 0.42), b.x - 0.8, b.y - 0.8, 0.26, 0.34, C.haut.o); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
