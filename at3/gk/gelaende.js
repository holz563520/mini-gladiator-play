// WAS DIE DATEI TUT: Gelände der Globuskarte (Phase GK): Erdraster des Spiels (600 × 300 Zellen) als weiche Flächen, dazu Küste, Lagepunkte für Flüsse und Straßen, Orte.
// Kerne: nur im Helferkern (kern.js). erzeugen(seed) holt alles aus weltgen.js und orte.js; im Spiel (GK5) kommt dasselbe Raster fertig mit.
// GK2: Trägt erde die Welt des Spiels (welt, seed), gelten die echten Funktionen aus weltgen.js: Höhe mit feinem Rauschen, Eis, Teiche, Flüsse, Straßen, Zonengrenzen (W.echt).
// Ohne sie (Weltdaten der Skizze) oder mit ?gk2=0 gilt die Rechnung der Skizze, Punkt für Punkt gleich (tests/at3-gk0.cjs). Höhen in Sechzehntelfeldern, 0 = Meeresspiegel.
// Felder je Kachel (…Feld) rechnen ganze Gitterzeilen auf einmal statt je Kartenpunkt vier Zufallszahlen: gleiche Werte, ein Bruchteil der Arbeit. Besitzer: GK2.
(root => {
'use strict';
const GK = root.GK, { GW, GH, N, kl, h2 } = GK, um = x => x >= 0 && x < 600 ? x : GK.um(x), G = GK.gelaende = { W: null };

G.rau = (x, y, f, s) => {                                    // weiches Rauschen, läuft in x um die Welt
  const p = GW * f; x *= f; y *= f;
  let ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  ix = ((ix % p) + p) % p; const jx = ix + 1 === p ? 0 : ix + 1;
  const a = h2(ix, iy, s), b = h2(jx, iy, s), c = h2(ix, iy + 1, s), d = h2(jx, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v };
G.spline = (F, x, y) => {                                    // weiche Fläche über 3 × 3 Zellen
  const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy;
  const a0 = .5 * (1 - u) * (1 - u), a2 = .5 * u * u, a1 = 1 - a0 - a2, b0 = .5 * (1 - v) * (1 - v), b2 = .5 * v * v, b1 = 1 - b0 - b2;
  const xl = um(ix - 1), xm = um(ix), xr = um(ix + 1), y0 = kl(iy - 1, 0, GH - 1) * GW, y1 = kl(iy, 0, GH - 1) * GW, y2 = kl(iy + 1, 0, GH - 1) * GW;
  return b0 * (a0 * F[y0 + xl] + a1 * F[y0 + xm] + a2 * F[y0 + xr]) + b1 * (a0 * F[y1 + xl] + a1 * F[y1 + xm] + a2 * F[y1 + xr]) + b2 * (a0 * F[y2 + xl] + a1 * F[y2 + xm] + a2 * F[y2 + xr]) };
G.zelle = (x, y) => kl(Math.floor(y), 0, GH - 1) * GW + um(Math.floor(x));
const landSkizze = (x, y) => G.spline(G.W.land, x, y) + ((G.rau(x, y, 1, 1) - .5) * .9 + (G.rau(x, y, 2, 2) - .5) * .6 + (G.rau(x, y, 4, 3) - .5) * .3);   // > 0 Land, < 0 Wasser
const mitteSkizze = (x, y) => { const X = um(x); return [x + .5 + (h2(X, y, 61) - .5) * .56, y + .5 + (h2(X, y, 62) - .5) * .56] };                      // Lagepunkt einer Zelle (Fluss, Straße, Berg)
// Abstand zur Küste in Erdzellen (> 0 Land, < 0 Wasser, höchstens ±1) und Platz für Berg oder Wahrzeichen einer Zelle; beides hängt nie von der Stufe ab
G.landwert = (x, y) => G.W.echt ? kuestenAbstand(x, y) : landSkizze(x, y);
G.mitte = (x, y) => G.W.echt ? platz(x, y) : mitteSkizze(x, y);
G.DX = [1, 0, -1, 0]; G.DY = [0, 1, 0, -1];

// ── Echte Welt (GK2) ──
let eigenesWG = null; const WG = () => eigenesWG || root.AT3WG, ZF = GK.ZF;
const OKT = [[9, 72], [8, 56], [7, 44], [6, 34], [5, 24], [4, 16], [3, 10]];         // feines Höhenrauschen des Kartenstücks: [Zellweite als Zweierpotenz, Gewicht] wie O_FEIN in weltgen.js
const git = (o, lx, ly) => { let a = G.W.seed ^ Math.imul(lx, 0x27d4eb2d) ^ Math.imul(ly, 0x165667b1) ^ Math.imul(o + 21, 0x9e3779b9); a = Math.imul(a ^ a >>> 16, 0x7feb352d); a = Math.imul(a ^ a >>> 15, 0x846ca68b); return (a ^ a >>> 16) & 255 };
const staerke = h => h > 0 ? 48 + h * .375 : 48 - h * .125;                          // Ausschlag des feinen Rauschens nach der Erdhöhe

// Gitterrauschen für B × H Kartenpunkte: Punkt (i, j) liegt bei x0 + (i + .5) · d, y0 + (j + .5) · d (in Erdzellen). f = Gitterzellen je Erdzelle, okt >= 0: feines Höhenrauschen des Spiels (Stufe okt), sonst Rauschen h2 mit saat,
// ziel += gew · Wert (setzen: ziel = …). Jede Gitterzeile wird einmal auf alle Spalten verteilt, dann bleibt je Kartenpunkt eine Mischung.
let Z0 = new Float32Array(512), Z1 = new Float32Array(512), SU = new Float32Array(512), SI = new Int32Array(512), ZW = new Float64Array(1024);
const gitterFeld = (ziel, B, H, x0, y0, d, f, okt, saat, gew, setzen) => {
  const P = GW * f, i0 = Math.floor((x0 + .5 * d) * f); let n = 0;
  for (let i = 0; i < B; i++) { const x = (x0 + (i + .5) * d) * f, ix = Math.floor(x), u = x - ix; SU[i] = u * u * (3 - 2 * u); n = SI[i] = ix - i0 }
  n += 2; if (ZW.length < n) ZW = new Float64Array(n * 2);
  const zeile = (q, iy) => { let g = (((i0 % P) + P) % P); if (okt >= 0) for (let k = 0; k < n; k++) { ZW[k] = git(okt, g, iy) - 127.5; if (++g === P) g = 0 } else for (let k = 0; k < n; k++) { ZW[k] = h2(g, iy, saat); if (++g === P) g = 0 } for (let i = 0; i < B; i++) { const a = ZW[SI[i]]; q[i] = (a + (ZW[SI[i] + 1] - a) * SU[i]) * gew } };
  let da = NaN;
  for (let j = 0, o = 0; j < H; j++) { const y = kl(y0 + (j + .5) * d, 0, GH - .001) * f, iy = Math.floor(y), w = y - iy, v = w * w * (3 - 2 * w);
    if (iy !== da) { if (iy === da + 1) { const t = Z0; Z0 = Z1; Z1 = t } else zeile(Z0, iy); zeile(Z1, iy + 1); da = iy }
    if (setzen) for (let i = 0; i < B; i++, o++) { const a = Z0[i]; ziel[o] = a + (Z1[i] - a) * v } else for (let i = 0; i < B; i++, o++) { const a = Z0[i]; ziel[o] += a + (Z1[i] - a) * v } } };
G.rauFeld = (ziel, B, H, x0, y0, d, f, s) => gitterFeld(ziel, B, H, x0, y0, d, f, -1, s, 1, true);   // = rau(x, y, f, s) für eine ganze Kachel
G.splineFeld = (F, ziel, B, H, x0, y0, d) => {               // = spline(F, x, y) für eine ganze Kachel
  const A0 = new Float32Array(B), A2 = new Float32Array(B), IX = new Int32Array(B), Q = [new Float32Array(B), new Float32Array(B), new Float32Array(B)];
  for (let i = 0; i < B; i++) { const x = x0 + (i + .5) * d, ix = Math.floor(x), u = x - ix; IX[i] = ix; A0[i] = .5 * (1 - u) * (1 - u); A2[i] = .5 * u * u }
  const zeile = (q, y) => { const r = kl(y, 0, GH - 1) * GW; let da = NaN, a = 0, b = 0, c = 0; for (let i = 0; i < B; i++) { if (IX[i] !== da) { da = IX[i]; a = F[r + um(da - 1)]; b = F[r + um(da)]; c = F[r + um(da + 1)] } q[i] = b + (a - b) * A0[i] + (c - b) * A2[i] } };
  let da = NaN; for (let j = 0, o = 0; j < H; j++) { const y = kl(y0 + (j + .5) * d, 0, GH - .001), iy = Math.floor(y), v = y - iy, b0 = .5 * (1 - v) * (1 - v), b2 = .5 * v * v, b1 = 1 - b0 - b2;
    if (iy !== da) { if (iy === da + 1) { Q.push(Q.shift()); zeile(Q[2], iy + 1) } else for (let k = 0; k < 3; k++) zeile(Q[k], iy + k - 1); da = iy } const [q0, q1, q2] = Q;
    for (let i = 0; i < B; i++, o++) ziel[o] = b0 * q0[i] + b1 * q1[i] + b2 * q2[i] } };
// Höhe des Spiels für eine Kachel. Rauschstufen, die feiner als zwei Kartenpunkte sind, zählen mit ihrem Mittel (wie fernbild.js feinVon). eis: 1 = Polareis (liegt flach über dem Wasser), weich: Erdhöhe ohne feines Rauschen
let FEIN = new Float32Array(0), EISG = new Float32Array(0);
G.hoeheFeld = (ziel, eis, B, H, x0, y0, d, weich) => {
  const W = G.W, n = B * H, dF = d * ZF; if (FEIN.length < n) FEIN = new Float32Array(n); G.splineFeld(W.A.E, ziel, B, H, x0, y0, d); FEIN.fill(0, 0, n);
  for (let k = 0; k < 7; k++) { const [ld, g] = OKT[k]; if (1 << ld >= 2 * dF) gitterFeld(FEIN, B, H, x0, y0, d, ZF >> ld, k, 0, g / 32768, false) }
  for (let i = 0; i < n; i++) { const b = ziel[i]; if (weich) weich[i] = b; ziel[i] = b + FEIN[i] * staerke(b) }
  eis.fill(0, 0, n); if (y0 > EIS_BIS && y0 + H * d < GH - EIS_BIS) return;
  const w = WG(), bg = (B >> 1) + 2, hg = (H >> 1) + 2; if (EISG.length < bg * hg) EISG = new Float32Array(bg * hg);          // Eiskante auf jedem zweiten Punkt, dazwischen gemischt
  for (let j = 0; j < hg; j++) { const y = kl(Math.floor((y0 + (2 * j + .5) * d) * ZF), 0, 307199), fern = y > EIS_BIS * ZF && y < (GH - EIS_BIS) * ZF; for (let i = 0; i < bg; i++) EISG[j * bg + i] = fern ? -1e5 : w.eis(W.eisSaat, umF(Math.floor((x0 + (2 * i + .5) * d) * ZF)) & ~7, y & ~7) }
  for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < B; i++, o++) { const q = (j >> 1) * bg + (i >> 1), r = q + (j & 1) * bg; if (EISG[q] + EISG[q + (i & 1)] + EISG[r] + EISG[r + (i & 1)] > 0) { eis[o] = 1; if (ziel[o] < 40) ziel[o] = 40 } } };
const EIS_BIS = 47.5, umF = x => ((x % 614400) + 614400) % 614400;                    // weiter als so viele Zellen vom Pol gibt es kein Polareis (EIS_B + EIS_W + EIS_MAX in weltgen.js)
G.eisBei = (x, y) => (y < EIS_BIS || y > GH - EIS_BIS) && WG().eis(G.W.eisSaat, umF(Math.floor(x * ZF)) & ~7, kl(Math.floor(y * ZF), 0, 307199) & ~7) > 0;
// Höhe an einem Punkt, immer mit denselben Rauschstufen (bis 64 Felder), damit jede Zoomstufe dasselbe entscheidet. tiefste: der kleinste Wert, den irgendeine Stufe hier malt (ferne Stufen lassen feines Rauschen weg)
G.hoehe = (x, y, tiefste) => { const b = G.spline(G.W.A.E, x, y); let s = 0, m = 1e9; for (let k = 0; k < 4; k++) { const f = ZF >> OKT[k][0], P = GW * f, X = um(x) * f, Y = kl(y, 0, GH - .001) * f, ix = Math.floor(X), iy = Math.floor(Y), jx = (ix + 1) % P; let u = X - ix, v = Y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = git(k, ix, iy), c = git(k, ix, iy + 1), o = a + (git(k, jx, iy) - a) * u; s += (o + (c + (git(k, jx, iy + 1) - c) * u - o) * v - 127.5) * OKT[k][1]; if (s < m) m = s } return b + (tiefste ? m : s) / 32768 * staerke(b) };
const kuestenAbstand = (x, y) => { const E = G.W.A.E, e = .12, gx = G.spline(E, x + e, y) - G.spline(E, x - e, y), gy = G.spline(E, x, y + e) - G.spline(E, x, y - e), h = G.hoehe(x, y); return h < 0 && G.eisBei(x, y) ? 1 : kl(h / (Math.hypot(gx, gy) / (2 * e) + 60), -1, 1) };
// Wie pn in weltgen.js (gedrehte Gitter, 0 … 65280), aber mit gemerkter Gitterzelle je Stufe: Nachbarpunkte liegen fast immer in derselben, das spart die vier Zufallszahlen
const ZELLEN = Array.from({ length: 128 }, () => new Int32Array(8)), pn = (o, x, y, g) => { const a = g[0], b = g[1], Q = g[2], m = g[3], U = a * x + b * y, V = a * y - b * x, lx = Math.floor(U / Q), ly = Math.floor(V / Q); const c = ZELLEN[o];
  if (!c[6] || c[0] !== lx || c[1] !== ly || c[7] !== G.W.seed) { const t = Math.floor(lx / m), l0 = lx - t * m, y0 = ly + t * g[4]; let l1 = l0 + 1, y1 = y0; if (l1 === m) { l1 = 0; y1 = y0 + g[4] } c[0] = lx; c[1] = ly; c[2] = git(o - 20, l0, y0); c[3] = git(o - 20, l1, y1); c[4] = git(o - 20, l0, y0 + 1); c[5] = git(o - 20, l1, y1 + 1); c[6] = 1; c[7] = G.W.seed }
  let u = ((U - lx * Q) * 256 / Q) | 0, v = ((V - ly * Q) * 256 / Q) | 0; u = (u * u * (768 - 2 * u)) >> 16; v = (v * v * (768 - 2 * v)) >> 16; return ((c[2] * (256 - u) + c[3] * u) * (256 - v) + (c[4] * (256 - u) + c[5] * u) * v) >> 8 };
G.pn = pn;
// Teiche (Biom 11 im Landesinneren): erst die zwei Teichgitter, nur bei Verdacht die ganze Biomrechnung des Spiels
const franse = (fx, fy) => { const s = G.W.seed ^ 0x5f356495, x = fx >> 4, y = fy >> 4, g = (a, b) => WG().mix(s ^ Math.imul(a, 0x27d4eb2d) ^ Math.imul(b, 0x165667b1) ^ Math.imul(41, 0x9e3779b9)) & 255; let u = (fx & 15) / 16, v = (fy & 15) / 16; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const r = x === 38399 ? 0 : x + 1, a = g(x, y), c = g(x, y + 1), o = a + (g(r, y) - a) * u; return Math.round((o + (c + (g(r, y + 1) - c) * u - o) * v - 127.5) * 4) };      // ausgefranste Biomkanten des Kartenstücks (Rauschen fein)
const gf = (a, b) => WG().gv(a, b, 614400); let GI = null, KA = null, KV = null;
G.teichBei = (fx, fy) => { const w = WG(), s = G.W.seed; GI ||= { x: [gf(256, 256), gf(80, 40)], y: [gf(160, -320), gf(30, -90)], t: [gf(80, 160), gf(36, -48)] }; fx = umF(fx);
  const X = fx + (((pn(50, fx, fy, GI.x[0]) - 32640) * 96) >> 15) + (((pn(51, fx, fy, GI.x[1]) - 32640) * 30) >> 15), Y = fy + (((pn(52, fx, fy, GI.y[0]) - 32640) * 96) >> 15) + (((pn(53, fx, fy, GI.y[1]) - 32640) * 30) >> 15), a = pn(90, X, Y, GI.t[0]) * 150, z = G.W.zonLand[(fy >> 10) * GW + (fx >> 10)], ab = 11800 - w.ZV[z][6] - (z > 10 && z < 14 ? 1500 : 0);
  if (a + 65280 * 106 < (ab - 510) * 1024) return false; const e = a + pn(91, X, Y, GI.t[1]) * 106; if (e < (ab - 510) * 1024) return false; const j1 = franse(fx, fy); if (e < (ab - j1) * 1024) return false;
  KA ||= new Int32Array(16); KV ||= new Int32Array(16); w.zonenV(G.W.A, s, fx, fy, KV); w.punkt(s, fx, fy, KA, 0); return w.klasse(KA, 0, KV, j1, 0, 0) === 11 };

// Biomgrenzen des Spiels (zLage in weltgen.js): Versatz der Zellmittelpunkte in Erdzellen, je Kachel auf einem groben Raster
let GZ = null; const versatz = (o, fx, fy) => { GZ ||= [gf(400, 400), gf(192, 576)]; return (pn(o, fx, fy, GZ[o - 56]) - 32640) * 320 / 32768 / ZF };
G.versatzFeld = (VX, VY, B, H, x0, y0, d, s) => { const bg = Math.ceil(B / s) + 1, hg = Math.ceil(H / s) + 1, a = new Float32Array(bg * hg), b = new Float32Array(bg * hg);
  for (let j = 0; j < hg; j++) for (let i = 0; i < bg; i++) { const fx = umF(Math.floor((x0 + (i * s + .5) * d) * ZF)), fy = kl(Math.floor((y0 + (j * s + .5) * d) * ZF), 0, 307199); a[j * bg + i] = versatz(56, fx, fy); b[j * bg + i] = versatz(57, fx, fy) }
  for (let j = 0, o = 0; j < H; j++) { const J = (j / s) | 0, v = j / s - J; for (let i = 0; i < B; i++, o++) { const I = (i / s) | 0, u = i / s - I, q = J * bg + I, w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v; VX[o] = a[q] * w0 + a[q + 1] * w1 + a[q + bg] * w2 + a[q + bg + 1] * w3; VY[o] = b[q] * w0 + b[q + 1] * w1 + b[q + bg] * w2 + b[q + bg + 1] * w3 } } };
G.zelleBei = (x, y) => { const fx = umF(Math.floor(x * ZF)), fy = kl(Math.floor(y * ZF), 0, 307199); return G.zelle(x + versatz(56, fx, fy), y + versatz(57, fx, fy)) };          // Erdzelle, deren Zone hier gilt

// Läufe einer Erdzelle aus dem Spiel, Punkte in Erdzellen ab der Zellenecke: [{ x, y, kl, see, faehre }]. Höchstens 6.000 Zellen im Merker (Straßen kosten rund 0,07 ms je Zelle).
const LAEUFE = new Map(), WEGE = new Map(), PLATZ = new Map(), merke = (M, i, v) => { if (M.size > 6000) M.clear(); M.set(i, v); return v }, LEER = [], um0 = (L, x, y) => L.map(l => { const X = Float32Array.from(l.x, v => v / ZF - x), Y = Float32Array.from(l.y, v => v / ZF - y); return { ...l, x: X, y: Y, rahmen: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] } });
G.fluesse = (x, y) => { const X = um(x), i = y * GW + X, W = G.W; if (y < 0 || y >= GH || !W.lauf[i]) return LEER; return LAEUFE.get(i) || merke(LAEUFE, i, um0(WG().flussLinien(W.seed, W.A, X, y), X, y)) };
G.wege = (x, y) => { const X = um(x), i = y * GW + X, W = G.W; if (y < 0 || y >= GH || !(W.weg[i] & 15) && !(W.ort[i] & 15)) return LEER; return WEGE.get(i) || merke(WEGE, i, um0(WG().wegLinienFein(W.seed, W.A, X, y, 32), X, y)) };
// Abstand eines Punkts zum nächsten Lauf seiner Zelle (Erdzellen, höchstens 1)
G.abstand = (L, x, y) => { const u = x - Math.floor(x), v = y - Math.floor(y); let m = 1; for (const l of L) for (let k = 1; k < l.x.length; k++) { const ax = l.x[k - 1], ay = l.y[k - 1], a = l.x[k] - ax, b = l.y[k] - ay, t = kl(((u - ax) * a + (v - ay) * b) / (a * a + b * b || 1), 0, 1), d = (u - ax - a * t) ** 2 + (v - ay - b * t) ** 2; if (d < m) m = d } return Math.sqrt(m) };
// Liegt ein Lauf näher als r? Erst der Rahmen, dann die Teilstücke
G.nahe = (L, x, y, r) => { const u = x - Math.floor(x), v = y - Math.floor(y), r2 = r * r; for (const l of L) { const q = l.rahmen; if (u < q[0] - r || v < q[1] - r || u > q[2] + r || v > q[3] + r) continue; const X = l.x, Y = l.y; for (let k = 1; k < X.length; k++) { const ax = X[k - 1], ay = Y[k - 1], a = X[k] - ax, b = Y[k] - ay, p = u - ax, w = v - ay, t = kl((p * a + w * b) / (a * a + b * b || 1), 0, 1), d = p - a * t, e = w - b * t; if (d * d + e * e < r2) return true } } return false };
const platz = (x, y) => { const X = um(x), i = kl(y, 0, GH - 1) * GW + X; let p = PLATZ.get(i); if (!p) { const F = G.fluesse(X, y), S = G.wege(X, y); let b = -1; for (let k = 0; k < (F.length || S.length ? 5 : 1); k++) { const u = .5 + (h2(X, y, 61 + k * 17) - .5) * .56, v = .5 + (h2(X, y, 62 + k * 17) - .5) * .56, q = Math.min(G.abstand(F, u, v), G.abstand(S, u, v)); if (q > b) { b = q; p = [u, v] } } merke(PLATZ, i, p) } return [x + p[0], y + p[1]] };

// erde = { roh: 7 Lagen zu je 180.000 Byte (Biom, Höhe / 40, Fluss, Fließrichtung, Straße, Ort und Seeweg, Klimazone), orte: [Name, Größe, Art, x, y, Zone, Kultur], ludus: [x, y],
//          dazu seed und welt (die bleibenden Byte des Erdrasters, 2,8 MB) }
G.setze = (erde, farbeJeBiom) => {
  const t = i => erde.roh.subarray(i * N, (i + 1) * N), W = G.W = { bio: t(0), H: t(1), flu: t(2), dir: t(3), weg: t(4), ort: t(5), zon: t(6), orte: erde.orte, echt: !!(erde.welt && WG() && GK.schalter(2)) };
  if (W.echt) { const b = erde.welt; W.A = WG().ansicht(b.byteOffset || b.buffer.byteLength !== b.byteLength ? b.slice().buffer : b.buffer); W.seed = erde.seed >>> 0; W.eisSaat = WG().eisSeed(W.seed); for (const c of ZELLEN) c.fill(0); LAEUFE.clear(); WEGE.clear(); PLATZ.clear() }
  W.land = new Float32Array(N); W.tief = new Float32Array(N); W.C = new Float32Array(N * 3); W.HF = Float32Array.from(W.H, v => v / 255); W.zonLand = W.zon.slice(); W.bioLand = W.bio.slice();
  let da = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const b = W.bio[i], w = b < 2 || b === 11; W.land[i] = w ? -1 : 1; W.tief[i] = b === 0 ? 1 : b === 1 ? .35 : .12; if (!w) { W.C.set(farbeJeBiom[b] || farbeJeBiom[13], i * 3); da[i] = 1 } }
  for (let r = 0; r < 4; r++) {                              // Landfarben und Landzonen ein Stück unter das Wasser ziehen, damit die Küste keinen blauen Saum bekommt
    const neu = da.slice();
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const i = y * GW + x; if (da[i]) continue; let n = 0, z = 0, q = 0; const a = [0, 0, 0];
      for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const Y = y + dy; if (Y < 0 || Y >= GH) continue; const j = Y * GW + um(x + dx); if (da[j]) { n++; z = W.zonLand[j]; q = W.bioLand[j]; for (let k = 0; k < 3; k++) a[k] += W.C[j * 3 + k] } }
      if (n) { for (let k = 0; k < 3; k++) W.C[i * 3 + k] = a[k] / n; W.zonLand[i] = z; W.bioLand[i] = q; neu[i] = 1 }
    }
    da = neu }
  W.anZelle = new Map(); W.orte.forEach((o, k) => W.anZelle.set(Math.floor(o[4]) * GW + Math.floor(o[3]), k));
  W.lauf = new Uint8Array(N);                                // größte Flussklasse je Zelle; Wasserzellen zählen mit dem, was hineinfließt
  for (let i = 0; i < N; i++) { if (!W.flu[i]) continue; if (W.flu[i] > W.lauf[i]) W.lauf[i] = W.flu[i]; const d = W.dir[i] & 7, y = ((i / GW) | 0) + (d < 4 ? G.DY[d] : 0); if (d < 4 && y >= 0 && y < GH) { const j = y * GW + um(i % GW + G.DX[d]); if (W.flu[i] > W.lauf[j]) W.lauf[j] = W.flu[i] } }
  W.nah = new Uint8Array(N); for (const i of W.anZelle.keys()) for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) W.nah[kl(((i / GW) | 0) + dy, 0, GH - 1) * GW + um(i % GW + dx)] = 1; return W };

// Alles aus dem Seed (rund 1 s in Node ohne Drossel), oder aus dem fertigen Erdraster des Spiels (welt, GK5: gilt auch bei dünner und dichter Welt). M = { G: weltgen, O: orte, ON: ortsnamen, SP: startplatz }. A = Ansicht der Erde, bleibt für die Reichsdaten im Kern.
G.erzeugen = (seed, M, welt) => { eigenesWG = M.G;
  const A = M.G.ansicht(welt ? welt.slice().buffer : M.G.erde(seed, 1).buffer), H = new Uint8Array(N), orte = []; for (let i = 0; i < N; i++) H[i] = A.E[i] <= 0 ? 0 : Math.min(255, A.E[i] / 40);
  for (let k = 0; k < A.kopf[0]; k++) { const r = M.O.roh(seed, A, k, M.ON), p = M.G.ortPunkt(seed, A, r.zelle % GW, (r.zelle / GW) | 0); orte.push([r.name, r.g, r.art, p[0] / GK.ZF, p[1] / GK.ZF, r.zonen[0] ? r.zonen[0][0] : -1, r.kultur]) }
  const roh = new Uint8Array(N * 7); [A.bio, H, A.flu, A.dir, A.weg, A.ort, A.zon].forEach((q, i) => roh.set(q, i * N));
  const p = M.SP ? M.SP.zufall(M.G, seed, A, GK.mix(seed), GK.mix(seed + 1)) : null; 
  return { A, erde: { roh, orte, ludus: p ? [p.x / GK.ZF, p.y / GK.ZF] : null, seed: seed >>> 0, welt: new Uint8Array(A.E.buffer).slice(0, M.G.ERD_FEST) } } };   // welt = Erdraster des Spiels für alle Helferkerne
})(typeof self !== 'undefined' ? self : globalThis);
