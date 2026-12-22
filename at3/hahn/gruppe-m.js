// WAS DIE DATEI TUT: Zeichnet die fünf Franzosen (Gruppe M, AT3 Schritt HU4c): Bresse, La Flèche, Crèvecœur, Barbezieux, Marans. Baukasten, Farben und Ebenen siehe Kopf von zeichner.js.
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || require('./zeichner.js'), h = B.hilfe, E = h.ellipse, K = h.kapsel, TT = {}, ton = function (c) { return TT[c] || (TT[c] = h.tone(c)); };
var ruht = function (pose) { return (pose.wing || 0) < 0.15; };
function reihe(P, L, x0, y0, x1, y1, n, l, r, f, bauch) { for (var i = 0; i < n; i++) { var t = n > 1 ? i / (n - 1) : 0.5, p = L.V(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (bauch || 0) * 4 * t * (1 - t)); K(P, p.x - l * 0.5, p.y - l * 0.25, p.x + l * 0.15, p.y + l * 0.35, r, r * 0.6, f); } }

// Bresse: leichter weißer Hofhahn, stahlblaue Beine, flammender Kamm
B.melde('bresse', {
  form: { rumpf: { l: 1, h: 0.96, neigung: -0.1, brust: 1.12 }, hals: { l: 1.08, dick: 0.95 }, bein: { l: 1.08, dick: 1.1 }, kamm: 'single', kammGross: 1.55, lappenGross: 1.5, ohr: { farbe: '#c9d8e6', gross: 1.3 }, schwanz: { form: 'sichel', l: 1.18, winkel: 0.12, n: 1 } },
  farben: { body: '#ece9e0', hackle: '#f8f6ee', wing: '#e2dfd6', bar: '#d2d0ca', tail: '#dedcd6', sheen: '#fbfaf5', breast: '#f0ede4', beak: '#a9bccb', leg: '#4d7ba6', comb: '#d81f26', iris: '#b8401c' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { if (an === 'seite' && ruht(pose)) { reihe(P, L, -5.4, -17, 2, -17.8, 5, 2, 0.4, L.C.bar.d); reihe(P, L, -7, -15, 0.6, -15.4, 5, 2, 0.4, L.C.bar.d); } },
    kopf: function (P, R, pose, L, an) { // Kammfahne: der letzte Zacken weht frei nach hinten
      var H = L.H, g = L.ks; if (an === 'seite') { K(P, H.x - 2.4 * g, H.y - 4 * g, H.x - 5.1 * g, H.y - 6 * g, 1.1 * g, 0.4 * g, L.C.comb.b); K(P, H.x - 3.2 * g, H.y - 3.7 * g, H.x - 4.9 * g, H.y - 5.2 * g, 0.4 * g, 0.25 * g, L.C.comb.d); }
    }
  }
});

// La Flèche: Teufelshörner, weiße Ohrscheiben, hoher schwarzer Rumpf
B.melde('lafleche', {
  form: { rumpf: { l: 1.08, h: 1.02, breite: 1.08, neigung: -0.42, brust: 1.1 }, hals: { l: 1.28, dick: 1 }, bein: { l: 1.35, dick: 1.25, abstand: 1.1 }, sporn: { zahl: 1, l: 1.3 }, kamm: 'horn', kammGross: 0.25, lappenGross: 1.6, ohr: { farbe: '#f6f3e8', gross: 1.55 }, schwanz: { form: 'sichel', l: 1.05, winkel: 0.05 }, feder: 'hart' },
  farben: { body: '#1c1e25', hackle: '#20302e', saddle: '#1f2f2d', wing: '#1e222a', bar: '#24504a', tail: '#13161b', sheen: '#26685a', breast: '#191b21', beak: '#2b2a2e', leg: '#4a5058', comb: '#c81c22', iris: '#d8341c', mouth: '#8a1a1a' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { if (an === 'seite' && ruht(pose)) reihe(P, L, -5.6, -17.2, 2.6, -18.2, 5, 1.8, 0.5, L.C.bar.b); },
    kopf: function (P, R, pose, L, an) { // zwei geschwungene Hörner, Nasenhöcker
      var H = L.H, g = L.ks, C = L.C.comb, i, x = H.x, y = H.y;
      var horn = function (x0, y0, r, F, G) { var p = [[0, 0], [r * 1.5, -2.1], [r * 1.5, -4.2], [r * 0.5, -6.2]], j; for (j = 0; j < 3; j++) K(P, x0 + p[j][0] * g, y0 + p[j][1] * g, x0 + p[j + 1][0] * g, y0 + p[j + 1][1] * g, (1.15 - j * 0.3) * g, (0.85 - j * 0.28) * g, F); K(P, x0 + p[0][0] * g - 0.3, y0 - 0.4, x0 + p[1][0] * g - 0.3, y0 + p[1][1] * g, 0.3 * g, 0.25 * g, G); };
      if (an === 'seite') { horn(x - 0.4 * g, y - 2.6 * g, -1.1, C.d, C.o); horn(x + 1.5 * g, y - 2.6 * g, 0.95, C.b, C.l); E(P, x + 3.5 * g, y - 1.5 * g, 1.1 * g, 0.8 * g, 0.3, C.b); }
      else { x += L.yaw; horn(x - 0.9 * g, y - 2.8 * g, -1.25, C.b, C.l); horn(x + 0.9 * g, y - 2.8 * g, 1.25, C.b, C.d); }
    }
  }
});

// Crèvecœur: schwarze Kugelhaube, Vollbart in drei Lappen, tiefer breiter Rumpf
B.melde('crevecoeur', {
  form: { rumpf: { l: 1.12, h: 1.28, breite: 1.28, brust: 1.15 }, hals: { l: 0.96, dick: 1.3 }, kopf: 0.96, bein: { l: 0.74, dick: 1.25, abstand: 1.2 }, kamm: 'horn', kammGross: 0.75, lappen: 0, bart: 1.15, haube: { form: 'kugel', gross: 1.12 }, schwanz: { form: 'sichel', l: 0.95, n: 2, winkel: 0.08 } },
  farben: { body: '#191a21', hackle: '#23242f', saddle: '#20212b', wing: '#1b1c25', bar: '#2b3350', tail: '#121319', sheen: '#33426a', breast: '#17181e', haube: '#3c3f54', bart: '#33364a', beak: '#8a7c6c', leg: '#4a4e5a', comb: '#c4242a', iris: '#c8501e' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { if (an === 'seite' && ruht(pose)) { reihe(P, L, -5.6, -17.4, 2.6, -18.2, 5, 1.8, 0.5, L.C.bar.b); reihe(P, L, -6.8, -15.6, 1.2, -16.2, 5, 1.8, 0.45, L.C.bar.d); } else if (an !== 'seite') reihe(P, L, -4.4, -11, 4.4, -11, 5, 1.6, 0.45, L.C.bar.d, 2); },
    kopf: function (P, R, pose, L, an) { // Haubenfransen wippen nach, Bart fällt in Lappen und öffnet sich beim Krähen
      var H = L.H, g = L.ks, T = L.C.haube, U = L.C.bart, i, w = -(pose.headX || 0) * 0.12 - (pose.bob || 0) * 0.8 - (pose.lean || 0) * 1.5, auf = (pose.beakOpen || 0) * 0.8;
      var C = L.C.comb, x = H.x + (an === 'seite' ? 3 * g : L.yaw), y = H.y - 2.6 * g; for (i = -1; i < 2; i += 2) { K(P, x, y, x + i * 1.3 * g, y - 2 * g, 0.9 * g, 0.65 * g, i < 0 ? C.d : C.b); K(P, x + i * 1.3 * g, y - 2 * g, x + i * 1.1 * g, y - 3.8 * g, 0.6 * g, 0.3 * g, i < 0 ? C.d : C.b); }
      if (an === 'seite') { for (i = 0; i < 4; i++) K(P, H.x - (3.2 + i * 0.7) * g, H.y - (4.6 - i * 0.9) * g, H.x - (6.2 + i * 0.3 - w * 0.4) * g, H.y + (-0.6 + i * 1.1) * g, 0.9 * g, 0.35 * g, i & 1 ? T.o : T.l);
        for (i = 0; i < 3; i++) K(P, H.x + (0.2 + i * 1.1) * g, H.y + 3.6 * g, H.x + (-0.4 + i * 1.5) * g, H.y + (7.2 - i * 0.5 + auf) * g, 1.2 * g, 0.4 * g, i & 1 ? U.l : U.b); }
      else for (i = -1; i < 2; i++) K(P, H.x + i * 2 * g + L.yaw, H.y + 3.6 * g, H.x + i * 2.8 * g + L.yaw, H.y + (6.8 + (i ? 0 : 0.8) + auf) * g, 1.4 * g, 0.5 * g, i ? U.b : U.l);
    }
  }
});

// Barbezieux: Turm mit Riesenkamm
B.melde('barbezieux', {
  form: { rumpf: { l: 1.3, h: 1.08, breite: 1.16, neigung: -0.3, brust: 1.08 }, hals: { l: 1.42, dick: 1.12 }, kopf: 1.06, bein: { l: 1.5, dick: 1.5, abstand: 1.2 }, kamm: 'single', kammGross: 2.7, lappenGross: 2.5, ohr: { farbe: '#f3efe2', gross: 1.3 }, schwanz: { form: 'sichel', l: 0.95, winkel: -0.12 } },
  farben: { body: '#26221f', hackle: '#3a3420', saddle: '#383220', wing: '#2a2622', bar: '#5e5426', tail: '#191715', sheen: '#66642c', breast: '#231f1c', beak: '#4a4038', leg: '#565a5e', comb: '#cf2226', iris: '#b8481c' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { if (an === 'seite') { if (ruht(pose)) { reihe(P, L, -5.6, -17.2, 2.6, -18, 5, 2, 0.5, L.C.sheen.d); reihe(P, L, -6.8, -15.4, 1, -16, 5, 2, 0.5, L.C.bar.b); } } else reihe(P, L, -4.4, -13, 4.4, -13, 5, 1.6, 0.45, L.C.bar.d, 2); },
    kopf: function (P, R, pose, L, an) { // Adern und Kerben im schweren Kamm
      if (an !== 'seite') return; var H = L.H, g = L.ks, i; for (i = 0; i < 5; i++) K(P, H.x + (-3 + i * 1.5) * g, H.y - 5 * g, H.x + (-3.5 + i * 1.6) * g, H.y - (8 - Math.abs(i - 2) * 0.5) * g, 0.28 * g, 0.2 * g, L.C.comb.d);
    }
  }
});

// Marans: Kupferhals, leicht befiederte Läufe, glühend orange Augen, Kupferspritzer auf der Brust
B.melde('marans', {
  form: { rumpf: { l: 1.14, h: 1.1, breite: 1.14, neigung: 0.06, brust: 1.18 }, hals: { l: 1.02, dick: 1.18 }, bein: { l: 0.96, dick: 1.25, federn: 0.42, abstand: 1.15 }, kamm: 'single', kammGross: 1.1, lappenGross: 1.2, schwanz: { form: 'sichel', l: 0.82, winkel: 0.2 }, muster: 'columbian' },
  farben: { body: '#1e1b1c', hackle: '#b4521e', saddle: '#a84a1a', wing: '#231d1c', bar: '#1f4038', tail: '#15171a', sheen: '#24564a', breast: '#1c191a', pattern: '#5a200e', fuss: '#262021', beak: '#5a4a3c', leg: '#8a7f78', comb: '#cc2628', iris: '#ff8a1e' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // Kupfersaum auf der Brust
      var f = L.C.hackle.b, d = L.C.hackle.d; if (an === 'seite') { reihe(P, L, 5, -17.4, 10, -16.4, 4, 1.3, 0.5, f, 0.6); reihe(P, L, 4.4, -14.6, 9.6, -13.8, 4, 1.2, 0.45, d, 0.6); reihe(P, L, 5, -12, 8.4, -11.6, 3, 1.1, 0.4, d); reihe(P, L, -10.4, -18, -7.4, -14.6, 5, 3, 0.7, f); }
      else { reihe(P, L, -4.4, -14.4, 4.4, -14.4, 6, 1.3, 0.5, f, 2); reihe(P, L, -3.6, -11.6, 3.6, -11.6, 5, 1.2, 0.45, d, 1.8); }
    },
    fluegel: function (P, R, pose, L, an) { // kupferne Schulter
      if (an !== 'seite' || !ruht(pose)) return; var T = L.C.hackle; reihe(P, L, -3.6, -18.6, 3, -18.8, 5, 2.4, 0.8, T.d); reihe(P, L, -2.6, -19.4, 2, -19.6, 4, 2, 0.6, T.b);
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
