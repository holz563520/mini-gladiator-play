// WAS DIE DATEI TUT: Biom „Savanne“ der Globuskarte (Zone 10, Schritt GK16, aus mit ?gk16=0): Goldgras mit roter Erde, Brandstreifen, Wildwechseln und Galeriewald, dazu Schirmakazien, Baobabs, Granitkuppen, Buschsaum, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/savanne.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/savanne.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK16.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), { MP, h2 } = GK, N = 240, S = 8, B = N / S + 1;
// ── Bodenmuster ── Es liegt unter Straßen, Flüssen und Orten und kostet keinen Stempel. Rein aus Lage und Seed, gerechnet je Kachel auf einem groben Netz (alle 8 Punkte), dazwischen gemittelt (wie in biome/wueste.js).
// WO = Rauschen von „klumpen“ in streu.js: hoch = Hain, dort grünt das Gras · ER = rote Erde · BR = Brandstreifen: schwarze Kante, dahinter frisches Grün · PF = Wildwechsel · FL = Nähe zum Fluss: Galeriewald, in der Nähe höchstens rund 15 Punkte je Ufer
const KO = new Float32Array(65536); for (let i = 0; i < 65536; i++) KO[i] = h2(i & 255, i >> 8, 211);
const rausch = (x, y, P, s) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const A = ((a % P) + P) % P, C = (A + 1) % P, o = h2(A, b, s), q = h2(A, b + 1, s), l = o + (h2(C, b, s) - o) * u; return l + (q + (h2(C, b + 1, s) - q) * u - l) * v };
// Kronendach des Galeriewalds: runde Kronen, versetzt, hell links oben, dunkel rechts unten (12 × 8 Punkte, läuft überall nahtlos weiter)
const KRONE = ['8999888aa988', '8aa99889aa98', '9aaa98899998', '899998889988', '888889998888', 'a9888aa99889', 'a9988aaa9988', '99888999988a'].flatMap(z => [...z].map(c => c === 'a' ? 10 : +c));
const netz = () => new Float32Array(B * B), WO = netz(), ER = netz(), BR = netz(), GA = netz(), PF = netz(), FL = netz(), DA = new Uint8Array(B * B), FERTIG = new Uint8Array(B * B), TON = new Uint8Array(N * N); let aS = -1, aX = 0, aY = 0;
const punkt = (i, st) => { DA[i] = 1; const Z = MP[st], X = aX * N + i % B * S, Y = aY * N + (i / B | 0) * S, x = X / Z, y = Y / Z, G = GK.gelaende;
  WO[i] = G.rau(x, y, 2, 13) * .6 + G.rau(x, y, 4, 14) * .4; ER[i] = G.rau(x, y, 1, 221) * .45 + rausch(X / 30, Y / 20, 20 * Z, 222) * .55;
  BR[i] = rausch(x / 3, y / 3, 200, 223) + (rausch(X / 24, Y / 24, 25 * Z, 226) - .5) * .12; GA[i] = rausch(x / 4 + .5, y / 4, 150, 224); PF[i] = rausch(X / 60, Y / 40, 10 * Z, 225);
  let l = 0; if (st > 1 && G.W.echt) { const L = G.fluesse(Math.floor(x), Math.floor(y)); if (L.length) { const r = Math.min(.13, 9 / Z); l = G.nahe(L, x, y, r) ? 1 : G.nahe(L, x, y, r * 1.9) ? .5 : 0 } } FL[i] = l };
const block = (a, b, st) => { const i = b * B + a, i1 = i + 1, i2 = i + B, i3 = i2 + 1; FERTIG[i] = 1; if (!DA[i]) punkt(i, st); if (!DA[i1]) punkt(i1, st); if (!DA[i2]) punkt(i2, st); if (!DA[i3]) punkt(i3, st);
  for (let q = 0; q < S; q++) { const v = q / S, y = b * S + q, ky = (aY * N + y & 255) << 8, l = F => F[i] + (F[i2] - F[i]) * v, d = F => (F[i1] + (F[i3] - F[i1]) * v - l(F)) / S; let w = l(WO), e = l(ER), r = l(BR), g = l(GA), p = l(PF), fl = l(FL); const dw = d(WO), de = d(ER), dr = d(BR), dg = d(GA), dp = d(PF), df = d(FL);
    for (let k = 0, o = y * N + a * S, kx = aX * N + a * S; k < S; k++, o++, kx++) { const X = kx & 255; TON[o] = ton(KO[ky + X], KO[((ky >> 9) << 8) + X], X + (ky >> 8), KRONE[(ky >> 8) % 8 * 12 + (kx % 12 + 12) % 12], w, e, r, g, p, fl); w += dw; e += de; r += dr; g += dg; p += dp; fl += df } } };
const muster = (X, Y, st) => { let x = X - aX * N, y = Y - aY * N; if (st !== aS || x < 0 || y < 0 || x >= N || y >= N) { aS = st; aX = Math.floor(X / N); aY = Math.floor(Y / N); x = X - aX * N; y = Y - aY * N; DA.fill(0); FERTIG.fill(0) }
  const a = x >> 3, b = y >> 3; if (!FERTIG[b * B + a]) block(a, b, st); return TON[y * N + x] };
// ko = Korn je Punkt, halm = Korn je zwei Punkte übereinander (stehende Halme), xy = Diagonale für den Raster
const ton = (ko, halm, xy, krone, w, e, r, g, p, fl) => { const k = (ko - .5) * .07;
  if (fl > .2 && fl + k * 4 > .34) return ko > .93 ? 9 : krone;                                                   // Galeriewald
  if (g > .6) { const q = r + k * .3 - .5; if (q > 0 && q < .022) return ko > .75 ? 12 : 11; if (q >= .022 && q < .07) return halm > .72 ? 14 : halm < .2 ? 7 : 13 }      // Brandkante, dahinter frisches Grün
  if (p > .485 && p < .505 && xy % 5 < 3) return 1;                                                                          // Wildwechsel, gestrichelt
  if (e + k > .6) return e + k > .68 ? ko > .9 ? 2 : ko < .1 ? 0 : 1 : ko > .5 ? 2 : 1;                                       // rote Erde
  if (w + k > .56) return halm > .92 ? 5 : halm < .16 ? 7 : 6;                                                                // Hain: olivgrünes Gras
  return halm > (e + k < .36 ? .72 : .93) ? 5 : halm < .06 ? 3 : 4 };
GK.biom({ zone: 10, name: 'savanne', bild: true,
  // Töne: 0 bis 2 rote Erde · 3 bis 5 Goldgras · 6 und 7 Gras im Hain · 8 bis 10 Galeriewald · 11 und 12 Asche · 13 und 14 frisches Grün
  boden: { toene: ['#8c4a32', '#9c6442', '#ac7a50', '#94763a', '#b3934a', '#c6a858', '#96904a', '#7e7c3e', '#2f4a2c', '#3b5517', '#536f26', '#3e3934', '#5c5650', '#6f8c39', '#8fab50'].map(f), muster },
  stempel: [
    { id: 'akazie', fern: 'akazie-f', mittel: 'akazie-m', nah: 'akazie-n', massstab: 'akazie-g', varianten: 14, breite: [0.75, 0.625, 0.5, 0.14063], fuss: [.5, 0.5] },
    { id: 'hain', fern: 'hain-f', mittel: 'hain-m', nah: 'hain-n', massstab: 'hain-g', varianten: 10, breite: [1.5, 1, 0.75, 0.21875], fuss: [.5, 0.5] },
    { id: 'baobab', fern: 'baobab-f', mittel: 'baobab-m', nah: 'baobab-n', massstab: 'baobab-g', varianten: 8, breite: [0.5, 0.75, 0.4375, 0.14063], fuss: [.5, 0.5] },
    { id: 'kuppe', fern: 'kuppe-f', mittel: 'kuppe-m', nah: 'kuppe-n', massstab: 'kuppe-g', varianten: 8, breite: [1.25, 1, 0.9375, 0.26563], fuss: [.5, 0.667] },
    { id: 'busch', fern: 'busch-f', mittel: 'busch-m', nah: 'busch-n', massstab: 'busch-g', varianten: 10, breite: [1, 0.625, 0.5, 0.15625], fuss: [.5, 0.5] },
    { id: 'termitenstadt', mittel: 'termitenstadt-m', nah: 'termitenstadt-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.765] },
    { id: 'wasserloch', mittel: 'wasserloch-m', nah: 'wasserloch-n', varianten: 3, breite: [1.375, 1.375, 1.375, 1.375], fuss: [.5, 0.6] },
    { id: 'riesenbaobab', mittel: 'riesenbaobab-m', nah: 'riesenbaobab-n', varianten: 2, breite: [1.125, 1.125, 1.1875, 1.1875], fuss: [.5, 0.816] },
    { id: 'tafel', mittel: 'tafel-m', nah: 'tafel-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.625] },
    { id: 'hochsitz', mittel: 'hochsitz-m', nah: 'hochsitz-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.778] },
    { id: 'gerippe', mittel: 'gerippe-m', nah: 'gerippe-n', varianten: 3, breite: [1.25, 1.25, 1.3125, 1.3125], fuss: [.5, 0.571] },
    { id: 'brandstelle', mittel: 'brandstelle-m', nah: 'brandstelle-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.667] },
    { id: 'thron', mittel: 'thron-m', nah: 'thron-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.714] },
    { id: 'kral', mittel: 'kral-m', nah: 'kral-n', varianten: 3, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.444] },
    { id: 'termitenofen', mittel: 'termitenofen-m', nah: 'termitenofen-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.619] },
    { id: 'schattenbaum', mittel: 'schattenbaum-m', nah: 'schattenbaum-n', varianten: 3, breite: [1.125, 1.125, 1.1875, 1.1875], fuss: [.5, 0.545] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.556] },
    { id: 'bueschel', nah: 'bueschel-n', massstab: 'bueschel-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] },
    { id: 'hochgras', nah: 'hochgras-n', massstab: 'hochgras-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'huegelchen', nah: 'huegelchen-n', massstab: 'huegelchen-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'stein', nah: 'stein-n', massstab: 'stein-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'riss', nah: 'riss-n', massstab: 'riss-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] },
    { id: 'faehrte', nah: 'faehrte-n', massstab: 'faehrte-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'dorn', nah: 'dorn-n', massstab: 'dorn-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'aloe', nah: 'aloe-n', massstab: 'aloe-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'horn', nah: 'horn-n', massstab: 'horn-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] },
    { id: 'knochen', nah: 'knochen-n', massstab: 'knochen-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'kalebasse', nah: 'kalebasse-n', massstab: 'kalebasse-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'speer', nah: 'speer-n', massstab: 'speer-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'sandale', nah: 'sandale-n', massstab: 'sandale-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'asche', nah: 'asche-n', massstab: 'asche-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'feder', nah: 'feder-n', massstab: 'feder-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] }
  ],
  // Abstände je Fassung halbiert, geviertelt oder gleich: nur so ergänzt jede nähere Stufe Stempel, ohne einen zu verschieben
  streuung: [
    { id: 'hain', abstand: [1.6, .8, .8, .4], dichte: .4, klumpen: .95, meide: ['ort', 'weg', 'fluss'] },
    { id: 'akazie', abstand: [1.6, .8, .4, .2], dichte: .36, klumpen: .6, meide: ['ort', 'weg', 'fluss'] },
    { id: 'baobab', abstand: [2.4, 2.4, 1.2, .6], dichte: .26, meide: ['ort', 'weg', 'fluss'] },
    { id: 'kuppe', abstand: [3.2, 3.2, 3.2, .8], dichte: .34, meide: ['ort', 'weg', 'fluss'] }],
  saum: [{ zu: 'regenwald', id: 'busch', tiefe: 1.2, dichte: .65 }],
  kueste: 'sand',
  wahrzeichen: ['termitenstadt', 'wasserloch', 'riesenbaobab', 'tafel', 'hochsitz', 'gerippe', 'brandstelle', 'thron', 'kral', 'termitenofen', 'schattenbaum', 'bude'].map(id => ({ id, dichte: .0095 })),
  kleinkram: [['bueschel', .07], ['hochgras', .06], ['dorn', .025], ['huegelchen', .025], ['stein', .015], ['riss', .012], ['faehrte', .012], ['aloe', .01], ['asche', .005], ['knochen', .005], ['horn', .004], ['schaedel', .003], ['kalebasse', .004], ['speer', .003], ['sandale', .003], ['feder', .004]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Tall Grass, Short Visits', 'Do Not Feed. You Are the Food.', 'Waterhole. Mind the Regulars.', 'Lookout Post. Looked Away Once.', 'Termite City: No Vacancies', 'Buffet Opens at Dusk. Bring You.', 'Controlled Burn. Formerly.', 'Shade: 3 Coins an Hour', 'Throne Vacant. Ask Why.', 'Lost Guide. Slightly Used.'] });
})();
