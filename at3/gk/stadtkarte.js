// WAS DIE DATEI TUT: Stadt antippen: Stadtkarte und „Go there“. Bis dahin öffnet das Antippen eines Orts seinen Herrscher (reiche.js). Platzhalter aus GK0, gebaut wird es in GK44.
// Meldet sich mit GK.teil('stadtkarte', k => ({ … })) an; mögliche Haken: welt(), bild(t, dt), beschriften(g, belegt), auswahl(), groesse(), aus(). Alles über k steht im Kopf von gk.js.
GK.teil('stadtkarte', () => ({}));
