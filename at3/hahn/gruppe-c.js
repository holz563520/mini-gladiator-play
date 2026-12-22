// WAS DIE DATEI TUT: Zeichnet die fünf Riesen (Gruppe C, AT3 Schritt HU4c): Brahma, Cochin, Jersey Giant, Orpington, Dong Tao. Baukasten, Farben und Ebenen siehe Kopf von zeichner.js.
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || require('./zeichner.js'), h = B.hilfe, E = h.ellipse, K = h.kapsel, TT = {}, ton = function (c) { return TT[c] || (TT[c] = h.tone(c)); };
var ruht = function (pose) { return (pose.wing || 0) < 0.15; };
// Reihe kleiner Federspitzen zwischen zwei Rumpfpunkten (1.0-Koordinaten)
function reihe(P, L, x0, y0, x1, y1, n, l, r, f, bauch) { for (var i = 0; i < n; i++) { var t = n > 1 ? i / (n - 1) : 0.5, p = L.V(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (bauch || 0) * 4 * t * (1 - t)); K(P, p.x - l * 0.5, p.y - l * 0.25, p.x + l * 0.15, p.y + l * 0.35, r, r * 0.6, f); } }

// Brahma: Schrank mit Wulststirn, Kehlwamme, Geierfersen und schwarz gestreiftem Kragen
B.melde('brahma', {
  form: { rumpf: { l: 1.12, h: 1.27, breite: 1.26, neigung: -0.12, brust: 1.12 }, hals: { l: 1.12, dick: 1.28 }, kopf: 0.94, bein: { l: 0.98, dick: 1.6, federn: 0.95, abstand: 1.35, schenkel: 1.1 }, kamm: 'pea', kammGross: 0.85, lappenGross: 0.65, braue: 1.1, schwanz: { form: 'faecher', l: 0.85, winkel: 0.42 }, muster: 'columbian' },
  farben: { body: '#e6e1d4', hackle: '#f2eee3', wing: '#dcd6c7', bar: '#c9c3b4', tail: '#1a1d23', sheen: '#2d5a4e', breast: '#ece8dc', fuss: '#d3cdbe', pattern: '#23252b', beak: '#d8b860', leg: '#d9b545', comb: '#c4282c', iris: '#c8641e' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // Sattel mit schwarzen Schäften, Deckfedern vor dem Schwanz weiß gesäumt
      if (an !== 'seite') return; var i, p, q;
      for (i = 0; i < 4; i++) { p = L.V(-10.6 + i * 0.5, -20.6 + i * 1.9); q = L.V(-7.4 + i * 0.4, -20.2 + i * 1.8); K(P, q.x, q.y, p.x, p.y, 1.5, 1.1, L.C.hackle.b); K(P, q.x - 0.4, q.y, p.x + 0.3, p.y, 1.2, 0.85, L.C.tail.b); }
    },
    fluegel: function (P, R, pose, L, an) { // Geierfersen: steife Federn, die am Fersengelenk nach hinten stehen
      var i, o, T = L.C.body;
      if (an === 'seite') { o = L.huefte; for (i = 0; i < 4; i++) K(P, o.x - 1, o.y + 1.4 + i * 0.7, o.x - 6.4 + i * 0.7, o.y + 4 + i * 1.1, 1.4, 0.4, i & 1 ? T.d : T.b); }
    },
    kopf: function (P, R, pose, L, an) { // Kehlwamme
      var H = L.H, g = L.ks; if (an === 'seite') { K(P, H.x + 1.6 * g, H.y + 2.4 * g, H.x + 0.7 * g, H.y + 5.6 * g, 0.8 * g, 0.5 * g, L.C.comb.d); }
      else { E(P, H.x + L.yaw, H.y + 4.4 * g, 0.8 * g, 1.5 * g, 0, L.C.comb.d); }
    }
  }
});

// Cochin: Federkugel ohne sichtbare Beine, hinten höher als vorn
B.melde('cochin', {
  form: { rumpf: { l: 1.06, h: 1.36, breite: 1.45, neigung: 0.1, brust: 1.25 }, hals: { l: 0.92, dick: 1.4, winkel: 0.05 }, kopf: 0.88, bein: { l: 0.42, dick: 1.3, federn: 1.4, abstand: 1.5 }, kamm: 'single', kammGross: 0.85, lappenGross: 0.9, schwanz: { form: 'kissen', l: 1.15 }, feder: 'weich', ohr: { farbe: '#c8302e', gross: 0.9 } },
  farben: { body: '#e3b04a', hackle: '#efbd4e', saddle: '#ecb84c', wing: '#d8a240', bar: '#cc9436', tail: '#cf983a', sheen: '#e3b04a', breast: '#eabb5c', fuss: '#dca746', beak: '#e0b850', leg: '#d9b545', comb: '#cc2a2c', iris: '#b8501a' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { // Plusterhosen, die den Flügel halb verschlucken, und Federteppich
      var C = L.C, i, o, a;
      if (an === 'seite') { var t = h.clamp(pose.kick || 0, 0, 1), z = 1 - t * 0.42; o = L.V(-1.5 - t * 1.5, -8.5 - t * 2.4); for (i = 0; i < 9; i++) { a = Math.PI + 0.35 - i * 0.44; E(P, o.x + Math.cos(a) * 6.6 * z, o.y + 0.6 + Math.sin(a) * 3.4 * z, 2.2, 1.9, 0, i & 1 ? C.body.d : C.body.b); } E(P, o.x, o.y, 6.8 * z, 4.2 * z, 0, h.fuell(C.body, { edge: false })); if (t > 0.3) return; reihe(P, L, -5, -9.4, 2.4, -9.2, 5, 1.6, 0.55, C.body.d, 1.4); reihe(P, L, -3.4, -11.2, 1.6, -11, 4, 1.4, 0.5, C.body.d, 1); }
      else for (i = 0; i < 9; i++) { a = L.V(-6.4 + i * 1.6, -9 + (i & 1) * 1.3); E(P, a.x, a.y, 1.9, 1.6, 0, i & 1 ? C.body.b : C.body.d); }
    }
  }
});

// Jersey Giant: langer schwarzer Balken mit Käferglanz, dunkle Säulenbeine mit gelben Sohlen
B.melde('jerseygiant', {
  form: { rumpf: { l: 1.36, h: 1.2, breite: 1.3, neigung: -0.08, brust: 1.15 }, hals: { l: 1.12, dick: 1.22 }, kopf: 1.02, bein: { l: 1.05, dick: 1.75, abstand: 1.4, schenkel: 1.12 }, sporn: { zahl: 1, l: 1.2 }, kamm: 'single', kammGross: 1.35, lappenGross: 1.35, schwanz: { form: 'sichel', l: 0.72, winkel: -0.18 }, feder: 'hart' },
  farben: { body: '#1d2126', hackle: '#23382f', saddle: '#22362e', wing: '#1f262a', bar: '#2a6048', tail: '#15191c', sheen: '#2f7a55', breast: '#1b1f24', beak: '#2e2c2c', leg: '#3a3f3c', comb: '#cc2628', iris: '#3a1e12' },
  ebenen: {
    fluegel: function (P, R, pose, L, an) { // Glanzbänder
      var S = L.C.sheen, b = L.C.bar;
      if (an === 'seite') { reihe(P, L, -10, -20, -2.4, -20.4, 6, 2.2, 0.55, S.d, -0.5); if (ruht(pose)) { reihe(P, L, -5.4, -17.6, 3, -18.4, 6, 2, 0.6, b.b); reihe(P, L, -7, -15.7, 1.6, -16.4, 6, 2, 0.6, S.d); } }
      else { reihe(P, L, -5, -14, 5, -14, 6, 1.6, 0.5, S.d, 2.4); reihe(P, L, -4, -11, 4, -11, 5, 1.6, 0.5, b.d, 2); }
    },
    vorn: function (P, R, pose, L, an) { // gelbe Sohlen an den Zehenspitzen
      if (an !== 'vorn') return; var s, x, f = ton('#d2a83a').b; for (s = -1; s < 2; s += 2) { x = s * (3.9 * 1.4 * Math.sqrt(1.3) + (pose.stance || 0)) + L.yaw * 0.8; K(P, x - 2.2, 1.5, x + 2.2, 1.5, 0.35, 0.35, f); }
    }
  }
});

// Orpington: tiefe Glocke, Unterrock aus weichen Reihen, helle Beine schauen gerade noch heraus
B.melde('orpington', {
  form: { rumpf: { l: 1.05, h: 1.42, breite: 1.34, neigung: -0.1, brust: 1.32 }, hals: { l: 0.86, dick: 1.3, winkel: -0.08 }, kopf: 0.86, bein: { l: 0.62, dick: 1.25, abstand: 1.25 }, kamm: 'single', kammGross: 0.8, lappenGross: 0.85, ohr: { farbe: '#cc3430', gross: 0.8 }, schwanz: { form: 'sichel', l: 0.5, winkel: 0.1, n: 1 }, feder: 'weich' },
  farben: { body: '#c4834a', hackle: '#d89a5c', saddle: '#d09254', wing: '#b87840', bar: '#a86a34', tail: '#9c602e', sheen: '#bc7a40', breast: '#d0905a', beak: '#ecdcc4', leg: '#ecdccc', comb: '#d02c2e', iris: '#a8401a' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) {
      var C = L.C, i, p; if (an !== 'seite') { for (i = 0; i < 3; i++) reihe(P, L, -5.4, -15 + i * 3, 5.4, -15 + i * 3, 6, 1.8, 0.55, C.breast.d, 2); return; }
      reihe(P, L, 2.5, -12, 9.4, -14, 4, 1.8, 0.6, C.breast.d, 1); reihe(P, L, 1.8, -9.6, 7.8, -11.4, 4, 1.8, 0.6, C.breast.d, 1);
    },
    fluegel: function (P, R, pose, L, an) { // Unterrock: gestufter Saum rund um den Bauch, über den Schenkeln
      var C = L.C, i, p, a; if (an === 'seite') { for (i = 0; i < 7; i++) { p = L.V(-7.2 + i * 2.1, -8.7 + Math.sin(i / 6 * Math.PI) * 1); E(P, p.x, p.y, 1.9, 1.7, 0, i & 1 ? C.body.d : C.body.b); } reihe(P, L, -7.4, -11, 4.6, -10.8, 7, 1.9, 0.6, C.body.d, 1.2); }
      else for (i = 0; i < 9; i++) { p = L.V(-6.4 + i * 1.6, -8.9 + Math.sin(i / 8 * Math.PI) * 1.2); E(P, p.x, p.y, 1.8, 1.6, 0, i & 1 ? C.body.d : C.body.b); }
    }
  }
});

// Dong Tao: Drachenbeine, nackte rote Brust, kurzes Gefieder
B.melde('dongtao', {
  form: { rumpf: { l: 1.1, h: 1.18, breite: 1.3, neigung: -0.34, brust: 1.25 }, hals: { l: 1, dick: 1.25 }, kopf: 1.04, bein: { l: 1.12, dick: 3.5, schuppen: 1.1, abstand: 1.9, schenkel: 1.14 }, sporn: { zahl: 1, l: 0.6 }, kamm: 'walnut', kammGross: 1.35, lappen: 1, lappenGross: 0.8, braue: 0.7, schwanz: { form: 'sichel', l: 0.55, winkel: -0.1 }, feder: 'hart', haut: '#d4604e' },
  farben: { body: '#47201a', hackle: '#b4561e', saddle: '#a84c1c', wing: '#6e2a14', bar: '#1f4a40', tail: '#17191d', sheen: '#2b6a50', breast: '#331a18', beak: '#cfa04e', leg: '#d08a4c', comb: '#c8242a', iris: '#f0a030' },
  ebenen: {
    rumpf: function (P, R, pose, L, an) { // nackte Haut an Kropf und Brust mit Falten
      var T = L.C.haut, o = L.V(an === 'seite' ? 8.2 : 0, an === 'seite' ? -16.6 : -14.4), i;
      if (an === 'seite') { E(P, o.x + 0.2, o.y, 3.5, 5.2, L.lean - 0.15, h.fuell(T, { edge: false })); for (i = 0; i < 4; i++) K(P, o.x - 1.4, o.y - 2 + i * 1.5, o.x + 1.6, o.y - 2.5 + i * 1.5, 0.3, 0.3, T.d); }
      else { E(P, o.x, o.y - 1, 5, 5.6, 0, h.fuell(T, { edge: false })); for (i = 0; i < 4; i++) K(P, o.x - 2.6, o.y - 0.6 + i * 1.4, o.x + 2.6, o.y - 0.6 + i * 1.4, 0.3, 0.3, T.d); }
    },
    kopf: function (P, R, pose, L, an) { // Hautfalten am Hals unter dem Ohr
      if (an !== 'seite') return; var H = L.H, g = L.ks, T = L.C.haut; K(P, H.x - 0.6 * g, H.y + 2.2 * g, H.x + 1.6 * g, H.y + 4.6 * g, 1.2 * g, 0.8 * g, T.b); K(P, H.x - 0.4 * g, H.y + 3.4 * g, H.x + 1.4 * g, H.y + 3.6 * g, 0.28, 0.28, T.o);
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
