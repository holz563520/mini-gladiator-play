// WAS DIE DATEI TUT: Biom „Gebirge (liefert Berge für alle Biome)“ der Globuskarte (Zone 14, Schritt GK11, aus mit ?gk11=0). Platzhalter aus GK0: Alles kommt noch aus der Skizze (skizze/skizze.js).
// Jedes Feld ersetzt genau einen Teil, was fehlt, bleibt Skizze. Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“, Beispiel mit allen Feldern: tests/gk-probebiom.js.
// Berge für alle Biome: Stempel mit den Kennungen berg-fels, berg-schnee, berg-braun, berg-huegel ersetzen die gemalten Berge der Skizze in jeder Zone.
GK.biom({ zone: 14, name: 'gebirge' });
