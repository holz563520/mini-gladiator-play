// WAS DIE DATEI TUT: Biom „Mangroven“ der Globuskarte (Zone 13, Schritt GK19, aus mit ?gk19=0): Wurzelwald auf Schlick, dazwischen ein Netz aus türkisen Prielen; geht ohne Strand ins Meer über. Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/mangroven.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/mangroven.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK19.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), h2 = GK.h2, N = 240;
// Bodenmuster: zwei einmal gemalte, nahtlose Stücke Watt (240 × 240 Punkte), eins mit feinen Prielen für die fernen Stufen, eins mit breiten für die nahen. Je Punkt nur ein Tafelwert.
// Priel = Tal in einem weichen Rauschen, daneben Schlick, dahinter kleine Kronen mit Wurzelreihe an der Südkante. 240 teilt jede Weltbreite, darum keine Naht bei x = 0.
// Töne: 0 bis 2 Priel tief, mittel, flach · 3, 4 Schlick · 5 Wurzeln · 6 bis 9 Kronen dunkel bis hell
const rau = (x, y, g, s) => { const n = N / g, a = Math.floor(x / g), b = Math.floor(y / g); let u = x / g - a, v = y / g - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const k = (i, j) => h2((a + i) % n, (b + j) % n, s); return (k(0, 0) * (1 - u) + k(1, 0) * u) * (1 - v) + (k(0, 1) * (1 - u) + k(1, 1) * u) * v };
const watt = (g, breit, ufer, s) => { const T = new Uint8Array(N * N), P = new Float32Array(N * N);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const a = Math.abs(rau(x, y, g, s) * .7 + rau(x, y, g / 2, s + 1) * .3 - .5) * g, b = Math.abs(rau(x, y, g * 2, s + 2) * .75 + rau(x, y, g / 2, s + 3) * .25 - .47) * g * 1.7; P[i] = Math.min(a, b); T[i] = h2(x >> 1, y, s + 4) > .6 ? 4 : 3 }
  for (let r = 0; r < 60; r++) for (let c = 0; c < 48; c++) { const mx = c * 5 + (r & 1) * 2.5 + h2(c, r, s + 5) * 3, my = r * 4 + h2(c, r, s + 6) * 2.4, w = 2.6 + h2(c, r, s + 7) * 1.4, k = h2(c, r, s + 8), hell = k > .7 ? 1 : k < .2 ? -1 : 0; if (P[(Math.round(my) % N) * N + Math.round(mx) % N] < ufer) continue;      // Reihe für Reihe von hinten nach vorn
    for (let y = Math.floor(my - w * .6); y <= my + w * .6 + 2; y++) for (let x = Math.floor(mx - w); x <= mx + w; x++) { const u = (x - mx) / w, v = (y - my) / (w * .6), d = u * u + v * v, i = (y + N) % N * N + (x + N) % N; if (d > 1) { if (v > 0 && Math.abs(u) < .85 && (x & 1)) T[i] = 5; continue } const l = -u * .6 - v * .8; T[i] = d > .5 && l < -.4 ? 6 : Math.max(6, Math.min(9, (l > .25 ? 8 : 7) + hell)) } }
  for (let i = 0; i < N * N; i++) if (P[i] < breit) T[i] = P[i] < breit * .4 ? 0 : P[(i + N * (N - 1)) % (N * N)] >= breit ? 0 : P[i] < breit * .75 ? 1 : 2;      // Priele zuletzt; oben liegt der Schatten der Uferkante
  return T };
const FERN = watt(20, 1.3, 1.6, 501), NAH = watt(30, 2.7, 3.7, 521);
const muster = (x, y, st) => (st < 2 ? FERN : NAH)[y % N * N + (x % N + N) % N];
GK.biom({ zone: 13, name: 'mangroven', bild: true,
  boden: { toene: ['#3f7682', '#578682', '#86b5b5', '#5c5650', '#7a6b4f', '#6c3f28', '#273e0d', '#3b5517', '#536f26', '#6f8c39'].map(f), muster },
  stempel: [
    { id: 'dicht', fern: 'dicht-f', mittel: 'dicht-m', nah: 'dicht-n', massstab: 'dicht-g', varianten: 12, breite: [1, 0.625, 0.4375, 0.125], fuss: [.5, 0.5] },
    { id: 'licht', fern: 'licht-f', mittel: 'licht-m', nah: 'licht-n', massstab: 'licht-g', varianten: 16, breite: [0.75, 0.625, 0.4375, 0.125], fuss: [.5, 0.5] },
    { id: 'rand', fern: 'rand-f', mittel: 'rand-m', nah: 'rand-n', massstab: 'rand-g', varianten: 10, breite: [1.25, 0.625, 0.5625, 0.15625], fuss: [.5, 0.5] },
    { id: 'riese', mittel: 'riese-m', nah: 'riese-n', varianten: 3, breite: [1.5, 1.5, 1.375, 1.375], fuss: [.5, 0.81] },
    { id: 'stelzenhuette', mittel: 'stelzenhuette-m', nah: 'stelzenhuette-n', varianten: 3, breite: [1.375, 1.375, 1.4375, 1.4375], fuss: [.5, 0.75] },
    { id: 'kahn', mittel: 'kahn-m', nah: 'kahn-n', varianten: 3, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.556] },
    { id: 'reusen', mittel: 'reusen-m', nah: 'reusen-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.682] },
    { id: 'koffer', mittel: 'koffer-m', nah: 'koffer-n', varianten: 3, breite: [1.125, 1.125, 1.1875, 1.1875], fuss: [.5, 0.667] },
    { id: 'steg', mittel: 'steg-m', nah: 'steg-n', varianten: 2, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.632] },
    { id: 'helm', mittel: 'helm-m', nah: 'helm-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.75] },
    { id: 'pegel', mittel: 'pegel-m', nah: 'pegel-n', varianten: 2, breite: [1, 1, 1, 1], fuss: [.5, 0.8] },
    { id: 'wanne', mittel: 'wanne-m', nah: 'wanne-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.75] },
    { id: 'huehnerstall', mittel: 'huehnerstall-m', nah: 'huehnerstall-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.636] },
    { id: 'boot', mittel: 'boot-m', nah: 'boot-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.429] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.6] },
    { id: 'atemwurzel', nah: 'atemwurzel-n', massstab: 'atemwurzel-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'schoessling', nah: 'schoessling-n', massstab: 'schoessling-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'salzgras', nah: 'salzgras-n', massstab: 'salzgras-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'tuempel', nah: 'tuempel-n', massstab: 'tuempel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'schlickloch', nah: 'schlickloch-n', massstab: 'schlickloch-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'sandfleck', nah: 'sandfleck-n', massstab: 'sandfleck-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'treibholz', nah: 'treibholz-n', massstab: 'treibholz-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] },
    { id: 'muscheln', nah: 'muscheln-n', massstab: 'muscheln-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'kokosnuss', nah: 'kokosnuss-n', massstab: 'kokosnuss-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'reuse', nah: 'reuse-n', massstab: 'reuse-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'netz', nah: 'netz-n', massstab: 'netz-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'schwimmer', nah: 'schwimmer-n', massstab: 'schwimmer-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'paddel', nah: 'paddel-n', massstab: 'paddel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'flasche', nah: 'flasche-n', massstab: 'flasche-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'stiefel', nah: 'stiefel-n', massstab: 'stiefel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] }
  ],
  // Abstände je Fassung halbiert oder geviertelt (wie im Laubwald): Jede nähere Stufe ergänzt Kronen, ohne eine zu verschieben. „klumpen“ lässt Buchten offen, darin liegt das Prielnetz frei
  streuung: [
    { id: 'dicht', abstand: [1.4, .7, .35, .0875], dichte: .55, klumpen: .6, meide: ['ort', 'weg', 'fluss'] },
    { id: 'licht', abstand: [1.4, .7, .35, .0875], dichte: .5, klumpen: .3, meide: ['ort', 'weg', 'fluss'] }],
  saum: ['regenwald', 'savanne', 'sumpf'].map(zu => ({ zu, id: 'rand', tiefe: 1.2, dichte: .45 })),
  kueste: 'wurzeln',
  wahrzeichen: ['riese', 'stelzenhuette', 'kahn', 'reusen', 'koffer', 'steg', 'helm', 'pegel', 'wanne', 'huehnerstall', 'boot', 'bude'].map(id => ({ id, dichte: .014 })),
  kleinkram: [['atemwurzel', .07], ['schoessling', .05], ['salzgras', .035], ['tuempel', .02], ['schlickloch', .02], ['sandfleck', .015], ['treibholz', .015], ['muscheln', .015], ['reuse', .008], ['netz', .006], ['schwimmer', .006], ['paddel', .005], ['kokosnuss', .006], ['flasche', .005], ['stiefel', .004], ['schaedel', .004]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Low Tide, High Fees', 'Mind the Roots. And the Rest.', 'Pier Under Construction. Forever.', 'Lost Luggage. Found Owner.', 'High Tide: Ask the Hat', 'Bathtub Navy. Now Recruiting.', 'Ladder Sold Separately', 'Boat for Sale. Slightly Open.', 'Ground Floor Included Twice Daily', 'Trap Full. Boot Again.'] });
})();
