// WAS DIE DATEI TUT: Hahnenrassen der Gruppe F „Schleppen und Zwerge“ (AT3 Schritt HU4h, HUEHNER_FAHRPLAN.md): Onagadori, Yokohama, Sebright, Chabo, Serama. Meldet Form, Farben und eigene Malschritte bei zeichner.js an.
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
var SILBER = '#ebe9e0';
// Onagadori: Schleppe mit weissen Federn darin, dazu silberner Sattel, der bis auf den Boden rieselt
B.melde('onagadori', {
  form: { rumpf: { l: 0.95, h: 0.78, neigung: -0.08 }, hals: { l: 1.12, dick: 0.9 }, kamm: 'single', kammGross: 0.95, ohr: { farbe: '#f4f1e6', gross: 0.9 }, schwanz: { form: 'schleppe', l: 1.1, n: 1 }, bein: { l: 1.05, dick: 0.85 } },
  farben: { body: '#25252b', hackle: SILBER, saddle: '#e4e1d6', wing: '#dedbd0', bar: '#1f2b52', tail: '#17191f', sheen: '#2f625c', breast: '#1f1f26', beak: '#b9b4a4', leg: '#8b9a5b', comb: '#cc2a2c', iris: '#c8642a' },
  ebenen: {
    hinten: function (P, R, p, l, an) { fall(P, l, an, ton('#dfe2dc'), ton('#8fa39c'), { wurzel: { x: l.schwanz.x, y: l.schwanz.y - 0.6 }, n: 3, dir: -2.35 + (an === 'seite' ? l.lean : 0), faecher: 0.16, bogen: 0.33, l: 38, dl: 2, r0: 0.9, r1: 0.4, teile: 14 }); },
    rumpf: function (P, R, p, l, an) { if (an === 'seite') fall(P, l, an, l.C.saddle, ton('#c9c9c2'), { wurzel: l.V(-5.4, -20), n: 8, dir: 2.8 + l.lean, faecher: -0.035, bogen: 0.1, l: 29, dl: -2, r0: 1, r1: 0.35, teile: 8, dy: 0.55 }); }
  }
});
// Yokohama: waagrecht, weiss, roter Sattel, rote Brust mit weissen Perlen
B.melde('yokohama', {
  form: { rumpf: { l: 1.12, h: 0.8, neigung: 0.1, brust: 0.95 }, hals: { l: 1.05, dick: 0.85, winkel: 0.34 }, kamm: 'walnut', kammGross: 0.85, lappenGross: 0.55, braue: 0.3, schwanz: { form: 'fasan', l: 0.75, winkel: -0.3 }, muster: 'saddle', bein: { l: 1.05, dick: 0.95 }, feder: 'hart', sporn: { zahl: 1, l: 1.3 } },
  farben: { body: '#efe9dc', hackle: '#f6f2e8', saddle: '#a5301e', wing: '#ece5d6', bar: '#d8cfbd', tail: '#f1ece2', sheen: '#fffdf6', breast: '#a03420', beak: '#e0c060', leg: '#d9b545', comb: '#cf2a2c', iris: '#d0602a' },
  ebenen: {
    hinten: function (P, R, p, l, an) { fall(P, l, an, l.C.tail, l.C.sheen, { wurzel: { x: l.schwanz.x, y: l.schwanz.y - 0.4 }, n: 6, dir: -2.72 + (an === 'seite' ? l.lean : 0.5), faecher: 0.07, bogen: 0.13, l: 37 - 26 * h.clamp(p.lean || 0, 0, 0.6), dl: -1.6, r0: 1.35, r1: 0.4, teile: 11, dy: 0.45 }); },
    rumpf: function (P, R, p, l, an) {
      var i, e = { x: l.brust.x, y: l.brust.y, rx: 5, ry: 5.4, rot: l.lean }, W = ton('#f4ecdc').b, a;
      for (i = 0; i < 9; i++) { a = auf(e, -0.45 + (i % 3) * 0.45 + (i > 2 && i < 6 ? 0.2 : 0), -0.35 + Math.floor(i / 3) * 0.42); O(P, a.x, a.y, 0.55, 0.42, 0, W); }
      if (an === 'seite') fall(P, l, an, l.C.saddle, ton('#c4543a'), { wurzel: l.V(-6, -20), n: 6, dir: 2.7 + l.lean, faecher: -0.05, bogen: 0.12, l: 13, dl: -0.9, r0: 1, r1: 0.35, teile: 5, dy: 0.5 });
    }
  }
});
// Sebright: jede Feder schwarz gesaeumt, auch Schwanz und Hals; der Schwanz ist ein Hennenfaecher
B.melde('sebright', {
  form: { rumpf: { l: 0.84, h: 0.95, neigung: -0.42, brust: 1.35 }, hals: { l: 0.95, winkel: -0.3, dick: 0.95 }, kamm: 'rose', kammGross: 0.95, lappenGross: 0.8, ohr: { farbe: '#8a4a5e', gross: 0.6 }, fluegel: { haltung: 'haengend' }, schwanz: { form: 'faecher', l: 0.5 }, muster: 'laced', bein: { l: 0.9, dick: 0.8 }, sporn: { l: 0.5 } },
  farben: { body: '#d79a34', hackle: '#dca23c', wing: '#cf9230', bar: '#c8892a', tail: '#c98c2c', sheen: '#d79a34', breast: '#dda440', pattern: '#1a1719', beak: '#4c4248', leg: '#66727f', comb: '#a4283e', face: '#7a2f44', iris: '#5a2a18' },
  ebenen: {
    hinten: function (P, R, p, l, an) {
      var i, s = l.schwanz, S = l.C.pat.d, G = ton('#dba03a'), v = an === 'vorn', a, x, y, le = 9.4, w = v ? { x: -l.yaw * 2, y: s.y + 1 } : s;
      for (i = 0; i < 6; i++) { if (v) le = 13; a = v ? -Math.PI / 2 + (i - 2.5) * 0.3 : -1.72 + l.lean - (5 - i) * 0.2; x = w.x + Math.cos(a) * le; y = w.y + Math.sin(a) * le; K(P, w.x, w.y, x, y, 1.2, 1.95, S); K(P, w.x, w.y, x - Math.cos(a) * 0.2, y - Math.sin(a) * 0.2, 0.7, 1.25, i & 1 ? G.b : G.l); K(P, w.x, w.y, x - Math.cos(a), y - Math.sin(a), 0.25, 0.2, G.d); }
    },
    kopf: function (P, R, p, l, an) { // Saeume am Behang
      var i, j, S = l.C.pat.b, v = an === 'vorn', c = l.hals, n = v ? 4 : 3, x, y; for (j = 0; j < 3; j++) for (i = 0; i < n; i++) { x = c.x + (i - (n - 1) / 2 + (j & 1) * 0.5) * 2.1 - (v ? 0 : 0.8); y = c.y + 0.4 + j * 1.75; K(P, x - 0.8, y, x, y + 0.75, 0.28, 0.28, S); K(P, x, y + 0.75, x + 0.8, y, 0.28, 0.28, S); }
    }
  }
});
// Chabo: fast ohne Beine, Schwanz wie zwei Schwerter ueber dem Kopf, schwarz mit weissem Rand
B.melde('chabo', {
  form: { rumpf: { l: 0.82, h: 0.95, neigung: -0.12, brust: 1.2 }, hals: { l: 0.85, winkel: -0.18 }, kopf: 1.1, kamm: 'single', kammGross: 1.75, lappenGross: 1.6, fluegel: { haltung: 'haengend' }, schwanz: { form: 'steil', l: 1.35, winkel: 0.02 }, bein: { l: 0.16, dick: 0.9, abstand: 1.2 }, sporn: { l: 0.3 } },
  farben: { body: '#f0eadd', hackle: '#f7f3ea', wing: '#e9e2d3', bar: '#ddd4c2', tail: '#17191f', sheen: '#2c5148', breast: '#f2ecdf', beak: '#e0c060', leg: '#d9b545', comb: '#d4282a', iris: '#c8501e' },
  ebenen: {
    hinten: function (P, R, p, l, an) { // Schwertsicheln mit weissem Saum
      var W = l.C.breast.b, D = ton('#1a1d24'), G = ton('#2f5a50'), v = an === 'vorn', s = l.schwanz, i, j, a, x, y, nx, ny, L = 27 / l.k;
      for (i = 0; i < 2; i++) for (var t = 0; t < 2; t++) { a = v ? -Math.PI / 2 + (l.yaw >= 0 ? -1 : 1) * (0.12 + i * 0.3) : -1.63 + l.lean * 0.7 - i * 0.27; x = s.x; y = s.y; for (j = 0; j < 4; j++) { nx = x + Math.cos(a) * L * (1 - i * 0.18) / 4; ny = y + Math.sin(a) * L * (1 - i * 0.18) / 4; K(P, x, y, nx, ny, (j ? 1.95 : 1.5) - (j > 2 ? 0.3 : 0) - t * 0.62, (j > 2 ? 0.75 : 1.95) - t * 0.5, t ? (j & 1 ? D.b : i ? D.l : G.b) : W); x = nx; y = ny; a -= (v ? (l.yaw >= 0 ? 1 : -1) : 1) * 0.09; } }
    },
    fluegel: function (P, R, p, l, an) { fluegel(l, p, an).forEach(function (e) { for (var i = 0; i < 3; i++) { var a = an === 'seite' ? auf(e, -0.25, -0.1 + i * 0.32) : auf(e, -0.35 + i * 0.35, 0.2), b = an === 'seite' ? auf(e, -0.86 + Math.abs(i - 1) * 0.08, -0.16 + i * 0.3) : auf(e, -0.2 + i * 0.2, 0.86); K(P, a.x, a.y, b.x, b.y, 0.32, 0.3, i & 1 ? l.C.wing.o : ton('#24262c').b); } }); }
  }
});
// Serama: Brust hoeher als der Kopf, Kopf weit zurueck, Fluegel wie zwei Saebel senkrecht
B.melde('serama', {
  form: { rumpf: { l: 0.86, h: 0.92, neigung: -0.85, brust: 1.35, breite: 0.95 }, hals: { l: 0.78, winkel: -0.95, dick: 0.9 }, kopf: 1.02, kamm: 'single', kammGross: 1.05, lappenGross: 0.9, fluegel: { haltung: 'senkrecht' }, schwanz: { form: 'steil', l: 1, winkel: 0.32 }, bein: { l: 0.95, dick: 0.8, abstand: 1.2 }, sporn: { l: 0.4 } },
  farben: [
    { body: '#8a3a1c', hackle: '#e39a34', wing: '#f0e6d2', bar: '#2f5f52', tail: '#1b1e26', sheen: '#2f7362', breast: '#c25a22', saddle: '#b8642a', haube: '#f0e6d2', beak: '#d8b860', leg: '#e0b93e', comb: '#d42a2c' },
    { body: '#ece4d2', hackle: '#f0b24a', wing: '#b4481e', bar: '#27304a', tail: '#22252c', sheen: '#3a6f86', breast: '#f3ecdc', saddle: '#e6c48c', haube: '#b4481e', beak: '#d8b860', leg: '#e0b93e', comb: '#d42a2c' },
    { body: '#262932', hackle: '#d8672a', wing: '#3a4152', bar: '#e8dcc0', tail: '#191b22', sheen: '#5a4a8c', breast: '#2b2f3a', saddle: '#9c4a24', haube: '#e8dcc0', beak: '#8a7a50', leg: '#a8a03e', comb: '#d42a2c' }],
  ebenen: {
    rumpf: function (P, R, p, l, an) { // aufgeblasene Brust ragt bis ans Kinn
      if (p.dead) return; var v = an === 'vorn', T = l.C.breast, W = l.C.haube, b = l.brust, wi = (p.stepN || 0) * 0.12 + (p.beakOpen || 0) * 0.5, x = v ? l.rumpf.x + l.yaw : b.x + 0.7, y = v ? l.rumpf.y - 1.6 : Math.max(b.y - 3, l.H.y + 7.4) - wi, i, j, e, a;
      if (!v && (p.lean || 0) > 0.25) return; e = { x: x, y: y, rx: v ? 6.4 : 5.6, ry: v ? 5.8 : 6.6, rot: v ? 0 : 0.12 };
      O(P, e.x, e.y, e.rx, e.ry, e.rot, h.fuell(T, { edge: false })); for (j = 0; j < 3; j++) for (i = 0; i < 3; i++) { a = auf(e, (i - 1) * 0.42 + (j & 1) * 0.2 - 0.05, -0.38 + j * 0.42); K(P, a.x - 0.5, a.y, a.x + 0.5, a.y + 0.2, 0.42, 0.3, i + j & 1 ? W.b : T.o); }
    }
  }
});
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
