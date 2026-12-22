// WAS DIE DATEI TUT: Biom „Sumpf“ der Globuskarte (Zone 12, Schritt GK18, aus mit ?gk18=0): Mosaik aus schwarzen Wasseraugen, Algenteppich, Torf und Schilfkanten, dazu Schilfinseln, Erlenbruch, tote Bäume mit Moosbärten, Schilfgürtel, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/sumpf.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/sumpf.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK18.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), { MP, h2 } = GK, N = 240, S = 4, B = N / S + 1;
// ── Bodenmuster ── Es liegt unter Straßen, Flüssen und Orten und kostet keinen Stempel. Rein aus Lage und Seed, gerechnet auf einem groben Netz (alle 4 Punkte), dazwischen gemittelt (wie in biome/savanne.js).
// NA = Nässe aus drei Körnungen, die an der Erdlage hängen: Beim Hineinzoomen bleibt das große Wasser liegen, dazwischen kommen kleinere Augen · AL = Algenteppich auf dem Wasser · TO = Torf an Land
const KO = new Float32Array(65536); for (let i = 0; i < 65536; i++) KO[i] = h2(i & 255, i >> 8, 311);
const rausch = (x, y, P, s) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const A = ((a % P) + P) % P, C = (A + 1) % P, o = h2(A, b, s), q = h2(A, b + 1, s), l = o + (h2(C, b, s) - o) * u; return l + (q + (h2(C, b + 1, s) - q) * u - l) * v };
const netz = () => new Float32Array(B * B), NA = netz(), AL = netz(), TO = netz(), DA = new Uint8Array(B * B), FERTIG = new Uint8Array(B * B), TON = new Uint8Array(N * N); let aS = -1, aX = 0, aY = 0;
const punkt = (i, st) => { DA[i] = 1; const Z = MP[st], X = aX * N + i % B * S, Y = (aY * N + (i / B | 0) * S) * (st < 4 ? 1.6 : 1), l = 320 + st, r = (k, s) => rausch(X / k, Y / k, 600 * Z / k, s);      // bis 1/512 liegen die Wasseraugen flach im Bild, ab 1/256 neigt sich die Karte von selbst
  NA[i] = r(32, l) * .5 + r(16, l + 1) * .35 + r(8, l + 2) * .15; AL[i] = r(16, l + 20) * .6 + r(8, l + 21) * .4; TO[i] = r(32, l + 40) * .55 + r(8, l + 42) * .45 };
const block = (a, b, st) => { const i = b * B + a, i1 = i + 1, i2 = i + B, i3 = i2 + 1; FERTIG[i] = 1; if (!DA[i]) punkt(i, st); if (!DA[i1]) punkt(i1, st); if (!DA[i2]) punkt(i2, st); if (!DA[i3]) punkt(i3, st);
  for (let q = 0; q < S; q++) { const v = q / S, y = b * S + q, Y = aY * N + y, ky = (Y & 255) << 8, kh = (Y >> 1 & 255) << 8, l = F => F[i] + (F[i2] - F[i]) * v, d = F => (F[i1] + (F[i3] - F[i1]) * v - l(F)) / S; let n = l(NA), g = l(AL), t = l(TO); const dn = d(NA), dg = d(AL), dt = d(TO), h0 = (NA[i2] - NA[i]) / S, h1 = (NA[i3] - NA[i1]) / S;
    for (let k = 0, o = y * N + a * S, X = aX * N + a * S; k < S; k++, o++, X++) { const auf = h0 + (h1 - h0) * k / S + (st < 4 ? 0 : dn); TON[o] = ton(KO[ky + (X & 255)], KO[kh + (X & 255)], X, Y, n, auf, g, t); n += dn; g += dg; t += dt } } };
const muster = (X, Y, st) => { let x = X - aX * N, y = Y - aY * N; if (st !== aS || x < 0 || y < 0 || x >= N || y >= N) { aS = st; aX = Math.floor(X / N); aY = Math.floor(Y / N); x = X - aX * N; y = Y - aY * N; DA.fill(0); FERTIG.fill(0) }
  const a = x >> 2, b = y >> 2; if (!FERTIG[b * B + a]) block(a, b, st); return TON[y * N + x] };
// ko = Korn je Punkt, halm = Korn je zwei Punkte übereinander (stehende Halme), auf = wie schnell die Nässe nach unten im Bild zunimmt (Uferkante)
const NASS = .545, ton = (ko, halm, X, Y, n, auf, g, t) => {
  if (n > NASS) { if (n - auf * 1.3 < NASS) return 3;                                                             // dunkle Torfkante oben am Wasser
    if (g + (ko - .5) * .16 > .56) return ko > .82 ? 6 : ko > .3 ? 5 : 4;                                         // Algenteppich
    return KO[(Y & 255) << 8 | X >> 2 & 255] > .93 ? 2 : n > NASS + .1 ? 0 : 1 }                                   // schwarzes Wasser, kurze Glanzstriche
  if (n > NASS - .045) return halm > .7 ? 9 : halm > .3 ? 8 : 7;                                                   // Schilfkante
  if (t + (ko - .5) * .06 > .57) return ko > .85 ? 7 : ko > .4 ? 11 : 10;                                          // Torf
  return halm > .86 ? 15 : halm < .14 ? 12 : t < .42 ? 14 : 13 };                                                // nasse Wiese
GK.biom({ zone: 12, name: 'sumpf', bild: true,
  // Töne: 0 bis 2 Wasser · 3 Uferkante · 4 bis 6 Algen · 7 bis 9 Schilf · 10 und 11 Torf · 12 bis 15 nasse Wiese
  boden: { toene: ['#16324a', '#1d4560', '#3c6b85', '#2f2319', '#536f26', '#6f8c39', '#8fab50', '#7a6b4f', '#a38f5e', '#b7a45c', '#412614', '#513220', '#3d4130', '#515c2c', '#5e6a32', '#717c3b'].map(f), muster },
  stempel: [
    { id: 'schilf', fern: 'schilf-f', mittel: 'schilf-m', nah: 'schilf-n', massstab: 'schilf-g', varianten: 14, breite: [0.75, 0.5, 0.3125, 0.07813], fuss: [.5, 0.5] },
    { id: 'erle', fern: 'erle-f', mittel: 'erle-m', nah: 'erle-n', massstab: 'erle-g', varianten: 14, breite: [0.75, 0.5, 0.3125, 0.07813], fuss: [.5, 0.5] },
    { id: 'totbaum', fern: 'totbaum-f', mittel: 'totbaum-m', nah: 'totbaum-n', massstab: 'totbaum-g', varianten: 12, breite: [0.75, 0.375, 0.3125, 0.07813], fuss: [.5, 0.5] },
    { id: 'guertel', fern: 'guertel-f', mittel: 'guertel-m', nah: 'guertel-n', massstab: 'guertel-g', varianten: 10, breite: [1.5, 0.75, 0.5, 0.125], fuss: [.5, 0.5] },
    { id: 'tempel', mittel: 'tempel-m', nah: 'tempel-n', varianten: 2, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.636] },
    { id: 'hexenhuette', mittel: 'hexenhuette-m', nah: 'hexenhuette-n', varianten: 2, breite: [1.25, 1.25, 1.125, 1.125], fuss: [.5, 0.75] },
    { id: 'karren', mittel: 'karren-m', nah: 'karren-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.667] },
    { id: 'bohlenweg', mittel: 'bohlenweg-m', nah: 'bohlenweg-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.533] },
    { id: 'irrlicht', mittel: 'irrlicht-m', nah: 'irrlicht-n', varianten: 3, breite: [1.125, 1.125, 1.1875, 1.1875], fuss: [.5, 0.6] },
    { id: 'koloss', mittel: 'koloss-m', nah: 'koloss-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.667] },
    { id: 'friedhof', mittel: 'friedhof-m', nah: 'friedhof-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.6] },
    { id: 'sprungbrett', mittel: 'sprungbrett-m', nah: 'sprungbrett-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.588] },
    { id: 'egelkur', mittel: 'egelkur-m', nah: 'egelkur-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.556] },
    { id: 'torfstich', mittel: 'torfstich-m', nah: 'torfstich-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.556] },
    { id: 'pfahlbau', mittel: 'pfahlbau-m', nah: 'pfahlbau-n', varianten: 3, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.429] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.556] },
    { id: 'halme', nah: 'halme-n', massstab: 'halme-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'kolben', nah: 'kolben-n', massstab: 'kolben-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'seerose', nah: 'seerose-n', massstab: 'seerose-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] },
    { id: 'seebluete', nah: 'seebluete-n', massstab: 'seebluete-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'blasen', nah: 'blasen-n', massstab: 'blasen-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'moorloch', nah: 'moorloch-n', massstab: 'moorloch-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'farn', nah: 'farn-n', massstab: 'farn-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'moospolster', nah: 'moospolster-n', massstab: 'moospolster-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'giftpilz', nah: 'giftpilz-n', massstab: 'giftpilz-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'ast', nah: 'ast-n', massstab: 'ast-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'pfahl', nah: 'pfahl-n', massstab: 'pfahl-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] },
    { id: 'torfziegel', nah: 'torfziegel-n', massstab: 'torfziegel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'stiefel', nah: 'stiefel-n', massstab: 'stiefel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'helm', nah: 'helm-n', massstab: 'helm-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] },
    { id: 'hut', nah: 'hut-n', massstab: 'hut-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'laterne', nah: 'laterne-n', massstab: 'laterne-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] }
  ],
  // Abstände je Fassung halbiert oder geviertelt (wie im Laubwald): Jede nähere Stufe ergänzt Stempel, ohne einen zu verschieben
  streuung: [
    { id: 'schilf', abstand: [1.6, .8, .4, .1], dichte: .5, klumpen: .3, meide: ['ort', 'weg', 'fluss'] },
    { id: 'erle', abstand: [1.6, .8, .4, .1], dichte: .42, klumpen: .85, meide: ['ort', 'weg', 'fluss'] },
    { id: 'totbaum', abstand: [1.6, .8, .4, .1], dichte: .26, klumpen: .2, meide: ['ort', 'weg', 'fluss'] }],
  saum: ['savanne', 'regenwald', 'laubwald'].map(zu => ({ zu, id: 'guertel', tiefe: 1, dichte: .5 })),
  kueste: 'schilf',
  wahrzeichen: ['tempel', 'hexenhuette', 'karren', 'bohlenweg', 'irrlicht', 'koloss', 'friedhof', 'sprungbrett', 'egelkur', 'torfstich', 'pfahlbau', 'bude'].map(id => ({ id, dichte: .014 })),
  kleinkram: [['halme', .06], ['kolben', .05], ['seerose', .05], ['seebluete', .03], ['farn', .03], ['moospolster', .03], ['blasen', .025], ['moorloch', .02], ['ast', .02], ['pfahl', .015], ['giftpilz', .015], ['torfziegel', .008], ['stiefel', .006], ['laterne', .004], ['hut', .004], ['helm', .004], ['schaedel', .004]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Slow Walkers Sink First', 'Real Estate Opportunity', 'To Let. Witch Included.', 'Boardwalk: 80% Complete', 'Follow the Lights. Others Did.', 'Diving Board. Depth: Yes.', 'Leeches: First Pint Free', 'Family Plot. Going Down.', 'Temple Closed for Sinking', 'Lost Boot? Take a Number.'] });
})();
