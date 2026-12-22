// WAS DIE DATEI TUT: Baustil „style-09“ der Orte auf der Globuskarte (Schritt GK31, aus mit ?gk31=0). Kulturen: skarn, vostrel, ilvar.
// Erzeugt von tools/gk-orte.cjs, nicht von Hand ändern. Aussehen: tools/gk-modelle/_orte.cjs. groessen: G2 Weiler … G7 Hauptstadt, je Fassung in Originalpunkten; globus: eigene kleine Bilder für den ganzen Globus.
GK.ort({ stil: 'style-09', bild: true,
  groessen: {
    2: { id: 'g2', nah: 'g2-n', varianten: 4, breite: [0.9375, 0.9375, 0.9375, 0.9375], fuss: [.5, 0.714] },
    3: { id: 'g3', mittel: 'g3-m', nah: 'g3-n', varianten: 4, breite: [1.625, 1.625, 1.25, 1.25], fuss: [.5, 0.667] },
    4: { id: 'g4', fern: 'g4-f', mittel: 'g4-m', nah: 'g4-n', varianten: 3, breite: [2.5, 2, 1.5, 1.5], fuss: [.5, 0.692] },
    5: { id: 'g5', fern: 'g5-f', mittel: 'g5-m', nah: 'g5-n', varianten: 3, breite: [3, 2.25, 1.8125, 1.8125], fuss: [.5, 0.677] },
    6: { id: 'g6', fern: 'g6-f', mittel: 'g6-m', nah: 'g6-n', varianten: 2, breite: [3.75, 2.875, 2.25, 2.25], fuss: [.5, 0.667] },
    7: { id: 'g7', fern: 'g7-f', mittel: 'g7-m', nah: 'g7-n', breite: [4.5, 3.5, 2.8125, 2.8125], fuss: [.5, 0.704] } },
  globus: {
    6: { id: 'w6', fern: 'w6-f', breite: [2, 2, 2, 2], fuss: [.5, 0.75] },
    7: { id: 'w7', fern: 'w7-f', breite: [2.5, 2.5, 2.5, 2.5], fuss: [.5, 0.733] } } });
