// WAS DIE DATEI TUT: Biom „Wüste“ der Globuskarte (Zone 9, Schritt GK15, aus mit ?gk15=0): Dünenboden, Sicheldünen, Tafelberge, Oasen, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/wueste.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/wueste.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK15.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), { MP, h2 } = GK, N = 240, S = 8, B = N / S + 1;
// ── Dünenkämme als Bodenmuster ── Sie liegen damit unter Straßen, Flüssen und Orten und kosten keinen Stempel.
// Eine Sägezahnwelle: heller Hang, 1 Punkt Kamm, dunkle Leeseite. Die Welle p ist verschachtelt (p der näheren Stufe = 2 · p + kleine neue Unruhe): Jeder Kamm bleibt beim Zoomen stehen, dazwischen kommen neue.
// Gerechnet wird je Kachel auf einem groben Netz (alle 8 Punkte), dazwischen gemittelt. Läuft bei x = 0 ohne Naht um die Welt.
const LANG = 15, SCHIEF = .4, WELLE = 32, KO = new Float32Array(65536); for (let i = 0; i < 65536; i++) KO[i] = h2(i & 255, i >> 8, 157);
const rausch = (x, y, P, s) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const A = ((a % P) + P) % P, C = (A + 1) % P, o = h2(A, b, s), q = h2(A, b + 1, s), l = o + (h2(C, b, s) - o) * u; return l + (q + (h2(C, b + 1, s) - q) * u - l) * v };
// Netzpunkte und Blöcke (8 × 8 Punkte) entstehen erst, wenn der Maler sie braucht: Eine Kachel mit wenig Wüste kostet auch wenig.
const PH = new Float32Array(B * B), WO = new Float32Array(B * B), ST = new Float32Array(B * B), SA = new Float32Array(B * B), TA = new Float32Array(B * B), DA = new Uint8Array(B * B), FERTIG = new Uint8Array(B * B), TON = new Uint8Array(N * N); let aS = -1, aX = 0, aY = 0;
const punkt = (i, st) => { DA[i] = 1; const Z = MP[st], X = aX * N + i % B * S, Y = aY * N + (i / B | 0) * S, x = X / Z, y = Y / Z, G = GK.gelaende; let p = (X * SCHIEF + Y) / LANG;
  WO[i] = G.rau(x, y, 2, 13) * .6 + G.rau(x, y, 4, 14) * .4;                // dasselbe Rauschen wie „klumpen“ in streu.js: Sicheldünen stehen dort, wo auch der Boden Kämme hat
  for (let k = 0; k <= st; k++) { const m = 1 << st - k; p += m * .9 * rausch(X / m / WELLE, Y / m / WELLE, 600 * MP[k] / WELLE, 160 + k) } PH[i] = p; ST[i] = rausch(X / 30, Y / 20, 20 * Z, 171);
  SA[i] = rausch(X / 60, Y / 40, 10 * Z, 172); TA[i] = st < 4 ? G.spline(G.W.H, x, y) : 99 };
const block = (a, b, st) => { const i = b * B + a, i1 = i + 1, i2 = i + B, i3 = i2 + 1; FERTIG[i] = 1; if (!DA[i]) punkt(i, st); if (!DA[i1]) punkt(i1, st); if (!DA[i2]) punkt(i2, st); if (!DA[i3]) punkt(i3, st);
  for (let q = 0; q < S; q++) { const v = q / S, y = b * S + q, ky = (aY * N + y & 255) << 8, l = F => F[i] + (F[i2] - F[i]) * v, d = F => (F[i1] + (F[i3] - F[i1]) * v - l(F)) / S; let w = l(WO), p = l(PH), s = l(ST), sa = l(SA), t = l(TA); const dw = d(WO), dp = d(PH), ds = d(ST), dsa = d(SA), dt = d(TA);
    for (let e = 0, o = y * N + a * S, kx = aX * N + a * S; e < S; e++, o++, kx++) { const ko = KO[ky + (kx & 255)];
      TON[o] = (t + (ko - .5) * 12 < 18 ? 11 : 0) + ton(ko, w + (ko - .5) * .05, p, s, sa);            // Der Maler färbt Tiefland grünlicher (Wiesen): Sand bekommt dort die Töne 11 bis 21, die das ausgleichen
      w += dw; p += dp; s += ds; sa += dsa; t += dt } } };
const muster = (X, Y, st) => { let x = X - aX * N, y = Y - aY * N; if (st !== aS || x < 0 || y < 0 || x >= N || y >= N) { aS = st; aX = Math.floor(X / N); aY = Math.floor(Y / N); x = X - aX * N; y = Y - aY * N; DA.fill(0); FERTIG.fill(0) }
  const a = x >> 3, b = y >> 3; if (!FERTIG[b * B + a]) block(a, b, st); return TON[y * N + x] };
const ton = (ko, wo, p, st, sa) => {
  if (wo > .4) { const n = Math.floor(p), s = p - n, stark = st + (wo - .5) * 1.1 + (n & 1 ? -.1 : .06);      // jeder zweite Kamm ist schon auf der gröberen Stufe da und darum kräftiger
    if (stark > .44) { const g = stark > .7 ? 1 : (stark - .44) * 3.8; if (s < .07 * g + .02) return g > .5 ? 0 : 1; if (s < .22 * g) return ko > .45 ? 1 : 2; if (s > .93) return g > .75 ? 6 : 5; if (s > .72) return ko > .4 ? 5 : 4; if (s > .5) return 4 } return ko > .95 ? 2 : ko < .04 ? 4 : 3 }
  if (sa > .74 && wo < .37) return ko > .86 ? 9 : 10;                                                       // Salzkruste
  if (wo < .34) return ko > .965 ? 8 : ko > .84 ? 2 : ko < .05 ? 5 : 3;                                                      // Kieselfeld
  return ko > .92 ? 2 : ko < .05 ? 4 : 3 };
const SAND = ['#a58251', '#c79f5e', '#caa76b', '#d2b37c', '#d9b77a', '#e4c782', '#e8d3a0', '#f6ecd0', '#8e6c42', '#c8bc99', '#e9ddbd'].map(f);
GK.biom({ zone: 9, name: 'wueste', bild: true,
  // Töne: 0 bis 2 Leeseite · 3 und 4 Sand · 5 bis 7 Hang und Kamm · 8 Kiesel · 9 und 10 Salz · ab 11 dasselbe fürs Tiefland
  boden: { toene: [...SAND, ...SAND.map(([r, g, b]) => [r * 1.09, g * 1.01, b * 1.08])], muster },
  stempel: [
    { id: 'duene', fern: 'duene-f', mittel: 'duene-m', nah: 'duene-n', massstab: 'duene-g', varianten: 12, breite: [1, 0.625, 0.625, 0.15625], fuss: [.5, 0.5] },
    { id: 'feld', fern: 'feld-f', mittel: 'feld-m', nah: 'feld-n', massstab: 'feld-g', varianten: 6, breite: [1.75, 1.25, 1.25, 0.32813], fuss: [.5, 0.5] },
    { id: 'tafelberg', fern: 'tafelberg-f', mittel: 'tafelberg-m', nah: 'tafelberg-n', massstab: 'tafelberg-g', varianten: 8, breite: [1.25, 1.125, 1, 0.28125], fuss: [.5, 0.667] },
    { id: 'oase', fern: 'oase-f', mittel: 'oase-m', nah: 'oase-n', massstab: 'oase-g', varianten: 6, breite: [0.75, 1, 1.1875, 0.3125], fuss: [.5, 0.5] },
    { id: 'strauch', fern: 'strauch-f', mittel: 'strauch-m', nah: 'strauch-n', massstab: 'strauch-g', varianten: 14, breite: [0.5, 0.375, 0.375, 0.10938], fuss: [.5, 0.875] },
    { id: 'zunge', fern: 'zunge-f', mittel: 'zunge-m', nah: 'zunge-n', massstab: 'zunge-g', varianten: 8, breite: [1.5, 1, 1, 0.26563], fuss: [.5, 0.5] },
    { id: 'pyramide', mittel: 'pyramide-m', nah: 'pyramide-n', varianten: 2, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.667] },
    { id: 'karawane', mittel: 'karawane-m', nah: 'karawane-n', varianten: 3, breite: [1.375, 1.375, 1.375, 1.375], fuss: [.5, 0.619] },
    { id: 'fatamorgana', mittel: 'fatamorgana-m', nah: 'fatamorgana-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.5] },
    { id: 'koloss', mittel: 'koloss-m', nah: 'koloss-n', varianten: 2, breite: [1, 1, 1.0625, 1.0625], fuss: [.5, 0.692] },
    { id: 'trockenbrunnen', mittel: 'trockenbrunnen-m', nah: 'trockenbrunnen-n', varianten: 2, breite: [0.875, 0.875, 0.9375, 0.9375], fuss: [.5, 0.7] },
    { id: 'strandbad', mittel: 'strandbad-m', nah: 'strandbad-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.692] },
    { id: 'grabfeld', mittel: 'grabfeld-m', nah: 'grabfeld-n', varianten: 3, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.6] },
    { id: 'windturm', mittel: 'windturm-m', nah: 'windturm-n', varianten: 3, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.733] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.556] },
    { id: 'rippe', nah: 'rippe-n', massstab: 'rippe-g', varianten: 3, breite: [0.25, 0.25, 0.25, 0.0625], fuss: [.5, 0.5] },
    { id: 'stein', nah: 'stein-n', massstab: 'stein-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'kiesel', nah: 'kiesel-n', massstab: 'kiesel-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'rippenbogen', nah: 'rippenbogen-n', massstab: 'rippenbogen-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'knochen', nah: 'knochen-n', massstab: 'knochen-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'gras', nah: 'gras-n', massstab: 'gras-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'distel', nah: 'distel-n', massstab: 'distel-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'krug', nah: 'krug-n', massstab: 'krug-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] },
    { id: 'radrest', nah: 'radrest-n', massstab: 'radrest-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] },
    { id: 'sandale', nah: 'sandale-n', massstab: 'sandale-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'salz', nah: 'salz-n', massstab: 'salz-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'pfahl', nah: 'pfahl-n', massstab: 'pfahl-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'stofffetzen', nah: 'stofffetzen-n', massstab: 'stofffetzen-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'grabholz', nah: 'grabholz-n', massstab: 'grabholz-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] }
  ],
  // Abstände je Fassung halbiert, geviertelt oder gleich: nur so ergänzt jede nähere Stufe Stempel, ohne einen zu verschieben
  streuung: [
    { id: 'feld', abstand: [4.8, 2.4, 2.4, .6], dichte: .3, klumpen: 1, meide: ['ort', 'weg', 'fluss'] },
    { id: 'duene', abstand: [2.4, 1.2, 1.2, .3], dichte: .42, klumpen: .9, meide: ['ort', 'weg', 'fluss'] },
    { id: 'tafelberg', abstand: [3.6, 3.6, 3.6, .9], dichte: .3, meide: ['ort', 'weg', 'fluss'] },
    { id: 'oase', abstand: [4.4, 4.4, 4.4, 1.1], dichte: .24, meide: ['ort', 'weg', 'fluss'] },
    { id: 'strauch', abstand: [2.4, 1.2, .6, .15], dichte: .2, meide: ['ort', 'weg', 'fluss'] }],
  saum: ['steppe', 'savanne'].map(zu => ({ zu, id: 'zunge', tiefe: 1, dichte: .6 })),
  kueste: 'sand',
  wahrzeichen: ['pyramide', 'karawane', 'fatamorgana', 'koloss', 'trockenbrunnen', 'strandbad', 'grabfeld', 'windturm', 'bude'].map(id => ({ id, dichte: .011 })),
  kleinkram: [['rippe', .02], ['kiesel', .025], ['stein', .025], ['gras', .045], ['distel', .015], ['salz', .005], ['knochen', .004], ['schaedel', .002], ['rippenbogen', .003], ['krug', .006], ['radrest', .002], ['pfahl', .005], ['sandale', .004], ['stofffetzen', .004], ['grabholz', .004]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Free Sand', 'Water: Rumoured', 'Shortcut (Final)', 'Beach: 400 Miles of It', 'Lifeguard Off Duty Forever', 'Pyramid for Sale. Tenant Stays.', 'Mirage Closed for Repairs', 'Last Well Was the Last Well', 'Caravan Parking. Long Stay.', 'Mind the Dune. It Moved.'] });
})();
