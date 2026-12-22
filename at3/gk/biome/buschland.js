// WAS DIE DATEI TUT: Biom „Mittelmeer-Buschland“ der Globuskarte (Zone 8, Schritt GK14, aus mit ?gk14=0): Boden aus Graugrün, trockener Erde und Kalk, Terrassenmauern, Macchia, Zypressen, Oliven, Pinien am Saum, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/buschland.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/buschland.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK14.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
GK.biom({ zone: 8, name: 'buschland', bild: true,
  // Etwas mehr Rot, weniger Grün: Der Maler färbt Tiefland grünlich, sonst sieht es aus wie Grasland.
  // Ohne „muster“ wählt der Maler den Ton aus seinem eigenen Rauschen: kostet nichts und bleibt beim Zoomen stehen. Von schattiger Macchia über warmes Graugrün zu trockener Erde und hellem Kalk.
  boden: { toene: ['#5e6a32', '#6f7f4a', '#717c3b', '#8b934a', '#8b934a', '#9aa06a', '#9aa06a', '#a38f5e', '#a38f5e', '#bba67a', '#bba67a', '#c8bc99', '#d6caa8'].map(f).map(([r, g, b]) => [r * 1.02, g * .975, b * .97]) },
  stempel: [
    { id: 'terrasse', fern: 'terrasse-f', mittel: 'terrasse-m', nah: 'terrasse-n', massstab: 'terrasse-g', varianten: 12, breite: [1.75, 1.375, 1.3125, 0.35938], fuss: [.5, 0.5] },
    { id: 'macchia', fern: 'macchia-f', mittel: 'macchia-m', nah: 'macchia-n', massstab: 'macchia-g', varianten: 14, breite: [0.75, 0.5, 0.375, 0.10938], fuss: [.5, 0.5] },
    { id: 'lavendel', fern: 'lavendel-f', mittel: 'lavendel-m', nah: 'lavendel-n', massstab: 'lavendel-g', varianten: 6, breite: [0.5, 0.5, 0.4375, 0.125], fuss: [.5, 0.5] },
    { id: 'kalk', fern: 'kalk-f', mittel: 'kalk-m', nah: 'kalk-n', massstab: 'kalk-g', varianten: 8, breite: [0.5, 0.5, 0.375, 0.125], fuss: [.5, 0.5] },
    { id: 'baum', fern: 'baum-f', mittel: 'baum-m', nah: 'baum-n', massstab: 'baum-g', varianten: 18, breite: [0.5, 0.5, 0.375, 0.10938], fuss: [.5, 0.5] },
    { id: 'rand', fern: 'rand-f', mittel: 'rand-m', nah: 'rand-n', massstab: 'rand-g', varianten: 10, breite: [1, 0.625, 0.5, 0.125], fuss: [.5, 0.5] },
    { id: 'tempel', mittel: 'tempel-m', nah: 'tempel-n', varianten: 3, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.733] },
    { id: 'bruch', mittel: 'bruch-m', nah: 'bruch-n', varianten: 2, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.733] },
    { id: 'villa', mittel: 'villa-m', nah: 'villa-n', varianten: 2, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.692] },
    { id: 'aquaedukt', mittel: 'aquaedukt-m', nah: 'aquaedukt-n', varianten: 2, breite: [1.375, 1.375, 1.375, 1.375], fuss: [.5, 0.769] },
    { id: 'kelter', mittel: 'kelter-m', nah: 'kelter-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.556] },
    { id: 'gelage', mittel: 'gelage-m', nah: 'gelage-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.765] },
    { id: 'fasshaus', mittel: 'fasshaus-m', nah: 'fasshaus-n', varianten: 2, breite: [1, 1, 0.9375, 0.9375], fuss: [.5, 0.731] },
    { id: 'theater', mittel: 'theater-m', nah: 'theater-n', varianten: 3, breite: [1.5, 1.5, 1.4375, 1.4375], fuss: [.5, 0.4] },
    { id: 'saeule', mittel: 'saeule-m', nah: 'saeule-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.625] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.125, 1.125, 1.1875, 1.1875], fuss: [.5, 0.556] },
    { id: 'thymian', nah: 'thymian-n', massstab: 'thymian-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'trockengras', nah: 'trockengras-n', massstab: 'trockengras-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'kalkstein', nah: 'kalkstein-n', massstab: 'kalkstein-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'kiesel', nah: 'kiesel-n', massstab: 'kiesel-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'lavbusch', nah: 'lavbusch-n', massstab: 'lavbusch-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'ginster', nah: 'ginster-n', massstab: 'ginster-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'mohn', nah: 'mohn-n', massstab: 'mohn-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'agave', nah: 'agave-n', massstab: 'agave-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] },
    { id: 'distel', nah: 'distel-n', massstab: 'distel-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'scherbe', nah: 'scherbe-n', massstab: 'scherbe-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'oelkrug', nah: 'oelkrug-n', massstab: 'oelkrug-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'trommel', nah: 'trommel-n', massstab: 'trommel-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'marmorkopf', nah: 'marmorkopf-n', massstab: 'marmorkopf-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'sandale', nah: 'sandale-n', massstab: 'sandale-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'kranz', nah: 'kranz-n', massstab: 'kranz-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'grabstein', nah: 'grabstein-n', massstab: 'grabstein-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] }
  ],
  // Abstände je Fassung halbiert, geviertelt oder gleich: nur so ergänzt jede nähere Stufe Bilder, ohne eines zu verschieben
  streuung: [
    { id: 'terrasse', abstand: [4.8, 2.4, 2.4, .6], dichte: .75, klumpen: .4, meide: ['ort', 'weg', 'fluss'] },
    { id: 'macchia', abstand: [1.6, .8, .4, .1], dichte: .72, klumpen: .75, meide: ['ort', 'weg', 'fluss'] },
    { id: 'kalk', abstand: [3.2, 1.6, .8, .2], dichte: .32, meide: ['ort', 'weg', 'fluss'] },
    { id: 'lavendel', abstand: [5.6, 2.8, 1.4, .35], dichte: .22, meide: ['ort', 'weg', 'fluss'] },
    { id: 'baum', abstand: [1.6, .8, .4, .1], dichte: .42, klumpen: .5, meide: ['ort', 'weg', 'fluss'] }],
  saum: ['laubwald', 'steppe', 'grasland'].map(zu => ({ zu, id: 'rand', tiefe: 1.2, dichte: .5 })),
  kueste: 'klippe',
  wahrzeichen: ['tempel', 'bruch', 'villa', 'aquaedukt', 'kelter', 'gelage', 'fasshaus', 'theater', 'saeule', 'bude'].map(id => ({ id, dichte: .011 })),
  kleinkram: [['thymian', .06], ['trockengras', .05], ['kalkstein', .03], ['kiesel', .025], ['lavbusch', .02], ['ginster', .02], ['mohn', .015], ['agave', .015], ['distel', .012], ['scherbe', .006], ['oelkrug', .006], ['trommel', .006], ['marmorkopf', .004], ['schaedel', .004], ['sandale', .004], ['kranz', .003], ['grabstein', .004]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Villa for Sale. Owner Included.', 'Vintage: Mostly Grapes', 'Fresh Garden. Do Not Dig.', 'Temple Closed. God Moved Out.', 'Statue 40% Done. Hero 100% Dead.', 'Aqueduct Ends Here. Bring Bucket.', 'Dinner Since Last Spring', 'Jar to Let. No Pets.', 'Olives: Pitted. Guests: Too.', 'Scenic View. Weak Railing.'] });
})();
