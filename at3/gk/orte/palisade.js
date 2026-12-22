// WAS DIE DATEI TUT: Baustil „palisade“ der Orte auf der Globuskarte (Schritt GK31, aus mit ?gk31=0). Kulturen: brennock, wendel, gorrow.
// Erzeugt von tools/gk-orte.cjs, nicht von Hand ändern. Aussehen: tools/gk-modelle/_orte.cjs. groessen: G2 Weiler … G7 Hauptstadt, je Fassung in Originalpunkten; globus: eigene kleine Bilder für den ganzen Globus.
// hafen: Kai und Schiffe je Ortsgröße, Variante = Richtung zum Wasser, Fuß = Wasserkante · nacht: Vorsilbe der Lichtbilder (gleicher Rahmen wie das Tagbild, nur erleuchtete Fenster). Beides aus mit ?gk30b=0.
GK.ort({ stil: 'palisade', bild: true,
  groessen: {
    2: { id: 'g2', nah: 'g2-n', varianten: 4, breite: [0.9375, 0.9375, 0.9375, 0.9375], fuss: [.5, 0.684] },
    3: { id: 'g3', mittel: 'g3-m', nah: 'g3-n', varianten: 4, breite: [1.625, 1.625, 1.25, 1.25], fuss: [.5, 0.64] },
    4: { id: 'g4', fern: 'g4-f', mittel: 'g4-m', nah: 'g4-n', varianten: 3, breite: [2.5, 2, 1.5, 1.5], fuss: [.5, 0.655] },
    5: { id: 'g5', fern: 'g5-f', mittel: 'g5-m', nah: 'g5-n', varianten: 3, breite: [3, 2.25, 1.8125, 1.8125], fuss: [.5, 0.645] },
    6: { id: 'g6', fern: 'g6-f', mittel: 'g6-m', nah: 'g6-n', varianten: 2, breite: [3.75, 2.875, 2.25, 2.25], fuss: [.5, 0.615] },
    7: { id: 'g7', fern: 'g7-f', mittel: 'g7-m', nah: 'g7-n', breite: [4.5, 3.5, 2.8125, 2.8125], fuss: [.5, 0.636] } },
  globus: {
    6: { id: 'w6', fern: 'w6-f', breite: [2.25, 2.25, 2.25, 2.25], fuss: [.5, 0.7] },
    7: { id: 'w7', fern: 'w7-f', breite: [2.5, 2.5, 2.5, 2.5], fuss: [.5, 0.692] } },
  hafen: {
    3: { id: 'h3', mittel: 'h3-m', nah: 'h3-n', varianten: 8, breite: [1.375, 1.375, 1.0625, 1.0625], fuss: [.5, 0.545] },
    4: { id: 'h3', mittel: 'h3-m', nah: 'h3-n', varianten: 8, breite: [1.375, 1.375, 1.0625, 1.0625], fuss: [.5, 0.545] },
    5: { id: 'h5', fern: 'h5-f', mittel: 'h5-m', nah: 'h5-n', varianten: 8, breite: [2.5, 1.875, 1.3125, 1.3125], fuss: [.5, 0.563] },
    6: { id: 'h7', fern: 'h7-f', mittel: 'h7-m', nah: 'h7-n', varianten: 8, breite: [4, 3, 2.25, 2.25], fuss: [.5, 0.48] },
    7: { id: 'h7', fern: 'h7-f', mittel: 'h7-m', nah: 'h7-n', varianten: 8, breite: [4, 3, 2.25, 2.25], fuss: [.5, 0.48] } }, nacht: 'l' });
