// WAS DIE DATEI TUT: Biom „Flüsse und Seen“ der Globuskarte (Zone 15, Schritt GK24, aus mit ?gk24=0). Platzhalter aus GK0: Alles kommt noch aus der Skizze (skizze/skizze.js).
// Jedes Feld ersetzt genau einen Teil, was fehlt, bleibt Skizze. Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“, Beispiel mit allen Feldern: tests/gk-probebiom.js.
// Zone 15 ist keine Klimazone, sondern gilt überall: boden.toene = [Wasser, Ufer] färbt alle Flüsse.
GK.biom({ zone: 15, name: 'fluesse' });
