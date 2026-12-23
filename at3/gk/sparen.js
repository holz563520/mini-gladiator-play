// WAS DIE DATEI TUT: Selbsttätige Sparstufen der Globuskarte (Phase GK, GK51): misst beim Ziehen und Fliegen den Abstand der gezeigten Bilder und nimmt erst dann etwas weg, wenn es stockt. Wird das Gerät wieder schnell, kommt alles zurück.
// Stufen (jede enthält die vorigen): 0 alles · 1 ohne Lichter auf dem Wasser · 2 Eigenbewegung 5 statt 10 Mal je Sekunde · 3 ohne Wolken und Polarlicht · 4 Reichsgrenzen als Linie ohne farbigen Saum (teuerster Teil des Bilds)
//   5 neue Kacheln ohne Kleinkram · 6 nur ein Helferkern (die übrigen enden, ihr Speicher wird frei) · 7 gröbere Zeichenfläche.
// Regel: Ein Satz sind 45 Bilder in Bewegung. Liegt die Mitte über der Grenze der nächsten Stufe, geht es eine Stufe hinunter. Zeigt das Gerät auch ohne Arbeit nur 30 Bilder je Sekunde (Energiesparmodus), zählt das nicht als Stocken.
//   Hinauf geht es erst nach 60 s ohne Stocken; war das zu früh, dauert der nächste Versuch doppelt so lang (höchstens 16 Minuten), damit nichts hin und her springt.
// Schnittstelle: k.sparen.stufe() · takt() = ms zwischen zwei Schritten der Eigenbewegung · licht(), wolken(), grenzen(), karg(), einKern() → ja/nein, pix() = CSS-Punkte je Bildpunkt · fest(n | null) hält eine Stufe fest (Messen, Tests).
// Schalter: ?gk51=0 (nie sparen) · ?spar=0…7 (feste Stufe). Werkzeuge und Tests ohne Grafikkarte stehen über self.GK_SPAREN = false fest auf 0 (tools/gk-lib.cjs). Hauptkern, je Bild eine Zeitdifferenz. Besitzer: GK51.
GK.teil('sparen', K => {
  const STUFEN = ['alles', 'ohne Wasserlichter', 'halber Takt', 'ohne Wolken', 'schmale Grenzen', 'ohne Kleinkram', 'ein Kern', 'gröbere Fläche'], GRENZE = [40, 40, 40, 40, 50, 50, 60], SATZ = 45, RUHIG = 60000, HOECHST = 960000, MAX = STUFEN.length - 1;
  const zeile = /[?&]spar=([0-7])\b/.exec(location.search), aus = !GK.schalter(51) || self.GK_SPAREN === false && !zeile; let fest = zeile ? +zeile[1] : null, s = fest ?? 0;
  let vor = 0, vorher = false, warte = 0, seit = 0, frist = RUHIG, hoch = -1e9, laeuft = [], leer = []; const verlauf = [], mitte = L => L.slice().sort((a, b) => a - b)[L.length >> 1];
  const setze = (n, t, grund) => { n = GK.kl(n, 0, MAX); if (n === s) return; const kleiner = (n > 6) !== (s > 6); s = n; seit = t; warte = t + 1000; laeuft.length = 0; verlauf.push([Math.round(t), n, grund]); if (verlauf.length > 40) verlauf.shift(); if (kleiner) K.flaeche(); if (s > 5) K.kerne.einer(); K.neu = true };
  // Erste Sekunden, Drehen, Rückkehr aus dem Hintergrund und Neuaufbau der Grafik zählen nicht
  const pause = ms => { warte = Math.max(warte, performance.now() + ms); vorher = false; laeuft.length = 0 };
  K.hoere(document, 'visibilitychange', () => pause(2000)); K.hoere(K.cv, 'webglcontextrestored', () => pause(3000));
  if (s > 5) K.kerne.einer();
  return { STUFEN, stufe: () => s, takt: () => s > 1 ? 200 : 100, licht: () => s < 1, wolken: () => s < 3, grenzen: () => s < 4, karg: () => s > 4, einKern: () => s > 5, pix: () => s > 6 ? GK.PIX * 1.5 : GK.PIX, pause,
    fest(n) { fest = n; if (n != null) setze(n, performance.now(), 'fest') }, werte: () => ({ stufe: s, name: STUFEN[s], bildMs: laeuft.length ? mitte(laeuft) : 0, leerMs: leer.length ? mitte(leer) : 0, verlauf }),
    welt() { pause(3000) }, groesse() { pause(600) },
    bild(t) { const d = t - vor, g = K.gemalt; vor = t; K.gemalt = false; const beide = g && vorher; vorher = g; if (aus || fest != null || t < warte || d > 1000 || d <= 0 || !K.erde || K.kugel.verloren()) return;
      if (!g) { leer.push(d); if (leer.length > 30) leer.shift(); return } if (!beide) return;      // nur Bilder in Bewegung: zwei gemalte hintereinander
      laeuft.push(d); if (laeuft.length < SATZ) return; const m = mitte(laeuft), ruhe = leer.length > 9 ? mitte(leer) : 0, stockt = n => m > Math.max(GRENZE[n], ruhe * 1.3); laeuft.length = 0;
      if (s < MAX && stockt(s)) { if (t - hoch < 30000) frist = Math.min(HOECHST, frist * 2); setze(s + 1, t, Math.round(m)) } else if (s && stockt(s - 1)) seit = t; else if (s && m < GRENZE[s - 1] * .7 && t - seit > frist) { hoch = t; setze(s - 1, t, Math.round(m)) } } } });
