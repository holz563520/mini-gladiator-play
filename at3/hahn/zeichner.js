// WAS DIE DATEI TUT: Zeichnet Hähne mit Rasse (AT3 Schritt HU1, HUEHNER_FAHRPLAN.md): Baukasten für Rumpf, Hals, Beine, Kamm, Haube, Bart, Schwanz, Federn und Muster, Seite und vorn.
// Hähne ohne R.rasse zeichnet weiter das Original aus hahn-engine.js, Punkt für Punkt gleich. Keine 1.0-Datei geändert.
//  seite(P,R,pose,now), vorn(P,R,pose,now) → Rahmen wie im Original (head, comb, neck, breast, body, wing, legs, eyes), dazu schnabel {x,y} = Schnabelspitze.
//  haken(CF)        umhüllt CF.drawRoosterSide und CF.drawRoosterFront einmal (true, wenn gesetzt).
//  melde(id,{form,farben,ebenen})  meldet eine Rasse an. farben darf eine Liste sein (jedes Tier nimmt eine, z. B. Islandhuhn).
//  laden(basis,grp) → Promise, lädt gruppe-a.js … gruppe-x.js (grp 'a'…'x', auch mehrere 'abc', ohne grp alle). Fehlt eine Datei, ist das kein Fehler.
//  farbenVon(R)     → Farben des Tiers als Hex wie appearance.colors (für fliegende Federn); kleide(R) schreibt sie in R.appearance.colors.
//  gemeldet(id), form(id), mass(R), hilfe {ellipse(P,…), kapsel(P,…), fuell, federn, saum, flaum, auge, tone, …} für eigene Malschritte (schneller als P.ellipse und P.capsule, die weiter gehen).
// FORM (alles freiwillig, Standard = Hahn aus 1.0; Zahlen sind Faktoren, 1 = wie 1.0, wenn nichts anderes steht):
//  rumpf {l, h, neigung (Bogenmaß, minus = aufrecht), brust, breite (von vorn)} · hals {l, dick, nackt 0|1, winkel} · kopf (Größe)
//  bein {l, dick, abstand, schenkel, federn 0–1, schuppen 0–1} · zehen 4|5 · sporn {zahl 0–3, l}
//  kamm single|pea|rose|walnut|horn|butterfly|smooth · kammGross · lappen 0–2 · lappenGross · ohr {farbe, gross} · braue 0–1 · bart 0–1 · bommeln 0–1
//  haube {form kugel|zurueck|vorn|puschel|klein, gross, farbe}
//  schwanz {form sichel|fasan|schleppe|faecher|kissen|steil|peitsche|keiner, l, winkel (minus = steiler), n (mehr Federn)}
//  fluegel {haltung an|haengend|senkrecht|hoch oder Zahl} · feder hart|normal|weich|seide|locken
//  muster solid|barred|speckled|laced|spangled|pencilled|columbian|saddle · haut (Farbe nackter Haut)
// FARBEN: body, hackle, wing, bar, tail, sheen, breast, pattern, beak, comb, face, leg, iris wie appearance.colors, dazu saddle, haube, bart, fuss (Federfüße), haut, mouth (Rachen). Fehlt eine, gilt die nächstliegende.
// EBENEN: {hinten, rumpf, fluegel, kopf, vorn}, je Ansicht (P,R,pose,lage,ansicht 'seite'|'vorn'). lage: H Kopfmitte, ks Kopfgröße, hals, basis, rumpf, brust, schulter, schwanz, huefte (Punkte), lean, breite,
//  F Form, A appearance, C Farbtöne, k Maßstab, V(x,y) Punkt am Rumpf in 1.0-Koordinaten. Gemalt wird in denselben Einheiten wie der Rumpf; der Maßstab steckt schon im Painter.
//  hinten = nach dem Schwanz, vor dem Rumpf · rumpf = nach Brust, vor Schenkel und Flügel · fluegel = nach dem nahen Flügel, vor dem Hals (vorn: nach dem Rumpf) · kopf = nach dem Auge · vorn = zuletzt.
// MASSSTAB: Jedes Tier wird so vergrößert, dass es im Stand von der Seite 34 Einheiten vom Boden bis zur Spitze von Kamm oder Haube misst (von vorn 39,05 wie der Hahn aus 1.0); der Schwanz zählt nicht,
//  bleibt aber höchstens 37 Einheiten hinter und 52 über dem Ursprung (wird sonst gekürzt). Gemessen wird einmal je Tier mit einem Painter, der nichts malt.
// Kosten: nichts, solange kein Hahn mit Rasse gemalt wird. Notausschalter ?hu=0, ?hu1=0 (haken setzt nichts, alles wie 1.0).
(function (root) {
'use strict';
var NODE = typeof module !== 'undefined' && module.exports, Q = root.location && root.location.search || '';
var AUS = /[?&]hu1?=0(?![0-9])/.test(Q);
var SEITE_H = 34, VORN_H = 39.05, HINTEN = 37, VORNE = 38.6, LIEGT = -1, HOCH = 52, GRUPPEN = 'abcdefghijklmnopqrstuvwx';
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, lerp = function (a, b, t) { return a + (b - a) * t; };
var CF0 = null; function CF() { return CF0 || (CF0 = root.CF); }

/* ---------- Anmeldung ---------- */
var STANDARD = {
  rumpf: { l: 1, h: 1, neigung: 0, brust: 1, breite: 0 }, hals: { l: 1, dick: 1, nackt: 0, winkel: 0 }, kopf: 1,
  bein: { l: 1, dick: 1, abstand: 1, schenkel: 0, federn: 0, schuppen: 0 }, zehen: 4, sporn: { zahl: 1, l: 1 },
  kamm: '', kammGross: 1, lappen: 2, lappenGross: 1, ohr: null, braue: 0, bart: 0, bommeln: 0, haube: null,
  schwanz: { form: 'sichel', l: 1, winkel: 0, n: 0 }, fluegel: { haltung: 0 }, feder: 'normal', muster: '', haut: ''
};
var HALTUNG = { an: 0, normal: 0, haengend: -0.45, senkrecht: -1.05, hoch: 0.22 };
var REG = {}, VER = 1;
function mische(a, b) {
  var o = {}, k; for (k in a) o[k] = a[k];
  for (k in b) if (b[k] !== undefined) o[k] = a[k] && typeof a[k] === 'object' && b[k] && typeof b[k] === 'object' ? mische(a[k], b[k]) : b[k];
  return o;
}
function fertig(form) {
  var F = mische(STANDARD, form || {}), h = F.fluegel.haltung;
  F.haltung = typeof h === 'number' ? h : HALTUNG[h] || 0;
  if (!F.bein.schenkel) F.bein.schenkel = F.bein.l > 1 ? 1 + (F.bein.l - 1) * 0.6 : 1 - (1 - F.bein.l) * 0.3;
  if (!F.rumpf.breite) F.rumpf.breite = Math.sqrt(F.rumpf.h);
  if (F.haube) F.haube = mische({ form: 'kugel', gross: 1, farbe: '' }, F.haube);
  if (F.ohr) F.ohr = mische({ farbe: '#f2eee2', gross: 1 }, F.ohr);
  return F;
}
function melde(id, d) { d = d || {}; REG[id] = { form: fertig(d.form), farben: d.farben || null, ebenen: d.ebenen || {} }; VER++; }
var ERSATZ = {};
function satz(id) { // Rasse noch nicht gezeichnet: nur Maß (kg, cm aus rassen.js) und Grundfarbe des Tiers
  if (REG[id]) return REG[id];
  var H = root.AT3HAHN, r = H && H.nach && H.nach[id]; if (!r) return ERSATZ[''] || (ERSATZ[''] = { form: fertig(null), farben: null, ebenen: {} });
  if (ERSATZ[id]) return ERSATZ[id];
  var m = clamp(Math.cbrt(r.kg / 2.6 * Math.pow(58 / r.cm, 3)), 0.72, 1.4);
  return ERSATZ[id] = { form: fertig({ rumpf: { l: 0.5 + m * 0.5, h: m, neigung: clamp((m - 1) * 1.2, -0.35, 0) }, bein: { l: clamp(2.1 - 1.1 * m, 0.45, 1.6), dick: m }, hals: { l: clamp(1.6 - 0.6 * m, 0.7, 1.3), dick: Math.sqrt(m) } }), farben: null, ebenen: {} };
}

/* ---------- Farben ---------- */
var ZART = [-0.16, -0.13, -0.1, -0.05, 0, 0.02, 0.03, 0.04, 0.04]; // wie „tune“ in 1.0, viel schwächer: auch der Jammerhahn behält die Farbe seiner Rasse
function farbenVon(R) {
  var K = CF(), A = R.appearance, S = satz(R.rasse), o = A.colors, f = S.farben, i = (R.quality && R.quality.tier || 5) - 1, sd = A.markSeed || 1, k;
  if (!f) return o;
  if (Array.isArray(f)) f = f[Math.floor(K.hash3(sd % 9973, 3, 71) * f.length) % f.length];
  var dh = (K.hash3(sd % 9973, 5, 17) - 0.5) * 9, dl = (K.hash3(sd % 9973, 9, 23) - 0.5) * 0.045, g = { h: dh, s: ZART[i], l: dl - ZART[i] * 0.2 }, c = {};
  var ton = function (h) { return K.adjust(h, g); };
  var b = f.body || o.body, ha = f.hackle || b, t = f.tail || b;
  var roh = { body: b, hackle: ha, wing: f.wing || b, bar: f.bar || f.wing || b, tail: t, sheen: f.sheen || t, breast: f.breast || b, saddle: f.saddle || ha, fuss: f.fuss || b, haube: S.form.haube && S.form.haube.farbe || f.haube || ha, bart: f.bart || f.haube || ha };
  for (k in roh) c[k] = ton(roh[k]);
  c.pattern = f.pattern ? ton(f.pattern) : null;
  c.beak = f.beak || o.beak; c.comb = f.comb ? K.adjust(f.comb, { l: dl * 0.6 }) : o.comb; c.face = f.face || (f.comb ? K.mix(f.comb, '#b8343a', 0.2) : o.face);
  c.leg = f.leg ? K.adjust(f.leg, { l: dl * 0.6 }) : o.leg; c.iris = f.iris || o.iris; c.haut = S.form.haut || f.haut || c.face; c.mouth = f.mouth || '';
  return c;
}
function kleide(R) { if (R && R.rasse && R.appearance) { var c = farbenVon(R); if (c !== R.appearance.colors) R.appearance.colors = c; } return R; }
function toene(R, S) {
  var K = CF(), c = farbenVon(R), T = K.tone, C = {}, k, px = K.px;
  ['body', 'hackle', 'wing', 'bar', 'tail', 'sheen', 'breast', 'beak', 'comb', 'face', 'leg'].forEach(function (n) { C[n] = T(c[n]); });
  C.head = T(K.adjust(c.hackle, { l: 0.03 })); C.pat = c.pattern ? T(c.pattern) : null;
  C.saddle = c.saddle && c.saddle !== c.hackle ? T(c.saddle) : C.hackle; C.fuss = T(c.fuss || c.body); C.haube = T(c.haube || c.hackle); C.bart = T(c.bart || c.hackle); C.haut = T(c.haut || c.face);
  C.ohr = S.form.ohr ? T(S.form.ohr.farbe) : null;
  C.spur = T(K.mix(c.leg, '#efe6cc', 0.45)); C.legFar = T(K.adjust(c.leg, { l: -0.12 }));
  C.schuppe = T(K.mix(c.leg, '#b3261c', 0.72)); C.schuppeFern = T(K.adjust(K.mix(c.leg, '#b3261c', 0.72), { l: -0.12 }));
  C.iris = px(c.iris); C.irisHi = px(K.adjust(c.iris, { l: 0.2 })); C.pupil = px('#120c0a'); C.white = px('#f4f0e6'); C.brow = px(K.adjust(c.hackle, { l: -0.35 }));
  C.mouth = px(c.mouth || '#5a1418'); C.outline = px('#1a110c'); C.glow = px('#ff6a4a');
  var fern = function (t) { return { b: t.d, d: t.o, l: t.b, o: t.o }; };
  C.wingFern = fern(C.wing); C.patFern = C.pat && fern(C.pat); C.fussFern = fern(C.fuss);
  return C;
}

/* ---------- Raster ---------- */
// Dieselben Formen wie Painter.ellipse und Painter.capsule, aber die Umrechnung steckt einmal vorab in den Achsen statt in jedem Bildpunkt (rund dreimal so schnell).
// Füllfunktionen bekommen hier nur (u, v) bzw. (t, d). Alles andere als ein echter Painter (Messung) bekommt den gewöhnlichen Aufruf.
function malE(P, cx, cy, rx, ry, rot, fill) {
  var g = P.g, s = P.s; if (P.sn === undefined || !(rx > 0) || !(ry > 0)) return P.ellipse(cx, cy, rx, ry, rot, fill);
  var f = P.f, q = P.fwd(cx, cy), X = q[0], Y = q[1], cr = Math.cos(rot || 0), sr = Math.sin(rot || 0), w = g.w, d = g.d, N = typeof fill === 'number';
  var ax = f * cr * P.c - sr * P.sn, ay = f * cr * P.sn + sr * P.c, bx = -f * sr * P.c - cr * P.sn, by = -f * sr * P.sn + cr * P.c; // Halbachsen im Bild
  var hx = Math.hypot(ax * rx, bx * ry) * s, hy = Math.hypot(ay * rx, by * ry) * s, x0 = Math.max(0, Math.floor(X - hx)), x1 = Math.min(w - 1, Math.ceil(X + hx)), y0 = Math.max(0, Math.floor(Y - hy)), y1 = Math.min(g.h - 1, Math.ceil(Y + hy));
  var ux = ax / (s * rx), uy = ay / (s * rx), vx = bx / (s * ry), vy = by / (s * ry), x, y, u, v, c;
  for (y = y0; y <= y1; y++) { var dy = y + 0.5 - Y, dx = x0 + 0.5 - X; u = dx * ux + dy * uy; v = dx * vx + dy * vy; for (x = x0; x <= x1; x++, u += ux, v += vx) if (u * u + v * v <= 1) { c = N ? fill : fill(u, v); if (c) d[y * w + x] = c; } }
}
function malK(P, xa, ya, xb, yb, r1, r2, fill) {
  var g = P.g, s = P.s; if (P.sn === undefined) return P.capsule(xa, ya, xb, yb, r1, r2, fill);
  var a = P.fwd(xa, ya), b = P.fwd(xb, yb), X = a[0], Y = a[1], vx = b[0] - X, vy = b[1] - Y, L = vx * vx + vy * vy || 1e-6, w = g.w, d = g.d, N = typeof fill === 'number'; r1 *= s; r2 *= s; var m = Math.max(r1, r2);
  var x0 = Math.max(0, Math.floor(Math.min(X, b[0]) - m)), x1 = Math.min(w - 1, Math.ceil(Math.max(X, b[0]) + m)), y0 = Math.max(0, Math.floor(Math.min(Y, b[1]) - m)), y1 = Math.min(g.h - 1, Math.ceil(Math.max(Y, b[1]) + m)), x, y, t, r, e, c;
  for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
    var px = x + 0.5 - X, py = y + 0.5 - Y; t = (px * vx + py * vy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; px -= vx * t; py -= vy * t; r = r1 + (r2 - r1) * t; e = px * px + py * py;
    if (e <= r * r) { c = N ? fill : fill(t, Math.sqrt(e) / r); if (c) d[y * w + x] = c; }
  }
}

/* ---------- Malhilfen ---------- */
// Schattierung wie shadeFill in hahn-engine.js, dazu alle Muster. Muster hängen am Körperteil (u, v), nicht am Bild, und werden bei kleinem Maßstab gröber statt zu flimmern.
function fuell(T, o) {
  o = o || {}; var edge = o.edge !== false, PT = o.pt, m = PT ? o.muster : '', rx = o.rx || 5, ry = o.ry || 5, sd = o.seed || 0, h3 = CF().hash3, z = Math.max(o.zelle || 2.1, 2.4 / (o.s || 2));
  if (m === 'solid' || m === 'columbian' || m === 'saddle') m = '';
  return function (u, v) {
    var d = u * u + v * v, k;
    if (edge && d > 0.86 && v > -0.45) k = 'o';
    else if (v > 0.42 || (d > 0.68 && v > 0.05)) k = 'd';
    else if (v < -0.22 && u > -0.4 && u < 0.6 && d < 0.5) k = 'l';
    else k = 'b';
    if (m && k !== 'o') {
      var X = u * rx + 40, Y = v * ry + 40, r, a, fx, fy, w;
      if (m === 'barred') { if (((Y + (X - 40) * 0.25) / z % 1) < 0.48) return k === 'l' ? PT.b : PT[k]; }
      else if (m === 'pencilled') { w = z * 0.8; if (((X * 0.8 + Y * 0.55) / w % 1) < 0.46) return PT[k]; }
      else if (m === 'speckled') { a = z * 0.6; if (h3(Math.floor(X / a), Math.floor(Y / a), sd) < 0.2) return PT[k]; }
      else { // Federreihen, versetzt wie Dachziegel
        w = z * 1.25; r = Math.floor(Y / z); fy = Y / z - r; fx = (X / w + (r & 1) * 0.5) % 1 - 0.5;
        if (m === 'laced') { if (fx * fx * 3.4 + fy * fy > 0.74) return PT[k]; }
        else if (m === 'spangled') { if (fx * fx * 2 + (fy - 0.5) * (fy - 0.5) < 0.17 && h3(r, Math.floor(X / w + (r & 1) * 0.5), sd) > 0.12) return PT[k]; }
      }
    }
    return T[k];
  };
}
function strichfuell(T, PT, o) { // Behang mit dunklem Schaftstrich je Feder (columbian)
  var f = fuell(T, { edge: false }), w = Math.max(1.5, 2.2 / o.s), h = w * 1.7;
  return function (u, v) { var X = u * o.rx + 40, Y = v * o.ry + 40, r = Math.floor(Y / h), fy = Y / h - r, fx = Math.abs((X / w + (r & 1) * 0.5) % 1 - 0.5); if (v > -0.45 && fx < 0.27 * (0.45 + fy)) return v > 0.5 ? PT.d : PT.b; return f(u, v); };
}
// Ein Bündel langer Federn als Kette runder Striche. q: wurzel, dir, faecher (Winkel je Feder), bogen (Winkel je Teilstück), l, dl, n, r0, r1, teile, zerrupft, seed;
// schwer: lange Federn folgen der Schwerkraft (auch wenn der Hahn liegt), fallen bis zum Boden und schleifen dort weiter; weit = nie weiter als so viele Einheiten zur Seite.
function federn(P, C, q) {
  var h3 = CF().hash3, n = q.n, i, s, st = q.teile || 7, ro = q.schwer && P.sn ? Math.atan2(P.sn, P.c) * P.f : 0, cr = Math.cos(ro), sr = Math.sin(ro), pxx = P.px || 0, pyy = P.py || 0, bo = ro > 1 || ro < -1 ? -2.4 : 0.4;
  for (i = n - 1; i >= 0; i--) {
    var ang = q.dir + i * q.faecher, L = q.l + i * q.dl, x = q.wurzel.x, y = q.wurzel.y + i * (q.dy == null ? 0.5 : q.dy), f = stricke(i % 2 ? C.sheen : C.tail), bg = q.bogen, d, nx, ny, r0, r1;
    if (q.zerrupft && h3(i, 7, q.seed) < q.zerrupft) L *= 0.55;
    d = L / st; var liegt = 0, b0 = bo - i * 0.14, hin = q.quer || 1, kippt = ro > 0.9 || ro < -0.9, vor = kippt ? hin : -hin; ang += ro;
    for (s = 0; s < st; s++) {
      nx = x + Math.cos(ang - ro) * d; ny = y + Math.sin(ang - ro) * d;
      if (q.schwer) { // Lage im Bild: X nach vorn, Y nach unten
        var X = (nx - pxx) * cr - (ny - pyy) * sr + pxx, Y = (nx - pxx) * sr + (ny - pyy) * cr + pyy, fest = false;
        if (Y > b0) { Y = b0; if (!liegt) liegt = Math.abs(Math.cos(ang)) < 0.05 ? -hin : Math.cos(ang) < 0 ? -1 : 1; fest = true; }
        var X0 = (x - pxx) * cr - (y - pyy) * sr + pxx, en = clamp((Math.abs(X0) / q.weit - 0.62) / 0.38, 0, 1); // zum Bildrand hin immer steiler statt abgeschnitten
        if (en > 0 && X * X > X0 * X0) { if (liegt && en > 0.94) break; X = X0 + (X - X0) * (1 - en); fest = true; }
        if (fest) { nx = (X - pxx) * cr + (Y - pyy) * sr + pxx; ny = -(X - pxx) * sr + (Y - pyy) * cr + pyy; }
      }
      r0 = lerp(q.r0, q.r1, s / st); r1 = lerp(q.r0, q.r1, (s + 1) / st); malK(P, x, y, nx, ny, r0, r1, f); x = nx; y = ny;
      if (!q.schwer) ang += bg;
      else if (liegt) ang = liegt < 0 ? Math.PI : 0;
      else if (!kippt && b0 - Y < 7 && Math.sin(ang) > 0) ang -= vor * 0.24; // weich auslaufen statt am Boden knicken
      else { var zi = vor * (Math.PI / 2 + (kippt ? 0 : 0.42 * hin) - ang) % 6.2832; if (zi < 0) zi += 6.2832; if (zi < 5.5) ang += vor * Math.min(zi, bg * (1 - i * 0.055) * (1 + 1.6 * en)); } // alle Federn eines Bündels fallen zur selben Seite
    }
  }
}
function stricke(T) { return T._f || (T._f = function (t, dd) { return dd > 0.72 ? T.o : dd > 0.35 ? T.b : T.l; }); }
// Federrand um einen Körperteil, vor der Ellipse gemalt: weich = runde Bäusche, seide = Fell, locken = nach vorn gerollte Spitzen
function saum(P, art, cx, cy, rx, ry, rot, T, n, seed, von, bis) {
  if (art !== 'weich' && art !== 'seide' && art !== 'locken') return;
  var c = Math.cos(rot), s = Math.sin(rot), h3 = CF().hash3, i, F = stricke(T); von = von == null ? 0 : von; bis = bis == null ? Math.PI * 2 : bis;
  for (i = 0; i < n; i++) {
    var a = von + (bis - von) * (i + 0.5) / n, h = h3(i, 11, seed), ex = Math.cos(a) * rx, ey = Math.sin(a) * ry, x = cx + ex * c - ey * s, y = cy + ex * s + ey * c, w = Math.atan2(y - cy, x - cx), l, u, x2, y2;
    if (art === 'weich') malE(P, lerp(cx, x, 0.93), lerp(cy, y, 0.93), 1.7 + h * 0.7, 1.5 + h * 0.5, w, y > cy + ry * 0.3 ? T.d : F && T.b);
    else if (art === 'seide') { l = 1.5 + h * 1.7; u = w + 0.35 * (Math.cos(w) < 0 ? -1 : 1); malK(P, lerp(cx, x, 0.9), lerp(cy, y, 0.9), x + Math.cos(u) * l, y + Math.sin(u) * l + 0.3, 0.95, 0.3, i % 3 ? T.b : T.d); }
    else { l = 1.5 + h * 0.8; x2 = x + Math.cos(w) * l; y2 = y + Math.sin(w) * l; malK(P, lerp(cx, x, 0.92), lerp(cy, y, 0.92), x2, y2, 1.15, 0.9, i % 2 ? T.d : T.b); malK(P, x2, y2, x2 + Math.cos(w + 1.7) * 1.4, y2 + Math.sin(w + 1.7) * 1.4, 0.85, 0.45, T.l); }
  }
}
function flaum(P, art, cx, cy, rx, ry, rot, T, n, seed) { // Zeichnung auf dem Gefieder selbst (nach der Ellipse)
  if (art !== 'seide' && art !== 'locken') return;
  var c = Math.cos(rot), s = Math.sin(rot), h3 = CF().hash3, i;
  for (i = 0; i < n; i++) {
    var a = h3(i, 3, seed) * 6.283, r = 0.25 + 0.6 * h3(i, 5, seed), ex = Math.cos(a) * rx * r, ey = Math.sin(a) * ry * r, x = cx + ex * c - ey * s, y = cy + ex * s + ey * c;
    if (art === 'seide') malK(P, x, y, x - 0.7, y + 1.7, 0.42, 0.25, ey > 0 ? T.o : T.d);
    else { malK(P, x, y, x + 1.1, y - 0.9, 0.55, 0.45, T.o); malK(P, x + 1.1, y - 0.9, x + 2, y - 0.1, 0.5, 0.35, T.l); }
  }
}
function auge(P, C, A, E, pose, dir, g) { // wie drawEye in hahn-engine.js
  var st = A.eyeStyle; g = g || 1;
  if (pose.blink || pose.dead) {
    malK(P, E.x - 0.9 * g, E.y, E.x + 0.9 * g, E.y + (pose.dead ? 0 : 0.2), 0.32, 0.32, C.brow);
    if (pose.dead) malK(P, E.x - 0.7 * g, E.y - 0.7 * g, E.x + 0.7 * g, E.y + 0.7 * g, 0.28, 0.28, C.brow); return;
  }
  if (st === 'goofy') { malE(P, E.x, E.y, 1.25 * g, 1.3 * g, 0, C.white); P.dot(E.x + 0.45 * dir + (pose.eyeX || 0), E.y + 0.35, C.pupil, 0.42 * g); }
  else {
    malE(P, E.x, E.y, 0.95 * g, 0.9 * g, 0, C.iris); P.dot(E.x + 0.15 * dir, E.y, C.pupil, (st === 'evil' || st === 'demon' ? 0.3 : 0.4) * g);
    if (P.s >= 2) P.dot(E.x - 0.35 * dir, E.y - 0.35, C.irisHi, 0.18);
  }
  if (st === 'fierce') malK(P, E.x - 1.4 * dir, E.y - 1.45, E.x + 1.3 * dir, E.y - 0.85, 0.38, 0.3, C.brow);
  if (st === 'evil' || st === 'demon') malK(P, E.x - 1.7 * dir, E.y - 1.9, E.x + 1.5 * dir, E.y - 0.55, 0.52, 0.38, C.brow);
  if (st === 'dull') malK(P, E.x - dir, E.y - 0.95, E.x + dir, E.y - 0.95, 0.3, 0.3, C.face.d);
}

/* ---------- Kopfschmuck ---------- */
function kammart(F, A) { var a = A.combType; if (!F.kamm) return a === 'floppy' || a === 'pea' || a === 'rose' ? a : 'single'; return F.kamm === 'single' && a === 'floppy' ? 'floppy' : F.kamm; }
function kammSeite(P, C, A, F, H, g) {
  var art = kammart(F, A), cs = A.combSize * F.kammGross, fill = fuell(C.comb, { edge: false }), i, n, x, y = function (d) { return H.y + d * g; }, X = function (d) { return H.x + d * g; };
  if (art === 'pea') { for (i = 0; i < 3; i++) malE(P, X(-1.4 + i * 1.4), y(-3.2 - (i === 1 ? 0.4 : 0)), 1.2 * cs * g, cs * g, 0, fill); return { cx: H.x, cy: y(-3.4), rx: 2.4 * g, ry: 1.2 * g, rot: 0 }; }
  if (art === 'rose') { malE(P, X(0.2), y(-3.5), 3 * cs * g, 1.5 * cs * g, 0, fill); malK(P, X(-2.4), y(-3.9), X(-4.8 * cs), y(-4.6), 0.8 * g, 0.3 * g, C.comb.b);
    if (P.s * g >= 1.5) for (i = 0; i < 4; i++) P.dot(X(-1.6 + i * 1.2), y(-4 - (i & 1) * 0.4), C.comb.d, 0.25); return { cx: H.x, cy: y(-3.6), rx: 2.8 * g, ry: 1.4 * g, rot: 0 }; }
  if (art === 'walnut') { malE(P, X(1), y(-3.2), 2.3 * cs * g, 1.5 * cs * g, 0.15, fill); malE(P, X(-0.6), y(-3.6), 1.4 * cs * g, 1.2 * cs * g, 0, fill); malK(P, X(0.1), y(-4.3), X(0.4), y(-2.9), 0.28 * g, 0.28 * g, C.comb.o); malK(P, X(1.9), y(-4), X(2), y(-3), 0.25 * g, 0.25 * g, C.comb.d);
    return { cx: X(0.5), cy: y(-3.5), rx: 2.2 * g, ry: 1.2 * g, rot: 0 }; }
  if (art === 'horn') { malE(P, X(1.6), y(-2.8), 1.3 * cs * g, 0.9 * cs * g, 0, fill); malK(P, X(1.1), y(-3), X(0.2), y(-3 - 3.3 * cs), 0.75 * g, 0.3 * g, C.comb.d); malK(P, X(2), y(-3), X(2.3), y(-3 - 3.5 * cs), 0.85 * g, 0.32 * g, fill);
    return { cx: X(1.5), cy: y(-4), rx: 1.4 * g, ry: 1.7 * g, rot: 0 }; }
  if (art === 'butterfly') { for (i = 0; i < 4; i++) malK(P, X(1.3), y(-2.6), X(1.3 + (-1.9 + i * 1.25) * cs), y(-2.8 - (i === 1 || i === 2 ? 3.4 : 2.5) * cs), 1.05 * g, 0.7 * g, i & 1 ? C.comb.b : C.comb.d); malE(P, X(1.4), y(-3.4), 1.7 * cs * g, 1.2 * cs * g, 0, fill);
    return { cx: X(1.3), cy: y(-4), rx: 2 * g, ry: 1.6 * g, rot: 0 }; }
  if (art === 'smooth') { malE(P, X(-0.3), y(-3.2), 3.3 * Math.sqrt(cs) * g, 2.7 * cs * g, -0.12, fill); return { cx: H.x, cy: y(-4), rx: 2.6 * g, ry: 1.7 * g, rot: 0 }; }
  n = A.combSpikes; var fl = art === 'floppy', b = F.kammGross > 1 ? Math.sqrt(F.kammGross) : 1, w = Math.sqrt(cs);
  malE(P, X(0.2), y(-3 - (b - 1) * 1.6), 3.2 * w * g, 1.4 * b * b * g, 0, fill);
  for (i = 0; i < n; i++) {
    x = -2.6 * b + i * 5.2 * b / (n - 1); var hg = (2 + (i === Math.floor(n / 2) ? 0.7 : 0) - Math.abs(i - (n - 1) / 2) * 0.25) * cs;
    malK(P, X(x), y(-3), X(fl ? x + (1.6 + i * 0.35) * b : x - 0.3 * b), y(fl ? -2.4 - hg * 0.35 : -3 - hg), w * g, 0.62 * g, fill);
  }
  return { cx: X(fl ? 0.8 : 0), cy: y(-4.2 - (b - 1) * 2), rx: 3 * g, ry: 1.7 * b * g, rot: 0 };
}
function haubeSeite(P, C, F, H, g, seed) {
  var h = F.haube, q = h.gross * g, T = C.haube, i, a, l, h3 = CF().hash3, S = stricke(T), X = H.x, Y = H.y;
  var wusch = function (cx, cy, r, ry) { return function (u, v) { var w = Math.atan2(v + 0.9, u + 0.15) * 7; if (u * u + v * v > 0.84 && v > -0.2) return T.d; return (Math.floor(w + 20) & 1) === 0 && u * u + v * v > 0.12 ? (v > 0.2 ? T.o : T.d) : v < -0.1 ? T.l : T.b; }; };
  if (h.form === 'kugel') { for (i = 0; i < 7; i++) { a = X + (-5.6 + i * 1.5) * q; l = (5 - Math.abs(i - 2) * 0.55 - (i > 4 ? 1.6 : 0)) * q; malK(P, lerp(X - 0.8 * g, a, 0.8), Y - 3.6 * q, a, Y - 4 * q + l, 1.5 * q, 0.5 * q, i & 1 ? T.b : T.d); } malE(P, X - 0.8 * g, Y - 4 * q, 5.1 * q, 4.4 * q, 0, wusch()); }
  else if (h.form === 'zurueck') { for (i = 0; i < 6; i++) { a = 3.55 - i * 0.26; malK(P, X, Y - 2.6 * g, X + Math.cos(a) * (7 + (i & 1)) * q, Y - 2.6 * g + Math.sin(a) * 6.4 * q, 1.6 * q, 0.5 * q, S); } malE(P, X - 1.6 * g, Y - 3 * g, 3.6 * q, 2.5 * q, 0.25, wusch()); }
  else if (h.form === 'vorn') { for (i = 0; i < 5; i++) { a = -1.75 + i * 0.27; malK(P, X - 1.2 * g, Y - 2.4 * g, X - 1.2 * g + Math.cos(a) * 6.6 * q, Y - 2.4 * g + Math.sin(a) * (6.8 - i * 0.2) * q, 1.4 * q, 0.42 * q, i & 1 ? T.d : S); } }
  else if (h.form === 'puschel') { for (i = 0; i < 11; i++) { a = 2.7 + i * 0.4; malK(P, X - 0.6 * g, Y - 3 * g, X - 0.6 * g + Math.cos(a) * (4.4 + h3(i, 2, seed)) * q, Y - 3 * g + Math.sin(a) * 4.3 * q, 1.2 * q, 0.35 * q, i & 1 ? T.b : T.d); } malE(P, X - 0.6 * g, Y - 3 * g, 3.6 * q, 2.9 * q, 0, wusch()); }
  else for (i = 0; i < 4; i++) { a = 3.35 + i * 0.3; malK(P, X - 1.4 * g, Y - 2 * g, X - 1.4 * g + Math.cos(a) * 4 * q, Y - 2 * g + Math.sin(a) * 4 * q, 1.1 * q, 0.35 * q, S); }
}

/* ---------- Muster, Messung, Merker ---------- */
function Mess(roll, py) { this.s = 4; this.f = 1; this.g = { w: 1, h: 1, d: new Uint32Array(1), mask: new Uint8Array(1) }; this.oben = 0; this.links = 0; this.spitze = 0; this.kopf = false; this.schwanz = false; this.rs = Math.sin(roll || 0); this.rc = Math.cos(roll || 0); this.roll = roll || 0; this.my = py || 0; this.tief = -99; }
Mess.prototype = {
  boden: function (x, y, r) { var t; if (!this.schwanz && (t = x * this.rs + (y - this.my) * this.rc + this.my + r) > this.tief) this.tief = t; },
  nimm: function (x0, y0) { if (this.kopf && y0 < this.oben) this.oben = y0; if (this.schwanz) { if (x0 < this.links) this.links = x0; if (y0 < this.spitze) this.spitze = y0; } },
  ellipse: function (cx, cy, rx, ry, rot) { var c = Math.cos(rot || 0), s = Math.sin(rot || 0); this.nimm(cx - Math.hypot(rx * c, ry * s), cy - Math.hypot(rx * s, ry * c)); c = (rot || 0) + this.roll; this.boden(cx, cy, Math.hypot(rx * Math.sin(c), ry * Math.cos(c))); },
  capsule: function (a, b, c, d, r, q) { this.nimm(Math.min(a - r, c - q), Math.min(b - r, d - q)); this.boden(a, b, r); this.boden(c, d, q); },
  poly: function (p) { for (var i = 0; i < p.length; i++) { this.nimm(p[i][0], p[i][1]); this.boden(p[i][0], p[i][1], 0); } },
  dot: function (x, y, c, r) { this.nimm(x - (r || 0), y - (r || 0)); },
  fwd: function (x, y) { return [x, y]; }, inv: function (x, y) { return [x, y]; }, bbox: function () { return [0, 0, -1, -1]; }, setT: function () {}, snapshotMask: function () {}, outline: function () {}
};
var MERK = new WeakMap();
function merk(R) {
  var A = R.appearance, e = MERK.get(R);
  if (e && e.ver === VER && e.A === A && e.id === R.rasse && e.col === A.colors && e.po === A.posture) return e;
  var S = satz(R.rasse); e = { ver: VER, A: A, id: R.rasse, col: A.colors, po: A.posture, S: S, C: toene(R, S), kS: 1, kV: 1, sl: 1, slV: 1, aus: {} };
  MERK.set(R, e);
  var m = new Mess(), i; maleSeite(m, R, {}, e); if (m.oben < -5) e.kS = SEITE_H / -m.oben;
  for (i = 0; i < 6; i++) { m = new Mess(); maleSeite(m, R, {}, e, true); if (S.form.schwanz.form !== 'schleppe' && S.form.schwanz.form !== 'fasan') maleSeite(m, R, { lean: -0.45, bob: 0 }, e, true); var zu = Math.max(-m.links * e.kS / HINTEN, -m.spitze * e.kS / HOCH); if (zu <= 1) break; e.sl *= clamp(1 / zu, 0.6, 0.95); }
  m = new Mess(); maleVorn(m, R, { yaw: 0.3 }, e); if (m.oben < -5) e.kV = VORN_H / -m.oben;
  for (i = 0; i < 6; i++) { m = new Mess(); maleVorn(m, R, { yaw: 0.3 }, e); if (-m.spitze * e.kV <= HOCH) break; e.slV *= clamp(HOCH / (-m.spitze * e.kV), 0.6, 0.95); }
  m = new Mess(1.45, -14 / e.kS); maleSeite(m, R, { dead: true, wing: 0.25, crouch: 0.6 }, e); e.liegt = LIEGT - m.tief * e.kS; // Güte und Rasse verschieben den Schwerpunkt: alle Liegenden auf dieselbe Bodenhöhe
  return e;
}
function ebene(e, n, P, R, pose, L, an) {
  var f = e.S.ebenen[n]; if (!f || e.aus[n]) return;
  try { f(P, R, pose, L, an); } catch (x) { e.aus[n] = 1; if (root.console) root.console.error('Rasse ' + R.rasse + ', Ebene ' + n + ': ' + x.message); }
}

/* ---------- Schwanz ---------- */
function schwanzSeite(P, A, F, C, e, w, lean, k, frei) {
  var s = F.schwanz, f = s.form, n = A.tailFeathers + (s.n || 0), W = s.winkel, t = A.tailLen, sl = s.l * (frei ? 1 : e.sl), q = Math.sqrt(F.rumpf.l * F.rumpf.h), z = A.scruffy, sd = A.markSeed, lang = 0.6 + 0.4 * t, li = (HINTEN + 0.5) / k;
  var b = { wurzel: w, n: n, zerrupft: z, seed: sd, weit: frei ? 1e3 : li }, i, h;
  var los = function (o) { for (var j in o) b[j] = o[j]; federn(P, C, b); };
  if (f === 'sichel') los({ dir: -1.98 + lean + W, faecher: 0.17, bogen: -0.21, l: 11 * t * sl, dl: 1.6 * t * sl, r0: 1.9 * q, r1: 0.65 });
  else if (f === 'steil') los({ dir: -1.5 + lean * 0.6 + W, faecher: -0.09, bogen: -0.075, l: 14 * lang * sl, dl: 1.3 * lang * sl, r0: 1.8 * q, r1: 0.7 });
  else if (f === 'fasan') los({ dir: -2.62 + lean + W, faecher: 0.09, bogen: 0.12, schwer: 1, l: 17 * lang * sl, dl: 1.9 * lang * sl, r0: 1.8 * q, r1: 0.5, teile: 8 });
  else if (f === 'schleppe') { b.n = n + 3; los({ dir: -2.5 + lean + W, faecher: 0.1, dy: 0.35, bogen: 0.36, schwer: 1, l: 40 * lang * sl, dl: 1.6 * lang * sl, r0: 1.5 * q, r1: 0.5, teile: 17 }); }
  else if (f === 'faecher') { b.n = n + 2; los({ dir: -2.75 + lean + W, faecher: 0.17, bogen: -0.05, l: 9 * lang * sl, dl: 0.35 * lang * sl, r0: 1.5 * q, r1: 1.75 * q, teile: 4, dy: 0 }); }
  else if (f === 'peitsche') { b.n = Math.max(3, n - 1); los({ dir: 2.68 + lean * 0.6 + W, faecher: 0.1, bogen: -0.045, l: 9 * lang * sl, dl: 0.8 * lang * sl, r0: 1.5 * q, r1: 0.5, teile: 5 }); }
  else if (f === 'kissen') {
    los({ dir: -2.5 + lean + W, faecher: 0.22, bogen: -0.3, l: 7 * lang * sl, dl: 0.4 * sl, r0: 1.9 * q, r1: 1.1, teile: 5 });
    var x = w.x - 0.6 * sl, y = w.y + 1.2; saum(P, 'weich', x, y, 5.4 * q * sl, 5 * q * sl, 0, C.body, 11, sd); malE(P, x, y, 5.4 * q * sl, 5 * q * sl, 0, fuell(C.body, { edge: false }));
    return;
  } else { h = 4.8 * q * sl; malE(P, w.x + 1.4, w.y + 1.6, h, h * 0.95, lean, fuell(C.saddle, { edge: false })); return; }
  i = f === 'peitsche' ? 0.8 : 1;
  malE(P, w.x - 0.4, w.y - 0.3, 3.6 * q * i, 3 * q * i, lean, fuell(C.tail, { edge: false }));
}

/* ---------- SEITE ---------- */
function seite(P, R, pose, now) {
  if (!R.rasse) return CF()._hu1Seite ? CF()._hu1Seite(P, R, pose, now) : CF().drawRoosterSide(P, R, pose, now);
  pose = pose || {}; var e = merk(R), k = e.kS, alt = verkleinere(P, k), fr;
  var oy = P.oy, um = clamp((Math.abs(P.sn ? Math.atan2(P.sn, P.c) : 0) - 0.7) / 0.75, 0, 1); if (um) P.oy += um * e.liegt * alt.s;
  try { fr = maleSeite(P, R, pose, e); } finally { P.s = alt.s; P.px = alt.px; P.py = alt.py; }
  fr = schluss(P, R, fr, k, e, now); P.oy = oy; return fr;
}
function verkleinere(P, k) { var a = { s: P.s, px: P.px, py: P.py }; P.s *= k; P.px /= k; P.py /= k; return a; }
function schluss(P, R, fr, k, e, now) {
  var n, f, glut = fr._glut; delete fr._glut; for (n in fr) { if (n === 'eyes' || n === 'schnabel') continue; f = fr[n]; f.cx *= k; f.cy *= k; f.rx *= k; f.ry *= k; }
  fr.eyes.forEach(function (q) { q.x *= k; q.y *= k; }); if (fr.schnabel) { fr.schnabel.x *= k; fr.schnabel.y *= k; }
  P.snapshotMask(); P.outline(e.C.outline);
  if (glut) P.dot(fr.eyes[0].x, fr.eyes[0].y, e.C.glow, 0.5 * k);
  CF().paintWounds(P, R, fr, now); return fr;
}
function maleSeite(P, R, pose, e, frei) {
  var A = R.appearance, F = e.S.form, C = e.C, fr = {}, k = e.kS, sd = A.markSeed, art = F.feder, hart = art === 'hart', h3 = CF().hash3;
  var ru = F.rumpf, be = F.bein, L0 = ru.l, Hh = ru.h, ll = be.l, dk = be.dick, g = F.kopf, neig = ru.neigung;
  var lean = (pose.lean || 0) + A.posture, bodyY = (pose.crouch || 0) * 1.8 * Math.min(1, 0.4 + ll * 0.6) + (pose.bob || 0) / k;
  if (ll < 0.5 && lean > 0) lean *= 0.35 + ll;      // HU10: Kurzbeinige (Krüper, Dumpy) kippen beim Picken weniger, sonst taucht die Brust unter den Boden
  var hoch = 6.8 * (ll - 1) + 3.4 * (be.schenkel - 1), hy = -10 - hoch, cl = Math.cos(lean), sl = Math.sin(lean), cn = Math.cos(neig), sn = Math.sin(neig);
  var hub = 0.55 * (Math.hypot(7.2 * Hh * cn, 10 * L0 * sn) - 7.2 * Hh);
  var dreh = function (x, y) { var dy = y - hy; return { x: x * cl - dy * sl, y: hy + x * sl + dy * cl + bodyY }; };
  var V = function (x, y) { var dx = x * L0, dy = (y + 15) * Hh; return dreh(dx * cn - dy * sn, hy - 5 * Hh - hub + dx * sn + dy * cn); };
  var W = lean + neig, q = Math.sqrt(L0 * Hh), wt = Math.sqrt(dk);
  var M = function (rx, ry, x) { return { muster: F.muster, pt: C.pat, seed: sd + (x || 0), rx: rx, ry: ry, s: P.s }; };
  var weit = (be.abstand - 1) * 1.6;

  var bein = function (near) {
    var T = near ? C.leg : C.legFar, N = near ? 1 : 0, th = dreh(near ? 1.4 + weit : -0.8 - weit, hy - 0.2), hock = { x: th.x + (near ? 0.6 : 0.2), y: th.y + 3.4 * be.schenkel };
    var step = (near ? pose.stepN : pose.stepF) || 0, kick = clamp(pose.kick || 0, 0, 1), swing = (near ? pose.legN : pose.legF) || 0, kn = Math.min(1, ll);
    var fx = hock.x + step * (0.6 + 0.4 * ll) + swing * 3, fy = Math.min(0, hock.y + 7.5 * Math.max(ll, 0.4)); if (hock.y > -2 * kn) fy = Math.min(1, hock.y + 2 * kn);
    var ka = 1.15 + (near ? 0 : -0.25), kl = 7 * Math.max(0.55, ll); fx = lerp(fx, hock.x + Math.sin(ka) * kl, kick); fy = lerp(fy, hock.y + Math.cos(ka) * kl, kick);
    if (be.schenkel > 1.15) malK(P, th.x, th.y + 1, hock.x, hock.y, 2.7 * wt, 1.25 * wt, F.hals.nackt > 1 ? C.haut.b : near ? C.body.b : C.body.d);
    malK(P, hock.x, hock.y, fx, fy - (dk > 1.4 ? 0.4 : 0), 1.05 * dk, 0.85 * dk, fuell(T, { edge: false }));
    var dx = fx - hock.x, dy = fy - hock.y, dl = Math.hypot(dx, dy) || 1, nx = dx / dl, ny = dy / dl, i, a, r;
    if (be.schuppen) { // Schuppenwülste rund um den Lauf
      var Sc = near ? C.schuppe : C.schuppeFern, z = Math.max(3, Math.round(dl / 1.5));
      for (i = 0; i <= z; i++) { r = i / z; a = 0.95 * dk * be.schuppen; malE(P, lerp(hock.x, fx, r) + ny * 0.25 * dk, lerp(hock.y, fy - 0.4, r) - nx * 0.25 * dk, a, 0.72, Math.atan2(-nx, ny), Sc.b); malE(P, lerp(hock.x, fx, r) + ny * 0.55 * dk, lerp(hock.y, fy - 0.4, r) - 0.2, a * 0.42, 0.34, 0, Sc.l); }
    }
    var spl = A.spurLen * F.sporn.l;
    if (A.spurLen > 0.3) for (i = 0; i < F.sporn.zahl; i++) { r = dl * (0.3 + i * 0.2); a = spl * (1 - i * 0.18); malK(P, fx - nx * r, fy - ny * r, fx - nx * r - 1.4 * a * (1 - kick * 0.3) - 0.5 * (dk - 1), fy - ny * r - 0.4 * a, 0.6, 0.25, C.spur.b); }
    var ta = kick * -0.9, zl = Math.max(0.8, wt);
    malK(P, fx, fy, fx + Math.cos(ta + 0.08) * 3.4 * zl, fy + Math.sin(ta + 0.08) * 1.19, 0.7 * wt, 0.45 * wt, T.b);
    malK(P, fx, fy, fx + Math.cos(ta + 0.45) * 2.6 * zl, fy + Math.sin(ta + 0.45) * 1.3, 0.6 * wt, 0.4 * wt, T.d);
    malK(P, fx, fy, fx - 1.7 * zl, fy + 0.2 - kick * 0.8, 0.55 * wt, 0.35 * wt, T.d);
    if (F.zehen > 4) malK(P, fx - 0.4, fy - 0.5, fx - 2.1 * zl, fy - 1.5, 0.45 * wt, 0.3, T.b);
    if (be.schuppen) for (i = 0; i < 3; i++) malE(P, fx + (0.5 + i * 1.05) * zl * Math.cos(ta), fy - 0.25 + Math.sin(ta) * i, 0.6 * wt, 0.42, 0, (near ? C.schuppe : C.schuppeFern)[i & 1 ? 'l' : 'b']);
    if (be.federn) { // Federfüße: Hose am Lauf, Fächer über den Zehen nach hinten
      var bf = be.federn, Tf = near ? C.fuss : C.fussFern, fS = stricke(Tf), o = Math.min(fy, 0.2);
      malK(P, hock.x - 0.4, hock.y, fx - 0.3, o - 0.6, 2.3 * bf + 0.4, 1.9 * bf + 0.3, fuell(Tf, { edge: false }));
      for (i = 0; i < 4; i++) { a = i < 3 ? Math.PI - 0.1 - i * 0.24 + kick * 0.6 : 0.1 - kick; r = (i < 3 ? 5.4 - i * 0.8 : 3.2) * bf; malK(P, fx, o - 0.7 - i * 0.35, fx + Math.cos(a) * r, Math.min(0.9, o - 0.4 - i * 0.35 + Math.sin(a) * r * (i < 3 ? -0.5 : 0.5)), 1.15 * bf + 0.2, 0.45, fS); }
    }
    if (near) fr.legs = { cx: (th.x + hock.x) / 2, cy: (th.y + hock.y) / 2 + 1, rx: 2.6 * wt, ry: 3.2 * Math.max(0.7, be.schenkel), rot: 0 };
  };
  var fluegel = function (near) {
    var w = clamp(pose.wing || 0, 0, 1.3), flap = pose.flap || 0, S = V(2.6, -18.2), th = w * 0.85 + Math.sin(flap) * 0.4 * w + (near ? 0 : 0.18) + F.haltung * (1 - Math.min(1, w)), ow = near ? 0 : 1;
    var ox = -4.6 * q, oy = 2.4 * q, a = th + W * (1 - Math.min(1, w) * 0.35 * (neig ? 1 : 0)), c = Math.cos(a), s = Math.sin(a), cx = S.x - 1.2 * ow + ox * c - oy * s, cy = S.y - 0.8 * ow + ox * s + oy * c;
    var rx = (7.6 + w * 2.4) * q, ry = (4.3 + w * 1.4) * q * (hart ? 0.94 : 1), rot = W - 0.12 + th * 0.6 + (F.haltung ? F.haltung * 0.4 * (1 - Math.min(1, w)) : 0), i, WT = near ? C.wing : C.wingFern, sp = near ? C.tail.b : C.tail.o, bi = near ? C.bar.b : C.bar.d;
    if (w > 0.25) for (i = 0; i < 5; i++) { var fa = rot + Math.PI + (i - 1) * 0.22, bx = cx + Math.cos(rot + Math.PI) * rx * 0.55, by = cy + Math.sin(rot + Math.PI) * rx * 0.55 + i * 0.9 * q, l = (4.5 + i * 0.6) * Math.min(1, w) * q; malK(P, bx, by, bx + Math.cos(fa) * l, by + Math.sin(fa) * l, 1.2 * q, 0.5, sp); }
    if (near) saum(P, art, cx, cy, rx * 0.94, ry * 0.9, rot, WT, 8, sd + 5, 1.2, 4.2);
    var o = M(rx, ry, 2); if (!near) o.pt = C.patFern; var f = fuell(WT, o), bug = F.muster === 'saddle' && near ? fuell(C.saddle, { edge: false }) : null, voll = !!o.pt && !!o.muster && o.muster !== 'solid' && o.muster !== 'columbian' && !bug;
    malE(P, cx, cy, rx, ry, rot, function (u, v) { if (u < -0.62) return voll ? f(u, v) : sp; if (!voll && v > 0.05 && v < 0.42 && u > -0.5) return bi; if (bug && v <= 0.05) return bug(u, v); return f(u, v); });
    if (near) { flaum(P, art, cx, cy, rx, ry, rot, WT, 7, sd + 6); fr.wing = { cx: cx, cy: cy, rx: rx, ry: ry, rot: rot }; }
  };

  // 1) ferner Lauf, Schwanz, ferner Flügel
  var Wz = V(-8.6, -17.2), B = V(0, -15), Br = V(5, -14.4), bas = V(5.4, -19.4), kipp = lean + neig * 0.3 + F.hals.winkel, hx = 3.2 * F.hals.l, hh = -8.2 * F.hals.l;
  var H = { x: bas.x + hx * Math.cos(kipp) - hh * Math.sin(kipp) + (pose.headX || 0) / k, y: bas.y + hx * Math.sin(kipp) + hh * Math.cos(kipp) + (pose.headY || 0) / k };
  H.x = Math.min(H.x, VORNE / k - Math.max(6.4, kammart(F, A) === 'floppy' ? 0.6 + 5.7 * Math.sqrt(Math.max(1, F.kammGross)) : 0) * g); // beim Picken nicht über den Bildrand
  var tief = -1.2 * g - 0.4; if (H.y > tief - 1.6) H.y = tief - 1.6; // kurze Beine: beim Picken nicht in den Boden
  var lage = { H: H, ks: g, basis: bas, rumpf: B, brust: Br, schulter: V(2.6, -18.2), schwanz: Wz, huefte: dreh(1.4, hy), lean: W, breite: ru.breite, F: F, A: A, C: C, k: k, V: V };
  bein(false);
  P.schwanz = true; schwanzSeite(P, A, F, C, e, Wz, lean + neig * 0.35, k, P instanceof Mess && !frei); ebene(e, 'hinten', P, R, pose, lage, 'seite'); P.schwanz = false;
  if ((pose.wing || 0) > 0.2) fluegel(false);

  // 2) Rumpf, Sattel, Brust
  var rr = W - 0.18, bx = 10 * L0, by = 7.2 * Hh, bb = Math.sqrt(ru.brust) * q, fL = F.muster === 'columbian' && C.pat;
  saum(P, art, B.x, B.y, bx, by, rr, C.body, 18, sd); malE(P, B.x, B.y, bx, by, rr, fuell(C.body, M(bx, by)));
  fr.body = { cx: B.x - 2 * L0, cy: B.y - Hh, rx: 6 * L0, ry: 4.5 * Hh, rot: rr };
  var Sd = V(-5.6, -18.2); if (F.schwanz.form !== 'keiner') malE(P, Sd.x, Sd.y, 5.2 * q, 3.6 * q, W - 0.4, fuell(C.saddle, C.saddle === C.hackle && !fL && C.pat && F.muster !== 'solid' ? Object.assign(M(5.2 * q, 3.6 * q, 3), { edge: false }) : { edge: false }));
  Br = lage.brust; var rx = 5.6 * bb * (hart ? 1.04 : 1), ry = 5.9 * bb; saum(P, art, Br.x, Br.y, rx, ry, W, C.breast, 9, sd + 1, -1, 2.2);
  malE(P, Br.x, Br.y, rx, ry, W, fuell(C.breast, art === 'weich' || art === 'seide' ? Object.assign(M(rx, ry, 1), { edge: false }) : M(rx, ry, 1))); fr.breast = { cx: Br.x, cy: Br.y, rx: 4.6 * bb, ry: 5 * bb, rot: W };
  flaum(P, art, B.x, B.y, bx * 0.9, by * 0.9, rr, C.body, 12, sd + 2);
  ebene(e, 'rumpf', P, R, pose, lage, 'seite');

  // 3) naher Schenkel und Lauf  4) naher Flügel
  var Th = dreh(1.4 + weit, hy - 0.2), tx = 3.8 * Math.sqrt(q) * Math.sqrt(wt), ty = 3.5 * Math.sqrt(q) * Math.sqrt(wt);
  if (be.schenkel > 1.15) { bein(true); malE(P, Th.x, Th.y, tx, ty, lean, fuell(C.body, M(tx, ty, 4))); }
  else { saum(P, art, Th.x, Th.y, tx, ty, lean, C.body, 7, sd + 3, 0, 3.2); malE(P, Th.x, Th.y, tx, ty, lean, fuell(C.body, M(tx, ty, 4))); bein(true); }
  fluegel(true); ebene(e, 'fluegel', P, R, pose, lage, 'seite');

  // 5) Hals mit Behang
  var hd = F.hals.dick * (hart ? 0.92 : 1), hl = A.hackleLen * (hart ? 0.88 : 1), na = F.hals.nackt, Th2 = C.hackle, nxx = H.x - bas.x, nyy = H.y - bas.y, nl = Math.hypot(nxx, nyy) || 1, nA = Math.atan2(nyy, nxx), i, a, l;
  var mid = { x: lerp(bas.x, H.x, 0.45) - 0.9, y: lerp(bas.y, H.y, 0.45) + 0.6 }, flare = clamp(pose.hackle || 0, 0, 1.4); lage.hals = mid;
  var strich = fL ? null : fuell(C.hackle, { edge: false });
  if (na) {
    malK(P, bas.x, bas.y, H.x - 0.9 * g, H.y + 1.2 * g, 2.9 * hd, 2 * hd, function (t, d) { return d > 0.8 ? C.haut.o : d > 0.5 || ((t * 9) % 1) < 0.22 ? C.haut.d : C.haut.b; });
    l = 4.4 * hd + flare; saum(P, art === 'normal' || hart ? 'weich' : art, bas.x - 0.4, bas.y + 1.4, l, 2.7 * q, W + 0.5, Th2, 9, sd + 8); malE(P, bas.x - 0.4, bas.y + 1.4, l, 2.7 * q, W + 0.5, fuell(Th2, { edge: false }));
  } else {
    malK(P, bas.x, bas.y, H.x - 1.1 * g, H.y + 1.3 * g, 3.6 * hd, 2.6 * hd * Math.sqrt(g), fuell(Th2, { edge: false }));
    if (flare > 0.15) { var bk = Math.atan2(-nxx / nl, nyy / nl); for (i = 0; i < 6; i++) { a = bk + (i - 1) * 0.42; l = (4.2 + flare * 2.6) * hl * Math.sqrt(hd); malK(P, mid.x, mid.y, mid.x + Math.cos(a) * l, mid.y + Math.sin(a) * l, 1.5, 0.35, i % 2 ? Th2.b : Th2.d); } }
    rx = (3.9 + flare * 1.3) * Math.sqrt(hl) * hd; ry = 6.1 * hl * Math.max(0.75, F.hals.l);
    saum(P, art, mid.x, mid.y, rx, ry, nA + Math.PI / 2, Th2, 10, sd + 4); malE(P, mid.x, mid.y, rx, ry, nA + Math.PI / 2, strich || strichfuell(C.hackle, C.pat, { rx: rx, ry: ry, s: P.s }));
    flaum(P, art, mid.x, mid.y, rx, ry, nA + Math.PI / 2, Th2, 6, sd + 9);
  }
  fr.neck = { cx: mid.x, cy: mid.y, rx: na ? 2 * hd : 3 * hd, ry: 4.6 * F.hals.l, rot: nA + Math.PI / 2 };

  // 6) Kopf
  P.kopf = true;
  malE(P, H.x, H.y, 3.7 * g, 3.5 * g, 0, fuell(na ? C.haut : C.head, { edge: false })); fr.head = { cx: H.x + 0.3 * g, cy: H.y, rx: 3.1 * g, ry: 3 * g, rot: 0 };
  if (F.haube) haubeSeite(P, C, F, H, g, sd);
  fr.comb = kammSeite(P, C, A, F, F.haube && F.haube.form === 'kugel' ? { x: H.x + 1.5 * g, y: H.y + 0.9 * g } : H, g);
  malE(P, H.x + 1.4 * g, H.y + 0.5 * g, 2 * g, 1.9 * g, 0, C.face.b);
  if (F.ohr) malE(P, H.x - 1 * g, H.y + (0.9 + 0.7 * F.ohr.gross) * g, 0.95 * F.ohr.gross * g, 1.25 * F.ohr.gross * g, 0.1, fuell(C.ohr, { edge: false }));
  if (F.bommeln) for (i = 0; i < 5; i++) { a = 2.2 + i * 0.36; l = (4 + (i & 1)) * F.bommeln * g; malK(P, H.x - 0.7 * g, H.y + 1.1 * g, H.x - 0.7 * g + Math.cos(a) * l, H.y + 1.1 * g + Math.sin(a) * l * 0.75, 1 * g, 0.4 * g, i & 1 ? C.bart.l : C.bart.b); }
  if (F.bart) { l = F.bart * g; saum(P, 'weich', H.x + 0.9 * g, H.y + 3.3 * g, 2.6 * l, 2.4 * l, 0, C.bart, 8, sd + 7, -0.3, 3.4); malE(P, H.x + 0.9 * g, H.y + 3.3 * g, 2.6 * l, 2.4 * l, 0, fuell(C.bart, { edge: false })); malE(P, H.x - 0.6 * g, H.y + 1.9 * g, 2.1 * l, 1.8 * l, 0.3, fuell(C.bart, { edge: false })); }
  var la = A.combSize * F.lappenGross * g, lz = F.bart > 0.5 ? 0 : F.lappen, lg = Math.max(0, F.lappenGross - 1) * 1.5 * g;
  if (lz > 1) malE(P, H.x + 1.3 * g, H.y + 3.4 * g + lg, g, 1.7 * la, 0.1, C.comb.d);
  if (lz) malE(P, H.x + 2.1 * g, H.y + 3.5 * g + lg, 1.2 * Math.sqrt(F.lappenGross) * g, 1.9 * la, -0.05, fuell(C.comb, { edge: false }));
  var X = function (x) { return H.x + x * g; }, Y = function (y) { return H.y + y * g; }, offen = clamp(pose.beakOpen || 0, 0, 1);
  if (offen > 0.05) { P.poly([[X(2.6), Y(0.3)], [X(5), Y(0.9 + offen * 1.8)], [X(2.6), Y(1.6)]], C.mouth); P.poly([[X(2.6), Y(0.6)], [X(5.2), Y(1.2 + offen * 2)], [X(2.6), Y(1.5)]], C.beak.d); }
  P.poly([[X(2.4), Y(-1.5)], [X(4.6), Y(-0.8)], [X(6.4), Y(0.5)], [X(5.6), Y(1)], [X(2.4), Y(0.6)]], function (x, y) { return y > Y(0.2) ? C.beak.d : C.beak.b; });
  var E = { x: X(1.5), y: Y(-0.7) }; fr.eyes = [E]; fr.schnabel = { x: X(6.4), y: Y(0.5) }; auge(P, C, A, E, pose, 1, g);
  if (F.braue) { malK(P, X(-0.2), Y(-1.9), X(3), Y(-1.35), 0.85 * F.braue * g, 0.6 * F.braue * g, fuell(C.face, { edge: false })); malK(P, X(0.2), Y(-1.35), X(2.9), Y(-0.95), 0.28 * g, 0.24 * g, C.face.o); }
  if (F.haube && F.haube.form === 'kugel') for (i = 0; i < 3; i++) malK(P, X(-0.6 + i * 1.1), Y(-3.6), X(-0.4 + i * 1.35), Y(-1.5 + (i === 1 ? 0.5 : 0)), 0.9 * g, 0.4 * g, i & 1 ? C.haube.b : C.haube.d);
  ebene(e, 'kopf', P, R, pose, lage, 'seite'); P.kopf = false;
  ebene(e, 'vorn', P, R, pose, lage, 'seite');
  if (pose.glow) fr._glut = 1;
  return fr;
}

/* ---------- VORN ---------- */
function vorn(P, R, pose, now) {
  if (!R.rasse) return CF()._hu1Vorn ? CF()._hu1Vorn(P, R, pose, now) : CF().drawRoosterFront(P, R, pose, now);
  pose = pose || {}; var e = merk(R), k = e.kV, alt = verkleinere(P, k), fr;
  try { fr = maleVorn(P, R, pose, e); } finally { P.s = alt.s; P.px = alt.px; P.py = alt.py; }
  return schluss(P, R, fr, k, e, now);
}
function schwanzVorn(P, A, F, C, side, yaw, y, br, k, kurz) {
  var s = { form: F.schwanz.form, l: F.schwanz.l * kurz, n: F.schwanz.n }, f = s.form, n = A.tailFeathers + (s.n || 0), t = A.tailLen, lang = 0.6 + 0.4 * t, sd = A.markSeed, wz = { x: side * 3.2 * br - yaw * 2, y: y }, auf = -Math.PI / 2, i, wd = { x: -side * 3 * br - yaw * 2, y: y + 0.5 }, D = { tail: C.tail, sheen: C.sheen };
  var o = { wurzel: wz, n: n, zerrupft: A.scruffy, seed: sd };
  var los = function (w, z) { for (var j in o) if (!(j in w)) w[j] = o[j]; federn(P, z || D, w); };
  if (f === 'sichel' || f === 'steil') {
    var u = f === 'steil' ? 0.55 : 1, l = f === 'steil' ? 15 * lang * s.l : 10.1 * t * s.l;
    los({ dir: auf + side * 0.42 * u, faecher: -side * 0.17 * u, bogen: side * 0.21 * u, l: l, dl: 1.5 * t * s.l, r0: 1.9, r1: 0.65 });
    los({ wurzel: wd, n: Math.max(2, n - 2), dir: auf - side * 0.5 * u, faecher: -side * 0.2 * u, bogen: -side * 0.2 * u, l: l * 0.55, dl: 0.84 * t * s.l, r0: 1.7, r1: 0.6, teile: 6, zerrupft: 0 });
  } else if (f === 'faecher') los({ wurzel: { x: -yaw * 2, y: y + 1 }, n: n + 4, dir: auf - 0.09 * (n + 3) * 1.2, faecher: 0.215 * 6 / (n + 1) * 0.85, bogen: 0, l: 11 * lang * s.l * br, dl: 0, r0: 1.5, r1: 2, teile: 3, dy: 0 });
  else if (f === 'fasan' || f === 'schleppe') { // seitlich über den Rücken und hinab, die Schleppe liegt neben ihm am Boden
    var sl = f === 'schleppe'; los({ n: n + (sl ? 3 : 0), quer: -side, weit: 30 / k, schwer: 1, dir: auf + side * 0.5, faecher: -side * 0.1, bogen: sl ? 0.44 : 0.28, l: (sl ? 36 : 17) * lang * s.l, dl: 1.6 * lang * s.l, r0: 1.6, r1: 0.6, teile: sl ? 16 : 9 });
  } else if (f === 'kissen') { i = 5.6 * s.l * br; saum(P, 'weich', wz.x, y - 0.5, i, i, 0, C.body, 10, sd); malE(P, wz.x, y - 0.5, i, i, 0, fuell(C.body, { edge: false })); }
  else if (f === 'peitsche') los({ n: 3, dir: Math.PI / 2 + side * -0.5, faecher: side * 0.12, bogen: 0, l: 9 * s.l, dl: 0.6, r0: 1.4, r1: 0.5, teile: 4 });
}
function maleVorn(P, R, pose, e) {
  var A = R.appearance, F = e.S.form, C = e.C, fr = {}, k = e.kV, sd = A.markSeed, art = F.feder, hart = art === 'hart', g = F.kopf, ru = F.rumpf, be = F.bein;
  var yaw = pose.yaw == null ? 0.3 : clamp(pose.yaw, -0.9, 0.9), up = -(pose.crouch || 0) * 1.6 + (pose.bob || 0) / k, flare = clamp(pose.hackle || 0, 0, 1.4), w = clamp(pose.wing || 0, 0, 1.3), flap = pose.flap || 0;
  var side = yaw >= 0 ? -1 : 1, nah = yaw >= 0 ? 1 : -1, b = ru.breite, v = Math.hypot(7.2 * ru.h * Math.cos(ru.neigung), 10 * ru.l * Math.sin(ru.neigung)) / 7.2, dk = be.dick, wt = Math.sqrt(dk), i, a, l;
  var hoch = 6.8 * (be.l - 1) + 3.4 * (be.schenkel - 1), hu = -8.8 - hoch, By0 = hu - 6.8 * v + up, bas = By0 - 8 * v, M = function (rx, ry, x) { return { muster: F.muster, pt: C.pat, seed: sd + (x || 0), rx: rx, ry: ry, s: P.s }; };
  var H = { x: yaw * 3.2 + (pose.headX || 0) / k, y: bas - 8 * F.hals.l + (pose.headY || 0) / k }, NX = yaw * 2.2, NY = lerp(bas, H.y + 8, 0.5) - (F.hals.l > 1 ? 4 * (F.hals.l - 1) : 0);
  if (F.hals.l === 1) NY = bas;
  var lage = { H: H, ks: g, basis: { x: NX, y: bas }, hals: { x: NX, y: NY }, rumpf: { x: yaw * 0.8, y: By0 }, brust: { x: yaw * 1.8, y: By0 + 1.2 }, schulter: { x: nah * 6.4 * b + yaw, y: By0 - 4.9 * v }, schwanz: { x: side * 3.2 * b, y: By0 - 3.9 * v }, huefte: { x: nah * 3.4, y: hu }, lean: 0, breite: b, yaw: yaw, F: F, A: A, C: C, k: k,
    V: function (x, y) { return { x: x * b + yaw * 0.8, y: By0 + (y + 15) * v }; } };

  P.schwanz = true; schwanzVorn(P, A, F, C, side, yaw, By0 - 3.9 * v, b, k, e.slV); P.schwanz = false; ebene(e, 'hinten', P, R, pose, lage, 'vorn');

  var fluegel = function (s) {
    var Sx = s * 6.4 * b + yaw, Sy = By0 - 4.9 * v, phi = -s * (w * 1.85 + Math.sin(flap) * 0.4 * w), dx = -Math.sin(phi), dy = Math.cos(phi), q = Math.sqrt(b * v), len = (7.2 + w * 3.2) * q, cx = Sx + dx * len * 0.78 + s * 2.2 * (1 - w * 0.6), cy = Sy + dy * len * 0.78, near = s === nah, WT = near ? C.wing : C.wingFern, sp = near ? C.tail.b : C.tail.o, bi = near ? C.bar.b : C.bar.d, j;
    if (w > 0.3) for (j = 0; j < 5; j++) { var t = 0.35 + j * 0.17, bx = Sx + dx * len * 1.45 * t, by = Sy + dy * len * 1.45 * t, L = (3.5 + j * 0.9) * Math.min(1, w) * q, an = Math.PI / 2 - s * 0.25 - s * j * 0.08; malK(P, bx, by, bx + Math.cos(an) * L + s * 0.6, by + Math.sin(an) * L, 1.2, 0.45, sp); }
    var zu = w <= 0.3, hg = Math.max(0, -F.haltung), ex = zu ? s * (8.2 * b + hg * 0.8) + yaw * 0.8 : cx, ey = zu ? By0 + 1.4 * v + hg * 2.4 * v : cy, rx = zu ? 2.5 * Math.sqrt(b) : (3.6 + w * 0.6) * q, ry = zu ? 6.4 * v * (1 + hg * 0.12) : len, rot = zu ? -s * (0.12 - hg * 0.05) : phi + s * 0.1;
    if (zu && ey + ry > 0.4) ey = 0.4 - ry;
    fr.wing = near ? { cx: ex, cy: ey, rx: zu ? 1.8 : 2.8 * q, ry: zu ? 4.5 * v : len * 0.7, rot: zu ? rot : phi } : fr.wing;
    if (zu) saum(P, art, ex, ey, rx, ry, rot, WT, 9, sd + 5 + s);
    var o = M(rx, ry, 2); if (!near) o.pt = C.patFern; var f = fuell(WT, o), voll = !!o.pt && !!o.muster && !/solid|columbian|saddle/.test(o.muster);
    malE(P, ex, ey, rx, ry, rot, function (u, z) { if (z > 0.66) return voll ? f(u, z) : sp; if (!voll && z > 0.12 && z < 0.38) return bi; return f(u, z); });
  };
  fluegel(-1); fluegel(1);

  // Beine
  [-nah, nah].forEach(function (s) {
    var near = s === nah, T = near ? C.leg : C.legFar, ab = be.abstand * Math.sqrt(b), x = s * 3.6 * ab + yaw * 0.5, y = -6.6 - 6.8 * (be.l - 1) + up * 0.4, fx = s * (3.9 * ab + (pose.stance || 0)) + yaw * 0.8, j;
    if (be.schenkel > 1.15) malK(P, x, hu + 1.5 + up * 0.6, x, y, 2.4 * wt, 1.2 * wt, near ? C.body.b : C.body.d);
    malK(P, x, y, fx, dk > 1.4 ? -0.4 : 0, 1.05 * dk, 0.9 * dk, fuell(T, { edge: false }));
    if (be.schuppen) { var Sc = near ? C.schuppe : C.schuppeFern, z = Math.max(3, Math.round(-y / 1.5)); for (j = 0; j <= z; j++) { malE(P, lerp(x, fx, j / z), lerp(y, -0.4, j / z), 0.95 * dk * be.schuppen, 0.7, 0, Sc.b); malE(P, lerp(x, fx, j / z) + (j & 1 ? 0.3 : -0.3) * dk, lerp(y, -0.4, j / z) - 0.2, 0.35 * dk, 0.32, 0, Sc.l); } }
    if (A.spurLen > 0.3) for (j = 0; j < F.sporn.zahl; j++) { l = A.spurLen * F.sporn.l * (1 - j * 0.18); malK(P, fx, -2.2 - j * 1.5, fx - s * 0.3 - yaw * 1.2 * l - (Math.abs(yaw) < 0.15 ? 0 : 0.4 * (dk - 1) * nah), -2.6 - j * 1.5 - 0.2 * l, 0.55, 0.25, C.spur.b); }
    malK(P, fx, 0, fx - 1.6 * wt, 1.2, 0.6 * wt, 0.45 * wt, T.d); malK(P, fx, 0, fx + yaw * 0.6, 1.7, 0.65 * wt, 0.45 * wt, T.b); malK(P, fx, 0, fx + 1.6 * wt, 1.2, 0.6 * wt, 0.45 * wt, T.d);
    if (F.zehen > 4) malK(P, fx - s * 0.5, -0.4, fx - s * 1.8 * wt, -0.7, 0.45 * wt, 0.3, T.b);
    if (be.federn) { var bf = be.federn, Tf = near ? C.fuss : C.fussFern, fS = stricke(Tf); for (j = 0; j < 4; j++) malK(P, fx, -1 - j * 0.5, fx + s * (5.2 - j * 0.9) * bf, 0.7 - j * 0.8, 1.2 * bf + 0.2, 0.45, fS); malK(P, x, y, fx + s * 0.3, -0.7, 2.2 * bf + 0.4, 2 * bf + 0.3, fuell(Tf, { edge: false })); }
  });
  l = Math.sqrt(b); [-1, 1].forEach(function (s) { var x = s * 3.4 * be.abstand * l + yaw * 0.5, y = hu + up * 0.6; saum(P, art, x, y, 3 * l, 3.4 * l, 0, C.body, 6, sd + s + 3, 0, 3.1); malE(P, x, y, 3 * l, 3.4 * l, 0, fuell(C.body, M(3, 3.4, 4))); });
  fr.legs = { cx: 3.6 * be.abstand * l + yaw * 0.5, cy: -6 - hoch * 0.7, rx: 1.8 * wt, ry: 3.5 * Math.max(0.5, be.l), rot: 0 };

  // Rumpf und Brust
  var rx = 9.6 * b, ry = 9 * v, bq = Math.sqrt(ru.brust); saum(P, art, yaw * 0.8, By0, rx, ry, 0, C.body, 20, sd);
  malE(P, yaw * 0.8, By0, rx, ry, 0, fuell(C.body, M(rx, ry))); fr.body = { cx: yaw * 0.8 - 5 * b, cy: By0 - 1.4 * v, rx: 3 * b, ry: 4 * v, rot: 0 };
  rx = 6.6 * b * bq; ry = 7.4 * v * bq; malE(P, yaw * 1.8, By0 + 1.2 * v, rx, ry, 0, fuell(C.breast, art === 'weich' || art === 'seide' ? Object.assign(M(rx, ry, 1), { edge: false }) : M(rx, ry, 1))); fr.breast = { cx: yaw * 1.8, cy: By0 + 1.2 * v, rx: 5.6 * b * bq, ry: 6.4 * v * bq, rot: 0 };
  flaum(P, art, yaw * 1.2, By0, 9 * b, 8.4 * v, 0, C.breast, 14, sd + 2);
  ebene(e, 'rumpf', P, R, pose, lage, 'vorn'); ebene(e, 'fluegel', P, R, pose, lage, 'vorn');

  // Hals und Behang
  var hd = F.hals.dick * (hart ? 0.9 : 1), hl = A.hackleLen * (hart ? 0.88 : 1), na = F.hals.nackt, T = C.hackle, strich = F.muster === 'columbian' && C.pat ? null : fuell(T, { edge: false });
  if (flare > 0.15 && !na) for (i = 0; i < 9; i++) { a = Math.PI / 2 + (i - 4) * 0.36; l = (5.2 + flare * 3) * hl; malK(P, NX, NY + 1, NX + Math.cos(a) * l * 1.15 * hd, NY + 1 + Math.sin(a) * l * 0.85, 1.6, 0.4, i % 2 ? T.b : T.d); }
  if (na) {
    l = (5.4 + flare) * hd; saum(P, 'weich', NX, bas + 2.4, l, 3 * v, 0, T, 11, sd + 8); malE(P, NX, bas + 2.4, l, 3 * v, 0, fuell(T, { edge: false }));
    malK(P, NX, bas + 1.6, H.x, H.y + 1.5, 3.1 * hd, 2.7 * hd, function (t, d) { return d > 0.82 ? C.haut.o : d > 0.5 || ((t * 8) % 1) < 0.22 ? C.haut.d : C.haut.b; });
  } else {
    if (F.hals.l !== 1) malK(P, NX, bas, H.x, H.y + 1.5, 4.4 * hd, 3.3 * hd, fuell(T, { edge: false }));
    rx = (5.4 + flare * 1.6) * Math.sqrt(hl) * hd; ry = 6.6 * hl * Math.max(0.8, (1 + F.hals.l) / 2); saum(P, art, NX, NY, rx, ry, 0, T, 12, sd + 4); malE(P, NX, NY, rx, ry, 0, strich || strichfuell(T, C.pat, { rx: rx, ry: ry, s: P.s })); flaum(P, art, NX, NY, rx, ry, 0, T, 8, sd + 9);
  }
  fr.neck = { cx: NX, cy: NY + 1, rx: (na ? 2.6 : 4) * hd, ry: 4.5 * F.hals.l, rot: 0 };

  // Kopf
  P.kopf = true;
  var cw = 0.32 + Math.abs(yaw) * 0.85, cs = A.combSize * F.kammGross, cf = fuell(C.comb, { edge: false }), ka = kammart(F, A), X = function (x) { return H.x + x * g; }, Y = function (y) { return H.y + y * g; }, eck = function (x, y, x2, y2, r, r2, f) { malK(P, X(x), Y(y), X(x2), Y(y2), r * g, r2 * g, f); }, oval = function (x, y, p, q, f, r) { malE(P, X(x), Y(y), p * g, q * g, r || 0, f); };
  var kamm = function () {
    if (ka === 'pea') { for (i = -1; i <= 1; i++) oval(i * 1.2 * cw + yaw, -3.6 - (i ? 0 : 0.6), 1.1 * cs, 1.1 * cs, cf); return [yaw, -4, 1.8, 1.2]; }
    if (ka === 'rose') { oval(yaw * 0.8, -3.8, (2.4 * cw + 1) * cs, 1.5 * cs, cf); return [yaw * 0.8, -3.9, 1.8, 1.2]; }
    if (ka === 'walnut') { oval(yaw, -3.6, 2.1 * cs, 1.5 * cs, cf); eck(yaw - 0.1, -4.6, yaw + 0.1, -3, 0.28, 0.28, C.comb.o); return [yaw, -3.8, 1.8, 1.2]; }
    if (ka === 'horn') { oval(yaw, -3.3, 1.5 * cs, 0.9 * cs, cf); for (i = -1; i <= 1; i += 2) eck(yaw + i * 0.5, -3.5, yaw + i * 1.7 * cs, -3.5 - 3.6 * cs, 0.85, 0.32, i === nah ? cf : C.comb.d); return [yaw, -4.6, 1.6, 1.7]; }
    if (ka === 'butterfly') { for (i = -2; i <= 2; i++) if (i) eck(yaw, -3, yaw + i * 1.5 * cs, -3.2 - (Math.abs(i) === 1 ? 3.6 : 2.4) * cs, 1.15, 0.75, i & 1 ? C.comb.b : C.comb.d); oval(yaw, -3.7, 2 * cs, 1.1 * cs, cf); return [yaw, -4.4, 2.2, 1.5]; }
    if (ka === 'smooth') { oval(yaw * 0.5, -3.8, (0.9 + 2 * cw) * Math.sqrt(cs), 3 * cs, cf); return [yaw * 0.5, -4.6, 1.6, 1.8]; }
    var n = A.combSpikes, fl = ka === 'floppy', bo = F.kammGross > 1 ? Math.sqrt(F.kammGross) : 1; oval(yaw * 0.5, -3.4 - (bo - 1) * 1.6, (1.6 + 1.6 * cw) * bo, 1.6 * bo * bo, cf);
    for (i = 0; i < n; i++) { var x = yaw * 0.5 + (i - (n - 1) / 2) * 2.2 * cw * bo, h = (2.4 + (i === Math.floor(n / 2) ? 0.8 : 0) - Math.abs(i - (n - 1) / 2) * 0.35) * cs; eck(x, -3.6, fl ? x + 2.4 + i * 0.3 : x - yaw * 0.4, fl ? -3.2 - h * 0.3 : -3.6 - h, 1.1 * Math.sqrt(bo), 0.65, cf); }
    return [yaw * 0.5, -5, 2, 1.6 * bo];
  };
  var hb = F.haube, Tb = C.haube, wusch = function (u, z) { var a2 = Math.atan2(z + 0.95, u) * 7; if (u * u + z * z > 0.86 && z > 0) return Tb.d; return (Math.floor(a2 + 20) & 1) === 0 && u * u + z * z > 0.1 ? (z > 0.25 ? Tb.o : Tb.d) : z < 0 ? Tb.l : Tb.b; };
  var haube = function () {
    var q = hb.gross, r = hb.form === 'kugel' ? 5.8 * q : hb.form === 'puschel' ? 4.6 * q : hb.form === 'zurueck' ? 4.8 * q : 0, yy = hb.form === 'kugel' ? -4 * q : -3;
    if (hb.form === 'puschel') { for (i = 0; i < 13; i++) { a = 2.7 + i * 0.32; eck(0, yy, Math.cos(a) * r * 1.2, yy + Math.sin(a) * r * 1.05, 1.2 * q, 0.35 * q, i & 1 ? Tb.b : Tb.d); } oval(0, yy, r * 0.95, r * 0.78, wusch); }
    else if (r) { for (i = -4; i <= 4; i++) if (i) { a = i * r * 0.27; eck(a * 0.8, yy, a, yy + r * (0.95 - (4 - Math.abs(i)) * 0.09), 1.5 * q, 0.5 * q, i & 1 ? Tb.b : Tb.d); } oval(0, yy, r, r * 0.8, wusch); }
    else { var vo = hb.form === 'vorn'; for (i = 0; i < 5; i++) { a = -Math.PI / 2 + (i - 2) * 0.3; eck(0, -2.6, Math.cos(a) * (vo ? 6.8 : 4) * q + yaw, -2.6 + Math.sin(a) * (vo ? 6.4 : 4.2) * q, 1.4 * q, 0.42 * q, i & 1 ? Tb.d : stricke(Tb)); } }
  };
  var c = kamm(); fr.comb = { cx: X(c[0]), cy: Y(c[1]), rx: c[2] * g, ry: c[3] * g, rot: 0 };
  oval(0, 0, 4.3, 4.1, fuell(na ? C.haut : C.head, { edge: false })); fr.head = { cx: H.x, cy: H.y - 0.5 * g, rx: 3.6 * g, ry: 3.4 * g, rot: 0 };
  if (hb) { haube(); if (hb.form === 'kugel') { var hy0 = H.y; H.y += 2 * g; c = kamm(); fr.comb.cy = Y(c[1]); H.y = hy0; } else kamm(); }
  if (F.ohr) [-1, 1].forEach(function (s) { oval(s * 3.7 + yaw * 0.3, 0.9 + 0.7 * F.ohr.gross, 0.85 * F.ohr.gross, 1.3 * F.ohr.gross, fuell(C.ohr, { edge: false })); });
  if (F.bommeln) [-1, 1].forEach(function (s) { for (i = 0; i < 4; i++) { a = 0.55 - i * 0.36; l = (3.9 + (i & 1)) * F.bommeln; eck(s * 3, 1, s * (3 + Math.cos(a) * l), 1 + Math.sin(a) * l * 0.8, 1, 0.4, i & 1 ? C.bart.l : C.bart.b); } });
  if (F.bart) { l = F.bart; [-1, 1].forEach(function (s) { saum(P, 'weich', X(s * 2.6), Y(2), 2.2 * l * g, 2 * l * g, 0, C.bart, 6, sd + s + 7, s > 0 ? -1.2 : 1.9, s > 0 ? 1.6 : 4.4); oval(s * 2.6, 2, 2.2 * l, 2 * l, fuell(C.bart, { edge: false })); }); saum(P, 'weich', X(yaw), Y(4), 2.8 * l * g, 2.5 * l * g, 0, C.bart, 7, sd + 9, 0, 3.14); oval(yaw, 4, 2.8 * l, 2.5 * l, fuell(C.bart, { edge: false })); }
  var eyes = [], Bx = yaw * 2, By = 0.9, la = cs / F.kammGross * F.lappenGross, lz = F.bart > 0.5 ? 0 : F.lappen, lg = Math.max(0, F.lappenGross - 1) * 1.6, of = clamp(pose.beakOpen || 0, 0, 1);
  [-1, 1].forEach(function (s) { if ((s === -1 && yaw > 0.6) || (s === 1 && yaw < -0.6)) return; var x = X(s * 2.15 * (1 - Math.abs(yaw) * 0.25) + yaw * 0.9), y = Y(-0.5); malE(P, x, y + 0.25 * g, 1.35 * g, 1.3 * g, 0, C.face.b); eyes.push({ x: x, y: y, sd: s }); });
  if (lz === 1) oval(Bx, By + 3 + lg, 1.25, 1.9 * la, fuell(C.comb, { edge: false })); else if (lz) { oval(Bx - 1.05, By + 3 + lg, 1.05, 1.9 * la, fuell(C.comb, { edge: false }), 0.08); oval(Bx + 1.05, By + 3 + lg, 1.05, 1.9 * la, fuell(C.comb, { edge: false }), -0.08); }
  var poly = function (p, f) { P.poly(p.map(function (o) { return [X(Bx + o[0]), Y(By + o[1])]; }), f); };
  if (of > 0.05) { oval(Bx + yaw * 0.6, By + 1 + of * 0.7, 1, 0.8 + of * 0.8, C.mouth); poly([[-1, 0.6], [1, 0.6], [yaw * 0.6, 1.9 + of * 1.8]], C.beak.d); }
  poly([[-1.35, -1.1], [1.35, -1.1], [0.6 + yaw * 0.8, 1.2], [yaw * 0.8, 2.2], [-0.6 + yaw * 0.8, 1.2]], function (x) { return x > X(Bx + yaw * 0.8) ? C.beak.d : C.beak.b; });
  eyes.forEach(function (q) { auge(P, C, A, q, pose, -q.sd, g); if (F.braue) { malK(P, q.x + q.sd * 1.5 * g, q.y - 1.5 * g, q.x - q.sd * 1.2 * g, q.y - 0.9 * g, 0.8 * F.braue * g, 0.6 * F.braue * g, fuell(C.face, { edge: false })); } });
  if (hb && hb.form === 'kugel') for (i = -2; i <= 2; i++) eck(i * 1.5, -3.4, i * 1.75, -1.5 + (i & 1 ? 0.5 : 0), 0.95, 0.4, i & 1 ? Tb.b : Tb.d);
  fr.eyes = eyes; fr.schnabel = { x: X(Bx + yaw * 0.8), y: Y(By + 2.2) };
  ebene(e, 'kopf', P, R, pose, lage, 'vorn'); P.kopf = false; ebene(e, 'vorn', P, R, pose, lage, 'vorn');
  return fr;
}

/* ---------- Haken und Laden ---------- */
function haken(K) {
  K = K || root.CF; if (AUS || !K || !K.drawRoosterSide) return false; CF0 = K; if (K._hu1Seite) return true;
  var s = K._hu1Seite = K.drawRoosterSide, v = K._hu1Vorn = K.drawRoosterFront;
  K.drawRoosterSide = function (P, R, pose, now) { return R && R.rasse ? seite(P, R, pose, now) : s(P, R, pose, now); };
  K.drawRoosterFront = function (P, R, pose, now) { return R && R.rasse ? vorn(P, R, pose, now) : v(P, R, pose, now); };
  return true;
}
var LADE = {};
function einzel(basis, g) {
  if (LADE[g]) return LADE[g];
  var n = 'gruppe-' + g + '.js', u = (basis || '') + n + (basis && basis.indexOf(':') < 0 && NODE ? '' : Q);
  return LADE[g] = new Promise(function (fertigGeladen) {
    var ok = function (da) { if (!da) delete LADE[g]; fertigGeladen(da); }; // fehlt sie noch, beim nächsten Mal wieder versuchen
    if (NODE) { try { require((basis || './') + n); ok(true); } catch (x) { ok(false); } return; }
    if (root.document) { var s = root.document.createElement('script'); s.src = u; s.onload = function () { ok(true); }; s.onerror = function () { s.remove(); ok(false); }; root.document.head.appendChild(s); return; }
    if (typeof root.importScripts === 'function') { try { root.importScripts(u); ok(true); } catch (x) { ok(false); } return; }
    ok(false);
  });
}
function laden(basis, grp) { return AUS ? Promise.resolve([]) : Promise.all((grp ? String(grp) : GRUPPEN).split('').map(function (g) { return einzel(basis, g); })); }

var API = { seite: seite, vorn: vorn, haken: haken, melde: melde, laden: laden, farbenVon: farbenVon, kleide: kleide, AUS: AUS,
  gemeldet: function (id) { return !!REG[id]; }, form: function (id) { return satz(id).form; }, mass: function (R) { var e = merk(R); return { seite: e.kS, vorn: e.kV, schwanz: e.sl }; },
  hilfe: { ellipse: malE, kapsel: malK, fuell: fuell, federn: federn, saum: saum, flaum: flaum, stricke: stricke, auge: auge, clamp: clamp, lerp: lerp, tone: function (h) { return CF().tone(h); }, hash3: function (a, b, c) { return CF().hash3(a, b, c); } } };
root.AT3HAHNBILD = API; if (NODE) module.exports = API;
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
