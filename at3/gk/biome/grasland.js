// WAS DIE DATEI TUT: Biom „Grasland“ der Globuskarte (Zone 6, Schritt GK12, aus mit ?gk12=0): Wiesenboden, Windstreifen, Blumenteppiche in 5 Farben, sanfte Hügel, Einzelbäume, Hecken am Saum, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/grasland.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/grasland.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK12.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
GK.biom({ zone: 6, name: 'grasland', bild: true,
  // Ohne „muster“ wählt der Maler den Ton aus seinem eigenen Rauschen: kostet nichts und bleibt beim Zoomen stehen. Von satter Senke über Wiesengrün zu reifem, gelbem Gras: von fern ein Flickenteppich.
  boden: { toene: ['#536f26', '#536f26', '#536f26', '#6f8c39', '#6f8c39', '#6f8c39', '#6f8c39', '#6f8c39', '#8fab50', '#8fab50', '#9aa06a', '#b7a45c', '#c3a347'].map(f) },
  stempel: [
    { id: 'wind', fern: 'wind-f', mittel: 'wind-m', nah: 'wind-n', massstab: 'wind-g', varianten: 12, breite: [1.75, 1, 0.75, 0.23438], fuss: [.5, 0.5] },
    { id: 'blumen', fern: 'blumen-f', mittel: 'blumen-m', nah: 'blumen-n', massstab: 'blumen-g', varianten: 15, breite: [1.25, 0.875, 0.8125, 0.23438], fuss: [.5, 0.5] },
    { id: 'huegel', fern: 'huegel-f', mittel: 'huegel-m', nah: 'huegel-n', massstab: 'huegel-g', varianten: 8, breite: [2, 1.5, 1.25, 0.40625], fuss: [.5, 0.5] },
    { id: 'baum', fern: 'baum-f', mittel: 'baum-m', nah: 'baum-n', massstab: 'baum-g', varianten: 14, breite: [0.75, 0.5, 0.3125, 0.09375], fuss: [.5, 0.5] },
    { id: 'rand', fern: 'rand-f', mittel: 'rand-m', nah: 'rand-n', massstab: 'rand-g', varianten: 10, breite: [1.5, 0.875, 0.5625, 0.17188], fuss: [.5, 0.5] },
    { id: 'windmuehle', mittel: 'windmuehle-m', nah: 'windmuehle-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.806] },
    { id: 'huegelgrab', mittel: 'huegelgrab-m', nah: 'huegelgrab-n', varianten: 3, breite: [1.125, 1.125, 1.1875, 1.1875], fuss: [.5, 0.5] },
    { id: 'schlachtfeld', mittel: 'schlachtfeld-m', nah: 'schlachtfeld-n', varianten: 3, breite: [1.375, 1.375, 1.375, 1.375], fuss: [.5, 0.692] },
    { id: 'heustiefel', mittel: 'heustiefel-m', nah: 'heustiefel-n', varianten: 3, breite: [1.25, 1.25, 1.125, 1.125], fuss: [.5, 0.692] },
    { id: 'wassermuehle', mittel: 'wassermuehle-m', nah: 'wassermuehle-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.5] },
    { id: 'graskreis', mittel: 'graskreis-m', nah: 'graskreis-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.5] },
    { id: 'scheuche', mittel: 'scheuche-m', nah: 'scheuche-n', varianten: 2, breite: [1, 1, 0.9375, 0.9375], fuss: [.5, 0.786] },
    { id: 'karren', mittel: 'karren-m', nah: 'karren-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.632] },
    { id: 'galgen', mittel: 'galgen-m', nah: 'galgen-n', varianten: 2, breite: [1, 1, 0.9375, 0.9375], fuss: [.5, 0.759] },
    { id: 'steinkreis', mittel: 'steinkreis-m', nah: 'steinkreis-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.636] },
    { id: 'mohn', nah: 'mohn-n', massstab: 'mohn-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'margerite', nah: 'margerite-n', massstab: 'margerite-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'kornblume', nah: 'kornblume-n', massstab: 'kornblume-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'butterblume', nah: 'butterblume-n', massstab: 'butterblume-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'bueschel', nah: 'bueschel-n', massstab: 'bueschel-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'hohesgras', nah: 'hohesgras-n', massstab: 'hohesgras-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'stein', nah: 'stein-n', massstab: 'stein-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'maulwurf', nah: 'maulwurf-n', massstab: 'maulwurf-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'distel', nah: 'distel-n', massstab: 'distel-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'ballen', nah: 'ballen-n', massstab: 'ballen-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'speer', nah: 'speer-n', massstab: 'speer-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schild', nah: 'schild-n', massstab: 'schild-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'stiefel', nah: 'stiefel-n', massstab: 'stiefel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'knochen', nah: 'knochen-n', massstab: 'knochen-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] }
  ],
  // Abstände je Fassung halbiert oder geviertelt: nur so ergänzt jede nähere Stufe Bilder, ohne eines zu verschieben
  streuung: [
    { id: 'huegel', abstand: [5.6, 2.8, 1.4, .35], dichte: .6, klumpen: .5, meide: ['ort', 'weg', 'fluss'] },
    { id: 'wind', abstand: [3.2, 1.6, .8, .2], dichte: .6, meide: ['ort', 'weg', 'fluss'] },
    { id: 'blumen', abstand: [2.8, 1.4, .7, .175], dichte: .5, klumpen: .75, meide: ['ort', 'weg', 'fluss'] },
    { id: 'baum', abstand: [1.6, .8, .4, .1], dichte: .24, klumpen: .6, meide: ['ort', 'weg', 'fluss'] }],
  saum: ['laubwald', 'nadelwald', 'steppe'].map(zu => ({ zu, id: 'rand', tiefe: 1.2, dichte: .5 })),
  kueste: 'sand',
  wahrzeichen: ['windmuehle', 'huegelgrab', 'schlachtfeld', 'heustiefel', 'wassermuehle', 'graskreis', 'scheuche', 'karren', 'galgen', 'steinkreis'].map(id => ({ id, dichte: .011 })),
  kleinkram: [['bueschel', .11], ['hohesgras', .05], ['margerite', .025], ['butterblume', .025], ['mohn', .018], ['kornblume', .012], ['distel', .012], ['stein', .02], ['maulwurf', .015], ['ballen', .008], ['speer', .008], ['schild', .006], ['knochen', .005], ['stiefel', .005], ['schaedel', .004]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Formerly a Battlefield. Lovely Soil.', 'Keep Off the Grass. It Won.', 'Haystack Occupied. Permanently.', 'Former Gallows. Now a Swing.', 'Scarecrow Undefeated: 41 Fights', 'Flowers Fed Daily. Ask Not.', 'Rest Here. Many Did.', 'Barrow for Rent. Quiet Neighbours.', 'Molehills. Hopefully.'] });
})();
