// WAS DIE DATEI TUT: Biom „Laubwald“ der Globuskarte (Eichbiom und Vorlage für alle Biome; Zone 5, Schritt GK4, aus mit ?gk4=0): Boden, Kronendach, Waldrand, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/laubwald.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/laubwald.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK4.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
GK.biom({ zone: 5, name: 'laubwald', bild: true,
  // Ohne „muster“ wählt der Maler den Ton aus seinem eigenen Rauschen: kostet nichts und bleibt beim Zoomen stehen. Von feuchtem Moos über Oliv zu Laubstreu.
  boden: { toene: ['#2f4a2c', '#3b5517', '#3b5517', '#3b5517', '#515c2c', '#536f26', '#536f26', '#536f26', '#5e6a32', '#5e6a32', '#6f7f4a'].map(f) },
  stempel: [
    { id: 'dicht', fern: 'dicht-f', mittel: 'dicht-m', nah: 'dicht-n', massstab: 'dicht-g', varianten: 12, breite: [1, 0.5, 0.375, 0.09375], fuss: [.5, 0.5] },
    { id: 'licht', fern: 'licht-f', mittel: 'licht-m', nah: 'licht-n', massstab: 'licht-g', varianten: 16, breite: [0.75, 0.5, 0.3125, 0.09375], fuss: [.5, 0.5] },
    { id: 'rand', fern: 'rand-f', mittel: 'rand-m', nah: 'rand-n', massstab: 'rand-g', varianten: 10, breite: [2.25, 0.5, 0.4375, 0.10938], fuss: [.5, 0.5] },
    { id: 'rieseneiche', mittel: 'rieseneiche-m', nah: 'rieseneiche-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.818] },
    { id: 'stammbach', mittel: 'stammbach-m', nah: 'stammbach-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.5] },
    { id: 'raeuber', mittel: 'raeuber-m', nah: 'raeuber-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.667] },
    { id: 'pilzkreis', mittel: 'pilzkreis-m', nah: 'pilzkreis-n', varianten: 3, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.556] },
    { id: 'kahlschlag', mittel: 'kahlschlag-m', nah: 'kahlschlag-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.556] },
    { id: 'picknick', mittel: 'picknick-m', nah: 'picknick-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.5] },
    { id: 'fallgrube', mittel: 'fallgrube-m', nah: 'fallgrube-n', varianten: 2, breite: [1, 1, 0.9375, 0.9375], fuss: [.5, 0.5] },
    { id: 'bienen', mittel: 'bienen-m', nah: 'bienen-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.438] },
    { id: 'brunnen', mittel: 'brunnen-m', nah: 'brunnen-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.556] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.556] },
    { id: 'laubhaufen', nah: 'laubhaufen-n', massstab: 'laubhaufen-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'stumpf', nah: 'stumpf-n', massstab: 'stumpf-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'pilzrot', nah: 'pilzrot-n', massstab: 'pilzrot-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'pilzbraun', nah: 'pilzbraun-n', massstab: 'pilzbraun-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'farn', nah: 'farn-n', massstab: 'farn-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'moosstein', nah: 'moosstein-n', massstab: 'moosstein-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'ast', nah: 'ast-n', massstab: 'ast-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'bluemchen', nah: 'bluemchen-n', massstab: 'bluemchen-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'stiefel', nah: 'stiefel-n', massstab: 'stiefel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'beeren', nah: 'beeren-n', massstab: 'beeren-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'wurzel', nah: 'wurzel-n', massstab: 'wurzel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'scheite', nah: 'scheite-n', massstab: 'scheite-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'grabkreuz', nah: 'grabkreuz-n', massstab: 'grabkreuz-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] }
  ],
  // Abstände je Fassung halbiert oder geviertelt: nur so ergänzt jede nähere Stufe Bäume, ohne einen zu verschieben
  streuung: [
    { id: 'dicht', abstand: [.7, .35, .175, .04375], dichte: 1, klumpen: .8, meide: ['ort', 'weg', 'fluss'] },
    { id: 'licht', abstand: [2.8, .35, .175, .04375], dichte: .62, klumpen: .3, meide: ['ort', 'weg', 'fluss'] }],
  saum: ['grasland', 'buschland'].map(zu => ({ zu, id: 'rand', tiefe: 1.2, dichte: .5 })),
  kueste: 'sand',
  wahrzeichen: ['rieseneiche', 'stammbach', 'raeuber', 'pilzkreis', 'kahlschlag', 'picknick', 'fallgrube', 'bienen', 'brunnen', 'bude'].map(id => ({ id, dichte: .011 })),
  kleinkram: [['laubhaufen', .05], ['farn', .05], ['moosstein', .03], ['ast', .02], ['bluemchen', .03], ['pilzrot', .02], ['pilzbraun', .02], ['beeren', .02], ['wurzel', .015], ['stumpf', .015], ['scheite', .008], ['stiefel', .006], ['schaedel', .004], ['grabkreuz', .004]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Mushrooms: Try Once', 'Robbers Until Noon Only', 'Picnic at Own Funeral', 'Hollow Oak. Occupied.', 'Shortcut. Allegedly.', 'Honey: Free. Bees: Not.', 'Pit Ahead. Pit Behind.', 'Leave Only Footprints. And Boots.', 'Robbed Here? Rate Us.'] });
})();
