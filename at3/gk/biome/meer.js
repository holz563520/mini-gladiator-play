// WAS DIE DATEI TUT: Biom „Meer, Küsten, Riffe“ der Globuskarte (Zone 0, Schritt GK23, aus mit ?gk23=0): sechs Tiefenstufen, Sandbänke, Riffe, Wellen, Brandung und zu jedem Landbiom die passende Küste, dazu Inseln, Wracks, Treibgut, Schilder.
// Bilder: bild/meer.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/meer.cjs. Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK23.
// Für GK50 (Bewegung): welle und brandung liegen als Variante × 4 + Phase auf der Bildtafel, strudel als 4 Phasen; seit GK50 stehen Wellen, Brandung und Schaumlinien nicht mehr im Ton, sondern als Folge in muster.code (licht.js macht daraus Bewegung); mit ?gk50=0 steht jede Welle in einer festen Phase aus dem Seed. Die Wassermaske bleibt überall Wasser, auch unter Wellen, Riff und Brandung.
(() => {
const { MP, h2, KACHEL: N } = GK, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// Der Maler verstärkt am Ende die Farbe (farbenEcht); weg() nimmt das vorweg, damit genau diese Tafelfarbe im Bild steht
const weg = c => { const m = (c[0] * 3 + c[1] * 6 + c[2]) / 10 * .18 - 3; return c.map(v => Math.max(0, Math.min(255, (v + m) / 1.18))) };
// Töne: 0 bis 5 Tiefe, flach zuerst (die Skizze liest nur diese) · 6 hell für Kämme auf Stufe 0 · 7 dunkel für Täler auf Stufe 5 · 8 bis 12 Küstenwasser · 13 bis 15 Sand · 16 und 17 Schaum · 18 bis 20 Korallen. Die Farben der Bildtafel hängen sich beim ersten Malen hinten an.
const TOENE = ['#5390a8', '#377191', '#28597a', '#1d4560', '#16324a', '#122f43', '#86b5bd', '#0c1a24', '#8ec0cc', '#538786', '#5e794c', '#3c6b85', '#8fa8b8', '#e8d3a0', '#d9b77a', '#86b5bd', '#c4dcdc', '#ffffff', '#d86a8c', '#e8b643', '#864075'].map(h => weg(hex(h)));
const HELL = 6, NACHT = 7, TUERKIS = 8, LAGUNE = 9, MOOR = 10, KALT = 11, EISWASSER = 12, SAND = 13, NASS = 14, SEICHT = 15, SCHAUM = 16, WEISS = 17, KOR = [18, 19, 20], FEST = 21;
const heller = z => z ? z - 1 : HELL, dunkler = z => z < 5 ? z + 1 : NACHT;
// Küste je Landzone: 1 Sand · 2 Sand und warmes Wasser (Korallen) · 3 Klippe · 4 Schilf · 5 Wurzeln · 6 Eis. Gleiche Einteilung wie „kueste“ der Biome, solange ein Biom noch Platzhalter ist, gilt sie hier schon
const ART = [1, 6, 6, 3, 3, 1, 1, 1, 3, 2, 2, 5, 4, 5, 3];

// ── Bilder der Tafel als Tonnummern: { b, h, d } (0 = leer, sonst Ton + 1; 254 = heller, 253 = dunkler als das Wasser darunter) ──
let BILD = null, tafel = null; const holen = () => { const T = GK.maler.tafeln.meer; if (!T || T === tafel) return; tafel = T; BILD = {}; const c = new OffscreenCanvas(T.bild.width, T.bild.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(T.bild, 0, 0); const P = g.getImageData(0, 0, c.width, c.height).data, B = c.width, NR = new Map(), relativ = [0x377191, 0x122f43]; TOENE.length = FEST;
  for (const [n, mass, fuss = .5] of [['welle', 24], ['brandung', 24], ['fels', 8], ['schilf', 6], ['wurzel', 6], ['scholle', 8], ['tang', 6], ['koralle', 10], ...GROSS.flatMap(([id, v, f]) => [[id, v, f], [id + '-m', v, f]]), ...KRAM.map(([id, , v]) => [id, v])]) BILD[n] = Array.from({ length: mass }, (_, v) => { const [x, y, b, h] = T.bilder[(n.endsWith('-m') ? n : n + '-n') + (mass > 1 ? '-' + v : '')], d = new Uint8Array(b * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) { const o = ((y + j) * B + x + i) * 4; if (P[o + 3] < 128) continue; const f = P[o] << 16 | P[o + 1] << 8 | P[o + 2]; if (n === 'welle' && relativ.includes(f)) { d[j * b + i] = f === relativ[0] ? 254 : 253; continue } let t = NR.get(f); if (t === undefined) { t = TOENE.length; TOENE.push([P[o], P[o + 1], P[o + 2]]); NR.set(f, t) } d[j * b + i] = t + 1 } return { b, h, d, f: Math.round(h * fuss) } });
  // GK50: je Punkt die Folge der vier Phasen, bei der eigenen Phase beginnend
  if (LEB) for (const n of ['welle', 'brandung']) BILD[n].forEach((q, v) => { const R = [0, 1, 2, 3].map(p => BILD[n][(v & ~3) + (v + p & 3)].d), art = t => !t ? 0 : t === 254 ? 2 : t === 253 ? 1 : TOENE[t - 1][0] > 180 ? 4 : 3; q.c = Uint8Array.from(q.d, (_, i) => LEB.folge(...R.map(d => art(d[i])))) }) };

// ── Eine Kachel Wasser ── TON = fertige Tonnummern. Gerechnet wird beim ersten Wasserpunkt einer Kachel, alles rein aus Lage und Seed
const LEB = GK.leben, CODE = new Uint8Array(N * N), TON = new Uint8Array(N * N), TI = new Uint8Array(N * N), N1 = new Float32Array(N * N), N2 = new Float32Array(N * N), N3 = new Float32Array(N * N), KO = new Float32Array(65536); for (let i = 0; i < 65536; i++) KO[i] = h2(i & 255, i >> 8, 231);
const T = N / 2 + 25, H = new Float32Array(T * T), E = new Float32Array(T * T), EIS = new Uint8Array(T * T), AB = new Float32Array(T * T), CAP = 21; let R = 24, aS = -1, aX = 0, aY = 0, saat = NaN;      // R wie der Rand in relief.js (gerade oder ungerade), damit beide dieselben Tiefenstufen sehen · AB = Abstand zum Land in Kartenpunkten, auf jedem zweiten Punkt
const abstand = () => { let land = 0; for (let i = 0; i < T * T; i++) { const l = H[i] >= 0 || EIS[i]; AB[i] = l ? 0 : CAP; if (l) land = 1 } if (!land) return false;
  // Lage der Uferlinie zwischen zwei Punkten aus der Höhe, sonst springt der Schaum in Zweierschritten
  for (let y = 1; y < T - 1; y++) for (let x = 1, i = y * T + 1; x < T - 1; x++, i++) if (AB[i]) for (const j of [i - 1, i + 1, i - T, i + T]) if (!AB[j]) { const a = EIS[j] ? 1 : 2 * H[i] / (H[i] - H[j] || 1); AB[i] = Math.min(AB[i], Math.max(.3, a)) }
  for (const r of [1, -1]) for (let y = 1; y < T - 1; y++) for (let x = 1, i = r > 0 ? y * T + 1 : T * T - 2 - y * T; x < T - 1; x++, i += r) { let v = AB[i]; if (!v) continue; v = Math.min(v, AB[i - r] + 2, AB[i - r * T] + 2, AB[i - r * T - r] + 2.83, AB[i - r * T + r] + 2.83); AB[i] = v } return true };
const bei = (F, x, y) => { const u = (x + R) / 2, v = (y + R) / 2, a = u | 0, b = v | 0, p = u - a, q = v - b, i = b * T + a; return (F[i] * (1 - p) + F[i + 1] * p) * (1 - q) + (F[i + T] * (1 - p) + F[i + T + 1] * p) * q };
// Ab 1/256 ist die Karte gedreht und gestaucht (matrix in nah.js und lage.js): Die Bilder werden entzerrt hineingelegt, damit sie im Bild gerade stehen
const dreh = st => { if (st < 4) return null; const t = GK.weich(0, 1, (st - 3) / 2), w = t * Math.PI / 4, s = 2 ** (t / 2), q = 1 - t / 2; return { a: s * Math.cos(w), b: -s * Math.sin(w), c: s * q * Math.sin(w), d: s * q * Math.cos(w) } };
const lege = (m, x, y, D) => { const { b, h, d, c } = m, fu = b >> 1, fv = m.f; let x0 = x - fu, x1 = x0 + b, y0 = y - fv, y1 = y0 + h; if (D) { const r = Math.ceil(Math.hypot(b, 2 * h) * .75) + 1; x0 = x - r; x1 = x + r; y0 = y - r; y1 = y + r }
  for (let v = Math.max(0, y0); v < Math.min(N, y1); v++) for (let u = Math.max(0, x0); u < Math.min(N, x1); u++) { let i = u - x + fu, j = v - y + fv; if (D) { i = Math.floor(D.a * (u - x) + D.b * (v - y) + fu + .5); j = Math.floor(D.c * (u - x) + D.d * (v - y) + fv + .5); if (i < 0 || j < 0 || i >= b || j >= h) continue }
    const t = d[j * b + i], o = v * N + u; if (c) { if (c[j * b + i] && TON[o] < 13) CODE[o] = c[j * b + i]; continue } if (!t) continue; CODE[o] = 0; if (t < 253) TON[o] = t - 1; else if (TON[o] < 6) TON[o] = t === 254 ? heller(TI[o]) : dunkler(TI[o]) } };
// Feste Plätze: Raster gx × gy Kartenpunkte (Teiler von 2.400, damit es bei x = 0 keine Naht gibt), je Fach ein Punkt. fn(x, y, z1, z2, z3) mit x, y in der Kachel
const plaetze = (st, gx, gy, s, rand, fn) => { const ox = aX * N, oy = aY * N, P = 600 * MP[st] / gx; for (let v = Math.floor((oy - rand) / gy); v <= (oy + N + rand) / gy; v++) for (let u = Math.floor((ox - rand) / gx); u <= (ox + N + rand) / gx; u++) { const U = ((u % P) + P) % P; fn(Math.floor((u + h2(U, v, s)) * gx) - ox, Math.floor((v + h2(U, v, s + 1)) * gy) - oy, h2(U, v, s + 2), h2(U, v, s + 3), h2(U, v, s + 4)) } };

const kachel = st => {
  holen(); CODE.fill(0); R = st === 2 || st === 3 ? 23 : 24; const G = GK.gelaende, W = G.W, Z = MP[st], d = 1 / Z, x0 = aX * N / Z, y0 = aY * N / Z, ox = aX * N, oy = aY * N, ZL = W.zonLand;
  G.hoeheFeld(H, EIS, T, T, x0 - (R + .5) * d, y0 - (R + .5) * d, 2 * d, E); const land = abstand(); G.rauFeld(N1, N, N, x0, y0, d, 1, 1); G.rauFeld(N2, N, N, x0, y0, d, 2, 2); G.rauFeld(N3, N, N, x0, y0, d, 4, 3);
  const art = (x, y) => ART[ZL[G.zelle(x0 + x * d, y0 + y * d)]] || 1, saum = [2, 3, 4, 5, 6, 6, 6, 6, 6][st], nah = st > 3;
  for (let y = 0, o = 0; y < N; y++) { const b = (y + R) >> 1, u = (y + R) & 1; for (let x = 0; x < N; x++, o++) { const i = b * T + ((x + R) >> 1), r = (x + R) & 1, e = u ? r ? (E[i] + E[i + 1] + E[i + T] + E[i + T + 1]) * .25 : (E[i] + E[i + T]) * .5 : r ? (E[i] + E[i + 1]) * .5 : E[i];
    const z = GK.relief.stufe(e, N1[o], N2[o], N3[o]); TI[o] = z; let t = z; if (z > 2 && !(land && AB[i] < 16)) { TON[o] = t; continue }
    const k = KO[(oy + y & 255) << 8 | ox + x & 255], n = N3[o], a = land ? u ? r ? (AB[i] + AB[i + 1] + AB[i + T] + AB[i + T + 1]) * .25 : (AB[i] + AB[i + T]) * .5 : r ? (AB[i] + AB[i + 1]) * .5 : AB[i] : CAP, K = art(x + (k - .5) * Z * .3, y + (KO[(oy + y & 255) << 8 | ox + x + 77 & 255] - .5) * Z * .3);
    // Küstenwasser: jede Küstenart färbt den flachen Streifen anders
    const flach = z === 0 || a < saum + (n - .5) * 5;
    if (K === 2 && z < 2) t = a < saum || z === 0 && e + (n - .5) * 50 + (k - .5) * 12 > -62 ? k > .04 ? TUERKIS : HELL : z; else if (K === 1 && flach) t = k < .12 ? HELL : 0; else if (K === 3 && a < saum * 1.4) t = k < .3 ? z : Math.max(z, 2); else if (K === 4 && flach) t = n + k * .12 > .56 ? MOOR : LAGUNE; else if (K === 5 && flach) t = n + k * .12 > .62 ? MOOR : n + k * .12 > .5 ? LAGUNE : KALT; else if (K === 6 && a < saum * 1.6) t = n + k * .15 > .55 ? EISWASSER : 0;
    if (st) {
      // Sandbänke und Riffe: aus demselben Rauschen wie die Tiefenstufen, darum liegen sie auf jeder Stufe am selben Ort
      const grob = KO[((oy + y >> 1) & 255) << 8 | (ox + x + 40 >> 1) & 255];
      if (K < 3 && z < 2 && a > 2) { const q = n * .55 + N2[o] * .45 + (k - .5) * .015; if (q > .765) t = q > .805 && a > 3 ? grob > .84 ? NASS : SAND : q > .79 ? NASS : q > .776 ? SCHAUM : TUERKIS }
      // Riff: außen die Brandung, dann der Korallenkranz, innen die Lagune
      if (K === 2 && z < 3 && a > 6) { const q = N2[o] + (n - .5) * .16 + (N1[o] < .55 ? (.55 - N1[o]) * .7 : 0); if (q < .4) t = q > .385 ? k > .3 ? SCHAUM : HELL : q > .32 ? grob > .86 ? KOR[1] : grob > .68 ? KOR[0] : grob > .56 ? KOR[2] : grob > .3 ? LAGUNE : TUERKIS : k > .94 ? HELL : z ? TUERKIS : t }
      // Brandung: zwei bis drei Schaumlinien im Abstand der Uferlinie, unterbrochen; vor Klippen eine dicke, zerrissene
      if (a < 15 && st > 1) { const w = a + (N2[o] - .5) * 5 + (n - .5) * 3, br = KO[((oy + y >> 1) & 255) << 8 | (ox + x >> 2) & 255];
        // GK50: Die Schaumlinien laufen in vier Schritten um 4,4 Punkte ans Ufer, dann rückt die nächste nach; vor Klippen schlägt die Brandung an
        if (LEB) { if (t < 13 && K < 3) { const f = p => { const q = w + p * 1.1, r = (q - 3.6) % 4.4, l = q < 3.6 ? 0 : (q - 3.6) / 4.4 | 0; return l > (st > 2 ? 2 : 1) || r >= [1.1, .9, .8][l] || br <= [.3, .55, .72][l] ? 0 : l ? 2 : 3 }; if (w > .2) CODE[o] = LEB.folge(f(0), f(1), f(2), f(3)) } else if (t < 13 && K === 3 && a < 5.4) { const v = br * 8 | 0, S = a < 2.6 ? k > .7 ? [4, 4, 3, 0] : k > .35 ? [3, 4, 0, 0] : [0, 3, 0, 0] : w > 3 && br > .4 ? [0, 0, 3, 3] : [0, 0, 0, 0]; CODE[o] = LEB.folge(S[v & 3], S[v + 1 & 3], S[v + 2 & 3], S[v + 3 & 3]) } }
        else if (K < 3) { if (w > 3.6 && w < 4.6 && br > .3) t = SCHAUM; else if (w > 8 && w < 8.8 && br > .55) t = HELL; else if (st > 2 && w > 12.4 && w < 13.2 && br > .72) t = 0 } else if (K === 3) { if (a < 2.6 && k > .35) t = k > .7 ? WEISS : SCHAUM; else if (w > 4 && w < 5.4 && br > .5) t = SCHAUM } } }
    TON[o] = t } }
  if (!BILD || !st) return; const D = dreh(st), nimm = (n, z) => BILD[n][Math.floor(z * BILD[n].length)];
  // Alles hier fragt nur seinen eigenen Punkt (Abstand und Tiefe aus der Höhe des Spiels), nie die Kachel: Sonst wäre ein Bild auf der Kachelgrenze abgeschnitten
  const weit = (x, y) => -G.landwert(x, y), tief = (x, y) => GK.relief.stufe(G.spline(W.A.E, x, y), G.rau(x, y, 1, 1), G.rau(x, y, 2, 2), G.rau(x, y, 4, 3));
  // Wellen: auf offenem Wasser, in Feldern dichter und dünner. Alles andere legt sich darüber
  const wx = st < 2 ? 40 : 24, wy = st < 2 ? 24 : 12; plaetze(st, wx, wy, 241, 12, (x, y, z1, z2) => { if (z1 > (G.rau((x + ox) / 120, (y + oy) / 80, 1, 244) > .5 ? .62 : .3)) return; const u = x0 + x * d, v = y0 + y * d; if (v < 0 || v >= GK.GH || weit(u, v) < Math.min(.9, 11 / Z)) return; lege(nimm('welle', z2), x, y, D) });
  if (st < 2) return;
  // Küstenstücke, Tang, Treibgut, Inseln: verschachtelte Punkte wie die Bäume (streu.js raster), jede nähere Stufe ergänzt nur. B = Kartenpunkte je Erdzelle der Stufe, auf der ein Stück zuerst steht; ihr Abstand zum Ufer entscheidet
  const rund = (x, y, r) => { for (let k = 0; k < 8; k++) if (G.eisBei(x + Math.cos(k * .785) * r, y + Math.sin(k * .785) * r)) return true; return false };      // Polareis im Umkreis: Die Höhe kennt es nicht, es schwimmt auf dem Meer
  const L = [], streue = (g0, saat, rand, fn) => GK.streu.raster(st - 2, g0, Math.round(600 / g0), saat, x0 - rand * d, Math.max(0, y0 - rand * d), x0 + (N + rand) * d, Math.min(GK.GH, y0 + (N + rand) * d), .5, (x, y, geb, z1, z2, z3) => { if (G.hoehe(x, y) >= 0 || G.eisBei(x, y)) return; const w = weit(x, y); if (w * Z < 2) return; const K = ART[ZL[G.zelle(x, y)]] || 1, B = MP[2 + geb]; let a = w >= 1 ? 99 : w * B; if (K === 6 && a > 8) for (const r of [9, 20]) if (r < a && rund(x, y, r / B)) a = r - 1; const n = fn(x, y, a, K, z1, z3); if (n) for (const [m, dx, dy] of n.map ? n : [[n, 0, 0]]) L.push([y * Z, nimm(m, z2), Math.floor((x - x0) * Z) + dx, Math.floor((y - y0) * Z) + dy]) });
  streue(.8, 251, 10, (x, y, a, K, z1, z3) => { if (a > 18) return z1 < .16 && K !== 6 && tief(x, y) < 2 ? K === 2 && z3 > .3 ? 'koralle' : 'tang' : null;
    if (K === 3) return z1 < (a < 9 ? .7 : .2) ? z3 > .5 ? [['brandung', 0, 1], ['fels', 0, 0]] : 'fels' : null; if (K === 4) return a < 10 && z1 < .9 ? 'schilf' : null; if (K === 5) return a < 11 && z1 < .8 ? 'wurzel' : null; if (K === 6) return z1 < (a < 9 ? .75 : .4) ? 'scholle' : null; return z1 < .08 ? 'fels' : z1 > .85 && a > 5 ? K === 2 ? 'koralle' : 'tang' : null });
  streue(1.6, 281, 22, (x, y, a, K, z1, z3) => { if (W.ort[G.zelle(x, y)] >> 4 || !(W.bio[G.zelle(x, y)] < 2) || G.hoehe(x, y - 16 * d) >= 0 || G.hoehe(x - 8 * d, y) >= 0 || G.hoehe(x + 8 * d, y) >= 0) return null; if (a > 90) return z1 < .035 ? g('insel') : null;
    return z1 < [0, .06, .1, a < 24 ? .8 : .2, .5, .6, .4][K] ? g([0, 'sandinsel', 'sandinsel', 'felsnadel', 'schilfinsel', 'mangrovenbusch', 'eisberg'][K]) : null }); function g(n) { return n + (st < 3 ? '-m' : '') }
  if (nah) streue(3.2, 271, 8, (x, y, a, K, z1, z3) => z1 < .5 && a > 4 ? KRAM[Math.floor(z3 * KRAM.length)][0] : null);      // Treibgut ab 1/256, davor streut es der Maler (kleinkram)
  L.sort((p, q) => p[0] - q[0]); for (const e of L) lege(e[1], e[2], e[3], D) };
const muster = (X, Y, st) => { let x = X - aX * N, y = Y - aY * N; if (st !== aS || x < 0 || y < 0 || x >= N || y >= N || saat !== GK.gelaende.W) { aS = st; aX = Math.floor(X / N); aY = Math.floor(Y / N); saat = GK.gelaende.W; x = X - aX * N; y = Y - aY * N; kachel(st) } return TON[y * N + x] }; if (LEB) muster.code = CODE;

// Aufrechte Stücke: Kennung, Varianten, Fußpunkt wie in der Stempelliste
const GROSS = [['insel', 8, .5], ['felsnadel', 8, .75], ['sandinsel', 6, .5], ['mangrovenbusch', 6, .75], ['schilfinsel', 6, .75], ['eisberg', 8, .667]];
const KRAM = [['fass', .008, 2], ['kiste', .007, 2], ['flasche', .006, 2], ['planke', .012, 3], ['ruder', .006, 2], ['stiefel', .004, 1], ['hut', .003, 2], ['ring', .003, 1], ['netz', .005, 2], ['truhe', .002, 1], ['kleinboje', .005, 2], ['krug', .004, 2], ['helm', .002, 1], ['brett', .006, 1], ['rippe', .004, 2]];
GK.biom({ zone: 0, name: 'meer', bild: true, boden: { toene: TOENE, muster },
  // welle bis eisberg setzt das Muster oben selbst ins Wasser (so billig, dass zu jedem Biom die passende Küste drin ist, und auch noch in 1/16), Wahrzeichen und Treibgut streut der Maler
  stempel: [
    { id: 'welle', nah: 'welle-n', varianten: 24, breite: [0.625, 0.625, 0.625, 0.625], fuss: [.5, 0.5] },
    { id: 'brandung', nah: 'brandung-n', varianten: 24, breite: [0.5625, 0.5625, 0.5625, 0.5625], fuss: [.5, 0.5] },
    { id: 'fels', nah: 'fels-n', massstab: 'fels-g', varianten: 8, breite: [0.25, 0.25, 0.25, 0.0625], fuss: [.5, 0.5] },
    { id: 'schilf', nah: 'schilf-n', massstab: 'schilf-g', varianten: 6, breite: [0.25, 0.25, 0.25, 0.0625], fuss: [.5, 0.5] },
    { id: 'wurzel', nah: 'wurzel-n', massstab: 'wurzel-g', varianten: 6, breite: [0.25, 0.25, 0.25, 0.0625], fuss: [.5, 0.5] },
    { id: 'scholle', nah: 'scholle-n', massstab: 'scholle-g', varianten: 8, breite: [0.3125, 0.3125, 0.3125, 0.07813], fuss: [.5, 0.5] },
    { id: 'tang', nah: 'tang-n', massstab: 'tang-g', varianten: 6, breite: [0.25, 0.25, 0.25, 0.0625], fuss: [.5, 0.667] },
    { id: 'koralle', nah: 'koralle-n', varianten: 10, breite: [0.4375, 0.4375, 0.4375, 0.4375], fuss: [.5, 0.5] },
    { id: 'insel', mittel: 'insel-m', nah: 'insel-n', varianten: 8, breite: [0.75, 0.75, 0.8125, 0.8125], fuss: [.5, 0.6] },
    { id: 'felsnadel', mittel: 'felsnadel-m', nah: 'felsnadel-n', varianten: 8, breite: [0.625, 0.625, 0.5625, 0.5625], fuss: [.5, 0.75] },
    { id: 'sandinsel', mittel: 'sandinsel-m', nah: 'sandinsel-n', varianten: 6, breite: [0.75, 0.75, 0.6875, 0.6875], fuss: [.5, 0.5] },
    { id: 'mangrovenbusch', mittel: 'mangrovenbusch-m', nah: 'mangrovenbusch-n', varianten: 6, breite: [0.625, 0.625, 0.5625, 0.5625], fuss: [.5, 0.818] },
    { id: 'schilfinsel', mittel: 'schilfinsel-m', nah: 'schilfinsel-n', varianten: 6, breite: [0.625, 0.625, 0.5625, 0.5625], fuss: [.5, 0.75] },
    { id: 'eisberg', mittel: 'eisberg-m', nah: 'eisberg-n', varianten: 8, breite: [0.75, 0.75, 0.6875, 0.6875], fuss: [.5, 0.667] },
    { id: 'galeere', mittel: 'galeere-m', nah: 'galeere-n', varianten: 3, breite: [1.5, 1.5, 1.4375, 1.4375], fuss: [.5, 0.783] },
    { id: 'masten', mittel: 'masten-m', nah: 'masten-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.897] },
    { id: 'leuchtturm', mittel: 'leuchtturm-m', nah: 'leuchtturm-n', varianten: 3, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.786] },
    { id: 'boje', mittel: 'boje-m', nah: 'boje-n', varianten: 2, breite: [0.875, 0.875, 0.8125, 0.8125], fuss: [.5, 0.833] },
    { id: 'strudel', mittel: 'strudel-m', nah: 'strudel-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.524] },
    { id: 'felsentor', mittel: 'felsentor-m', nah: 'felsentor-n', varianten: 2, breite: [1.25, 1.25, 1.125, 1.125], fuss: [.5, 0.786] },
    { id: 'walgerippe', mittel: 'walgerippe-m', nah: 'walgerippe-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.625] },
    { id: 'schatzinsel', mittel: 'schatzinsel-m', nah: 'schatzinsel-n', varianten: 3, breite: [1.5, 1.5, 1.375, 1.375], fuss: [.5, 0.774] },
    { id: 'koloss', mittel: 'koloss-m', nah: 'koloss-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.769] },
    { id: 'tempel', mittel: 'tempel-m', nah: 'tempel-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.727] },
    { id: 'zollstelle', mittel: 'zollstelle-m', nah: 'zollstelle-n', varianten: 2, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.75] },
    { id: 'rettungsboot', mittel: 'rettungsboot-m', nah: 'rettungsboot-n', varianten: 2, breite: [1, 1, 1, 1], fuss: [.5, 0.688] },
    { id: 'muschelbank', mittel: 'muschelbank-m', nah: 'muschelbank-n', varianten: 3, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.4] },
    { id: 'fass', nah: 'fass-n', massstab: 'fass-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'kiste', nah: 'kiste-n', massstab: 'kiste-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'flasche', nah: 'flasche-n', massstab: 'flasche-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'planke', nah: 'planke-n', massstab: 'planke-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'ruder', nah: 'ruder-n', massstab: 'ruder-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'stiefel', nah: 'stiefel-n', massstab: 'stiefel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'hut', nah: 'hut-n', massstab: 'hut-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'ring', nah: 'ring-n', massstab: 'ring-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'netz', nah: 'netz-n', massstab: 'netz-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'truhe', nah: 'truhe-n', massstab: 'truhe-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'kleinboje', nah: 'kleinboje-n', massstab: 'kleinboje-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'krug', nah: 'krug-n', massstab: 'krug-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'helm', nah: 'helm-n', massstab: 'helm-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'brett', nah: 'brett-n', massstab: 'brett-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'rippe', nah: 'rippe-n', massstab: 'rippe-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] }
  ],
  wahrzeichen: ['galeere', 'masten', 'leuchtturm', 'boje', 'strudel', 'felsentor', 'walgerippe', 'schatzinsel', 'koloss', 'tempel', 'zollstelle', 'rettungsboot', 'muschelbank'].map(id => ({ id, dichte: .0036 })),
  kleinkram: KRAM.map(([id, dichte]) => ({ id, dichte: dichte * .22 })),
  schilder: ['Here Be Refunds', 'Captain Went Down First', 'Deep End. No Refunds.', 'Sold Out. So Is the Crew.', 'Lifeboat: Members Only', 'Mermaids: None. Rocks: Many.', 'Toll at Sea. Swim Free.', 'Free Diving. One Way.', 'Lighthouse Closed After Dark', 'Treasure Moved. Trust Us.'] });
})();
