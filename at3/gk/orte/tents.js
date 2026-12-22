// WAS DIE DATEI TUT: Baustil „tents“ der Orte auf der Globuskarte (Schritt GK32, aus mit ?gk32=0). Kulturen: zerreth, karvan, ulmor, icemark.
// Erzeugt von tools/gk-orte.cjs, nicht von Hand ändern. Aussehen: tools/gk-modelle/_orte.cjs. groessen: G2 Weiler … G7 Hauptstadt, je Fassung in Originalpunkten; globus: eigene kleine Bilder für den ganzen Globus.
GK.ort({ stil: 'tents', bild: true,
  groessen: {
    2: { id: 'g2', nah: 'g2-n', varianten: 4, breite: [1.25, 1.25, 1.25, 1.25], fuss: [.5, 0.667] },
    3: { id: 'g3', mittel: 'g3-m', nah: 'g3-n', varianten: 4, breite: [2.125, 2.125, 1.6875, 1.6875], fuss: [.5, 0.633] },
    4: { id: 'g4', fern: 'g4-f', mittel: 'g4-m', nah: 'g4-n', varianten: 3, breite: [3.5, 2.875, 2.25, 2.25], fuss: [.5, 0.655] },
    5: { id: 'g5', fern: 'g5-f', mittel: 'g5-m', nah: 'g5-n', varianten: 3, breite: [4.5, 3.75, 2.9375, 2.9375], fuss: [.5, 0.659] },
    6: { id: 'g6', fern: 'g6-f', mittel: 'g6-m', nah: 'g6-n', varianten: 2, breite: [5.5, 4.625, 3.75, 3.75], fuss: [.5, 0.679] },
    7: { id: 'g7', fern: 'g7-f', mittel: 'g7-m', nah: 'g7-n', breite: [6.75, 5.75, 4.625, 4.625], fuss: [.5, 0.693] } },
  globus: {
    6: { id: 'w6', fern: 'w6-f', breite: [2.75, 2.75, 2.75, 2.75], fuss: [.5, 0.733] },
    7: { id: 'w7', fern: 'w7-f', breite: [3.5, 3.5, 3.5, 3.5], fuss: [.5, 0.714] } } });
