// WAS DIE DATEI TUT: Hahnenrassen der Gruppe X „Kuriose“ (AT3 Schritt HU4h, HUEHNER_FAHRPLAN.md): Scots Dumpy, Phoenix, Kadaknath, Ceylon Junglefowl, Ohiki. Meldet Form, Farben und eigene Malschritte bei zeichner.js an.
(function (root) {
'use strict';
var B = root.AT3HAHNBILD || require('./zeichner.js'), h = B.hilfe, K = h.kapsel, O = h.ellipse, TON = {};
var ton = function (x) { return TON[x] || (TON[x] = h.tone(x)); }; // eigene Farben, einmal gerechnet
// Fluegel wie im Zeichner (Seite: der nahe, vorn: beide), damit Zeichnung in jeder Haltung auf dem Gefieder sitzt
function fluegel(l, p, an) {
  var F = l.F, w = h.clamp(p.wing || 0, 0, 1.3), z = 1 - Math.min(1, w), fl = Math.sin(p.flap || 0) * 0.4 * w, q, c, s;
  if (an === 'seite') {
    q = Math.sqrt(F.rumpf.l * F.rumpf.h); var th = w * 0.85 + fl + F.haltung * z, a = th + l.lean * (1 - (1 - z) * (F.rumpf.neigung ? 0.35 : 0)); c = Math.cos(a); s = Math.sin(a);
    return [{ x: l.schulter.x - 4.6 * q * c - 2.4 * q * s, y: l.schulter.y - 4.6 * q * s + 2.4 * q * c, rx: (7.6 + w * 2.4) * q, ry: (4.3 + w * 1.4) * q, rot: l.lean - 0.12 + th * 0.6 + F.haltung * 0.4 * z }];
  }
  var b = l.breite, v = l.V(0, -14).y - l.V(0, -15).y, hg = Math.max(0, -F.haltung), yaw = l.yaw; q = Math.sqrt(b * v);
  return [-1, 1].map(function (n) {
    if (w <= 0.3) { var ry = 6.4 * v * (1 + hg * 0.12); return { x: n * (8.2 * b + hg * 0.8) + yaw * 0.8, y: Math.min(l.rumpf.y + 1.4 * v + hg * 2.4 * v, 0.4 - ry), rx: 2.5 * Math.sqrt(b), ry: ry, rot: -n * (0.12 - hg * 0.05) }; }
    var phi = -n * (w * 1.85 + fl), len = (7.2 + w * 3.2) * q;
    return { x: n * 6.4 * b + yaw - Math.sin(phi) * len * 0.78 + n * 2.2 * (1 - w * 0.6), y: l.rumpf.y - 4.9 * v + Math.cos(phi) * len * 0.78, rx: (3.6 + w * 0.6) * q, ry: len, rot: phi + n * 0.1 };
  });
}
function auf(e, u, v) { var c = Math.cos(e.rot), s = Math.sin(e.rot), x = u * e.rx, y = v * e.ry; return { x: e.x + x * c - y * s, y: e.y + x * s + y * c }; } // Punkt auf einem Koerperteil
// Lange Federn, die fallen und schleifen. T, T2 = Farben im Wechsel
function fall(P, l, an, T, T2, o) {
  var sv = P.schwanz, sd = an === 'vorn' ? (l.yaw >= 0 ? -1 : 1) : -1, q = { n: 5, faecher: 0.1, bogen: 0.3, l: 20, dl: 1.4, r0: 1, r1: 0.4, teile: 9, dy: 0.4, schwer: 1, zerrupft: l.A.scruffy, seed: l.A.markSeed, weit: (an === 'vorn' ? 30 : 37.3) / l.k }, k;
  for (k in o) q[k] = o[k]; if (an === 'vorn') { q.quer = -sd; if (sd > 0) { q.dir = Math.PI - q.dir; q.faecher = -q.faecher; } }
  if (Math.abs(P.sn || P.rs || 0) > 0.9) { q.bogen = Math.max(q.bogen, 0.42); q.l = Math.min(q.l, 30); q.dl = Math.max(q.dl, -1.6); q.teile = Math.min(q.teile, 11); } // liegt er, fallen sie zu Boden statt aufzuragen
  P.schwanz = true; h.federn(P, { tail: T, sheen: T2 }, q); P.schwanz = sv;
}
// Scots Dumpy: schwerer Rumpf knapp ueber dem Boden, dunkel gesperbert bis in den Schwanz, Bauchfedern streifen den Boden
B.melde('dumpy', {
  form: { rumpf: { l: 1.2, h: 1.06, brust: 1, breite: 1.2, neigung: 0.03 }, hals: { l: 0.95, dick: 1.15 }, kopf: 1.05, kamm: 'single', kammGross: 1.2, lappenGross: 1.15, schwanz: { form: 'sichel', l: 0.86, n: 1, winkel: 0.02 }, bein: { l: 0.17, dick: 1.25, abstand: 1.15 }, muster: 'barred', sporn: { l: 0.5 } },
  farben: { body: '#8d9096', hackle: '#a9abb0', wing: '#84878e', bar: '#4a4d55', tail: '#5e6169', sheen: '#8d9096', breast: '#90939a', pattern: '#2b2d35', beak: '#d8cdb8', leg: '#dcd2c0', comb: '#d02a2c', iris: '#c8501e' },
  ebenen: {
    hinten: function (P, R, p, l, an) { // helle Querbinden auf den Sicheln
      if (p.dead || l.A.scruffy > 0.15) return; var s = l.schwanz, W = ton('#b9bbc0').b, i, a, v = an === 'vorn', sd = v && l.yaw < 0 ? 1 : -1; for (i = 0; i < 8; i++) { var r = 4.6 + (i % 4) * 1.6, x, y; a = (v ? -Math.PI / 2 + sd * 0.42 : -1.98 + l.lean) + (i > 3 ? 0.3 : 0.05) * sd - (r - 4) * 0.045 * (v ? -sd : 1); x = s.x + Math.cos(a) * r; y = s.y + Math.sin(a) * r; K(P, x - Math.sin(a) * 1.1, y + Math.cos(a) * 1.1, x + Math.sin(a) * 1.1, y - Math.cos(a) * 1.1, 0.36, 0.36, W); }
    },
    rumpf: function (P, R, p, l, an) { // Bauchfransen
      if (p.dead || p.kick || p.crouch > 0.3) return; var i, T = l.C.body, v = an === 'vorn', b = l.rumpf, w = (p.stepN || 0) * 0.25; for (i = 0; i < 8; i++) { var x = b.x + (i - 3.5) * (v ? 1.9 : 1.75) - (v ? 0 : 1); K(P, x, b.y + 5.4, x - 0.5 - w, Math.min(0.1, b.y + 8.6 - Math.abs(i - 3.5) * 0.35), 1.1, 0.4, i & 1 ? T.d : T.b); }
    },
    kopf: function (P, R, p, l, an) { // Binden im Behang
      var c = l.hals, D = ton('#3f424b').b, i, v = an === 'vorn'; for (i = 0; i < 4; i++) { var y = c.y - 0.6 + i * 1.7, w = v ? 3.2 + i * 0.5 : 2.2 + i * 0.3, x = c.x - (v ? 0 : 1.1 + i * 0.25); if (v && i < 1) continue; K(P, x - w, y, x, y + 0.55, 0.36, 0.36, D); K(P, x, y + 0.55, x + w * (v ? 1 : 0.7), y, 0.36, 0.36, D); }
    }
  }
});
// Phoenix: lange schmale Sicheln steigen erst hoch auf und fallen dann im Bogen weit auf den Boden
B.melde('phoenix', {
  form: { rumpf: { l: 1, h: 0.86, neigung: -0.4, brust: 1.12 }, hals: { l: 1.12, winkel: -0.05 }, kamm: 'single', kammGross: 1.3, lappenGross: 1.15, ohr: { farbe: '#f6f3ea', gross: 0.8 }, schwanz: { form: 'sichel', l: 0.75, winkel: 0.1 }, bein: { l: 1.12, dick: 0.9 }, sporn: { l: 1.2 } },
  farben: { body: '#22242c', hackle: '#f3f1ea', saddle: '#efece2', wing: '#f0ede3', bar: '#24407a', tail: '#14171d', sheen: '#266a5a', breast: '#1b1d25', beak: '#8f8a80', leg: '#6d7a86', comb: '#d8282c', iris: '#d0501e' },
  ebenen: {
    hinten: function (P, R, p, l, an) { fall(P, l, an, ton('#1a2a2c'), ton('#2f7c69'), { wurzel: { x: l.schwanz.x, y: l.schwanz.y - 0.5 }, n: 6, dir: (p.dead ? -2.3 : -1.42) + (an === 'seite' ? l.lean * 0.6 : 0), faecher: p.dead ? 0.09 : -0.09, bogen: 0.19, l: 82, dl: -4, r0: 1.15, r1: 0.4, teile: 19, dy: 0.3 }); },
    rumpf: function (P, R, p, l, an) { if (an === 'seite') { fall(P, l, an, l.C.saddle, ton('#d3d2cb'), { wurzel: l.V(-5.6, -20), n: 6, dir: 2.6 + l.lean, faecher: -0.06, bogen: 0.1, l: 11.5, dl: -0.9, r0: 1.05, r1: 0.35, teile: 5, dy: 0.6 }); } },
    fluegel: function (P, R, p, l, an) { fluegel(l, p, an).forEach(function (e) { var i, a, b, W = ton('#f7f5ee'); for (i = 0; i < 3; i++) { a = an === 'seite' ? auf(e, -0.35 - i * 0.05, 0.5 - i * 0.02) : auf(e, 0, 0.45); b = an === 'seite' ? auf(e, -0.9 + i * 0.08, 0.02 + i * 0.18) : auf(e, -0.35 + i * 0.35, 0.86); K(P, a.x, a.y, b.x, b.y, 0.4, 0.6, i & 1 ? W.d : W.b); } }); }
  }
});
// Kadaknath: alles dunkel, auch Kamm, Gesicht und Rachen; schlank, straff, violetter und stahlblauer Schimmer
B.melde('kadaknath', {
  form: { rumpf: { l: 1, h: 0.76, neigung: -0.52, brust: 1.05, breite: 0.86 }, hals: { l: 1.22, dick: 0.85, winkel: 0.05 }, kopf: 0.95, kamm: 'single', kammGross: 1.25, lappenGross: 1.1, ohr: { farbe: '#3c5c7c', gross: 0.6 }, schwanz: { form: 'sichel', l: 1.3, winkel: -0.12, n: -1 }, bein: { l: 1.5, dick: 0.9 }, feder: 'hart', sporn: { l: 1.4 } },
  farben: { body: '#1d2030', hackle: '#2a3354', wing: '#232a42', bar: '#3a4a86', tail: '#141626', sheen: '#3d3f7c', breast: '#1a1c2a', beak: '#22222a', leg: '#5a5e68', comb: '#57305f', face: '#3b2446', iris: '#1c1418', mouth: '#0e0c14' },
  ebenen: {
    fluegel: function (P, R, p, l, an) { var G = ton('#5a68b4'); fluegel(l, p, an).forEach(function (e) { for (var i = 0; i < 4; i++) { var a = an === 'seite' ? auf(e, 0.45 - i * 0.28, -0.4) : auf(e, 0, -0.6 + i * 0.25), b = an === 'seite' ? auf(e, 0.27 - i * 0.28, -0.25) : auf(e, 0.25, -0.5 + i * 0.25); K(P, a.x, a.y, b.x, b.y, 0.36, 0.2, G.b); } }); },
    kopf: function (P, R, p, l, an) { // Stahlglanz: feine Lanzettfedern am Hals, Lichtkante am Kamm
      var c = l.hals, H = l.H, g = l.ks, S = ton('#6a78c0'), V = ton('#8a5a96').b, i, v = an === 'vorn'; for (i = 0; i < 6; i++) { var x = v ? c.x + (i - 2.5) * 1.5 : c.x - 1.9 + (i % 3) * 1.5, y = v ? c.y + 2.6 + (i & 1) : c.y + (i > 2 ? 2.6 : -0.6); K(P, x, y, x - (v ? 0 : 0.5), y + 2, 0.32, 0.16, i & 1 ? S.d : S.b); }
      if (!v) for (i = 0; i < 3; i++) K(P, H.x + (-1.9 + i * 1.7) * g, H.y - 3.4 * g, H.x + (-2.1 + i * 1.7) * g, H.y - 5.2 * g, 0.3 * g, 0.2 * g, V);
    }
  }
});
// Ceylonhuhn: Flammenleib, purpurner Schwanz und Fluegel, glatter roter Kamm mit gelbem Herz, violetter Kehlfleck
B.melde('ceylonjungle', {
  form: { rumpf: { l: 1.02, h: 0.78, neigung: -0.06, brust: 1.02 }, hals: { l: 1.08, dick: 0.95, winkel: 0.12 }, kamm: 'smooth', kammGross: 1, lappenGross: 1.25, schwanz: { form: 'sichel', l: 1.2, winkel: -0.42 }, bein: { l: 1.1, dick: 0.85 }, feder: 'hart', sporn: { l: 1.8 } },
  farben: { body: '#c8481a', hackle: '#f0a022', saddle: '#e2701c', wing: '#d9581c', bar: '#4a2a78', tail: '#2a1a48', sheen: '#6a3aa0', breast: '#dd6a1c', beak: '#a88a62', leg: '#d8a070', comb: '#d8241e', face: '#d23a28', iris: '#f0c83a' },
  ebenen: {
    rumpf: function (P, R, p, l, an) { // Flammen: spitze Federn, dunkler Schaft
      var i, j, D = ton('#7a1f10'), G = ton('#f6b23a'), v = an === 'vorn', e = v ? { x: l.brust.x, y: l.brust.y, rx: 6.4, ry: 7, rot: 0 } : { x: l.brust.x - 0.8, y: l.brust.y, rx: 6.2, ry: 5.2, rot: l.lean }; for (j = 0; j < 3; j++) for (i = 0; i < 4; i++) { var a = auf(e, -0.6 + i * 0.4 + (j & 1) * 0.16, -0.6 + j * 0.5), dx = v ? 0 : -0.9; K(P, a.x, a.y, a.x + dx, a.y + 2.3, 0.72, 0.2, G.b); K(P, a.x, a.y + 0.2, a.x + dx * 0.8, a.y + 1.9, 0.26, 0.14, D.b); }
    },
    kopf: function (P, R, p, l, an) { // Kammherz, Kehlfleck, Lanzetten am Hals
      var H = l.H, g = l.ks, Y = ton('#f8cc2e'), V = ton('#6a2f9c'), c = l.hals, D = ton('#a8401a').b, i, v = an === 'vorn', A = l.A.combSize;
      if (v) { O(P, H.x + l.yaw * 0.5 * g, H.y - 4.6 * g, 0.75 * g, 1.7 * A * g, 0, Y.b); O(P, c.x, c.y + 1.8, 1.5, 1.1, 0, V.b); }
      else { O(P, H.x - 0.5 * g, H.y - 3.9 * g, 2 * g * Math.sqrt(A), 1.35 * A * g, -0.14, Y.b); O(P, H.x - 0.8 * g, H.y - 4.2 * g, 1.1 * g, 0.6 * g, -0.14, Y.l); O(P, H.x + 0.5 * g, H.y + 5.6 * g, 1.1, 0.8, 0.5, V.b); }
      for (i = 0; i < 6; i++) { var x = v ? c.x + (i - 2.5) * 1.6 : c.x - 2.5 + (i % 3) * 1.5, y = v ? c.y + 3.4 + (i & 1) * 0.8 : c.y + (i > 2 ? 2.6 : -0.4); K(P, x, y, x - (v ? 0 : 0.6), y + 1.9, 0.3, 0.14, D); }
    }
  }
});
// Ohiki: runder Zwerg auf Stummelbeinen, goldener Sattel und Schwanz schleifen weit hinterher
B.melde('ohiki', {
  form: { rumpf: { l: 0.86, h: 1.02, neigung: -0.1, brust: 1.22, breite: 1.02 }, hals: { l: 0.85, dick: 1.1, winkel: -0.1 }, kopf: 1.12, kamm: 'single', kammGross: 1.1, ohr: { farbe: '#f4f1e6', gross: 0.75 }, schwanz: { form: 'schleppe', l: 0.95, n: -1 }, bein: { l: 0.3, dick: 0.9, abstand: 1.15 }, sporn: { l: 0.3 } },
  farben: { body: '#2a2220', hackle: '#eba83a', saddle: '#e08a26', wing: '#8a2f18', bar: '#23405e', tail: '#171a1f', sheen: '#2f6a56', breast: '#201c1e', beak: '#a8987a', leg: '#a8a860', comb: '#d42a2c', iris: '#d0602a' },
  ebenen: {
    rumpf: function (P, R, p, l, an) { fall(P, l, an, l.C.saddle, ton('#f2bc54'), { wurzel: an === 'seite' ? l.V(-4.6, -20.4) : { x: l.schwanz.x, y: l.schwanz.y }, n: an === 'seite' ? 8 : 4, dir: 2.85 + (an === 'seite' ? l.lean : -0.2), faecher: -0.05, bogen: 0.2, l: an === 'seite' ? 30 : 17, dl: -1.9, r0: 1.05, r1: 0.4, teile: 9, dy: 0.55 }); }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
