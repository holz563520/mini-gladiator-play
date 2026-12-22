// WAS DIE DATEI TUT: Biom „Regenwald“ der Globuskarte (Zone 11, Schritt GK17, aus mit ?gk17=0): fast schwarzgrüner Boden, geschlossenes Blumenkohl-Dach mit rosa und gelben Kronen, Palmensaum, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/regenwald.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/regenwald.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK17.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// Bodenmuster: ein einmal gemaltes, nahtloses Stück Dach (240 × 240 Punkte) aus kleinen, unregelmäßig gesetzten Kronen, hell links oben. So bleibt das Dach auch dort geschlossen, wo der Maler
// neben Straßen und Orten keine Bäume setzt. 240 teilt jede Weltbreite, darum keine Naht bei x = 0. Je Punkt nur ein Tafelwert.
const N = 240, h2 = GK.h2, DACH = new Uint8Array(N * N);
for (let r = 0; r < 60; r++) for (let c = 0; c < 48; c++) { const mx = c * 5 + (r & 1) * 2.5 + h2(c, r, 171) * 3.6, my = r * 4 + h2(c, r, 172) * 2.6, g = 2.7 + h2(c, r, 173) * 1.3, k = h2(c, r, 174), hell = k > .72 ? 1 : k < .22 ? -1 : 0;     // Reihe für Reihe von hinten nach vorn
  for (let y = Math.floor(my - g); y <= my + g; y++) for (let x = Math.floor(mx - g); x <= mx + g; x++) { const u = (x - mx) / g, v = (y - my) / (g * .85), d = u * u + v * v; if (d > 1) continue; const l = -u * .6 - v * .8; DACH[(y + N) % N * N + (x + N) % N] = d > .55 && l < -.35 ? 0 : Math.max(1, Math.min(4, (l > .3 ? 3 : l > -.3 ? 2 : 1) + hell)) } }
const muster = (x, y, st) => { const t = DACH[y % N * N + (x % N + N) % N]; return st > 1 && t > 3 ? 3 : t };
GK.biom({ zone: 11, name: 'regenwald', bild: true,
  // Töne von der Lücke bis zum Kronenscheitel, eine Stufe dunkler als die Kronenbilder darüber
  boden: { toene: ['#172907', '#273e0d', '#2f4a2c', '#3f6a35', '#548644'].map(f), muster },
  stempel: [
    { id: 'dicht', fern: 'dicht-f', mittel: 'dicht-m', nah: 'dicht-n', massstab: 'dicht-g', varianten: 12, breite: [1, 0.625, 0.4375, 0.10938], fuss: [.5, 0.5] },
    { id: 'licht', fern: 'licht-f', mittel: 'licht-m', nah: 'licht-n', massstab: 'licht-g', varianten: 24, breite: [0.75, 0.75, 0.5625, 0.14063], fuss: [.5, 0.5] },
    { id: 'rand', fern: 'rand-f', mittel: 'rand-m', nah: 'rand-n', massstab: 'rand-g', varianten: 10, breite: [2.25, 0.75, 0.625, 0.15625], fuss: [.5, 0.5] },
    { id: 'pyramide', mittel: 'pyramide-m', nah: 'pyramide-n', varianten: 2, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.714] },
    { id: 'wasserfall', mittel: 'wasserfall-m', nah: 'wasserfall-n', varianten: 2, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.742] },
    { id: 'bruecke', mittel: 'bruecke-m', nah: 'bruecke-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.6] },
    { id: 'dampfquelle', mittel: 'dampfquelle-m', nah: 'dampfquelle-n', varianten: 3, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.706] },
    { id: 'bluete', mittel: 'bluete-m', nah: 'bluete-n', varianten: 3, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.5] },
    { id: 'riesenbaum', mittel: 'riesenbaum-m', nah: 'riesenbaum-n', varianten: 3, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.84] },
    { id: 'kanne', mittel: 'kanne-m', nah: 'kanne-n', varianten: 2, breite: [1.25, 1.25, 1.125, 1.125], fuss: [.5, 0.75] },
    { id: 'goetze', mittel: 'goetze-m', nah: 'goetze-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.733] },
    { id: 'forscher', mittel: 'forscher-m', nah: 'forscher-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.708] },
    { id: 'ritual', mittel: 'ritual-m', nah: 'ritual-n', varianten: 3, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.444] },
    { id: 'gestell', mittel: 'gestell-m', nah: 'gestell-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.5] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.556] },
    { id: 'grossblatt', nah: 'grossblatt-n', massstab: 'grossblatt-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'farnwedel', nah: 'farnwedel-n', massstab: 'farnwedel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'orchidee', nah: 'orchidee-n', massstab: 'orchidee-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'gelbbluete', nah: 'gelbbluete-n', massstab: 'gelbbluete-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'leuchtpilz', nah: 'leuchtpilz-n', massstab: 'leuchtpilz-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'liane', nah: 'liane-n', massstab: 'liane-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'moosfels', nah: 'moosfels-n', massstab: 'moosfels-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'bananen', nah: 'bananen-n', massstab: 'bananen-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'kokosnuss', nah: 'kokosnuss-n', massstab: 'kokosnuss-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'luftwurzel', nah: 'luftwurzel-n', massstab: 'luftwurzel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] },
    { id: 'totholz', nah: 'totholz-n', massstab: 'totholz-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'stiefel', nah: 'stiefel-n', massstab: 'stiefel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'tropenhut', nah: 'tropenhut-n', massstab: 'tropenhut-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] },
    { id: 'buschmesser', nah: 'buschmesser-n', massstab: 'buschmesser-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'steinkopf', nah: 'steinkopf-n', massstab: 'steinkopf-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] }
  ],
  // Abstände je Fassung halbiert oder geviertelt (wie im Laubwald): Jede nähere Stufe ergänzt Kronen, ohne eine zu verschieben
  streuung: [
    { id: 'dicht', abstand: [.7, .35, .175, .04375], dichte: 1, klumpen: .35, meide: ['ort', 'weg', 'fluss'] },
    { id: 'licht', abstand: [2.8, .35, .175, .04375], dichte: .62, klumpen: .2, meide: ['ort', 'weg', 'fluss'] }],
  saum: ['mangroven', 'savanne'].map(zu => ({ zu, id: 'rand', tiefe: 1.2, dichte: .5 })),
  kueste: 'wurzeln',
  wahrzeichen: ['pyramide', 'wasserfall', 'bruecke', 'dampfquelle', 'bluete', 'riesenbaum', 'kanne', 'goetze', 'forscher', 'ritual', 'gestell', 'bude'].map(id => ({ id, dichte: .0095 })),
  kleinkram: [['grossblatt', .06], ['farnwedel', .05], ['orchidee', .03], ['gelbbluete', .02], ['liane', .02], ['luftwurzel', .02], ['moosfels', .02], ['totholz', .015], ['leuchtpilz', .015], ['bananen', .012], ['kokosnuss', .012], ['stiefel', .005], ['tropenhut', .005], ['buschmesser', .004], ['schaedel', .004], ['steinkopf', .004]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Path Closed. Path Eaten.', 'Everything Here Is Hungry', 'Bridge Open. Middle Closed.', 'Expedition Four Seeks Three', 'Hot Spring. Soup Season.', 'Do Not Smell the Flower', 'Gold Idol. Free Arrows.', 'Rain Expected Until Forever', 'You Are Here. So Is It.', 'Pyramid: Mind the Steps. And Below.'] });
})();
