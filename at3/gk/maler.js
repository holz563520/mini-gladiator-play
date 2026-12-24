// WAS DIE DATEI TUT: Kachelmaler der Globuskarte (Phase GK): eine Kachel (240 × 240 Kartenpunkte) in fester Reihenfolge:
// Boden → Kleinkram → Wasser (Flüsse) → Wege → Stempel von hinten nach vorn (Orte, Wahrzeichen, Berge, Bäume, Saum) → feste Farbtafel mit Wassermaske.
// An jeder Stelle gilt zuerst, was das Biom (GK.biom) oder der Baustil (GK.ort) mitbringt, sonst die Skizze (skizze/skizze.js). So ist jedes Biom einzeln austauschbar.
// Echte Welt (GK2, „…Echt“): Gelände, Flüsse, Straßen und Orte aus den Spielfunktionen, alles direkt in ein Punktfeld statt über die Zeichenfläche (harte Kanten, rund viermal so schnell), Wassermaske aus dem Gelände.
// Ohne echte Welt oder mit ?gk2=0 gilt die Rechnung der zweiten Skizze, ohne eigene Biome Punkt für Punkt gleich (tests/at3-gk0.cjs).
// Kerne: nur im Helferkern, einmal je Kachel. auftrag(st, x, y) → { schritt(ms) → fertig, bild() } malt in Zeitanteilen, kachel(st, x, y) in einem Stück. Besitzer: GK2, Wege später GK33.
(root => {
'use strict';
const GK = root.GK, { GW, GH, KACHEL, kl, h2, weich } = GK, um = x => x >= 0 && x < 600 ? x : GK.um(x), G = GK.gelaende, { rau, spline, landwert: lw, mitte, zelle, DX, DY } = G, SK = GK.skizze, relief = GK.relief, streu = GK.streu, leinwand = SK.leinwand, M = GK.maler = { mp: GK.MP, LUT: null, tafeln: {}, fehlt: new Set() };

// ── Farbtafel: 32³ Fächer → nächste feste Farbe; Bit 24 = liest sich als Wasser (Wassermaske, bis GK2 sie aus dem Gelände nimmt) ──
M.farbtafel = pal => { const T = M.LUT = new Uint32Array(32768); for (let i = 0; i < 32768; i++) { const r = (i >> 10) * 8 + 4, g = (i >> 5 & 31) * 8 + 4, b = (i & 31) * 8 + 4; let bd = 1e9; for (const p of pal) { const m = (r + p[0]) / 2, q = (2 + m / 256) * (r - p[0]) ** 2 + 4 * (g - p[1]) ** 2 + (2 + (255 - m) / 256) * (b - p[2]) ** 2; if (q < bd) { bd = q; T[i] = (p[2] > p[0] * 1.18 && p[2] > p[1] * 1.02 && Math.max(...p) < 183.6 ? 1 << 24 : 0) | p[0] << 16 | p[1] << 8 | p[2] } } } return T };

// ── Bildtafeln der Biome und Baustile: M.tafeln[name] = { bild, bilder: { id: [x, y, b, h, licht] } }. licht 5 = fünf Fassungen untereinander, dunkel zuerst ──
const AUS = new Map();
const ausschnitt = (name, id, ton) => { const T = M.tafeln[name], r = T && T.bilder[id]; if (!r) return null; const n = r[4] || 1, l = n === 5 ? ton : 0, key = name + '/' + id + '/' + l; let c = AUS.get(key); if (!c) { const [q, g] = leinwand(r[2], r[3]); g.drawImage(T.bild, -r[0], -r[1] - l * r[3]); q.licht = n === 5; if (GK.leben) q.leben = GK.leben.fuer(name, id); if (AUS.size > 6000) AUS.clear(); AUS.set(key, c = q) } return c };
// Bildkennungen eines Stempels für eine Fassung: Liste von Kennungen oder ein Name, der mit varianten: n zu name-0 … name-(n-1) wird. Fehlt die Fassung, gilt die nächstliegende.
const kennungen = (s, fassung) => { const i = GK.FASSUNGEN.indexOf(fassung); let f = null; for (let d = 0; d < 4 && !f; d++) f = s[GK.FASSUNGEN[i + d]] || s[GK.FASSUNGEN[i - d]]; return !f ? [] : Array.isArray(f) ? f : s.varianten ? Array.from({ length: s.varianten }, (_, k) => f + '-' + k) : [f] };
const jeFassung = (v, fassung) => Array.isArray(v) ? v[GK.FASSUNGEN.indexOf(fassung)] : v;
function stelle(K, L, b, id, x, y, z) {                      // einen Stempel eines Bioms in die Liste legen; z = Zufall 0–1 für die Variante
  const s = b.stempel.find(q => q.id === id), ids = kennungen(s, K.fassung), ton = K.RL.ton(x, y), k = ids[Math.floor(z * ids.length) % ids.length], im = k && ausschnitt(b.name, k, ton);
  if (!im) { M.fehlt.add(`${b.name}: Bild „${k || id}“ (${K.fassung}) fehlt in bild/${b.name}.json`); return 0 }
  const w = jeFassung(s.breite, K.fassung) * K.Z, fuss = s.fuss || [.5, .96]; L.push([y, im, x, y, w, w * im.height / im.width, fuss[0], fuss[1], 4, im.licht ? 1 : relief.TON[ton]]); return w }
const waehle = (E, z) => { for (const e of E) if ((z -= e.dichte) < 0) return e; return null };

const KLAR = new Map(); let nr = 0;                          // Umriss gehört in den Schlüssel, sonst hängt das Bild davon ab, was vorher gemalt wurde (Fehler der Skizze)
function klar(im, w, h, rand, ton = 1) {                     // Bild auf Zielgröße, harte Kanten, dunkler Umriss wie bei den Spielfiguren
  w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); im.nr ||= ++nr; const key = im.nr + '/' + w + '/' + h + '/' + ton + (rand ? 'u' : ''); let c = KLAR.get(key); if (c) return c;
  const [o, g] = leinwand(w, h); g.putImageData(klein(im, w, h, rand, ton), 0, 0); if (KLAR.size > 6000) KLAR.clear(); KLAR.set(key, o); return o }
function klein(im, w, h, rand, ton) {
  let q = im, qw = im.width, qh = im.height; while (qw > w * 2.2) { const [t, tg] = leinwand(Math.ceil(qw / 2), Math.ceil(qh / 2)); tg.imageSmoothingQuality = 'high'; tg.drawImage(q, 0, 0, t.width, t.height); q = t; qw = t.width; qh = t.height }
  const g = leinwand(w, h)[1]; g.imageSmoothingEnabled = w !== im.width; g.imageSmoothingQuality = 'high'; g.drawImage(q, 0, 0, w, h); const d = g.getImageData(0, 0, w, h), D = d.data, A = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { A[i] = D[i * 4 + 3] > 105 ? 1 : 0; D[i * 4 + 3] = A[i] * 255 }
  if (rand) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!A[i]) continue; if (x === w - 1 || !A[i + 1] || y === h - 1 || !A[i + w]) for (let k = 0; k < 3; k++) D[i * 4 + k] *= .62 }
  if (ton !== 1) for (let i = 0; i < w * h * 4; i += 4) { D[i] = Math.min(255, D[i] * ton * (ton > 1 ? 1.06 : .9)); D[i + 1] = Math.min(255, D[i + 1] * ton); D[i + 2] = Math.min(255, D[i + 2] * ton * (ton > 1 ? .9 : 1.12)) }
  return d }
// Dasselbe als Punktfeld für die echte Welt: { w, h, d } mit d = Farbe je Punkt, 0 = leer
const PUNKTE = new Map();
function punktbild(im, w, h, rand, ton) { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); im.nr ||= ++nr; const key = ((im.nr * 2048 + w) * 2048 + h) * 16 + (ton === undefined ? 7 : relief.TON.indexOf(ton)) * 2 + (rand ? 1 : 0); let c = PUNKTE.get(key); if (c) return c;
  c = { w, h, d: new Uint32Array(klein(im, w, h, rand, ton ?? 1).data.buffer) }; for (let i = 0; i < c.d.length; i++) if (c.d[i] >>> 24 < 128) c.d[i] = 0; if (im.leben) { c.c = im.leben(new Uint8Array(c.d.buffer), c.w, c.h); if (im.leben.grund) for (let i = 0; i < c.d.length; i++) if (c.c[i]) c.d[i] = im.leben.grund } if (PUNKTE.size > 8000) PUNKTE.clear(); PUNKTE.set(key, c); return c }      // c.c = Licht und Bewegung je Punkt (licht.js, GK50)

// Welche Zonen in einer Kachel vorkommen können (kern.js lädt vorher ihre Bilder)
M.zonen = (st, kx, ky) => { const Z = M.mp[st], sp = KACHEL / Z, R = 4, s = new Set([0, 14, GK.FLUSS]), x0 = Math.floor(kx * sp) - R, y0 = Math.max(0, Math.floor(ky * sp) - R), x1 = Math.ceil((kx + 1) * sp) + R, y1 = Math.min(GH - 1, Math.ceil((ky + 1) * sp) + R); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) s.add(G.W.zonLand[y * GW + um(x)]); return s };

// Eine Kachel → ImageData; Alpha 255 = Land, 128 = Wasser
M.kachel = (st, kx, ky) => { const a = M.auftrag(st, kx, ky); while (!a.schritt(1e9)); return a.bild() };
M.auftrag = (st, kx, ky) => { let bild = null, k = 0; const K = G.W.echt ? grund(st, kx, ky) : null, L = [], sperren = [];
  const TEILE = K ? [() => { K.RL = relief(K) }, () => bodenEcht(K), () => laeufeEcht(K), () => kleinkram(K), () => { orte(K, L, sperren); amWeg(K, L, sperren) }, () => { streu.sperren(K, sperren); baeume(K, L, sperren) }, () => { GK.leben?.dazu(K, L, (nur, x, y, fx, fy, e) => L.push([e ? e[0] + .001 : y, { nur }, x, y, 0, 0, fx, fy, 9])); L.sort((a, b) => a[0] - b[0]); K.n = 0 }, () => auflegenEcht(K, L, 400), () => { bild = farbenEcht(K) }] : [() => { bild = skizze(st, kx, ky) }];
  return { bild: () => bild, schritt: ms => { const t = performance.now(); while (k < TEILE.length) { if (TEILE[k]() !== false) k++; if (performance.now() - t >= ms) break } return k >= TEILE.length } } };
// Für Tests und Werkzeuge: Wassermaske nur aus dem Gelände (ohne Flüsse und Stempel, 1 = Wasser) · alle Stempel einer Kachel [x, y, Art, Lichtton, Breite], auch die aus dem Rand
M.wasser = (st, kx, ky) => { const K = grund(st, kx, ky); K.RL = relief(K); bodenEcht(K); return K.WM };
M.stempel = (st, kx, ky) => { const K = grund(st, kx, ky), L = [], sperren = []; K.RL = relief(K); orte(K, L, sperren); amWeg(K, L, sperren); streu.sperren(K, sperren); baeume(K, L, sperren); return L.map(e => [e[2], e[3], e[8], e[9], e[4]]) };
// Notkachel nach einem Fehler: nur Gelände, sonst Meer. Die Karte bekommt immer eine Kachel, der Helferkern arbeitet weiter
M.not = (st, kx, ky) => { try { if (G.W.echt) { const K = grund(st, kx, ky); K.RL = relief(K); bodenEcht(K); return farbenEcht(K) } } catch { /* dann eben Meer */ } const im = new ImageData(KACHEL, KACHEL); for (let i = 0; i < im.data.length; i += 4) im.data.set([21, 52, 82, 128], i); return im };
const grund = (st, kx, ky) => { const Z = M.mp[st], sp = KACHEL / Z, x0 = kx * sp, y0 = ky * sp, R = 3, P = new Uint32Array(KACHEL * KACHEL), K = { st, Z, kx, ky, x0, y0, sp, P, WM: new Uint8Array(KACHEL * KACHEL), g: stift(P), fassung: GK.fassung(st), eigen: GK.biome, rand: .9, ax: Math.floor(x0) - R, bx: Math.ceil(x0 + sp) + R, ay: Math.max(0, Math.floor(y0) - R), by: Math.min(GH - 1, Math.ceil(y0 + sp) + R), X: x => (x - x0) * Z, Y: y => (y - y0) * Z }; return GK.leben ? GK.leben.neu(K) : K };
const skizze = (st, kx, ky) => {
  const Z = M.mp[st], [c, g] = leinwand(KACHEL, KACHEL), sp = KACHEL / Z, x0 = kx * sp, y0 = ky * sp, R = 3, K = { st, Z, kx, ky, x0, y0, sp, g, fassung: GK.fassung(st), eigen: GK.biome, rand: .9, ax: Math.floor(x0) - R, bx: Math.ceil(x0 + sp) + R, ay: Math.max(0, Math.floor(y0) - R), by: Math.min(GH - 1, Math.ceil(y0 + sp) + R), X: x => (x - x0) * Z, Y: y => (y - y0) * Z };
  K.RL = relief(K); boden(K); g.lineCap = g.lineJoin = 'round';
  kleinkram(K); fluesse(K); wege(K); const L = [], sperren = []; orte(K, L, sperren); baeume(K, L, sperren); auflegen(K, L); return farben(K) };

// ── Echte Welt (GK2) ──
const FARBEN = new Map(), farbe = c => { let f = FARBEN.get(c); if (f === undefined) { const a = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number); FARBEN.set(c, f = (255 << 24 | a[2] << 16 | a[1] << 8 | a[0]) >>> 0) } return f };
// Kleiner Ersatz für die Zeichenfläche: fillStyle und fillRect direkt ins Punktfeld (mehr braucht der Kleinkram der Skizze nicht)
const stift = P => ({ fillStyle: '#000000', fillRect(x, y, w, h) { const f = farbe(this.fillStyle), a = Math.max(0, x), b = Math.min(KACHEL, x + w); for (let j = Math.max(0, y); j < Math.min(KACHEL, y + h); j++) for (let i = a; i < b; i++) P[j * KACHEL + i] = f } });
const NF = KACHEL * (KACHEL + 1), N1 = new Float32Array(NF), N2 = new Float32Array(NF), N3 = new Float32Array(NF), N4 = new Float32Array(NF), N5 = new Float32Array(NF), VX = new Float32Array(NF), VY = new Float32Array(NF), TIEF = new Int8Array(NF);
// Feste Streuwerte für die Rasterkanten (Punkt und 2 × 2 Punkte), je Kachel anders versetzt, und die Aufhellung des Wassers zur Küste hin
const KO = new Float32Array(65536), EXP = new Float32Array(2048); for (let i = 0; i < 65536; i++) KO[i] = h2(i & 255, i >> 8, 7); for (let i = 0; i < 2048; i++) EXP[i] = Math.exp(-5 * i / 256) * .5;
function bodenEcht({ st, Z, x0, y0, kx, ky, RL, eigen, P, WM, LC, PW }) {
  const W = G.W, C = W.C, q0 = Math.min(st, 3), d = 1 / Z, { M: RM, S, E: EH, WA, UF, EIS, hoehe, licht, wand, kante } = RL, KU = [1, 1, 2, 3][q0], strand = [.5, .8, 1.2, 1.6][q0], str2 = [.7, 1, 1.5, 1.5][q0], aufB = Math.min(1.2 * Z, RM - 2), bunt = eigen.some(b => b && b.zone && b.zone < 15 && (b.boden || b.kueste)), meer = eigen[0]?.boden?.toene, meerM = eigen[0]?.boden?.muster, ox = kx * KACHEL, oy = ky * KACHEL, v1 = (h2(kx, ky, 7) * 65536) | 0, v2 = (h2(kx, ky, 8) * 65536) | 0, dE = d * 256;
  for (const [F, f, s] of [[N1, 1, 1], [N2, 2, 2], [N3, 4, 3], ...(st ? [[N4, 8, 4]] : []), ...(st > 1 ? [[N5, 16, 5]] : [])]) G.rauFeld(F, KACHEL, KACHEL + 1, x0, y0 - d, d, f, s); if (!st) for (let j = 0, o = 0; j <= KACHEL; j++) for (let i = 0; i < KACHEL; i++, o++) N4[o] = .2 + h2(i + ox, j + oy, 4) * .6; if (st < 2) N5.fill(.5);       // eine Zeile mehr oben für die Kanten der Tiefenstufen
  G.versatzFeld(VX, VY, KACHEL, KACHEL + 1, x0, y0 - d, d, [4, 3, 4, 8][q0]);
  for (let py = -1; py < KACHEL; py++) { const y = y0 + (py + .5) * d;
    for (let px = 0, o = (py + 1) * KACHEL, i = (py + RM) * S + RM, R = py * KACHEL; px < KACHEL; px++, o++, i++, R++) {
      const n1 = N1[o], n2 = N2[o], n3 = N3[o], n4 = N4[o], wasser = WA[i] && !EIS[i]; let r, q, b;
      if (wasser) { const z = relief.stufe(EH[i], n1, n2, n3); TIEF[o] = z; if (py < 0) continue; WM[R] = 1;
        const f = z / 5, k5 = EXP[(UF[i] * dE) | 0], ko = KO[(R + v1) & 65535]; if (meer) [r, q, b] = meer[Math.min(meerM ? meerM(px + ox, py + oy, st) : z, meer.length - 1)]; else { r = 62 - 53 * f; q = 146 - 110 * f; b = 168 - 94 * f }
        if (WA[i - S] && !EIS[i - S]) { const oben = TIEF[o - KACHEL]; if (oben < z) { r *= .72; q *= .74; b *= .8 } else if (oben > z) { r += 16; q += 20; b += 18 } }
        if (UF[i] < RM - 2) { r += (120 - r) * k5; q += (190 - q) * k5; b += (190 - b) * k5 } const w = (n4 - .5) * 6 + (ko - .5) * 3; r += w; q += w; b += w;
        let k = 0; for (let e = 1; e <= KU + 1; e++) if (!WA[i - e * S]) { k = e; break }
        if (k && k <= KU) { if (EIS[i - k * S]) { r = 128 - k * 8; q = 164 - k * 8; b = 196 - k * 6 } else { r = 96 - k * 12; q = 74 - k * 10; b = 52 - k * 6 } } else if (k || UF[i] < .8) { r = 176; q = 212; b = 208 } else if (LC && meerM?.code) LC[R] = meerM.code[R];                      // Uferkante nach Süden, davor Brandung; LC = Wellen in vier Phasen (GK50)
      } else { if (py < 0) continue; const n5 = N5[o], ko = KO[(R + v1) & 65535], kg = KO[((py >> 1) * 120 + (px >> 1) + v2) & 65535], eis = EIS[i]; let B = null, BB = null;
        // Zonen des Spiels: Lage zwischen den Zellmittelpunkten, Übergang auf die mittlere Hälfte gestaucht, Kante gerastert
        const wx = x0 + (px + .5) * d + VX[o] - .5 + (n4 - .5) * .12 + (ko - .5) * 1.6 * d, wy = y + VY[o] - .5 + (n5 - .5) * .1 + (kg - .5) * 1.6 * d, ix = Math.floor(wx), iy = Math.floor(wy); let u = (wx - ix - .5) * 2 + .5, v = (wy - iy - .5) * 2 + .5; u = u < 0 ? 0 : u > 1 ? 1 : u; v = v < 0 ? 0 : v > 1 ? 1 : v;
        const ya = kl(iy, 0, GH - 1) * GW, yb = kl(iy + 1, 0, GH - 1) * GW, xa = um(ix), xb = um(ix + 1);
        if (bunt) { B = eigen[W.zonLand[(v > kg ? yb : ya) + (u > ko ? xb : xa)]]; BB = B && B.boden }
        if (eis) { r = 230; q = 240; b = 244; BB = null } else if (BB && BB.toene) { const T = BB.toene; [r, q, b] = T[BB.muster ? BB.muster(px + ox, py + oy, st) % T.length : Math.min(T.length - 1, Math.floor((n3 * .6 + n4 * .4) * T.length))] }
        else { const a = (ya + xa) * 3, c = (ya + xb) * 3, e = (yb + xa) * 3, f = (yb + xb) * 3, A = (1 - u) * (1 - v), B1 = u * (1 - v), E = (1 - u) * v, F = u * v; r = C[a] * A + C[c] * B1 + C[e] * E + C[f] * F; q = C[a + 1] * A + C[c + 1] * B1 + C[e + 1] * E + C[f + 1] * F; b = C[a + 2] * A + C[c + 2] * B1 + C[e + 2] * E + C[f + 2] * F }
        const weiss = eis || r > 205 && b > 215, k = BB && BB.toene ? 1 : weiss ? .95 + n3 * .06 + n4 * .04 : .86 + n2 * .1 + n3 * .1 + n4 * .1 + (ko - .5) * .05 + (kg > .985 ? .08 : kg < .015 ? -.08 : 0); r *= k; q *= k; b *= k;
        const s = UF[i], h = hoehe[R], li = licht[R], auf = s >= aufB ? 1 : weich(0, aufB, s);
        if (!weiss) { const tal = h < .12 ? weich(.12, .0, h) * .1 : 0; if (h > .25) { const fels = weich(.3, .5, h + (n3 - .5) * .1) * .8, g0 = (r + q + b) / 3; r += (g0 * .5 + 74 - r) * fels; q += (g0 * .48 + 68 - q) * fels; b += (g0 * .44 + 62 - b) * fels } r *= 1 - tal; q *= 1 - tal * .3; b *= 1 - tal } else if (li < -.1) { r *= .9; q *= .96 }
        if (h > .6 + (n4 - .5) * .1) { r = 236; q = 240; b = 240 }
        let m = Math.round((li * auf + (ko - .5) * .1) * 4) / 4; m = m > 0 ? 1 + m * .34 : 1 + m * .5; r *= m * (m > 1 ? 1.03 : .97); q *= m; b *= m * (m < 1 ? 1.1 : .95);
        if (auf > .5) { const w = wand[R]; if (w) { const t = (h2(px + ox >> 1, ky, 9) > .5 ? .5 : .58) - w * .035, kalt = weiss || h > .6; r = (kalt ? 170 : r * .5 + 70) * t * 1.2; q = (kalt ? 186 : q * .4 + 62) * t * 1.15; b = (kalt ? 210 : b * .4 + 58) * t * 1.15 } else if (kante[R]) { r = r * 1.18 + 10; q = q * 1.18 + 10; b = b * 1.12 + 6 } }
        if (s < 4) { if (weiss) { r = 168; q = 200; b = 222 } else { const see = W.bio[zelle(x0 + (px + .5) * d, y)] === 11; if (s < (see ? strand * .6 : strand) + ko * str2) { const t = see ? .6 : .85, u2 = KUESTE[B && B.kueste || (see ? 'schilf' : 'sand')]; r += (u2[0] - r) * t; q += (u2[1] - q) * t; b += (u2[2] - b) * t } } } }
      P[R] = (255 << 24 | (b < 0 ? 0 : b > 255 ? 255 : b) << 16 | (q < 0 ? 0 : q > 255 ? 255 : q) << 8 | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0; if (LC && wasser) PW[R] = P[R] } }
  if (st > 2) teiche({ Z, x0, y0, RL, P, WM }) }
// Teiche des Spiels (1/512 und näher), auf jedem zweiten Kartenpunkt gefragt: flaches Wasser mit dunkler Oberkante
function teiche({ Z, x0, y0, RL, P, WM }) { const { M: RM, S, WA, EIS } = RL, n = KACHEL / 2, T = new Uint8Array(n * n), f = GK.ZF / Z; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = (2 * j + RM) * S + 2 * i + RM; if (!WA[a] && !EIS[a] && G.teichBei(Math.floor(x0 * GK.ZF + (2 * i + 1) * f), Math.floor(y0 * GK.ZF + (2 * j + 1) * f))) T[j * n + i] = 1 }
  const E = T.slice(); for (let j = 1; j < n - 1; j++) for (let i = 1, k = j * n + 1; i < n - 1; i++, k++) if (E[k] && !E[k - 1] && !E[k + 1] && !E[k - n] && !E[k + n] && G.W.zonLand[zelle(x0 + 2 * i / Z, y0 + 2 * j / Z)] === 9) T[k] = 0;      // einzelne Pfützen in der Wüste weglassen, sonst sieht sie nach Konfetti aus
  // Ränder genau nachfragen: jeder Kartenpunkt eines Blocks, der an einen andersartigen grenzt, sonst werden Teiche eckig und bis zu einem Punkt zu groß
  const N = new Uint8Array(KACHEL * KACHEL); for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { const t = T[k], w = i ? T[k - 1] : t, e = i < n - 1 ? T[k + 1] : t, u = j ? T[k - n] : t, d = j < n - 1 ? T[k + n] : t, rand = w !== t || e !== t || u !== t || d !== t; if (!t && !rand) continue;
    for (let q = 0; q < 4; q++) { const x = 2 * i + (q & 1), y = 2 * j + (q >> 1), o = (y + RM) * S + x + RM; if (WA[o] || EIS[o]) continue; if (!rand || G.teichBei(Math.floor((x0 * Z + x + .5) * f), Math.floor((y0 * Z + y + .5) * f))) N[y * KACHEL + x] = 1 } }
  const ufer = farbe('#3b5a3c'), hell = farbe('#4f9bb0'), tief = farbe('#3d86a2'); for (let o = 0; o < N.length; o++) if (N[o]) { WM[o] = 1; P[o] = o >= KACHEL && !N[o - KACHEL] && !WM[o - KACHEL] ? ufer : KO[o * 7 & 65535] > .8 ? hell : tief } }

// Linie mit Breite b (Kartenpunkte) aus Punkten in Erdzellen; malt nur, wo gilt(o) wahr ist. strich: [an, aus] Punkte
const linie = (K, zx, zy, l, b, fn, strich) => { const { Z, x0, y0 } = K, r = b / 2, ox = (zx - x0) * Z, oy = (zy - y0) * Z, n = l.x.length; let weg = 0;
  for (let k = 1; k < n; k++) { const ax = ox + l.x[k - 1] * Z, ay = oy + l.y[k - 1] * Z, bx = ox + l.x[k] * Z, by = oy + l.y[k] * Z, len = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); if (Math.max(ax, bx) < -r - 1 || Math.max(ay, by) < -r - 1 || Math.min(ax, bx) > KACHEL + r + 1 || Math.min(ay, by) > KACHEL + r + 1) { weg += len; continue }
    const m = Math.max(1, Math.ceil(len * (r > 1.5 ? 1 : 1.5))); for (let s = k === 1 ? 0 : 1; s <= m; s++) { if (strich && (weg + len * s / m) % (strich[0] + strich[1]) > strich[0]) continue; const x = ax + (bx - ax) * s / m, y = ay + (by - ay) * s / m;
      if (b <= 1) { const X = Math.floor(x), Y = Math.floor(y); if (X >= 0 && Y >= 0 && X < KACHEL && Y < KACHEL) fn(Y * KACHEL + X); continue }
      for (let Y = Math.max(0, Math.ceil(y - r - .5)); Y <= Math.min(KACHEL - 1, Math.floor(y + r - .5)); Y++) for (let X = Math.max(0, Math.ceil(x - r - .5)); X <= Math.min(KACHEL - 1, Math.floor(x + r - .5)); X++) if (r < 1.3 || (X + .5 - x) ** 2 + (Y + .5 - y) ** 2 <= r * r) fn(Y * KACHEL + X) } weg += len } };
// Flüsse, Seewege und Straßen des Spiels, genau dort, wo sie im Kartenstück laufen
function laeufeEcht(K) { const { st, ax, bx, ay, by, eigen, P, WM, RL } = K, W = G.W, q = Math.min(st, 3), T = eigen[GK.FLUSS]?.boden?.toene, ton = i => T ? farbe(`rgb(${T[i]})`) : farbe(['#3f8fae', '#5c7f62'][i]), ab = [3, 2, 1, 1][q], F = new Uint8Array(KACHEL * KACHEL), land = o => RL.land(o % KACHEL, o / KACHEL | 0);
  const alle = fn => { for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) fn(x, y, y * GW + um(x)) };
  const wasser = ton(0), ufer = ton(1); for (const lage of [0, 1]) alle((x, y, i) => { if (W.bio[i] === 12 || W.lauf[i] < ab) return; for (const l of G.fluesse(x, y)) if (l.kl >= ab) { const b = Math.max(1, (.5 + l.kl * .4) * [.6, .7, 1, 1.6][q]); if (!lage) { if (st) linie(K, x, y, l, b + (st > 2 ? 2 : 1.4), o => { if (!F[o] && land(o)) { F[o] = 1; P[o] = ufer } }) } else linie(K, x, y, l, b, o => { if (land(o)) { F[o] = 2; P[o] = wasser; WM[o] = 1 } }) } });
  if (GK.wege) return GK.wege.malen(K, F);      // GK33: alle Ränge, Fähren und Seewege (wege.js); ohne ihn (?gk33=0) wie bisher zwei Breiten
  if (!st) return; const gut = SK.WICHTIG, see = farbe(gut ? '#dbe8e4' : '#b9d3d8'), strich = gut ? [[0, 0], [3, 3], [4, 4], [6, 5]][q] : [1, [0, 3, 4, 5][q]], seeB = gut && st > 2 ? 2 : 1;      // Straßen und Seewege (GK33: alle Ränge)
  const rand = [farbe(gut ? '#7e5836' : '#a08050'), farbe(gut ? '#5f3d23' : '#a08050')], mitte = [farbe(gut ? '#e8d3a0' : '#d8b984'), farbe(gut ? '#f6ecd0' : '#d8b984')], breite = gut ? [[0, 1, 1, 2], [0, 1.6, 2.4, 3.6]] : [[0, 1, 1, 2], [0, 1, 1, 2.7]], saum = gut ? [1.2, 2] : [1, 1.4];      // je Trail, Straße (Wunsch Thomas zu GK1: Hauptstraßen hell mit dunklem Rand)
  alle((x, y, i) => { if (W.bio[i] < 2 && W.ort[i] >> 4) { const L = []; for (let r = 0; r < 4; r++) if (W.ort[i] >> 4 >> r & 1) L.push(seekante(um(x), y, r)); const lauf = (a, b) => { const X = [], Y = []; for (let k = 0; k <= 8; k++) { const t = k / 8; X.push(a[0] * (1 - t) ** 2 + t * (1 - t) + b[0] * t * t); Y.push(a[1] * (1 - t) ** 2 + t * (1 - t) + b[1] * t * t) } return { x: X, y: Y } }; for (const l of L.length === 2 ? [lauf(L[0], L[1])] : L.map(a => ({ x: [.5, a[0]], y: [.5, a[1]] }))) linie(K, x, y, l, seeB, o => { if (!land(o)) P[o] = see }, strich) } });
  for (const lage of [0, 1]) alle((x, y, i) => { const klasse = W.weg[i] >> 4 & 3; if (st === 1 && klasse < 2 || lage && st < 2 && !gut) return; for (const l of G.wege(x, y)) { if (l.see) { if (!lage) linie(K, x, y, l, seeB, o => { if (!land(o)) P[o] = see }, strich); continue }
    const h = l.kl > 1 ? 1 : 0, b = breite[h][q], breit = lage ? b : b + saum[h]; linie(K, x, y, l, breit, o => { if (land(o)) { P[o] = lage ? mitte[h] : rand[h]; WM[o] = 0; F[o] = 3 } else if (lage || st < 2) { if ((o % KACHEL + (o / KACHEL | 0)) % 3 === 0) P[o] = see } }) } });
  K.F = F }
const SK4 = new Map(), seekante = (x, y, r) => { const k = (y * GW + x) * 4 + r; let p = SK4.get(k); if (!p) { const q = root.AT3WG ? root.AT3WG.kanteW(G.W.seed, x, y, r) : [512 + DX[r] * 512, 512 + DY[r] * 512]; SK4.set(k, p = [q[0] / GK.ZF, q[1] / GK.ZF]) } return p };

function auflegenEcht(K, L, n) { const { st, P, WM, X, Y, LC, PW } = K, ende = Math.min(L.length, K.n + n);
  for (; K.n < ende; K.n++) { const [, im, x, y, w, h, ox, oy, art, ton] = L[K.n]; if (im.nur) { GK.leben.lege(K, im.nur, x, y, ox, oy); continue } const q = st < 2 && !(st && art === 5) ? Math.min(3.5, Math.pow(1 / Math.max(.2, Math.cos((y / GH - .5) * Math.PI)), st ? .4 : 1)) : 1, m = punktbild(im, w * q, h, art !== 1 && art < 4 && !(art === 2 && h < 9), ton), xm = Math.round(X(x) - m.w * ox), ym = Math.round(Y(y) - m.h * oy);
    if (art === 2 && st > 1) { const a = Math.round(X(x) - m.w * .3), b = a + Math.round(m.w * .8), c = Math.round(Y(y)) - 1; for (let v = Math.max(0, c); v < Math.min(KACHEL, c + (st > 2 ? 2 : 1)); v++) for (let u = Math.max(0, a); u < Math.min(KACHEL, b); u++) { const o = v * KACHEL + u, f = P[o]; P[o] = (255 << 24 | ((f >> 16 & 255) * .62 + 9) << 16 | ((f >> 8 & 255) * .62 + 17) << 8 | ((f & 255) * .62 + 15)) >>> 0 } }
    for (let v = Math.max(0, -ym); v < m.h && ym + v < KACHEL; v++) for (let u = Math.max(0, -xm), i = v * m.w + u, o = (ym + v) * KACHEL + xm + u; u < m.w && xm + u < KACHEL; u++, i++, o++) { const f = m.d[i]; if (f) { P[o] = f; WM[o] = 0; if (LC && (LC[o] = m.c ? m.c[i] : 0) && LC[o] < 192) { WM[o] = 1; PW[o] = f } } else if (m.c && m.c[i] && LC && !WM[o]) LC[o] = m.c[i] }
    if (m.c && LC && (xm < 0 || ym < 0 || xm + m.w > KACHEL || ym + m.h > KACHEL)) for (let v = 0, i = 0; v < m.h; v++) for (let u = 0; u < m.w; u++, i++) if (m.c[i] && (xm + u < 0 || ym + v < 0 || xm + u >= KACHEL || ym + v >= KACHEL)) GK.leben.daneben(K, xm + u, ym + v, m.c[i]) }
  return K.n >= L.length }

function farbenEcht(K) { const { P, WM } = K, A = K.LC && GK.leben.alpha(K), T = M.LUT, k3 = v => v < 0 ? 0 : v > 255 ? 255 : v; for (let i = 0; i < P.length; i++) { const f = P[i], r = f & 255, g = f >> 8 & 255, b = f >> 16 & 255, m = (r * 3 + g * 6 + b) / 10 * -.18 + 3, c = T[(k3(r * 1.18 + m) >> 3) << 10 | (k3(g * 1.18 + m) >> 3) << 5 | k3(b * 1.18 + m) >> 3]; P[i] = ((A ? A[i] : WM[i] ? 128 : 255) << 24 | (c & 255) << 16 | c & 0xff00 | c >> 16 & 255) >>> 0 } return new ImageData(new Uint8ClampedArray(P.buffer), KACHEL, KACHEL) }

const KUESTE = { sand: [232, 211, 158], klippe: [96, 87, 71], schilf: [94, 106, 50], wurzeln: [61, 65, 48], eis: [185, 204, 214] };
function boden({ g, st, Z, x0, y0, kx, ky, RL, eigen }) {
  const W = G.W, im = g.createImageData(KACHEL, KACHEL), D = im.data, C = W.C, V = 4, LA = new Float32Array(KACHEL * (KACHEL + V)), TI = new Int8Array(KACHEL * (KACHEL + V)), KU = [1, 1, 2, 3][st];
  const bunt = eigen.some(b => b && b.zone && b.zone < 15 && (b.boden || b.kueste)), meer = eigen[0]?.boden?.toene;
  for (let py = -V; py < KACHEL; py++) { const y = y0 + (py + .5) / Z;
    for (let px = 0; px < KACHEL; px++) {
      const x = x0 + (px + .5) / Z, i = (py * KACHEL + px) * 4, o = (py + V) * KACHEL + px, n1 = rau(x, y, 1, 1), n2 = rau(x, y, 2, 2), n3 = rau(x, y, 4, 3), n4 = rau(x, y, 8, 4), n5 = st > 1 ? rau(x, y, 16, 5) : .5, ko = h2(px + kx * 240, py + ky * 240, 7), kg = h2((px >> 1) + kx * 120, (py >> 1) + ky * 120, 8);
      const l = spline(W.land, x, y) + (n1 - .5) * .9 + (n2 - .5) * .6 + (n3 - .5) * .3 + (n4 - .5) * .16 + (n5 - .5) * .08; let r, q, b; LA[o] = l;
      if (l < 0) {                                           // Meer: sechs klare Tiefenstufen, jede mit heller Oberkante und dunklem Abbruch
        const z = relief.tiefe(x, y, l, n1, n2, n3), s = Math.exp(l * 5); TI[o] = z; if (py < 0) continue;
        const f = z / 5; if (meer) [r, q, b] = meer[Math.min(z, meer.length - 1)]; else { r = 62 + (9 - 62) * f; q = 146 + (36 - 146) * f; b = 168 + (74 - 168) * f }
        const oben = py > -V ? TI[o - KACHEL] : z; if (LA[o - KACHEL] < 0) { if (oben < z) { r *= .72; q *= .74; b *= .8 } else if (oben > z) { r += 16; q += 20; b += 18 } }
        r += (120 - r) * s * .5; q += (190 - q) * s * .5; b += (190 - b) * s * .5; const w = (n4 - .5) * 9 + (ko - .5) * 5; r += w; q += w; b += w;
        let k = 0; for (let e = 1; e <= KU + 1; e++) if (LA[o - e * KACHEL] >= 0) { k = e; break }
        if (k && k <= KU) { r = 96 - k * 12; q = 74 - k * 10; b = 52 - k * 6 } else if (k || l > -1 / Z) { r = 176; q = 212; b = 208 }   // Uferkante nach Süden, davor Brandung
      } else {
        if (py < 0) continue;
        const wx = x + (n2 - .5) * 1.5 + (n4 - .5) * .5 + (ko - .5) * 2.4 / Z - .5, wy = y + (n3 - .5) * 1.5 + (n1 - .5) * .7 - .5, B = bunt ? eigen[W.zonLand[zelle(wx + .5, wy + .5)]] : null, BB = B && B.boden;
        if (BB && BB.toene) { const T = BB.toene; [r, q, b] = T[BB.muster ? BB.muster(px + kx * KACHEL, py + ky * KACHEL, st) % T.length : Math.min(T.length - 1, Math.floor((n3 * .6 + n4 * .4) * T.length))] }
        else {
          const ix = Math.floor(wx), iy = Math.floor(wy), u = wx - ix, v = wy - iy, ya = kl(iy, 0, GH - 1) * GW, yb = kl(iy + 1, 0, GH - 1) * GW, xa = um(ix), xb = um(ix + 1), a = (ya + xa) * 3, d = (ya + xb) * 3, e = (yb + xa) * 3, f = (yb + xb) * 3, A = (1 - u) * (1 - v), B1 = u * (1 - v), E = (1 - u) * v, F = u * v;
          r = C[a] * A + C[d] * B1 + C[e] * E + C[f] * F; q = C[a + 1] * A + C[d + 1] * B1 + C[e + 1] * E + C[f + 1] * F; b = C[a + 2] * A + C[d + 2] * B1 + C[e + 2] * E + C[f + 2] * F }
        const eis = r > 205 && b > 215, k = BB && BB.toene ? 1 : eis ? .95 + n3 * .06 + n4 * .04 : .86 + n2 * .1 + n3 * .1 + n4 * .1 + (ko - .5) * .05 + (kg > .985 ? .08 : kg < .015 ? -.08 : 0); r *= k; q *= k; b *= k;
        const s = l * Z, R = py * KACHEL + px, h = RL.hoehe[R], li = RL.licht[R], auf = weich(0, 1.2, l), fels = weich(.3, .5, h + (n3 - .5) * .1) * .8, tal = weich(.12, .0, h) * .1;
        if (!eis) { const g0 = (r + q + b) / 3; r += (g0 * .5 + 74 - r) * fels; q += (g0 * .48 + 68 - q) * fels; b += (g0 * .44 + 62 - b) * fels; r *= 1 - tal; q *= 1 - tal * .3; b *= 1 - tal } else if (li < -.1) { r *= .9; q *= .96 }
        if (h > .6 + (n4 - .5) * .1) { r = 236; q = 240; b = 240 }
        let m = Math.round((li * auf + (ko - .5) * .1) * 4) / 4; m = m > 0 ? 1 + m * .34 : 1 + m * .5; r *= m * (m > 1 ? 1.03 : .97); q *= m; b *= m * (m < 1 ? 1.1 : .95);
        if (auf > .5) { const w = RL.wand[R]; if (w) { const t = (h2(px + kx * 240 >> 1, ky, 9) > .5 ? .5 : .58) - w * .035, kalt = eis || h > .6; r = (kalt ? 170 : r * .5 + 70) * t * 1.2; q = (kalt ? 186 : q * .4 + 62) * t * 1.15; b = (kalt ? 210 : b * .4 + 58) * t * 1.15 } else if (RL.kante[R]) { r = r * 1.18 + 10; q = q * 1.18 + 10; b = b * 1.12 + 6 } }
        if (s < 4 && !eis) { const t = s < 1.6 + ko * 1.5 ? .85 : 0, u = KUESTE[B && B.kueste || 'sand']; r += (u[0] - r) * t; q += (u[1] - q) * t; b += (u[2] - b) * t }
        if (eis && s < 4) { r = 168; q = 200; b = 222 }
      }
      D[i] = r; D[i + 1] = q; D[i + 2] = b; D[i + 3] = 255;
    } }
  g.putImageData(im, 0, 0) }

// Kleinkram liegt unter Flüssen und Straßen; in der echten Welt sind die schon gemalt, dann weicht er ihnen aus
const belegt = ({ F, WM, X, Y }, x, y) => { const a = Math.floor(X(x)), b = Math.floor(Y(y)); for (let v = b - 4; v < b + 5; v += 2) for (let u = a - 1; u < a + 7; u += 2) if (u >= 0 && v >= 0 && u < KACHEL && v < KACHEL) { const o = v * KACHEL + u; if (F[o] || WM[o]) return true } return false };
function kleinkram(K) { const { st, x0, y0, sp, X, Y, g, eigen } = K; if (st < 2 || GK.maler.karg) return; const kz = st === 3 ? .19 : .3, P = Math.round(GW / kz);
  for (let v = Math.max(0, Math.floor((y0 - .4) / kz)); v < (y0 + sp + .4) / kz; v++) for (let u = Math.floor((x0 - .4) / kz); u < (x0 + sp + .4) / kz; u++) {
    const U = ((u % P) + P) % P, q = h2(U, v, 401), x = (u + h2(U, v, 402)) * kz, y = (v + h2(U, v, 403)) * kz, E = eigen[G.W.zon[zelle(x, y)]]; if (E && E.kleinkram) { const e = lw(x, y) < .1 && E.zone || K.F && E.zone && belegt(K, x, y) ? null : waehle(E.kleinkram, h2(U, v, 406)); if (e && y < GH) { const L = []; stelle(K, L, E, e.id, x, y, h2(U, v, 404)); if (K.F) { K.n = 0; auflegenEcht(K, L, 9) } else auflegen(K, L) } continue }
    if (q > (st === 2 ? .2 : .36) || y >= GH || lw(x, y) < .1 || K.F && belegt(K, x, y)) continue;
    SK.kram(g, G.W.zon[zelle(x, y)], Math.round(X(x)), Math.round(Y(y)), h2(U, v, 404), h2(U, v, 405)) } }

function fluesse({ st, g, X, Y, ax, bx, ay, by, eigen }) { const W = G.W, T = eigen[GK.FLUSS]?.boden?.toene, ton = i => T ? `rgb(${T[i]})` : ['#3f8fae', '#5c7f62'][i];      // Töne: Wasser, Ufer
  for (const lage of [0, 1]) for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {   // erst alle Ränder, dann alle Füllungen
    const i = y * GW + um(x), f = W.flu[i], ab = [3, 2, 1, 1][st]; if (f < ab || W.land[i] < 0) continue;
    const d = W.dir[i] & 7; if (d > 3) continue; const m = mitte(x, y), q = mitte(x + DX[d], y + DY[d]), aus = [(m[0] + q[0]) / 2, (m[1] + q[1]) / 2]; let ein = 0;
    const zug = a => { const [b, f0] = lage ? [0, ton(0)] : [1.8, ton(1)]; g.strokeStyle = f0; g.lineWidth = (.5 + f * .4) * [.6, .7, 1, 1.6][st] + b * .8; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(m[0]), Y(m[1]), X(aus[0]), Y(aus[1])); if (W.land[kl(y + DY[d], 0, GH - 1) * GW + um(x + DX[d])] < 0) g.lineTo(X(q[0]), Y(q[1])); g.stroke() };
    for (let r = 0; r < 4; r++) { const Yy = y + DY[r]; if (Yy < 0 || Yy >= GH) continue; const j = Yy * GW + um(x + DX[r]); if (W.flu[j] >= ab && (W.dir[j] & 7) === (r ^ 2) && W.land[j] > 0) { const p = mitte(x + DX[r], Yy); zug([(m[0] + p[0]) / 2, (m[1] + p[1]) / 2]); ein++ } }
    if (!ein) zug(m) } }

function wege({ st, g, X, Y, ax, bx, ay, by }) { if (!st) return; const W = G.W;               // Straßen und Seewege (GK33: alle Ränge)
  for (const see of [0, 1]) for (const lage of see ? [1] : [0, 1]) for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
    const i = y * GW + um(x), wg = see ? W.ort[i] >> 4 : W.weg[i] & 15; if (!wg) continue; const klasse = (W.weg[i] >> 4) & 3;
    if (see ? W.land[i] > 0 : (st === 1 && klasse < 2)) continue;
    const m = mitte(x, y), E = []; for (let r = 0; r < 4; r++) if (wg >> r & 1) { const p = mitte(x + DX[r], y + DY[r]); E.push([(m[0] + p[0]) / 2, (m[1] + p[1]) / 2]) }
    const weg = () => { g.beginPath(); if (E.length === 2) { g.moveTo(X(E[0][0]), Y(E[0][1])); g.quadraticCurveTo(X(m[0]), Y(m[1]), X(E[1][0]), Y(E[1][1])) } else for (const e of E) { g.moveTo(X(m[0]), Y(m[1])); g.lineTo(X(e[0]), Y(e[1])) } g.stroke() };
    if (see) { g.setLineDash(SK.WICHTIG ? [0, 3, 4, 6].map((v, k) => [v, [0, 3, 4, 5][k]])[Math.min(st, 3)] : [1, [0, 3, 4, 5][st]]); g.strokeStyle = SK.WICHTIG ? 'rgba(236,244,236,.85)' : 'rgba(226,240,240,.5)'; g.lineWidth = (SK.WICHTIG ? [0, 1, 1.4, 2] : [0, 1, 1, 1.4])[Math.min(st, 3)]; weg(); g.setLineDash([]) }
    else if (SK.WICHTIG) { const h = klasse > 1, b = (h ? [0, 1.6, 2.4, 3.6] : [0, .8, 1.2, 1.9])[Math.min(st, 3)]; g.strokeStyle = lage ? (h ? '#f6ecd0' : '#e8d3a0') : h ? '#5f3d23' : '#7e5836'; g.lineWidth = lage ? b : b + (h ? 2 : 1.2); if (lage || h || st > 1) weg() }
    else { const b = [0, .8, 1, 2][st] * (klasse > 1 ? 1.35 : 1); if (!lage) { g.strokeStyle = '#a08050'; g.lineWidth = b + [0, .2, .8, 1.4][st]; weg() } else if (st > 1) { g.strokeStyle = '#d8b984'; g.lineWidth = b; weg() } } } }

// Hafen und Nacht der Stadtsymbole (GK30b, aus mit ?gk30b=0). M.nacht = true legt die Lichtbilder über die Orte (zum Ansehen ?gknacht=1; im Spiel leuchten dieselben Bilder seit GK50 aus dem Alphakanal, licht.js): reine Zusatzpunkte, der Rest der Kachel bleibt Punkt für Punkt gleich.
M.nacht = /[?&]gknacht=1\b/.test(root.location?.search || '');
// Wo liegt das Wasser? Nächste Küste in acht Richtungen, dahinter muss offenes Wasser sein. Einmal je Ort, hängt nie von der Stufe ab: [Richtung, Abstand in Erdzellen] oder null
const anleger = (k, x, y) => { const A = G.W.anleger ||= new Map(); let e = A.get(k); if (e === undefined) { e = null; let best = 3; for (let r = 0; r < 8; r++) { const c = Math.cos(r * Math.PI / 4), s = Math.sin(r * Math.PI / 4); for (let d = .1; d < 2.4; d += .1) if (lw(x + c * d, y + s * d) < 0) { const w = d + (s < -.1 ? .3 : 0) + (lw(x + c * (d + .4), y + s * (d + .4)) < 0 ? 0 : .8) + (lw(x + c * (d + .8), y + s * (d + .8)) < 0 ? 0 : .4); if (w < best) { best = w; e = [r, d] } break } } A.set(k, e) } return e };
// Hafen an der Küste, bei Orten dicht am Wasser am Rand des Symbols; dazu nachts die Lichter. e = Größe des Baustils, id = Bild des Orts, S = sein Eintrag in L
function hafenNacht(K, L, T, name, o, k, S, id) { const { st, Z, fassung } = K, bz = [8, 8, 16, 32, 128][Math.min(st, 4)], dazu = (E, i) => { const im = M.nacht && T.nacht && ausschnitt(name, T.nacht + i, 2); if (im) { const q = E.slice(); q[0] += .001; q[1] = im; L.push(q) } }; dazu(S, id);
  const e = st && o[2] > 2 && T.hafen?.[o[1]], a = e && anleger(k, o[3], o[4]); if (!a) return; const w = a[0] * Math.PI / 4, c = Math.cos(w), s = Math.sin(w), B = S[4] / Z, H = S[5] / Z, d = Math.max(a[1] + .12 + .1 * Math.abs(s), 1 / Math.hypot(c / (B * .4), s / (s < 0 ? H * S[7] * .8 : H * (1 - S[7]) * .9))), i = kennungen(e, fassung)[a[0]], im = ausschnitt(name, i, 2); if (!im) return;
  const y = o[4] + s * d, E = [y + .03, im, S[2] + c * d, y, im.width / bz * Z, im.height / bz * Z, ...e.fuss, 5]; L.push(E); dazu(E, i) }

// Orte, Wahrzeichen, Berge: sammeln, gemalt wird zum Schluss von hinten nach vorn. Eintrag: [Tiefe, Bild, x, y, Breite, Höhe, Fuß x, Fuß y, Art, Ton]; Art 1 Berg, 2 Baum, 3 Ort und Ding der Skizze, 4 Biomstempel, 5 Stadtsymbol
function orte(K, L, sperren) { const { st, Z, g, x0, y0, ax, bx, ay, by, X, Y, eigen, fassung } = K, W = G.W, { S, STADT, KERN, MAL, KULTUR } = SK, echt = W.echt, aecker = [];
  const mehr = SK.WICHTIG ? SK.ORTRAND[Math.min(st, 3)] : 0;                                                          // Stadtsymbole ragen weit in die Nachbarkachel: dort eigens danach suchen, sonst wären sie an der Kachelgrenze abgeschnitten
  for (let y = Math.max(0, ay - mehr); y <= Math.min(GH - 1, by + mehr); y++) for (let x = ax - mehr; x <= bx + mehr; x++) {
    const i = y * GW + um(x), k = W.anZelle.get(i), aussen = y < ay || y > by || x < ax || x > bx; if (aussen && k == null) continue;
    if (k != null) { const o = W.orte[k], gr = o[1], ab = SK.ORTAB[st];
      if (echt && gr < ab) { const s = SK.ORTAB.findIndex(v => gr >= v); sperren.push([x + (o[3] - Math.floor(o[3])), o[4], [16, 24, 40, 80][s] / M.mp[s] * Z * SK.ORTMASS[gr], gr]) }      // Platz für Orte, die erst näher erscheinen, bleibt schon hier frei: kein Baum muss beim Zoomen weichen
      if (gr >= ab) { const zo = o[5], stil = zo === 9 || zo === 10 || zo === 8 ? 'sand' : zo >= 1 && zo <= 4 ? 'nord' : 'rot', b = [16, 24, 40, 80][st] * SK.ORTMASS[gr], px = x + (o[3] - Math.floor(o[3])); sperren.push([px, o[4], b, gr]);
      // Stadtsymbol des Baustils (GK30 bis GK32) Punkt für Punkt in Originalgröße, Fuß = Stadtmitte; auf dem ganzen Globus eigene, vereinfachte Bilder
      const name = KULTUR[o[6]]?.[3], T = GK.orte[name], e = T && (!st && T.globus?.[gr] || T.groessen?.[gr]), ids = !e ? [] : typeof e === 'string' ? [e] : kennungen(e, fassung), eid = ids[Math.floor(h2(um(x), y, 207) * ids.length)], eig = ids.length ? ausschnitt(name, eid, 2) : null;
      if (eig) { const bz = [8, 8, 16, 32, 128][Math.min(st, 4)], w = e.breite ? st ? eig.width / bz * Z : eig.width : b * 1.2; L.push([o[4] + .02, eig, px, o[4], w, w * eig.height / eig.width, ...(e.fuss || [.5, .62]), 5]); if (GK.schalter('30b')) hafenNacht(K, L, T, name, o, k, L[L.length - 1], eid) }
      else { const sb = gr > 2 && (st > 1 && gr > 5 ? STADT : KERN)[o[6]]; L.push([o[4] + .02, sb || S.ort[stil + gr], px, o[4], sb ? b * 1.2 : b, sb ? b * 1.2 * sb.height / sb.width : b * 130 / 170, .5, .62, 3]) }
      if (!SK.WICHTIG && st === 1 && gr >= 4 && [5, 6, 7, 8, 10].includes(zo)) { const mal = g => SK.felder(g, X(px), Y(o[4]), b, gr, um(x), y, (u, v) => lw(x0 + u / Z, y0 + v / Z) > .25); if (echt) aecker.push(mal); else mal(g) } } }
    if ((st > 1 || echt) && k == null) {                   // auf den fernen Stufen nur die Sperrfläche des Wahrzeichens
      const w = h2(um(x), y, 201), nur = st < 2; if (nur && W.land[i] > 0 && W.weg[i] & 15) { if (W.nah[i] ? !SK.WICHTIG && w < .7 : w < .17 || w > .9) sperren.push([x + .5, y + .5, (.9 + Math.max(1.1, ...(eigen[W.zon[i]]?.wahrzeichen || []).map(q => jeFassung(eigen[W.zon[i]].stempel.find(s => s.id === q.id).breite, 'nah') * .8))) * Z, 0]) } else {      // Straßenzellen: großzügig gesperrt statt teuer nachgerechnet
      const zo = W.zon[i], E = eigen[W.land[i] < 0 ? 0 : zo], still = echt && !(E && E.wahrzeichen) && (W.land[i] < 0 ? W.bio[i] !== 1 || w >= .07 : W.nah[i] ? SK.WICHTIG : w >= .17 && w <= .9), m = still ? null : mitte(x, y); let e = null, gr = .8, nah = false, lm = 0, feld = false;
      if (still) ; else if (W.land[i] > 0) { for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (W.anZelle.has(kl(y + dy, 0, GH - 1) * GW + um(x + dx))) nah = true; lm = lw(m[0], m[1]); if (echt && G.teichBei(Math.floor(m[0] * GK.ZF), Math.floor(m[1] * GK.ZF))) lm = 0; feld = !SK.WICHTIG && nah && w < .7 && [5, 6, 7, 8, 10].includes(zo) }
      if (still) ; else if (E && E.wahrzeichen && !feld) { const n55 = nur ? undefined : streu.mal(W.land[i] < 0 ? 0 : zo, E, i), q = nah || (W.land[i] < 0 ? lw(m[0], m[1]) > -.35 : lm < .3) ? null : n55 === undefined ? waehle(E.wahrzeichen, w) : n55; if (q && (nur || n55 && q.ab > st)) sperren.push([m[0], m[1], jeFassung(E.stempel.find(s => s.id === q.id).breite, 'nah') * Z * .8, 0]); else if (q) { const b = stelle(K, L, E, q.id, m[0], m[1], h2(um(x), y, 202)); if (b) sperren.push([m[0], m[1], b * .8, 0]) } }
      else if (W.land[i] < 0) { if (W.bio[i] === 1 && w < .07 && lw(m[0], m[1]) < -.35) { e = S.wrack; gr = .75 } }
      else { const P = feld ? (zo === 8 ? MAL[8] : MAL.feld) : !nah && w < .17 ? (h2(um(x), y, 203) < .4 ? MAL.alle : MAL[zo]) : null;
        if (P && P.length && lm > .3 && W.H[i] < 80) { e = P[Math.floor(h2(um(x), y, 202) * P.length)]; gr = nah ? .95 : SK.WICHTIG ? .85 : 1.25 } else if (!nah && lm > .06 && lm < .3 && w > .9) { e = MAL.kueste[w > .95 ? 0 : 1]; gr = w > .95 ? .62 : .5 } }
      if (e && e.klein) { const N = { ruine: 4, muehle: 2, mine: 2, leuchtturm: 1 }[e.klein], nr = Math.floor(h2(um(x), y, 208) * N), im = ausschnitt('kleinbauten', e.klein + (st > 2 ? '-n' : '-m') + (N > 1 ? '-' + nr : ''), 2), f = Z / (st > 2 ? 32 : 16);      // eigene Kleinbauten statt der Bodenplatten der Skizze
        if (im) { if (!nur) L.push([m[1], im, m[0], m[1], im.width * f, im.height * f, .5, .74, 5]); sperren.push([m[0], m[1], Z * .8, 0]) } }
      else if (e) { const b = Z * gr * (e.breit ? kl(e.breit / 190, .45, 1.1) : 1); if (!nur) L.push([m[1], e, m[0], m[1], b, b * e.height / e.width, .5, .72, 3]); sperren.push([m[0], m[1], b * .8, 0]) } }
    }
    if (aussen) continue;
    const H = W.H[i], b0 = W.bio[i], hoch = H > 84 || b0 === 8;
    if (W.land[i] > 0 && b0 !== 12 && (hoch || W.zon[i] === 14)) {
      const r = h2(um(x), y, 71); if (r < (hoch ? kl((H - 100) / 160, 0, .42) : 0)) { const zo = W.zon[i], kalt = b0 === 9 || b0 === 7 || H > 170, art = !hoch ? 'huegel' : kalt ? 'schnee' : zo === 9 || zo === 10 || b0 === 3 ? 'braun' : 'fels';
        const m = mitte(x, y); if (echt && lw(m[0], m[1]) < .08) continue; const B = eigen[14], b = Z * (1.5 + kl((H - 100) / 90, 0, 1.2) + h2(um(x), y, 72) * .6); if (B && B.stempel?.some(q => q.id === 'berg-' + art)) stelle(K, L, B, 'berg-' + art, m[0], m[1], h2(um(x), y, 73)); else L.push([m[1], S.berg[art][Math.floor(h2(um(x), y, 73) * 5)], m[0], m[1], b, b * 176 / 224, .5, .82, 1]) } }
  }
  if (aecker.length) { const [, c] = leinwand(KACHEL, KACHEL), D = new Uint8ClampedArray(K.P.buffer); c.putImageData(new ImageData(D, KACHEL, KACHEL), 0, 0); for (const mal of aecker) mal(c); D.set(c.getImageData(0, 0, KACHEL, KACHEL).data) } }

// GK33: Brücken, Haltepunkte, Meilensteine, Mühlen und Galgenhumor am Weg (wege.js), Punkt für Punkt in Originalgröße; Brücken liegen unter allem, was davor steht
const amWeg = (K, L, sperren) => GK.wege?.umland(K, (im, x, y, fuss, e) => L.push([e.quer ? y - .3 : y, im, x, y, im.width, im.height, .5, fuss, 5]), null, sperren);

function baeume(K, L, sperren) { const { st, eigen, RL } = K, W = G.W, { S, BAUM } = SK, TON = relief.TON;
  const baum = (x, y, i, b, s0, z1, z2, z3) => {
    const s = s0 * (1.5 + z1 * .5) * (b === 16 ? 1.15 : 1), zo = W.zonLand[i], B = st > 1 && b !== 9 && BAUM[zo], ton = TON[RL.ton(x, y)];
    if (B && B.length) { const e = B[Math.floor(z2 * B.length)], f = s0 / 27 * (.95 + z1 * .35) * (z3 > .985 ? 1.6 : 1); L.push([y, e, x, y, e.breit * f, e.breit * f * e.height / e.width, .5, .96, 2, ton]) }
    else L.push([y, S.baum[SK.baumArt(b, zo)][Math.floor(z2 * 4)], x, y, s, s * 34 / 28, .5, .9, 2, ton]) };
  if (W.echt) streu.wald(K, sperren, (x, y, i, b, s0, z1, z2) => baum(x, y, i, b, s0, z1, z2, z2 * 97 % 1)); else streu.skizze(K, sperren, (U, v, x, y, i, b, s0) => baum(x, y, i, b, s0, h2(U, v, 84), h2(U, v, 86), h2(U, v, 87)));
  for (const z of [...M.zonen(st, K.kx, K.ky)].sort((a, b) => a - b)) { const b = eigen[z]; if (!b) continue;
    for (const e of b.streuung || []) streu.punkte(K, z, e, sperren, (x, y, r) => stelle(K, L, b, e.id, x, y, r));
    for (const e of b.saum || []) { const s = b.stempel.find(q => q.id === e.id); streu.punkte(K, z, { id: e.id, abstand: GK.FASSUNGEN.map(f => jeFassung(s.breite, f) * 1.3), dichte: e.dichte ?? .6, meide: ['ort', 'weg', 'fluss'], zu: GK.BIOME.find(q => q.name === e.zu).zone, tiefe: e.tiefe }, sperren, (x, y, r) => stelle(K, L, b, e.id, x, y, r)) } } }

function auflegen({ st, g, X, Y }, L) { L.sort((a, b) => a[0] - b[0]); g.imageSmoothingEnabled = false;
  for (const [, im, x, y, w, h, ox, oy, art, ton] of L) {
    const br = (y / GH - .5) * Math.PI, q = st < 2 && !(st && art === 5) ? Math.min(3.5, Math.pow(1 / Math.max(.2, Math.cos(br)), st ? .4 : 1)) : 1, m = klar(im, w * q, h, art !== 1 && art < 4 && !(art === 2 && h < 9), ton);
    if (art === 2 && st > 1) { g.fillStyle = 'rgba(40,44,24,.38)'; g.fillRect(Math.round(X(x) - m.width * .3), Math.round(Y(y)) - 1, Math.round(m.width * .8), st > 2 ? 2 : 1) }
    g.drawImage(m, Math.round(X(x) - m.width * ox), Math.round(Y(y) - m.height * oy)) } }

function farben({ g }) { const im = g.getImageData(0, 0, KACHEL, KACHEL), D = im.data, T = M.LUT;      // zum Schluss alles auf die feste Tafel
  for (let i = 0; i < D.length; i += 4) { const m = (D[i] * 3 + D[i + 1] * 6 + D[i + 2]) / 10; for (let k = 0; k < 3; k++) D[i + k] = m + (D[i + k] - m) * 1.18 + 3; const c = T[(D[i] >> 3) << 10 | (D[i + 1] >> 3) << 5 | D[i + 2] >> 3]; D[i] = c >> 16 & 255; D[i + 1] = c >> 8 & 255; D[i + 2] = c & 255; D[i + 3] = c >> 24 ? 128 : 255 }
  return im }
})(typeof self !== 'undefined' ? self : globalThis);
