// WAS DIE DATEI TUT: Nahbereich der Globuskarte, 1/256 bis 1/16: echte Lage, Gelände im Maßstab, Stadtpläne, Wege, Außenposten, Übergabe an 1/8. Platzhalter aus GK0, gebaut wird es in GK6.
// Läuft im Helferkern (kern.js) und im Hauptkern (lage.js fragt GK.stMax). GK6 setzt GK.stMax = 8 und liefert GK.nah.kachel(st, kx, ky) für die Kachelstufen 4 bis 8.
GK.nah = null;
