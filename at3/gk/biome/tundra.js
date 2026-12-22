// WAS DIE DATEI TUT: Biom „Tundra“ der Globuskarte (Zone 3, Schritt GK20, aus mit ?gk20=0): kalter Moosboden mit roten Bändern, Zwergstrauchteppiche, Steinnetze vom Frost, Schneereste, Säume, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/tundra.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/tundra.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK20.
(() => {
const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
GK.biom({ zone: 3, name: 'tundra', bild: true,
  // Ohne „muster“ (kostet nichts, bleibt beim Zoomen stehen). Von Moos über kaltes Graugrün und Flechtengrau zu Rostrot. Das Rot steht am Ende der Liste: in der Mitte wird es zu Ringen um jeden Fleck.
  boden: { toene: ['#5a7050', '#5a7050', '#667552', '#6c7258', '#74745f', '#7c7a66', '#7f7a6c', '#8b8370', '#8b8370', '#8a7462', '#86604e', '#8a5848', '#8a5848'].map(f) },
  stempel: [
    { id: 'teppich', fern: 'teppich-f', mittel: 'teppich-m', nah: 'teppich-n', massstab: 'teppich-g', varianten: 14, breite: [2, 1.125, 0.75, 0.26563], fuss: [.5, 0.5] },
    { id: 'frost', fern: 'frost-f', mittel: 'frost-m', nah: 'frost-n', massstab: 'frost-g', varianten: 12, breite: [1.5, 1.25, 1.125, 0.35938], fuss: [.5, 0.5] },
    { id: 'schnee', fern: 'schnee-f', mittel: 'schnee-m', nah: 'schnee-n', massstab: 'schnee-g', varianten: 10, breite: [1.25, 1, 0.8125, 0.25], fuss: [.5, 0.5] },
    { id: 'busch', fern: 'busch-f', mittel: 'busch-m', nah: 'busch-n', massstab: 'busch-g', varianten: 12, breite: [0.5, 0.5, 0.25, 0.07813], fuss: [.5, 0.5] },
    { id: 'zwergtanne', fern: 'zwergtanne-f', mittel: 'zwergtanne-m', nah: 'zwergtanne-n', massstab: 'zwergtanne-g', varianten: 10, breite: [1, 0.625, 0.5, 0.14063], fuss: [.5, 0.5] },
    { id: 'schneefeld', fern: 'schneefeld-f', mittel: 'schneefeld-m', nah: 'schneefeld-n', massstab: 'schneefeld-g', varianten: 8, breite: [1.5, 1, 0.8125, 0.28125], fuss: [.5, 0.5] },
    { id: 'steinkreis', mittel: 'steinkreis-m', nah: 'steinkreis-n', varianten: 3, breite: [1.5, 1.5, 1.5, 1.5], fuss: [.5, 0.643] },
    { id: 'zeltlager', mittel: 'zeltlager-m', nah: 'zeltlager-n', varianten: 3, breite: [1.625, 1.625, 1.5625, 1.5625], fuss: [.5, 0.692] },
    { id: 'wegweiser', mittel: 'wegweiser-m', nah: 'wegweiser-n', varianten: 2, breite: [1.125, 1.125, 1.0625, 1.0625], fuss: [.5, 0.788] },
    { id: 'eissumpf', mittel: 'eissumpf-m', nah: 'eissumpf-n', varianten: 3, breite: [1.5, 1.5, 1.5, 1.5], fuss: [.5, 0.583] },
    { id: 'stosszahn', mittel: 'stosszahn-m', nah: 'stosszahn-n', varianten: 2, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.688] },
    { id: 'schneemann', mittel: 'schneemann-m', nah: 'schneemann-n', varianten: 2, breite: [1.125, 1.125, 1.125, 1.125], fuss: [.5, 0.765] },
    { id: 'eisloch', mittel: 'eisloch-m', nah: 'eisloch-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.619] },
    { id: 'schlitten', mittel: 'schlitten-m', nah: 'schlitten-n', varianten: 2, breite: [1.25, 1.25, 1.3125, 1.3125], fuss: [.5, 0.588] },
    { id: 'aussicht', mittel: 'aussicht-m', nah: 'aussicht-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.733] },
    { id: 'quelle', mittel: 'quelle-m', nah: 'quelle-n', varianten: 2, breite: [1.25, 1.25, 1.1875, 1.1875], fuss: [.5, 0.636] },
    { id: 'bude', mittel: 'bude-m', nah: 'bude-n', varianten: 4, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.563] },
    { id: 'wollgras', nah: 'wollgras-n', massstab: 'wollgras-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'flechte', nah: 'flechte-n', massstab: 'flechte-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'moospolster', nah: 'moospolster-n', massstab: 'moospolster-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'beeren', nah: 'beeren-n', massstab: 'beeren-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'zwergstrauch', nah: 'zwergstrauch-n', massstab: 'zwergstrauch-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'findling', nah: 'findling-n', massstab: 'findling-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'steinring', nah: 'steinring-n', massstab: 'steinring-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'pfuetze', nah: 'pfuetze-n', massstab: 'pfuetze-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schneefleck', nah: 'schneefleck-n', massstab: 'schneefleck-g', varianten: 3, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'geweih', nah: 'geweih-n', massstab: 'geweih-g', varianten: 2, breite: [0.1875, 0.1875, 0.1875, 0.04688], fuss: [.5, 0.667] },
    { id: 'knochen', nah: 'knochen-n', massstab: 'knochen-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.667] },
    { id: 'steinmann', nah: 'steinmann-n', massstab: 'steinmann-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'spur', nah: 'spur-n', massstab: 'spur-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'handschuh', nah: 'handschuh-n', massstab: 'handschuh-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'fahne', nah: 'fahne-n', massstab: 'fahne-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] }
  ],
  // Abstände je Fassung halbiert oder geviertelt: nur so ergänzt jede nähere Stufe Bilder, ohne eines zu verschieben
  streuung: [
    { id: 'frost', abstand: [3.2, 1.6, .8, .2], dichte: .5, klumpen: .75, meide: ['ort', 'weg', 'fluss'] },
    { id: 'teppich', abstand: [.8, .8, .4, .1], dichte: .42, klumpen: .85, meide: ['ort', 'weg', 'fluss'] },
    { id: 'schnee', abstand: [2.4, 1.2, 1.2, .3], dichte: .3, klumpen: .5, meide: ['ort', 'weg', 'fluss'] },
    { id: 'busch', abstand: [1.6, .8, .4, .1], dichte: .16, klumpen: .6, meide: ['ort', 'weg', 'fluss'] }],
  saum: [{ zu: 'nadelwald', id: 'zwergtanne', tiefe: 2.2, dichte: .75 }, { zu: 'schnee', id: 'schneefeld', tiefe: 1.7, dichte: .7 }],
  kueste: 'klippe',
  wahrzeichen: ['steinkreis', 'zeltlager', 'wegweiser', 'eissumpf', 'stosszahn', 'schneemann', 'eisloch', 'schlitten', 'aussicht', 'quelle', 'bude'].map(id => ({ id, dichte: .01 })),
  kleinkram: [['wollgras', .03], ['moospolster', .09], ['zwergstrauch', .05], ['flechte', .03], ['findling', .045], ['schneefleck', .02], ['pfuetze', .01], ['beeren', .02], ['steinring', .012], ['spur', .012], ['steinmann', .006], ['geweih', .005], ['knochen', .004], ['fahne', .003], ['handschuh', .003]].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Population: Wind', 'Scenic Nothing', 'This Way to This Sign', 'Hot Spring. Soup Later.', 'Summer: Last Tuesday', 'Ice Holds Most People', 'Tent for Rent. Bring Tent.', 'Dogs Quit. Sled Free.', 'Snowman Undefeated', 'Lost Glove? Lost Hand?'] });
})();
