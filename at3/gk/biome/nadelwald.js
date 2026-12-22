// WAS DIE DATEI TUT: Biom „Nadelwald“ der Globuskarte (Zone 4, Schritt GK10, aus mit ?gk10=0): Nadelboden, Waldwand aus Spitzen, Saum zu Tundra und Grasland, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/nadelwald.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/nadelwald.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“, Vorbild biome/laubwald.js. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK10.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
GK.biom({ zone: 4, name: 'nadelwald', bild: true,
  // Ohne „muster“ wählt der Maler den Ton aus seinem eigenen Rauschen: kostet nichts und bleibt beim Zoomen stehen. Von feuchtem Moos über Farn zu trockener Nadelstreu.
  boden: { toene: ['#273e0d', '#273e0d', '#2f4a2c', '#2f4a2c', '#2f4a2c', '#3d4130', '#3d4130', '#2f4a2c', '#415f3b', '#515c2c', '#515c2c'].map(f) },
  stempel: [
    { id: 'dicht', fern: 'dicht-f', mittel: 'dicht-m', nah: 'dicht-n', massstab: 'dicht-g', varianten: 12, breite: [1, 0.625, 0.375, 0.125], fuss: [.5, 0.5] },
    { id: 'licht', fern: 'licht-f', mittel: 'licht-m', nah: 'licht-n', massstab: 'licht-g', varianten: 16, breite: [0.75, 0.5, 0.3125, 0.09375], fuss: [.5, 0.5] },
    { id: 'randkalt', fern: 'randkalt-f', mittel: 'randkalt-m', nah: 'randkalt-n', massstab: 'randkalt-g', varianten: 8, breite: [2, 0.5, 0.375, 0.09375], fuss: [.5, 0.5] },
    { id: 'randlaub', fern: 'randlaub-f', mittel: 'randlaub-m', nah: 'randlaub-n', massstab: 'randlaub-g', varianten: 10, breite: [2.25, 0.5, 0.375, 0.09375], fuss: [.5, 0.5] },
    { id: 'meiler', mittel: 'meiler-m', nah: 'meiler-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.774] },
    { id: 'windwurf', mittel: 'windwurf-m', nah: 'windwurf-n', varianten: 3, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.545] },
    { id: 'holzfaeller', mittel: 'holzfaeller-m', nah: 'holzfaeller-n', varianten: 2, breite: [1.25, 1.25, 1.125, 1.125], fuss: [.5, 0.654] },
    { id: 'weiher', mittel: 'weiher-m', nah: 'weiher-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.733] },
    { id: 'hochsitz', mittel: 'hochsitz-m', nah: 'hochsitz-n', varianten: 2, breite: [1, 1, 0.9375, 0.9375], fuss: [.5, 0.778] },
    { id: 'axtbaum', mittel: 'axtbaum-m', nah: 'axtbaum-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.857] },
    { id: 'baerenhoehle', mittel: 'baerenhoehle-m', nah: 'baerenhoehle-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.714] },
    { id: 'bergwerk', mittel: 'bergwerk-m', nah: 'bergwerk-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.533] },
    { id: 'harzbaum', mittel: 'harzbaum-m', nah: 'harzbaum-n', varianten: 2, breite: [1, 1, 1, 1], fuss: [.5, 0.75] },
    { id: 'brunnen', mittel: 'brunnen-m', nah: 'brunnen-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.556] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.556] },
    { id: 'farn', nah: 'farn-n', massstab: 'farn-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'nadelstreu', nah: 'nadelstreu-n', massstab: 'nadelstreu-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'zapfen', nah: 'zapfen-n', massstab: 'zapfen-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'wurzel', nah: 'wurzel-n', massstab: 'wurzel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'felsnase', nah: 'felsnase-n', massstab: 'felsnase-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'moosstein', nah: 'moosstein-n', massstab: 'moosstein-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'stumpf', nah: 'stumpf-n', massstab: 'stumpf-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'ast', nah: 'ast-n', massstab: 'ast-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'steinpilz', nah: 'steinpilz-n', massstab: 'steinpilz-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'preisel', nah: 'preisel-n', massstab: 'preisel-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'altschnee', nah: 'altschnee-n', massstab: 'altschnee-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'stiefel', nah: 'stiefel-n', massstab: 'stiefel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'axt', nah: 'axt-n', massstab: 'axt-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'scheite', nah: 'scheite-n', massstab: 'scheite-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'grabkreuz', nah: 'grabkreuz-n', massstab: 'grabkreuz-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] }
  ],
  // Abstände je Fassung halbiert oder geviertelt: nur so ergänzt jede nähere Stufe Bäume, ohne einen zu verschieben
  streuung: [
    { id: 'dicht', abstand: [.7, .35, .175, .04375], dichte: 1, klumpen: .8, meide: ['ort', 'weg', 'fluss'] },
    { id: 'licht', abstand: [2.8, .35, .175, .04375], dichte: .62, klumpen: .3, meide: ['ort', 'weg', 'fluss'] }],
  saum: [{ zu: 'tundra', id: 'randkalt', tiefe: 1.4, dichte: .5 }, { zu: 'grasland', id: 'randlaub', tiefe: 1.2, dichte: .5 }],
  kueste: 'klippe',
  wahrzeichen: ['meiler', 'windwurf', 'holzfaeller', 'weiher', 'hochsitz', 'axtbaum', 'baerenhoehle', 'bergwerk', 'harzbaum', 'brunnen', 'bude'].map(id => ({ id, dichte: .01 })),
  kleinkram: [['nadelstreu', .05], ['farn', .05], ['felsnase', .035], ['wurzel', .025], ['moosstein', .02], ['ast', .02], ['zapfen', .02], ['steinpilz', .015], ['preisel', .02], ['stumpf', .015], ['altschnee', .01], ['scheite', .008], ['stiefel', .006], ['axt', .004], ['schaedel', .004], ['grabkreuz', .004]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Woodcutters Wanted. Again.', 'Trees: 900. Exits: 1.', 'Turn Back. Or Do Not. Fertilizer.', 'Left Boots Only', 'Free Axes. Pull Harder.', 'Ice Tested Once', 'Hide Leans. Hunter Left.', 'Bear Is In. Wipe Feet.', 'You Passed This Tree Before'] });
})();
