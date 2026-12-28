// WAS DIE DATEI TUT: Musterstück der neuen Nahansicht (Phase NK, Schritt NK1a, NAHANSICHT_FAHRPLAN.md). Nur für die Prüfseite nah/probe.html, vom Spiel nicht geladen.
// Malt den Laubwald rund um den Zwinger der festen Startkarte als rechteckige Kacheln im gedrehten Bild (u = (x − y) · 32, v = (x + y) · 16): kachel(st, ku, kv) →
// { px: RGBA 256 × 256 (Alpha 255 = Land, wie licht.js), tiefe: Uint8Array (Abstand des Fußes unter dem Punkt in Zeilen dieser Stufe, 0 = Boden) }. st 9 = 1/8, 10 = ¼, 11 = ½, 12 = 1×.
// Reihenfolge: Boden → Weg und Rodung → Bodenkram → Schatten → Stehendes von hinten nach vorn. Alles in Farbnummern (AT3-64 und Spielfeld aus farben.json), darum harte Kanten und feste Töne.
// Neu gemalt: Boden, Schatten, Rodung, Spuren, Kleinkram (bild/klein.json). Bäume, Büsche, Stümpfe, Gebäude sind die Bilder der Kartei; welcher Baum wo steht, sagt natur.js (gleiche Felder wie heute).
// Kronenton: Jeder Baum nimmt den Farbton, den 1/16 an genau dieser Stelle zeigt (bild/start.json, Feld „ton“). So liegt 1/8 von selbst im Ton von 1/16.
// Läuft als eigener Kern (Worker) und in Node (tests/at3-nk1.cjs). Reine Rechnung aus Lage und Seed, kein Zufall: gleiche Welt, gleiche Punkte. Besitzer: NK1a, später Vorlage für maler.js (NK2a).
(function (root) { 'use strict';
const GR = 256, SEED_ORT = { zwinger: [182774, 128513, 5, 4], markt: [182787, 128511], ludus: [182782, 128498, 12, 10], tor: [182787, 128508], huette: [182790, 128509, 5, 4] };
const mix = a => { a >>>= 0; a ^= a >>> 16; a = Math.imul(a, 0x7feb352d); a ^= a >>> 15; a = Math.imul(a, 0x846ca68b); a ^= a >>> 16; return a >>> 0 };
const los = (x, y, s) => mix(Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(s, 0x9e3779b1)), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const kl = (v, a, b) => v < a ? a : v > b ? b : v;
const auspacken = async s => { const r = Uint8Array.from(atob(s), c => c.charCodeAt(0)); return new Uint8Array(await new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()) };

// Weiches Rauschen 0 … 1 auf ganzen Gitterpunkten; die Eckwerte liegen in einer kleinen Tafel, die sich alle 256 Gitterpunkte wiederholt
const TAFEL = new Float32Array(65536); for (let i = 0; i < 65536; i++) TAFEL[i] = (los(i & 255, i >> 8, 77) & 65535) / 65535;
const rausch = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const p = (j & 255) << 8, q = ((j + 1) & 255) << 8, k = i & 255, l = (i + 1) & 255, o = TAFEL[p | k], u = TAFEL[q | k]; return (o + (TAFEL[p | l] - o) * a) * (1 - b) + (u + (TAFEL[q | l] - u) * a) * b };

async function neu(D) { // D: { A: at3-64, N: natur, farben, start, klein, kartei(id) → Objekt }
  const S = D.start, n = S.n, X0 = S.x0, Y0 = S.y0, [B, W, H, TON] = await Promise.all([S.biom, S.weg, S.hoehe, S.ton.d].map(auspacken)), TW = S.ton.w, TH = S.ton.h;
  // ── Farben: 0–63 AT3-64 (Bilder der Kartei), 64–127 Spielfeld (Globuskarte) ──
  const F = [...D.A.PALETTEN.A.farben, ...D.farben.spielfeld].map(hex), R32 = new Uint32Array(128); F.forEach((c, i) => { R32[i] = (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0 });
  const FACH = new Uint8Array(32768); for (let i = 0; i < 32768; i++) { const r = (i >> 10) * 8 + 4, g = (i >> 5 & 31) * 8 + 4, b = (i & 31) * 8 + 4; let m = 1e9; for (let k = 0; k < 128; k++) { const c = F[k], d = (c[0] - r) ** 2 * 3 + (c[1] - g) ** 2 * 5 + (c[2] - b) ** 2 * 2; if (d < m) { m = d; FACH[i] = k } } }
  const nr = (r, g, b) => FACH[kl(r, 0, 255) >> 3 << 10 | kl(g, 0, 255) >> 3 << 5 | kl(b, 0, 255) >> 3], h = s => { const c = hex(s); let b = 0, m = 1e9; F.forEach((f, i) => { const d = (f[0] - c[0]) ** 2 + (f[1] - c[1]) ** 2 + (f[2] - c[2]) ** 2; if (d < m) { m = d; b = i } }); return b };
  const lut = (r, g, b) => Uint8Array.from(F, c => { const M_ = c.map((v, i) => v * [r, g, b][i]), t = M_[2] - (M_[0] + M_[1]) / 2; let k = 0, m = 1e9; F.forEach((f, i) => { const e = f[2] - (f[0] + f[1]) / 2, d = (f[0] - M_[0]) ** 2 * 3 + (f[1] - M_[1]) ** 2 * 5 + (f[2] - M_[2]) ** 2 * 2 + (e - t) ** 2 * 5; if (d < m) { m = d; k = i } }); return k }), DUNKEL = lut(.62, .64, .6), HALB = lut(.82, .84, .8), GRAU = lut(.68, .68, .7), hell = F.map(c => c[0] * .3 + c[1] * .59 + c[2] * .11);

  // ── Kronentöne: acht Stufen je Ton, dunkel zuerst, für die acht Grüntöne der Kartei (Nummern 13 bis 20) ──
  const TOENE = [
    ['#0c1606', '#172907', '#273e0d', '#3b5517', '#536f26', '#6f8c39', '#8fab50', '#b4cc6c'],  // 0 wie gezeichnet
    ['#0c1606', '#172907', '#172907', '#273e0d', '#3b5517', '#515c2c', '#536f26', '#6f8c39'],  // 1 dunkel
    ['#0c1606', '#172907', '#2f4a2c', '#2f4a2c', '#3f6a35', '#548644', '#6f8c39', '#8fab50'],  // 2 satt, leicht blau
    ['#172907', '#273e0d', '#3b5517', '#536f26', '#6f8c39', '#8fab50', '#b4cc6c', '#b4cc6c'],  // 3 hell
    ['#24201d', '#3d4130', '#415f3b', '#415f3b', '#5e794c', '#6f7f4a', '#9aa06a', '#9aa06a'],  // 4 graugrün
    ['#172907', '#273e0d', '#3d4130', '#515c2c', '#5e6a32', '#717c3b', '#8b934a', '#9aa06a'],  // 5 oliv
    ['#2a180a', '#3e2016', '#5d0b07', '#783a26', '#95452e', '#ab4f36', '#cb6547', '#e6734b'],  // 6 rot
    ['#24140a', '#412614', '#482a10', '#69421c', '#8c602e', '#9c6a20', '#c8963e', '#e8b643'],  // 7 rostgold
  ].map(L => L.map(h)), TMITTE = TOENE.map(L => [0, 1, 2].map(k => (F[L[2]][k] + F[L[3]][k] * 2 + F[L[4]][k] * 2 + F[L[5]][k]) / 6));
  const TONVON = Uint8Array.from(F, c => { let b = 0, m = 1e9; TMITTE.forEach((t, i) => { const d = (c[0] - t[0]) ** 2 * 2 + (c[1] - t[1]) ** 2 * 3 + (c[2] - t[2]) ** 2; if (d < m) { m = d; b = i } }); return b });
  // Farbe von 1/16 an einer Stelle der Welt (Felder ab Startfeld): 1 Kartenpunkt = 2 CSS-Punkte
  const tonBei = (u, v) => { const x = Math.floor(S.ton.mx + u / 32), y = Math.floor(S.ton.my + v / 32); return TON[kl(y, 0, TH - 1) * TW + kl(x, 0, TW - 1)] };
  const WEICH = new Float32Array((TW >> 2) * (TH >> 2)); for (let y = 0; y < TH >> 2; y++) for (let x = 0; x < TW >> 2; x++) { let s = 0, m = 0; for (let j = -4; j < 8; j += 2) for (let i = -4; i < 8; i += 2) { const a = x * 4 + i, b = y * 4 + j; if (a < 0 || b < 0 || a >= TW || b >= TH) continue; s += hell[TON[b * TW + a]]; m++ } WEICH[y * (TW >> 2) + x] = s / m }
  const helligkeit = (u, v) => { const a = (S.ton.mx + u / 32) / 4 - .5, b = (S.ton.my + v / 32) / 4 - .5, w = TW >> 2, m = TH >> 2, x = kl(a, 0, w - 1.01), y = kl(b, 0, m - 1.01), i = x | 0, j = y | 0, p = x - i, q = y - j, k = j * w + i; return (WEICH[k] * (1 - p) + WEICH[k + 1] * p) * (1 - q) + (WEICH[k + w] * (1 - p) + WEICH[k + w + 1] * p) * q };

  // ── Bilder: Farbnummern, 255 = leer; je Stufe verkleinert, je Kronenton umgefärbt ──
  const roh = new Map(), fertig = new Map(), ZEI = D.A.ZEICHEN;
  const bildRoh = async id => { if (roh.has(id)) return; const o = D.klein.bilder[id] || (await D.kartei(id)).bild, px = new Uint8Array(o.w * o.h).fill(255); o.z.forEach((r, y) => { for (let x = 0; x < o.w; x++) { const k = ZEI.indexOf(r[x]); if (r[x] !== '.' && k >= 0) px[y * o.w + x] = k } }); roh.set(id, { w: o.w, h: o.h, ax: o.ax, ay: o.ay, px }) };
  const halb = (b, lod) => { const q = 1 << lod, ox = (q - b.ax % q) % q, oy = (q - b.ay % q) % q, w = Math.ceil((b.w + ox) / q), hh = Math.ceil((b.h + oy) / q), px = new Uint8Array(w * hh).fill(255), voll = q * q * .42;   // Anker liegt auf dem Raster der kleinen Fassung
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { let r = 0, g = 0, bl = 0, m = 0; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { const a = x * q + i - ox, c = y * q + j - oy; if (a < 0 || c < 0 || a >= b.w || c >= b.h) continue; const k = b.px[c * b.w + a]; if (k === 255) continue; const f = F[k]; r += f[0]; g += f[1]; bl += f[2]; m++ } if (m >= voll) { const M = (r + g + bl) / m / 3, s = 1.18; px[y * w + x] = nr(M + (r / m - M) * s, M + (g / m - M) * s, M + (bl / m - M) * s) } }
    return { w, h: hh, ax: (b.ax + ox) / q, ay: (b.ay + oy) / q, px } };
  const bild = (id, lod, ton) => { const k = id + '|' + lod + '|' + ton, e = fertig.get(k); if (e) return e; let b = roh.get(id); if (ton === 8) b = { ...b, px: b.px.map(c => c === 255 ? c : GRAU[c]) }; else if (ton) { const T = TOENE[ton], px = b.px.slice(); for (let i = 0; i < px.length; i++) if (px[i] > 12 && px[i] < 21) px[i] = T[px[i] - 13]; b = { ...b, px } } if (lod) b = halb(b, lod); fertig.set(k, b); return b };

  // ── Rodung und Weg: „kahl“ 0 (Wald) … 1 (blanke Erde) auf einem Raster von 8 Punkten je Feld ──
  const Z = SEED_ORT.zwinger, L = SEED_ORT.ludus, T = SEED_ORT.tor, MA = SEED_ORT.markt, HU = SEED_ORT.huette;
  const in_ = (r, x, y, d) => x >= r[0] - d && y >= r[1] - d && x < r[0] + r[2] + d && y < r[1] + r[3] + d, frei = (x, y) => !(in_(Z, x, y, 0) || in_(L, x, y, 1) || in_(HU, x, y, 0) || x === MA[0] && y === MA[1]);
  const NAT = D.N, stufe = v => v < 2048 ? 0 : v - 2048 >> 6, hoch = q => stufe(H[q * 2] | H[q * 2 + 1] << 8), stehend = [];
  const baumAuf = (X, Y) => { const x = X - X0, y = Y - Y0; if (x < 0 || y < 0 || x >= n - 1 || y >= n - 1) return -1; const q = y * n + x, a = hoch(q), b = hoch(q + 1), c = hoch(q + n), d = hoch(q + n + 1); return NAT.art(S.seed, X, Y, B[q], W[q], Math.max(a, b, c, d) - Math.min(a, b, c, d)) };
  const RX = Z[0] - 8, RY = L[1] - 4, RW = 36, RH = 32, G = 8, KAHL = new Float32Array((RW * G + 1) * (RH * G + 1)), RILLE = new Float32Array(KAHL.length).fill(9);
  const laeufe = (() => { // Kürzester Weg um die Bäume herum, auf halben Feldern; danach zweimal geglättet
    const w = RW * 2, hh = RH * 2, K = new Float32Array(w * hh).fill(1), sp = (x, y, r, k) => { for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const d = Math.hypot(RX + i / 2 + .25 - x, RY + j / 2 + .25 - y); if (d < r) K[j * w + i] += k * (1 - d / r) } };
    for (let y = RY; y < RY + RH; y++) for (let x = RX; x < RX + RW; x++) { const t = frei(x, y) ? baumAuf(x, y) : -1; if (t >= 0) sp(x + .5, y + .5, 1.5, NAT.sperrt(t) ? 60 : 4) } for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const x = RX + i / 2, y = RY + j / 2; K[j * w + i] += rausch(x * .4, y * .4) * 1.5; if (in_(Z, x, y, .5) && !(y >= Z[1] + 4 && Math.abs(x - Z[0] - 2.25) < .6) || in_(L, x, y, 0) || Math.hypot(x + .25 - MA[0] - .5, y + .25 - MA[1] - .5) < .9) K[j * w + i] = 1e6 }
    const lauf = (a, b) => { const D_ = new Float64Array(w * hh).fill(1e12), V = new Int32Array(w * hh).fill(-1), z = p => Math.floor((p[1] - RY) * 2) * w + Math.floor((p[0] - RX) * 2), o = [z(a)]; D_[o[0]] = 0; while (o.length) { let bi = 0; for (let i = 1; i < o.length; i++) if (D_[o[i]] < D_[o[bi]]) bi = i; const c = o.splice(bi, 1)[0], cx = c % w, cy = c / w | 0; if (c === z(b)) break; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const x = cx + dx, y = cy + dy, e = y * w + x; if (!dx && !dy || x < 0 || y < 0 || x >= w || y >= hh) continue; const d = D_[c] + K[e] * (dx && dy ? 1.414 : 1); if (d < D_[e]) { if (V[e] < 0) o.push(e); D_[e] = d; V[e] = c } } }
      let P = [b], c = V[z(b)]; while (c >= 0 && c !== z(a)) { P.push([RX + (c % w) / 2 + .25, RY + (c / w | 0) / 2 + .25]); c = V[c] } P.push(a); for (let k = 0; k < 2; k++) { const Q = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const p = P[i], q = P[i + 1]; Q.push([p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]) } Q.push(P[P.length - 1]); P = Q } return P };
    const vorMarkt = [MA[0] - .7, MA[1] + 1.1]; return [{ p: lauf([T[0] + .5, T[1] + .2], vorMarkt), b: .62 }, { p: lauf(vorMarkt, [Z[0] + 2.5, Z[1] + 4.2]), b: .5 }, { p: lauf(vorMarkt, [HU[0] + .8, HU[1] + 2.2]), b: .34 }] })();
  { const rand = (r, x, y) => Math.hypot(Math.max(r[0] - x, 0, x - r[0] - r[2]), Math.max(r[1] - y, 0, y - r[1] - r[3])), w = RW * G + 1, FERN = laeufe.map(l => { const A_ = new Float32Array(KAHL.length).fill(81); // Abstand zum Lauf im Quadrat, nur bis zwei Felder daneben
      for (let e = 0; e + 1 < l.p.length; e++) { const ax = (l.p[e][0] - RX) * G, ay = (l.p[e][1] - RY) * G, dx = (l.p[e + 1][0] - RX) * G - ax, dy = (l.p[e + 1][1] - RY) * G - ay, n_ = dx * dx + dy * dy || 1, R = 2 * G; for (let j = Math.max(0, Math.floor(Math.min(ay, ay + dy) - R)); j <= Math.min(RH * G, Math.max(ay, ay + dy) + R); j++) for (let i = Math.max(0, Math.floor(Math.min(ax, ax + dx) - R)); i <= Math.min(RW * G, Math.max(ax, ax + dx) + R); i++) { const t = kl(((i - ax) * dx + (j - ay) * dy) / n_, 0, 1), a = i - ax - dx * t, b = j - ay - dy * t, d = (a * a + b * b) / G / G; if (d < A_[j * w + i]) A_[j * w + i] = d } } return A_ });
    for (let j = 0; j <= RH * G; j++) for (let i = 0; i < w; i++) { const x = RX + i / G, y = RY + j / G; let k = 0, ri = 9;
      laeufe.forEach((l, e) => { const m = Math.sqrt(FERN[e][j * w + i]); k = Math.max(k, 1.18 - m / l.b * .62); if (l.b > .4) ri = Math.min(ri, m) });
      k = Math.max(k, .92 - rand(Z, x, y) * .62, .95 - rand(L, x, y) * .55, 1.08 - Math.hypot(x - MA[0] - .4, y - MA[1] - .8) * .42, .66 - rand([HU[0] + .5, HU[1] + .5, HU[2] - 1, HU[3] - 1], x, y) * .45, 1.15 - Math.hypot((x - Z[0] - 2.5) * .8, y - Z[1] - 4.5) * .5);
      KAHL[j * w + i] = k; RILLE[j * w + i] = ri } }
  const raster = (A_, x, y) => { const a = (x - RX) * G, b = (y - RY) * G, w = RW * G + 1; if (a < 0 || b < 0 || a >= w - 1 || b >= RH * G) return A_ === KAHL ? 0 : 9; const i = a | 0, j = b | 0, p = a - i, q = b - j, k = j * w + i; return (A_[k] * (1 - p) + A_[k + 1] * p) * (1 - q) + (A_[k + w] * (1 - p) + A_[k + w + 1] * p) * q };

  // ── Stehendes: Bäume auf den Feldern von natur.js, Stümpfe, wo die Rodung einen Baum traf, Gebäude in Streifen, Kleinkram ──
  const U = (x, y) => (x - y) * 32, V = (x, y) => (x + y) * 16, ids = new Set(), kron = [], setze = (id, u, v, o = {}) => { ids.add(id); stehend.push({ id, u: Math.round(u), v: Math.round(v), fuss: Math.round(o.fuss ?? v), ton: o.ton | 0, sch: o.sch ?? 1, flach: o.flach | 0, x0: o.x0, x1: o.x1, ab: o.ab || 0 }) };
  const FASS = { 'baum-eiche-skizze': 4, 'baum-buche': 4, 'baum-birke': 4, 'baum-tanne': 4, 'baum-pappel': 4 }, STUMPF = ['natur-stumpf', 'natur-stumpf-frisch', 'natur-stumpf-alt', 'natur-stumpf-kerbe'];
  for (let Y = Y0; Y < Y0 + n - 1; Y++) for (let X = X0; X < X0 + n - 1; X++) { const t = baumAuf(X, Y); if (t < 0) continue; const vs = NAT.versatz(S.seed, X, Y), u = U(X, Y) + vs[0], v = V(X, Y) + 16 + vs[1], z = los(X, Y, 5), id = NAT.ARTEN[t];
    if (!frei(X, Y)) { if (NAT.baum(t) && !in_(Z, X, Y, 0) && !in_(L, X, Y, 0) && !(X === MA[0] && Y === MA[1]) && raster(RILLE, X + .5, Y + .5) > .5) setze(STUMPF[z % 4], u, v, { sch: .5 }); continue }
    if (!NAT.baum(t)) { setze(id, u, v, { sch: .6, ton: id === 'fels-block' ? 8 : 0 }); continue }
    const c = FASS[id] ? z % 7 : 0, ton = TONVON[tonBei(u, v - 8)]; let f = c < 4 ? '' : '-' + 'abc'[c - 4]; if (id === 'baum-buche' && f === '-c' || id === 'baum-birke' && f === '-b') f = ''; setze(id + f, u, v, { ton: id === 'baum-tanne' && ton > 5 ? 1 : ton, sch: 1 }); kron.push([u, v]) }
  // Waldkram: umgestürzte Stämme, bemooste Steine, Farn und Wurzelstöcke auf freien Feldern
  const WK = ['nk-stamm', 'nk-stein', 'nk-farn', 'nk-farn', 'nk-stein-b', 'nk-wurzel']; for (let Y = Y0; Y < Y0 + n - 1; Y++) for (let X = X0; X < X0 + n - 1; X++) { const z = los(X, Y, 61); if (z % 1000 > 85 || B[(Y - Y0) * n + X - X0] !== 5 || baumAuf(X, Y) >= 0 || raster(KAHL, X + .5, Y + .5) > .25 || D.klein.orte.some(k => Math.hypot(Z[0] + k.x - X - .5, Z[1] + k.y - Y - .5) < 1.7)) continue; setze(WK[(z >>> 12) % 6], U(X, Y) + (z >>> 20 & 7) - 3, V(X, Y) + 16, { sch: .5, ab: 10 }) }
  const haus = async (id, [x, y, w, d], du, dv) => { await bildRoh(id); const b = roh.get(id), u = U(x + w / 2, y + d / 2) + du, v = V(x + w / 2, y + d / 2) + dv; for (let c = -d; c < w; c++) { const vo = c < w - d ? [c + d, d - 1] : [w - 1, w - c - 1], a = c === -d ? 0 : Math.round(b.ax - du + (c - (w - d) / 2) * 32), e = c === w - 1 ? b.w : Math.round(b.ax - du + (c + 1 - (w - d) / 2) * 32); if (e > a && a < b.w) setze(id, u, v, { fuss: V(x + vo[0], y + vo[1]) + 16, x0: Math.max(0, a), x1: Math.min(b.w, e), sch: 0 }) } };
  await haus('ludus-welt', L, 0, 0); await haus('kennels', Z, -16, 8); // Zwinger wie heute im Spiel: Anker in der Mitte von Feld (+2, +2)
   setze('markt-stand', U(MA[0], MA[1]), V(MA[0], MA[1]) + 16, { sch: .8 });
  for (const k of D.klein.orte) setze(k.id, U(Z[0] + k.x, Z[1] + k.y), V(Z[0] + k.x, Z[1] + k.y), { sch: k.flach ? 0 : .5, flach: k.flach | 0, ab: k.ab || 0 });
  for (const i of ids) await bildRoh(i); stehend.sort((a, b) => a.fuss - b.fuss || a.u - b.u || (a.id < b.id ? -1 : 1));
  const FACHW = 9, KISTE = new Map(); stehend.forEach((s, i) => { const b = roh.get(s.id), a = (s.u - b.ax + (s.x0 || 0)) >> FACHW, e = (s.u - b.ax + (s.x1 || b.w) + 40) >> FACHW; for (let y = (s.v - b.ay) >> FACHW; y <= (s.v - b.ay + b.h + 24) >> FACHW; y++) for (let x = a; x <= e; x++) { const k = y * 65536 + x; let l = KISTE.get(k); if (!l) KISTE.set(k, l = []); l.push(i) } });

  // Verkleinern und Umfärben gleich hier, damit keine Kachel darauf wartet
  { const da = new Set(); for (const s of stehend) { const k = s.id + '|' + s.ton; if (da.has(k)) continue; da.add(k); for (let l = 0; l < 4; l++) if (s.ab <= 12 - l) bild(s.id, l, s.ton) } }

  // ── Kachel ──
  const IX = new Uint8Array(GR * GR), SCH = new Uint8Array(GR * GR), GRUND = new Uint8Array(GR * GR);
  const WALD = ['#172907', '#273e0d', '#2f4a2c', '#3b5517', '#3b5517', '#515c2c', '#536f26', '#5e6a32', '#6f7f4a'].map(h), LAUB = ['#24140a', '#3a2408', '#3d4130', '#5a4a30', '#5f3d23', '#664a2f', '#7a6b4f'].map(h), ERDE = ['#5f3d23', '#7e5836', '#8e6c42', '#a58251', '#bf9a60', '#caa76b', '#d2b37c'].map(h), BLATT = ['#95452e', '#b18346', '#8c602e', '#c8963e', '#783a26', '#5f3d23', '#b85b3f'].map(h);
  const GRAS = ['#172907', '#3b5517', '#6f8c39', '#8fab50'].map(h), NASS = ['#57606a', '#879095', '#8fa8b8', '#b9ccd6'].map(h), FARN = ['#172907', '#3f6a35', '#548644', '#8fab50'].map(h), STEIN = ['#2f2319', '#605747', '#8b856e', '#bcb090'].map(h), AST = ['#24140a', '#5f3d23', '#9e774f'].map(h);
  const MUSTER = { grasA: ['..3..', '2.2.3', '12121', '.111.'], grasB: ['3...3.', '2.3.2.', '121212', '.1111.'], grasC: ['.3.', '2.2', '111'], farn: ['...3.3...', '.23.2.32.', '2..212..2', '.2.111.2.', '...000...'], stein: ['.233.', '22221', '01110'], steinK: ['23', '01'], ast: ['2......', '.12..1.', '...121.', '.....01'], astB: ['....2', '.112.', '2..01'], pilz: ['.b.', 'bwb', '.w.'], moos: ['..222...', '.23322..', '22222211', '.111110.'] };
  function kachel(st, ku, kv) { const lod = 12 - st, q = 1 << lod, u0 = ku * GR * q, v0 = kv * GR * q, tiefe = new Uint8Array(GR * GR), px = new Uint32Array(GR * GR); SCH.fill(0);
    // 1 Boden: Wald in Flecken, Laubstreu, Weg und Rodung mit ausgefranstem Rand, Karrenspuren, Pfützen
    for (let y = 0; y < GR; y++) { const v = v0 + y * q + (q >> 1); for (let x = 0; x < GR; x++) { const u = u0 + x * q + (q >> 1), fx = (v / 16 + u / 32) / 2, fy = (v / 16 - u / 32) / 2, o = y * GR + x, X = Math.floor(fx) - X0, Y = Math.floor(fy) - Y0, bi = X < 0 || Y < 0 || X >= n || Y >= n ? 99 : B[Y * n + X];
      const korn = (los((x + ku * GR) >> 1, y + kv * GR, 3) & 255) / 255;
      if (bi !== 5) { const wu = (rausch(fx * .8, fy * .8) - .5) * 120 + (rausch(fx * 3, fy * 3) - .5) * 60, wv = (rausch(fx * .8 + 50, fy * .8) - .5) * 90 + (korn - .5) * 14; let c = tonBei(u + wu, v + wv); if (rausch(fx * 2.2 + 5, fy * 2.2) + korn * .2 > .82) c = HALB[c]; IX[o] = c; GRUND[o] = 4; continue }
      const gross = rausch(fx * .33, fy * .33), mittel = rausch(fx * 1.3 + 40, fy * 1.3), fein = rausch(fx * 5, fy * 5 + 9), k = raster(KAHL, fx, fy) + (mittel - .5) * .34 + (fein - .5) * .3;
      if (k > .56) { const ri = raster(RILLE, fx, fy), nass = rausch(fx * 1.7 + 7, fy * 1.7 + 3) + (fein - .5) * .12; let e = 2.2 + (k - .56) * 3.2 + (mittel - .5) * 2.6 + (korn - .5) * 1.5; if (k < .64) e -= 1.3; if (Math.abs(ri - .17) < .045 + fein * .03) e -= 1.7;
        if (nass > .87 && ri < .34) { IX[o] = NASS[kl((nass - .87) * 24 + (korn > .95 ? 1.6 : 0) | 0, 0, 3)]; GRUND[o] = 3; continue } if (nass > .78 && ri < .42) e = nass > .83 ? .2 : 1.2; IX[o] = ERDE[kl(e | 0, 0, 6)]; GRUND[o] = 2; continue }
      const hl = (helligkeit(u, v) - 66) / 26, st_ = rausch(fx * .9 + 90, fy * .9 + 20) * .8 + mittel * .2 + (fein - .5) * .36 + (korn - .5) * .1;
      if (lod > 1) { let c = tonBei(u + (mittel - .5) * 70, v + (fein - .5) * 50 + (korn - .5) * 20); if (TONVON[c] > 5) c = WALD[4]; if (lod < 3 && korn > .35) c = HALB[c]; IX[o] = k > .4 ? WALD[7] : c; GRUND[o] = 0; continue }
      if (st_ > .68) { IX[o] = LAUB[kl((st_ - .68) * 14 + mittel * 1.6 + (korn - .5) * 2.2 + .6 | 0, 0, 6)]; GRUND[o] = 1; continue }
      let e = 3 + hl * 1.5 + (gross - .5) * 4 + (mittel - .5) * 3 + (fein - .5) * 1.6 + (korn - .5) * 1.1; if (k > .4) e += 1.6; IX[o] = WALD[kl(e | 0, 0, 8)]; GRUND[o] = 0 } }
    const punkt = (u, v, c) => { const x = Math.floor((u - u0) / q), y = Math.floor((v - v0) / q); if (x >= 0 && y >= 0 && x < GR && y < GR) IX[y * GR + x] = c }, grund = (u, v) => { const x = Math.floor((u - u0) / q), y = Math.floor((v - v0) / q); return x >= 0 && y >= 0 && x < GR && y < GR ? GRUND[y * GR + x] : 9 };
    // 2 Bodenkram: feste Plätze je 16 × 16 Punkte (1×), nur in 1× und ½
    if (lod < 2) for (let j = (v0 >> 4) - 1; j <= (v0 + GR * q) >> 4; j++) for (let i = (u0 >> 4) - 1; i <= (u0 + GR * q) >> 4; i++) { const z = los(i, j, 21), u = i * 16 + (z & 15), v = j * 16 + (z >> 4 & 15), g = grund(u, v), w = z >> 8 & 255; if (g > 3) { continue }
      const mal = (m, P) => { const M = MUSTER[m]; M.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') punkt(u + x, v + y, r[x] === 'b' ? P[0] : r[x] === 'w' ? P[1] : P[+r[x]]) }) }, blatt = N_ => { for (let k = 0; k < N_; k++) { const y = los(i, j, 30 + k), a = u + (y & 15) - 4, b = v + (y >> 4 & 7) - 2, c = BLATT[(y >> 8) % 7]; punkt(a, b, c); punkt(a + 1, b, c); if (y & 4096) punkt(a + 1, b - 1, c) } };
      if (g === 1) { blatt(4); if (w > 225) mal('ast', AST); else if (w > 205) mal('pilz', [h('#b8351f'), h('#f6ecd0')]) }
      else if (g === 2) { if (w > 236) mal('steinK', [0, 1, 2, 3].map(k => STEIN[k])); else if (w > 214) mal('grasC', GRAS); else if (w > 190) blatt(1) }
      else if (g === 0) { if (w > 178) mal(w & 1 ? 'grasA' : w & 2 ? 'grasB' : 'grasC', GRAS); else if (w > 166) mal('farn', FARN); else if (w > 158) mal('stein', STEIN); else if (w > 150) mal('astB', AST); else if (w > 138) mal('moos', FARN); else if (w > 112) blatt(2); else if (w > 106) { punkt(u, v, h('#f6ecd0')); punkt(u + 3, v + 1, h('#f0c868')) } } }
    // 3 Was in dieser Kachel steht
    const L_ = new Set(); for (let y = v0 >> FACHW; y <= (v0 + GR * q - 1) >> FACHW; y++) for (let x = u0 >> FACHW; x <= (u0 + GR * q - 1) >> FACHW; x++) for (const i of KISTE.get(y * 65536 + x) || []) L_.add(i); const LI = Int32Array.from(L_).sort();
    const male = (s, tief) => { const b = bild(s.id, lod, s.ton), x0 = Math.round(s.u / q) - b.ax - ku * GR, y0 = Math.round(s.v / q) - b.ay - kv * GR, f = Math.round(s.fuss / q) - kv * GR, l0 = s.x0 == null ? 0 : Math.round(s.x0 / q), l1 = s.x1 == null ? b.w : s.x1 >= roh.get(s.id).w ? b.w : Math.round(s.x1 / q); for (let y = Math.max(0, -y0); y < b.h && y + y0 < GR; y++) { const p = y * b.w, z = (y + y0) * GR + x0, t = kl(f - y - y0, 0, 255); for (let x = Math.max(l0, -x0); x < l1 && x + x0 < GR; x++) { const c = b.px[p + x]; if (c !== 255) { IX[z + x] = c; if (tief) tiefe[z + x] = t } } } };
    for (const i of LI) if (stehend[i].flach) male(stehend[i], 0);
    // 4 Schatten nach rechts unten (Licht von links oben), mit Lichtflecken; Wurzelgrund unter den Kronen
    const oval = (cu, cv, ru, rv, k, loch) => { const cx = (cu - u0) / q, cy = (cv - v0) / q, rx = ru / q, ry = rv / q; for (let y = Math.max(0, Math.ceil(cy - ry)); y <= cy + ry && y < GR; y++) for (let x = Math.max(0, Math.ceil(cx - rx)); x <= cx + rx && x < GR; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d > 1) continue; const r = loch ? rausch((x + ku * GR) * q / 7, (y + kv * GR) * q / 4) : 0; if (d + r * .5 > 1.12 || r > .8) continue; const o = y * GR + x; if (SCH[o] < k) SCH[o] = k } };
    for (const i of LI) { const s = stehend[i]; if (!s.sch) continue; const b = roh.get(s.id); if (s.sch === 1) { const r = b.w * .5; oval(s.u + r * .55, s.v + r * .18, r * 1.12, r * .52, 2, 1); oval(s.u, s.v, r * .45, r * .2, 2, 0) } else oval(s.u + b.w * .14, s.v - 1, b.w * .52, Math.max(3, b.w * .2), 2, 0) }
    for (const r of [Z, L]) { const t = r === L ? 1.1 : .7; for (let y = 0; y < GR; y++) for (let x = 0; x < GR; x++) { const u = u0 + x * q + (q >> 1), v = v0 + y * q + (q >> 1), fx = (v / 16 + u / 32) / 2, fy = (v / 16 - u / 32) / 2; if (fx < r[0] || fx > r[0] + r[2] + t || fy < r[1] || fy > r[1] + r[3] + t * .25 || fx - r[0] < t * .9 && fy > r[1] + r[3]) continue; SCH[y * GR + x] = 2 } }
    for (let o = 0; o < IX.length; o++) if (SCH[o] && GRUND[o] !== 4) IX[o] = SCH[o] === 1 || lod > 2 && GRUND[o] === 0 ? (o + (o >> 8) & 1 ? HALB[IX[o]] : IX[o]) : DUNKEL[IX[o]];
    // 5 Stehendes von hinten nach vorn, mit Tiefe
    for (const i of LI) if (!stehend[i].flach && stehend[i].ab <= st) male(stehend[i], 1);
    for (let o = 0; o < IX.length; o++) px[o] = R32[IX[o]];
    return { px: new Uint8ClampedArray(px.buffer), tiefe } }
  for (const st of [9, 12]) kachel(st, U(Z[0], Z[1]) / GR >> 12 - st, V(Z[0], Z[1]) / GR >> 12 - st); // eine Kachel zum Warmlaufen, sonst dauert die erste dreimal so lang
  return { kachel, stehend, laeufe, kahl: (x, y) => raster(KAHL, x, y), U, V, bilder: () => fertig.size, mitte: [U(Z[0], Z[1]), V(Z[0], Z[1])], GR } }

const M = { neu, GR, ORT: SEED_ORT };
if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.AT3NAHMUSTER = M;
// Eigener Kern der Prüfseite: { start: Adresszusatz } → { bereit } · { id, st, ku, kv } → { id, bild: ImageBitmap, tiefe, ms }
if (typeof importScripts === 'function') { let P = null; root.onmessage = async ({ data: d }) => { try {
  if (d.start != null) { const v = d.start, B = '../../', j = f => fetch(f + v).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json() }); importScripts(B + 'at3-64.js' + v, B + 'natur.js' + v); const [farben, start, klein] = await Promise.all([j('../farben.json'), j('bild/start.json'), j('bild/klein.json')]); P = await neu({ A: root.AT3_64, N: root.AT3NATUR, farben, start, klein, kartei: id => j(B + 'kartei/obj/' + id + '.json') }); root.postMessage({ bereit: 1, mitte: P.mitte }); return }
  const t = performance.now(), k = P.kachel(d.st, d.ku, d.kv), ms = performance.now() - t, bild = await createImageBitmap(new ImageData(k.px, GR, GR)); root.postMessage({ id: d.id, bild, tiefe: k.tiefe, ms }, [bild, k.tiefe.buffer]) } catch (e) { root.postMessage({ fehler: e.message }) } } }
})(typeof self !== 'undefined' ? self : this);
