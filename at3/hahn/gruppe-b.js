// WAS DIE DATEI TUT: Rassen der Gruppe B „Kämpfer der Welt“ (AT3 Schritt HU4a): Altenglischer Kämpfer, Moderner Kämpfer, Indischer Kämpfer, Sumatra, Índio Gigante. Baukasten und Ebenen siehe Kopf von zeichner.js.
// Lädt erst, wenn ein Hahn daraus zu sehen ist (AT3HAHNBILD.laden). Alles hängt an den Punkten aus „lage“ und bewegt sich mit.
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || require('./zeichner.js'), h = B.hilfe, E = h.ellipse, K = h.kapsel, glatt = { edge: false }, T = {};
function ton(f) { return T[f] || (T[f] = h.tone(f)); }

/* ---------- Altenglischer Kämpfer: Keil mit Brust voran, voller Schwanz, gestutzter Kamm, goldener Kragen ---------- */
B.melde('oegame', {
  form: { rumpf: { l: 0.92, h: 0.92, neigung: -0.3, brust: 1.3, breite: 1.05 }, hals: { l: 1.12, dick: 1.12, winkel: -0.1 }, kopf: 0.92, bein: { l: 1.05, dick: 0.9, abstand: 1.15 }, sporn: { zahl: 1, l: 1.3 },
    kamm: 'smooth', kammGross: 0.42, lappen: 1, lappenGross: 0.45, feder: 'hart', schwanz: { form: 'sichel', l: 1.4, winkel: 0.02, n: 3 } },
  farben: { body: '#1e1b1c', hackle: '#e3a636', saddle: '#d8922c', wing: '#b5481c', bar: '#23406a', tail: '#16191f', sheen: '#2a6650', breast: '#1b191b', beak: '#e6ddc4', comb: '#cf2a2c', leg: '#e6dcc0', iris: '#d8401c' },
  ebenen: {
    fluegel: function (P, R, pose, L, a) { if (a !== 'seite' || pose.wing > 0.3) return; for (var i = 0; i < 5; i++) { var p = L.V(-8 + i * 1.3, -19.4); K(P, p.x, p.y, p.x - 1.8, p.y + 5.4 - i * 0.5, 1, 0.28, i & 1 ? L.C.saddle.d : L.C.saddle.l); } },
    vorn: function (P, R, pose, L, a) { var C = L.C, i, x, b = L.basis, H = L.H; // Kragenspitzen über der schwarzen Brust
      for (i = 0; i < 6; i++) if (a === 'seite') { x = b.x - 3.4 + i * 1.35; K(P, h.lerp(x, L.hals.x, 0.35), b.y - 2, x + 0.3, b.y + 3.6 + (i & 1) * 0.9, 1, 0.28, i & 1 ? C.hackle.d : C.hackle.l); } else { x = b.x - 4 + i * 1.6; K(P, h.lerp(x, L.hals.x, 0.3), b.y + 1, x, b.y + 6.4 - Math.abs(i - 2.5) * 0.9, 1.1, 0.28, i & 1 ? C.hackle.d : C.hackle.l); } }
  }
});

/* ---------- Moderner Kämpfer: Streichholzbeine, kleiner Rumpf, dünner Hals, Silberspitzen auf der Brust ---------- */
B.melde('moderngame', {
  form: { rumpf: { l: 0.74, h: 0.66, neigung: -0.42, brust: 1.12, breite: 0.8 }, hals: { l: 1.42, dick: 0.62, winkel: 0.02 }, kopf: 0.8, bein: { l: 2.15, dick: 0.66, abstand: 0.8, schenkel: 1.5 }, sporn: { zahl: 1, l: 0.45 },
    kamm: 'smooth', kammGross: 0.46, lappen: 0, feder: 'hart', schwanz: { form: 'peitsche', l: 1.05, winkel: 0.5 }, fluegel: { haltung: 0.12 } },
  farben: { body: '#1b1c21', hackle: '#dcdcd6', saddle: '#d2d2cc', wing: '#cfcfca', bar: '#1d1f27', tail: '#15161b', sheen: '#23303a', breast: '#1c1c22', beak: '#3a363c', comb: '#6a2038', face: '#5a1c34', leg: '#33323a', iris: '#2a1a1a' },
  ebenen: {
    rumpf: function (P, R, pose, L, a) { var S = ton('#dcdcd6'), i, j, p; // Silbersaum: kleine Bögen, oben dicht, unten nichts
      for (j = 0; j < 3; j++) for (i = 0; i < 4 - j; i++) { p = a === 'seite' ? L.V(5.2 + i * 1.3 + j * 0.3, -18.6 + j * 2.5) : L.V(-3.6 + i * 2.6 + j * 1.3, -18.6 + j * 2.7); K(P, p.x - 0.55, p.y, p.x, p.y + 0.75, 0.24, 0.24, S.b); K(P, p.x, p.y + 0.75, p.x + 0.55, p.y, 0.24, 0.24, S.b); } }
  }
});

/* ---------- Indischer Kämpfer: so breit wie hoch, doppelt gesäumte Federn ---------- */
function doppelsaum(P, x, y, g, rot, D, M) { // dunkler Rand, braune Feder, darin ein zweiter dunkler Bogen
  var c = Math.cos(rot), s = Math.sin(rot), X = function (u, v) { return x + (u * c - v * s) * g; }, Y = function (u, v) { return y + (u * s + v * c) * g; };
  E(P, x, y, 1.75 * g, 1.85 * g, rot, D.o); E(P, X(0, -0.3), Y(0, -0.3), 1.4 * g, 1.6 * g, rot, M.b); K(P, X(-0.7, -0.7), Y(-0.7, -0.7), X(0, 0.5), Y(0, 0.5), 0.26 * g, 0.3 * g, D.b); K(P, X(0, 0.5), Y(0, 0.5), X(0.7, -0.7), Y(0.7, -0.7), 0.3 * g, 0.26 * g, D.b);
}
B.melde('indiangame', {
  form: { rumpf: { l: 1.02, h: 1.22, neigung: -0.2, brust: 1.4, breite: 1.5 }, hals: { l: 0.82, dick: 1.4 }, kopf: 1.18, bein: { l: 0.5, dick: 1.75, abstand: 1.75, schenkel: 0.95 }, sporn: { zahl: 1, l: 0.6 },
    kamm: 'pea', kammGross: 0.8, lappen: 1, lappenGross: 0.5, braue: 0.8, feder: 'hart', schwanz: { form: 'faecher', l: 0.62, winkel: -0.05 }, muster: 'laced' },
  farben: { body: '#1b2f2a', hackle: '#1e3a31', saddle: '#6e2f18', wing: '#7a351a', bar: '#1c3a30', tail: '#15201f', sheen: '#2b6650', breast: '#1c322c', pattern: '#14281f', beak: '#dcb75c', comb: '#c4282a', leg: '#e0b23c', iris: '#f0dc9a' },
  ebenen: {
    rumpf: function (P, R, pose, L, a) { if (a !== 'vorn') return; var D = ton('#16302a'), M = ton('#8a3f1e'), i, j, p; for (j = 0; j < 4; j++) for (i = 0; i < 4 - (j & 1); i++) { p = L.V(-3.6 + i * 2.6 + (j & 1) * 1.3, -8.7 - j * 2); doppelsaum(P, p.x, p.y, 1.24, 0, D, M); } },
    fluegel: function (P, R, pose, L, a) { var D = ton('#16302a'), M = ton('#8a3f1e'), i, j, p; if (a !== 'seite' || pose.wing > 0.3) return;
      for (j = 3; j >= 0; j--) for (i = 0; i < 4 - (j === 3 ? 1 : 0); i++) { p = L.V(-6.2 + i * 2.55 + (j & 1) * 1.25 - j * 0.35, -18.8 + j * 1.9); doppelsaum(P, p.x, p.y, 0.98, L.lean + 0.1, D, M); } }
  }
});

/* ---------- Sumatra: Fasan, waagrechter langer Schwanz, purpurnes Gesicht, drei Sporen je Bein ---------- */
B.melde('sumatra', {
  form: { rumpf: { l: 1.06, h: 0.82, neigung: 0.04, brust: 0.95, breite: 0.92 }, hals: { l: 1.08, dick: 1.05, winkel: 0.1 }, kopf: 0.88, bein: { l: 1.02, dick: 0.95 }, sporn: { zahl: 3, l: 1.35 },
    kamm: 'pea', kammGross: 0.6, lappen: 1, lappenGross: 0.4, schwanz: { form: 'fasan', l: 1.25, winkel: -0.7, n: 4 } },
  farben: { body: '#17191d', hackle: '#1f4238', saddle: '#1f4a3c', wing: '#191d22', bar: '#1f5a48', tail: '#13161a', sheen: '#25705a', breast: '#181a1e', beak: '#2e2a30', comb: '#5a1c48', face: '#6a2456', leg: '#3a3b38', iris: '#5a2a1a', mouth: '#3a1230' },
  ebenen: {
    fluegel: function (P, R, pose, L, a) { var G = ton('#2f8a6c'), i, p; if (a === 'seite') { if (pose.wing > 0.3) return; for (i = 0; i < 4; i++) { p = L.V(-1.5 - i * 1.9, -18.4 + i * 0.5); K(P, p.x + 1.1, p.y, p.x - 1.1, p.y + 0.7, 0.38, 0.2, G.b); }
        for (i = 0; i < 5; i++) { p = L.V(-9 + i * 1.2, -18.6); K(P, p.x, p.y, p.x - 3.2, p.y + 4.2 - i * 0.4, 0.95, 0.25, i & 1 ? L.C.saddle.b : L.C.saddle.l); } }
      else for (i = -2; i <= 2; i++) { p = L.V(i * 2.2, -12.4 - Math.abs(i) * 1.2); K(P, p.x - 0.5, p.y, p.x + 0.5, p.y + 0.2, 0.36, 0.2, G.b); } }
  }
});

/* ---------- Índio Gigante: endlose Beine, langer Hals, Kehlwamme, rotgold ---------- */
B.melde('indiogigante', {
  form: { rumpf: { l: 0.94, h: 0.76, neigung: -0.66, brust: 1.1, breite: 0.98 }, hals: { l: 1.95, dick: 0.9, winkel: -0.02 }, kopf: 0.98, bein: { l: 2.65, dick: 1.15, abstand: 1.15, schenkel: 1.7 }, sporn: { zahl: 1, l: 0.8 },
    kamm: 'walnut', kammGross: 0.72, lappen: 0, braue: 0.5, feder: 'hart', schwanz: { form: 'sichel', l: 1.05, winkel: -0.5, n: 1 } },
  farben: { body: '#b5501c', hackle: '#e08a2a', saddle: '#e39a34', wing: '#a8401a', bar: '#d0762a', tail: '#1a1c1f', sheen: '#2f6450', breast: '#c2611f', beak: '#e2b04a', comb: '#cc2c2a', leg: '#ecc040', iris: '#f0c040' },
  ebenen: {
    kopf: function (P, R, pose, L, a) { var C = L.C, H = L.H, g = L.ks, b = L.hals, w = (pose.beakOpen || 0) * 0.8, y = (L.yaw || 0) * 2; // Wamme vom Kinn bis zum halben Hals
      if (a === 'seite') { K(P, H.x + 1.9 * g, H.y + 2 * g, h.lerp(H.x, b.x, 0.62) + 2.6, h.lerp(H.y, b.y, 0.62) + w, 1.5 * g, 0.7, h.fuell(C.comb, glatt)); K(P, H.x + 1.1 * g, H.y + 2.6 * g, h.lerp(H.x, b.x, 0.5) + 1.9, h.lerp(H.y, b.y, 0.5), 0.3, 0.25, C.comb.o); }
      else { K(P, H.x + y, H.y + 3.6 * g, H.x + y * 0.8, H.y + 8 * g + w, 1.3 * g, 0.75 * g, h.fuell(C.comb, glatt)); K(P, H.x + y, H.y + 4 * g, H.x + y * 0.8, H.y + 8 * g, 0.24, 0.24, C.comb.o); } },
    fluegel: function (P, R, pose, L, a) { if (a !== 'seite' || pose.wing > 0.3) return; for (var i = 0; i < 6; i++) { var p = L.V(-8.6 + i * 1.3, -19.4); K(P, p.x, p.y, p.x - 1.4, p.y + 5.2 - i * 0.35, 1, 0.28, i & 1 ? L.C.saddle.d : L.C.saddle.l); } }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
