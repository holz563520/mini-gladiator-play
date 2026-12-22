// WAS DIE DATEI TUT: Biom „Gebirge“ der Globuskarte (Zone 14, Schritt GK11, aus mit ?gk11=0): Fels, Zacken, Zirben, Wahrzeichen, Kleinkram, Schilder und die Berge für ALLE Biome.
// berg-fels, berg-schnee, berg-braun, berg-huegel ersetzen die gemalten Berge der Skizze in jeder Zone (maler.js und nah.js wählen Art und Platz nach Höhe und Klima). berg-huegel setzt der Maler nie selbst, darum steht er hier im Saum; berg-braun wartet auf hohes Land in der Wüste.
// Bilder: bild/gebirge.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/gebirge.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK11.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
GK.biom({ zone: 14, name: 'gebirge', bild: true,
  // Von der Almwiese über Schutt zu blankem Fels. Oberhalb der Vorhügel färbt der Maler selbst zu Grau und Schnee um, das Grün bleibt also in den Tälern
  boden: { toene: ['#5e6a32', '#5e6a32', '#6f7f4a', '#857b57', '#8b856e', '#8b856e', '#8b856e', '#7f7870', '#7f7870', '#7a6b4f'].map(f) },
  stempel: [
    { id: 'berg-fels', fern: 'berg-fels-f', mittel: 'berg-fels-m', nah: 'berg-fels-n', varianten: 12, breite: [2.75, 2.625, 2.625, 2.625], fuss: [.5, 0.556] },
    { id: 'berg-schnee', fern: 'berg-schnee-f', mittel: 'berg-schnee-m', nah: 'berg-schnee-n', varianten: 12, breite: [2.75, 2.625, 2.5625, 2.5625], fuss: [.5, 0.563] },
    { id: 'berg-braun', fern: 'berg-braun-f', mittel: 'berg-braun-m', nah: 'berg-braun-n', varianten: 12, breite: [2.75, 2.75, 2.625, 2.625], fuss: [.5, 0.545] },
    { id: 'berg-huegel', fern: 'berg-huegel-f', mittel: 'berg-huegel-m', nah: 'berg-huegel-n', varianten: 12, breite: [1.75, 1.75, 1.6875, 1.6875], fuss: [.5, 0.5] },
    { id: 'zacke', fern: 'zacke-f', mittel: 'zacke-m', nah: 'zacke-n', massstab: 'zacke-g', varianten: 12, breite: [0.75, 0.625, 0.5625, 0.14063], fuss: [.5, 0.5] },
    { id: 'zirbe', fern: 'zirbe-f', mittel: 'zirbe-m', nah: 'zirbe-n', massstab: 'zirbe-g', varianten: 8, breite: [0.5, 0.375, 0.25, 0.07813], fuss: [.5, 0.5] },
    { id: 'schutt', fern: 'schutt-f', mittel: 'schutt-m', nah: 'schutt-n', massstab: 'schutt-g', varianten: 8, breite: [1, 0.875, 0.75, 0.17188], fuss: [.5, 0.5] },
    { id: 'haengebruecke', mittel: 'haengebruecke-m', nah: 'haengebruecke-n', varianten: 2, breite: [1.125, 1.125, 1.1875, 1.1875], fuss: [.5, 0.7] },
    { id: 'bergwerk', mittel: 'bergwerk-m', nah: 'bergwerk-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.714] },
    { id: 'steinschlag', mittel: 'steinschlag-m', nah: 'steinschlag-n', varianten: 2, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.714] },
    { id: 'kloster', mittel: 'kloster-m', nah: 'kloster-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.762] },
    { id: 'gipfelkreuz', mittel: 'gipfelkreuz-m', nah: 'gipfelkreuz-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.75] },
    { id: 'zeltlager', mittel: 'zeltlager-m', nah: 'zeltlager-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.619] },
    { id: 'hoehle', mittel: 'hoehle-m', nah: 'hoehle-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.714] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.583] },
    { id: 'heustadel', mittel: 'heustadel-m', nah: 'heustadel-n', varianten: 3, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.565] },
    { id: 'eissee', mittel: 'eissee-m', nah: 'eissee-n', varianten: 2, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.667] },
    { id: 'geroell', nah: 'geroell-n', massstab: 'geroell-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'brocken', nah: 'brocken-n', massstab: 'brocken-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'platte', nah: 'platte-n', massstab: 'platte-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'steinmann', nah: 'steinmann-n', massstab: 'steinmann-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.6] },
    { id: 'schneerest', nah: 'schneerest-n', massstab: 'schneerest-g', varianten: 3, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] },
    { id: 'almgras', nah: 'almgras-n', massstab: 'almgras-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'enzian', nah: 'enzian-n', massstab: 'enzian-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'edelweiss', nah: 'edelweiss-n', massstab: 'edelweiss-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'latsche', nah: 'latsche-n', massstab: 'latsche-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'totholz', nah: 'totholz-n', massstab: 'totholz-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schaedel', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'stiefel', nah: 'stiefel-n', massstab: 'stiefel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'pickel', nah: 'pickel-n', massstab: 'pickel-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'grabkreuz', nah: 'grabkreuz-n', massstab: 'grabkreuz-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.6] },
    { id: 'seil', nah: 'seil-n', massstab: 'seil-g', breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] }
  ],
  // Abstände je Fassung halbiert oder geviertelt, damit beim Hineinzoomen nur etwas dazukommt
  streuung: [
    { id: 'zacke', abstand: [2, 1, .5, .125], dichte: .5, klumpen: .3, meide: ['ort', 'weg', 'fluss'] },
    { id: 'zirbe', abstand: [.8, .4, .2, .05], dichte: .13, klumpen: 1, meide: ['ort', 'weg', 'fluss'] }],
  saum: [{ zu: 'laubwald', id: 'berg-huegel', tiefe: 1.6, dichte: .7 }, { zu: 'regenwald', id: 'berg-huegel', tiefe: 1.6, dichte: .7 }, { zu: 'grasland', id: 'berg-huegel', tiefe: 1.6, dichte: .7 }, { zu: 'savanne', id: 'schutt', tiefe: 1.1, dichte: .5 }],
  kueste: 'klippe',
  wahrzeichen: ['haengebruecke', 'bergwerk', 'steinschlag', 'kloster', 'gipfelkreuz', 'zeltlager', 'hoehle', 'bude', 'heustadel', 'eissee'].map(id => ({ id, dichte: .014 })),
  kleinkram: [['geroell', .07], ['brocken', .06], ['platte', .05], ['almgras', .05], ['schneerest', .012], ['latsche', .03], ['steinmann', .012], ['edelweiss', .006], ['enzian', .015], ['totholz', .01], ['stiefel', .005], ['schaedel', .005], ['pickel', .004], ['grabkreuz', .004], ['seil', .003]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Falling Rocks. Aim: Good.', 'Summit: One Way', 'Echo Paid by the Word', 'Bridge Holds One. Usually.', 'Monastery. God Moved Out.', 'Mine: Now Hiring Daily', 'Free Boots at the Top', 'Shortcut Down: 900 Feet', 'Cave Vacant Since Lunch'] });
})();
