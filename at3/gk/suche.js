// WAS DIE DATEI TUT: Suche und Filter. Bis dahin sucht das Feld in der Leiste über reichdaten.finde(text). Platzhalter aus GK0, gebaut wird es in GK45.
// Meldet sich mit GK.teil('suche', k => ({ … })) an; mögliche Haken: welt(), bild(t, dt), beschriften(g, belegt), auswahl(), groesse(), aus(). Alles über k steht im Kopf von gk.js.
GK.teil('suche', () => ({}));
