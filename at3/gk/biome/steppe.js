// WAS DIE DATEI TUT: Biom „Steppe“ der Globuskarte (Zone 7, Schritt GK13, aus mit ?gk13=0): staubiger Boden, Federgraswellen, gerissene Erde und Trampelpfade, graues Buschwerk, Säume, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/steppe.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/steppe.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK13.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
GK.biom({ zone: 7, name: 'steppe', bild: true,
  // Ohne „muster“ (kostet nichts, bleibt beim Zoomen stehen). Von graugrüner Senke über fahles Gras zu Ocker: matter als das Grasland, dunkler und grauer als die Wüste.
  // Achtung: Der Maler verstärkt die Farbe und färbt Tiefland grüner. Töne, die schon grünlich sind, werden dadurch Wiese. Darum stehen hier wärmere, als man sieht: #968a5e kommt als #8b934a an, #aa9668 als #a38f5e.
  boden: { toene: ['#968a5e', '#968a5e', '#968a5e', '#968a5e', '#a49a70', '#a49a70', '#a49a70', '#b4a468', '#b4a468', '#b4a468', '#aa9668', '#b49c6c', '#b49c6c'].map(f) },
  stempel: [
    { id: 'welle', fern: 'welle-f', mittel: 'welle-m', nah: 'welle-n', massstab: 'welle-g', varianten: 14, breite: [3.5, 2, 1.5, 0.46875], fuss: [.5, 0.5] },
    { id: 'kahl', fern: 'kahl-f', mittel: 'kahl-m', nah: 'kahl-n', massstab: 'kahl-g', varianten: 12, breite: [1.5, 1.125, 1, 0.3125], fuss: [.5, 0.5] },
    { id: 'busch', fern: 'busch-f', mittel: 'busch-m', nah: 'busch-n', massstab: 'busch-g', varianten: 12, breite: [0.25, 0.5, 0.25, 0.07813], fuss: [.5, 0.5] },
    { id: 'rand', fern: 'rand-f', mittel: 'rand-m', nah: 'rand-n', massstab: 'rand-g', varianten: 10, breite: [1, 0.875, 0.625, 0.15625], fuss: [.5, 0.5] },
    { id: 'sandzunge', fern: 'sandzunge-f', mittel: 'sandzunge-m', nah: 'sandzunge-n', massstab: 'sandzunge-g', varianten: 6, breite: [2.75, 1.875, 1.75, 0.46875], fuss: [.5, 0.5] },
    { id: 'kurgan', mittel: 'kurgan-m', nah: 'kurgan-n', varianten: 3, breite: [1.5, 1.5, 1.4375, 1.4375], fuss: [.5, 0.733] },
    { id: 'lager', mittel: 'lager-m', nah: 'lager-n', varianten: 3, breite: [1.5, 1.5, 1.4375, 1.4375], fuss: [.5, 0.636] },
    { id: 'gerippe', mittel: 'gerippe-m', nah: 'gerippe-n', varianten: 3, breite: [1.75, 1.75, 1.6875, 1.6875], fuss: [.5, 0.65] },
    { id: 'flussbett', mittel: 'flussbett-m', nah: 'flussbett-n', varianten: 3, breite: [1.75, 1.75, 1.625, 1.625], fuss: [.5, 0.462] },
    { id: 'raeder', mittel: 'raeder-m', nah: 'raeder-n', varianten: 3, breite: [1.5, 1.5, 1.5, 1.5], fuss: [.5, 0.6] },
    { id: 'tor', mittel: 'tor-m', nah: 'tor-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.731] },
    { id: 'wegweiser', mittel: 'wegweiser-m', nah: 'wegweiser-n', varianten: 2, breite: [1.125, 1.125, 1, 1], fuss: [.5, 0.778] },
    { id: 'einbaum', mittel: 'einbaum-m', nah: 'einbaum-n', varianten: 2, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.789] },
    { id: 'schiessplatz', mittel: 'schiessplatz-m', nah: 'schiessplatz-n', varianten: 2, breite: [1.25, 1.25, 1.3125, 1.3125], fuss: [.5, 0.692] },
    { id: 'brand', mittel: 'brand-m', nah: 'brand-n', varianten: 2, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.643] },
    { id: 'federgras', nah: 'federgras-n', massstab: 'federgras-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'halme', nah: 'halme-n', massstab: 'halme-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'salbeibusch', nah: 'salbeibusch-n', massstab: 'salbeibusch-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'laeufer', nah: 'laeufer-n', massstab: 'laeufer-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'bluete', nah: 'bluete-n', massstab: 'bluete-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'wildtulpe', nah: 'wildtulpe-n', massstab: 'wildtulpe-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'stein', nah: 'stein-n', massstab: 'stein-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'bau', nah: 'bau-n', massstab: 'bau-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'hufspur', nah: 'hufspur-n', massstab: 'hufspur-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'hornschaedel', nah: 'hornschaedel-n', massstab: 'hornschaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'knochen', nah: 'knochen-n', massstab: 'knochen-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'pfeil', nah: 'pfeil-n', massstab: 'pfeil-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'hufeisen', nah: 'hufeisen-n', massstab: 'hufeisen-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'radrest', nah: 'radrest-n', massstab: 'radrest-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'kessel', nah: 'kessel-n', massstab: 'kessel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] }
  ],
  // Abstände je Fassung halbiert oder geviertelt: nur so ergänzt jede nähere Stufe Bilder, ohne eines zu verschieben
  streuung: [
    { id: 'kahl', abstand: [3.6, 1.8, 1.8, .45], dichte: .45, klumpen: .5, meide: ['ort', 'weg', 'fluss'] },
    { id: 'welle', abstand: [1.6, 1.6, .8, .2], dichte: .75, klumpen: .35, meide: ['ort', 'weg', 'fluss'] },
    { id: 'busch', abstand: [1.6, .8, .4, .1], dichte: .16, klumpen: .7, meide: ['ort', 'weg', 'fluss'] }],
  saum: [{ zu: 'grasland', id: 'rand', tiefe: 1.2, dichte: .5 }, { zu: 'wueste', id: 'sandzunge', tiefe: 1.2, dichte: .5 }],
  kueste: 'sand',
  wahrzeichen: ['kurgan', 'lager', 'gerippe', 'flussbett', 'raeder', 'tor', 'wegweiser', 'einbaum', 'schiessplatz', 'brand'].map(id => ({ id, dichte: .011 })),
  kleinkram: [['federgras', .11], ['halme', .07], ['salbeibusch', .04], ['laeufer', .016], ['bluete', .012], ['wildtulpe', .008], ['stein', .02], ['bau', .012], ['hufspur', .02], ['pfeil', .006], ['knochen', .005], ['hornschaedel', .004], ['hufeisen', .004], ['radrest', .004], ['kessel', .003]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['You Are Here. Sorry.', 'Next Shade: Your Own', 'The Tree. Queue Here.', 'Gate Closed. Go Around.', 'Wind: Free. Hats: Gone.', 'River Closed Until Rain', 'Wheels Rest. Cart Walked.', 'Archery Range. All of This.', 'Scenic View: See Left. Or Right.', 'It Was Bigger Alive'] });
})();
