// WAS DIE DATEI TUT: Biom „Schnee“ der Globuskarte (Zone 2, Schritt GK21, aus mit ?gk21=0): Schneeboden mit Windgangeln und blauen Schattenzügen, Tannengruppen, Schneewehen, Säume, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/schnee.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/schnee.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“, Bodenrechnung nach dem Muster von biome/wueste.js. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK21.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), { MP, h2 } = GK, N = 240, S = 8, B = N / S + 1;
// ── Windgangeln und Schattenzüge als Bodenmuster ── Sie liegen damit unter Straßen, Flüssen und Orten und kosten keinen Stempel.
// Gangeln: flache Sägezahnwelle, weißer Kamm, blaue Leeseite, vom Wind in kurze Stücke zerrissen. Züge: breite blaue Senken quer durchs Land, auf jeder Stufe zu sehen, damit Schnee nie einfarbig ist.
// Die Welle p ist verschachtelt (p der näheren Stufe = 2 · p + kleine neue Unruhe): Jeder Kamm bleibt beim Zoomen stehen. Gerechnet auf einem groben Netz (alle 8 Punkte), ohne Naht bei x = 0.
const LANG = 13, SCHIEF = .3, WELLE = 40, KO = new Float32Array(65536); for (let i = 0; i < 65536; i++) KO[i] = h2(i & 255, i >> 8, 211);
const rausch = (x, y, P, s) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const A = ((a % P) + P) % P, C = (A + 1) % P, o = h2(A, b, s), q = h2(A, b + 1, s), l = o + (h2(C, b, s) - o) * u; return l + (q + (h2(C, b + 1, s) - q) * u - l) * v };
const PH = new Float32Array(B * B), ST = new Float32Array(B * B), ZU = new Float32Array(B * B), TA = new Float32Array(B * B), DA = new Uint8Array(B * B), FERTIG = new Uint8Array(B * B), TON = new Uint8Array(N * N); let aS = -1, aX = 0, aY = 0;
const punkt = (i, st) => { DA[i] = 1; const Z = MP[st], X = aX * N + i % B * S, Y = aY * N + (i / B | 0) * S, x = X / Z, y = Y / Z, G = GK.gelaende; let p = (X * SCHIEF + Y) / LANG;
  for (let k = 0; k <= st; k++) { const m = 1 << st - k; p += m * .9 * rausch(X / m / WELLE, Y / m / WELLE, 600 * MP[k] / WELLE, 220 + k) } PH[i] = p; ST[i] = rausch(X / 24, Y / 15, 25 * Z, 231);
  ZU[i] = rausch(X / 75, Y / 30, 8 * Z, 232) * .62 + rausch(X / 30, Y / 12, 20 * Z, 233) * .38; TA[i] = st < 4 ? G.spline(G.W.H, x, y) : 99 };
const block = (a, b, st) => { const i = b * B + a, i1 = i + 1, i2 = i + B, i3 = i2 + 1; FERTIG[i] = 1; if (!DA[i]) punkt(i, st); if (!DA[i1]) punkt(i1, st); if (!DA[i2]) punkt(i2, st); if (!DA[i3]) punkt(i3, st);
  for (let q = 0; q < S; q++) { const v = q / S, y = b * S + q, ky = (aY * N + y & 255) << 8, l = F => F[i] + (F[i2] - F[i]) * v, d = F => (F[i1] + (F[i3] - F[i1]) * v - l(F)) / S; let p = l(PH), s = l(ST), z = l(ZU), t = l(TA); const dp = d(PH), ds = d(ST), dz = d(ZU), dt = d(TA);
    for (let e = 0, o = y * N + a * S, kx = aX * N + a * S; e < S; e++, o++, kx++) { const ko = KO[ky + (kx & 255)]; TON[o] = (t + (ko - .5) * 12 < 18 ? 5 : 0) + ton(ko, p, s, z); p += dp; s += ds; z += dz; t += dt } } };      // Der Maler färbt Tiefland grünlicher (Wiesen): blauer Schnee bekommt dort die Töne ab 5, die das ausgleichen
const muster = (X, Y, st) => { let x = X - aX * N, y = Y - aY * N; if (st !== aS || x < 0 || y < 0 || x >= N || y >= N) { aS = st; aX = Math.floor(X / N); aY = Math.floor(Y / N); x = X - aX * N; y = Y - aY * N; DA.fill(0); FERTIG.fill(0) }
  const a = x >> 3, b = y >> 3; if (!FERTIG[b * B + a]) block(a, b, st); return TON[y * N + x] };
// 0 tiefer Schatten · 1 Schatten · 2 blauer Schnee · 3 Schnee · 4 Kamm. zug: 0 auf dem Rücken, 1 am Hang, 2 in der Senke
const ton = (ko, p, st, zu) => { const q = zu + (ko - .5) * .035, zug = q < .4 ? 2 : q < .48 ? 1 : 0, n = Math.floor(p), s = p - n, stark = st + (n & 1 ? -.1 : .06);      // jeder zweite Kamm ist schon auf der gröberen Stufe da und darum kräftiger
  if (stark > .46) { const g = stark > .7 ? 1 : (stark - .46) * 4.2; if (s < .08 * g + .02) return zug ? 0 : g > .6 ? 0 : 1; if (s < .24 * g) return zug === 2 ? 1 : ko > .5 ? 1 : 2; if (s > .9) return 4; if (s > .66) return zug === 2 ? 3 : ko > .35 ? 4 : 3 }
  return zug === 2 ? q < .3 ? 1 : 2 : zug ? q < .44 ? 2 : 3 : st + (ko - .5) * .07 < .3 || q > .66 ? 4 : 3 };
const SCHNEE = ['#8fa8b8', '#b9ccd6', '#c4dcdc', '#e6eef0', '#ffffff'].map(f);
GK.biom({ zone: 2, name: 'schnee', bild: true,
  boden: { toene: [...SCHNEE, ...SCHNEE.map(([r, g, b], i) => i < 3 ? [r * 1.09, g * 1.02, b * 1.09] : [r, g, b])], muster },
  stempel: [
    { id: 'tannen', fern: 'tannen-f', mittel: 'tannen-m', nah: 'tannen-n', massstab: 'tannen-g', varianten: 12, breite: [1.25, 0.875, 0.5625, 0.17188], fuss: [.5, 0.5] },
    { id: 'einzel', fern: 'einzel-f', mittel: 'einzel-m', nah: 'einzel-n', massstab: 'einzel-g', varianten: 14, breite: [1, 0.625, 0.375, 0.10938], fuss: [.5, 0.5] },
    { id: 'wehe', fern: 'wehe-f', mittel: 'wehe-m', nah: 'wehe-n', massstab: 'wehe-g', varianten: 12, breite: [1, 0.75, 0.625, 0.17188], fuss: [.5, 0.5] },
    { id: 'fels', fern: 'fels-f', mittel: 'fels-m', nah: 'fels-n', massstab: 'fels-g', varianten: 8, breite: [1, 0.75, 0.5625, 0.15625], fuss: [.5, 0.667] },
    { id: 'zunge', fern: 'zunge-f', mittel: 'zunge-m', nah: 'zunge-n', massstab: 'zunge-g', varianten: 10, breite: [1.25, 0.875, 0.75, 0.20313], fuss: [.5, 0.5] },
    { id: 'randwald', fern: 'randwald-f', mittel: 'randwald-m', nah: 'randwald-n', massstab: 'randwald-g', varianten: 10, breite: [1.25, 0.75, 0.5, 0.14063], fuss: [.5, 0.5] },
    { id: 'huette', mittel: 'huette-m', nah: 'huette-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.765] },
    { id: 'eisfall', mittel: 'eisfall-m', nah: 'eisfall-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.731] },
    { id: 'schlittenspur', mittel: 'schlittenspur-m', nah: 'schlittenspur-n', varianten: 3, breite: [1.5, 1.5, 1.375, 1.375], fuss: [.5, 0.679] },
    { id: 'schneemann', mittel: 'schneemann-m', nah: 'schneemann-n', varianten: 2, breite: [1, 1, 1, 1], fuss: [.5, 0.778] },
    { id: 'stiefel', mittel: 'stiefel-m', nah: 'stiefel-n', varianten: 2, breite: [1.25, 1.25, 1.125, 1.125], fuss: [.5, 0.652] },
    { id: 'iglu', mittel: 'iglu-m', nah: 'iglu-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.6] },
    { id: 'eisblock', mittel: 'eisblock-m', nah: 'eisblock-n', varianten: 2, breite: [1, 1, 1, 1], fuss: [.5, 0.714] },
    { id: 'festtafel', mittel: 'festtafel-m', nah: 'festtafel-n', varianten: 2, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.667] },
    { id: 'quelle', mittel: 'quelle-m', nah: 'quelle-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.6] },
    { id: 'huetten', mittel: 'huetten-m', nah: 'huetten-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.4] },
    { id: 'eisangler', mittel: 'eisangler-m', nah: 'eisangler-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.5] },
    { id: 'gangel', nah: 'gangel-n', massstab: 'gangel-g', varianten: 3, breite: [0.25, 0.25, 0.25, 0.0625], fuss: [.5, 0.5] },
    { id: 'spur', nah: 'spur-n', massstab: 'spur-g', varianten: 2, breite: [0.25, 0.25, 0.25, 0.0625], fuss: [.5, 0.5] },
    { id: 'hasenspur', nah: 'hasenspur-n', massstab: 'hasenspur-g', varianten: 2, breite: [0.25, 0.25, 0.25, 0.0625], fuss: [.5, 0.5] },
    { id: 'schneestein', nah: 'schneestein-n', massstab: 'schneestein-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'eisplatte', nah: 'eisplatte-n', massstab: 'eisplatte-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'eiszacken', nah: 'eiszacken-n', massstab: 'eiszacken-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'zweig', nah: 'zweig-n', massstab: 'zweig-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'zwergtanne', nah: 'zwergtanne-n', massstab: 'zwergtanne-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] },
    { id: 'schneehuegel', nah: 'schneehuegel-n', massstab: 'schneehuegel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'stiefelrest', nah: 'stiefelrest-n', massstab: 'stiefelrest-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'handschuh', nah: 'handschuh-n', massstab: 'handschuh-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'helm', nah: 'helm-n', massstab: 'helm-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'skier', nah: 'skier-n', massstab: 'skier-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'fass', nah: 'fass-n', massstab: 'fass-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'grabkreuz', nah: 'grabkreuz-n', massstab: 'grabkreuz-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] }
  ],
  // Abstände je Fassung halbiert, geviertelt oder gleich: nur so ergänzt jede nähere Stufe Stempel, ohne einen zu verschieben
  streuung: [
    { id: 'tannen', abstand: [1.6, .8, .4, .1], dichte: .42, klumpen: .85, meide: ['ort', 'weg', 'fluss'] },
    { id: 'einzel', abstand: [2.4, .6, .3, .075], dichte: .22, klumpen: .5, meide: ['ort', 'weg', 'fluss'] },
    { id: 'wehe', abstand: [2.4, 1.2, .6, .15], dichte: .3, meide: ['ort', 'weg', 'fluss'] },
    { id: 'fels', abstand: [4.8, 2.4, 1.2, .3], dichte: .3, meide: ['ort', 'weg', 'fluss'] }],
  saum: [{ zu: 'tundra', id: 'zunge', tiefe: 1.1, dichte: .7 }, { zu: 'nadelwald', id: 'randwald', tiefe: 1.3, dichte: .6 }],
  kueste: 'eis',
  wahrzeichen: ['huette', 'eisfall', 'schlittenspur', 'schneemann', 'stiefel', 'iglu', 'eisblock', 'festtafel', 'quelle', 'huetten', 'eisangler'].map(id => ({ id, dichte: .008 })),
  kleinkram: [['gangel', .05], ['schneehuegel', .035], ['spur', .015], ['hasenspur', .012], ['schneestein', .025], ['zwergtanne', .025], ['eisplatte', .012], ['eiszacken', .008], ['zweig', .012], ['stiefelrest', .006], ['handschuh', .003], ['helm', .003], ['skier', .003], ['fass', .003], ['schaedel', .003], ['grabkreuz', .005]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Lost Boots: 41. Lost Owners: 41.', 'Mind the Snow. It Minds You.', 'Igloo to Let. Previous Tenant Included.', 'Summer: Cancelled', 'Knock on Chimney', 'Sword Free. Bring Own Spring.', 'Sled Tracks End Here. So Did the Sled.', 'Hot Bath. Stay Under 3 Minutes.', 'Dinner Is Getting Cold', 'Avalanche: Please Whisper'] });
})();
