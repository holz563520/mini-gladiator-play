// WAS DIE DATEI TUT: Stadtbewohner mit Tageslauf und Leute im Umland in der neuen Nahansicht (Phase NK, NK12a, NAHANSICHT_FAHRPLAN.md). Hauptkern, nur mit ?nk=1 geladen.
// Wer wo geht, rechnen weiter stadtleben.js und nahverkehr.js (malen(…, N)): dieselbe Auswahl, Lage, Haltung und dasselbe Bild wie auf weltCv. Statt zu malen legen sie jede Figur in den Korb N, hier wird daraus ein Ding für dinge.js.
// Häuser und Bäume verdecken sie damit von selbst, nachts gilt das Licht der Karte. In der Stadt verschwindet hinter dem Haus, wer dahinter geht (wie bisher), im Umland bleibt ein gepunkteter Umriss.
// start(H) ruft weltkarte.js, sobald die Karte steht. H = { an() Karte zeigt die Nähe?, api Zugang wie RHAPI, dazu frei(x, y) = liegt dort nichts auf weltCv?, stadt() stadtleben.js | null, umland() nahverkehr.js | null (nur mit „Traffic“), lage() → [CX, CY, Z, W, H], kaesten(t), mess(name, ms) }
// Wo daneben noch ein Bild auf weltCv liegt (?nk9=0, alte Stadtpläne), malt weiter der alte Zeichner, sonst läge es über ihnen: rest(name) sagt, ob es solche Leute gibt. Höchstens 100 Bewohner und 60 im Umland (Vorschläge, Regel 11),
// darüber entscheidet die feste Zahl jeder Person, damit immer dieselben da sind. Notausschalter ?nk12a=0 (alter Zeichner). Besitzer: NK12a, danach NK12b.
GK.teil('nahLeute', K => {
  const aus = /[?&]nk12a=0(?!\d)/.test(globalThis.location?.search || ''), M = { stadt: [], umland: [] }; let H = null, geht = false;
  const ersatz = farbe => { const c = document.createElement('canvas'); c.width = 6; c.height = 20; const g = c.getContext('2d'); g.fillStyle = farbe; g.fillRect(0, 0, 6, 20); return c };
  // Je Quelle ein Korb mit denselben Objekten in jedem Bild. bild = null: Blatt noch nicht da, schlichter Umriss in Mannsgröße
  const korb = (max, umriss, farbe) => { const topf = [], L = []; let leer = null; const N = { L, max, rest: 0, neu() { L.length = 0; N.rest = 0 },
    // Mehr Leute im Bild als max: die mit der kleinsten festen Zahl bleiben, damit niemand flackert (Reihenfolge der Liste bleibt)
    kuerzen(D, zahl, imBild) { const B = D.filter(imBild); if (B.length <= max) return B; const S = B.map(zahl).sort((a, b) => a - b)[max - 1]; return B.filter(e => zahl(e) <= S) },
    lege(wer, bild, sx, sy, sw, sh, x, y, ax, ay) { const n = L.length, d = topf[n] ||= { m: 1, umriss, rand: 1, schatten: 11, leuchtet: 0 }; if (!bild) { bild = leer ||= ersatz(farbe); sx = sy = 0; sw = 6; sh = 20; ax = 3; ay = 20 } d.id = wer.k * 1e6 + wer.nr; d.wer = wer; d.bild = bild; d.sx = sx; d.sy = sy; d.sw = sw; d.sh = sh; d.x = x; d.y = y; d.ax = ax; d.ay = ay; d.nr = 0; wer.d = d; L.push(d) } }; return N };
  const T = { stadt: korb(100, 0, '#3e3934'), umland: korb(60, 1, '#4a3f30') };
  const quelle = name => () => { const N = T[name], t = performance.now(), q = H.an() && H[name](); N.neu(); if (!q) return N.L; H.kaesten(t); if (q.malen(H.api, ...H.lage(), N)) geht = true; const ms = performance.now() - t; H.mess(name, ms); M[name].push(ms); if (M[name].length > 2000) M[name].shift(); return N.L };
  const an = () => !aus && !!H && !!K.dinge?.an?.();
  // Geht jemand, kommt das nächste Bild erst zu Beginn des nächsten Takts dazu: K.neu gleich hier hieße „nie fertig“, dann malte die Karte weltCv im Kreis neu und nichts gälte je als scharf
  return { an, bild() { if (geht) { geht = false; if (!K.verdeckt) K.neu = true } }, rest: name => T[name].rest > 0, mess: M,
    start(h) { if (aus || !K.dinge) return; H = h; K.dinge.quelle('stadt', { rang: 30, hoechst: T.stadt.max, liste: quelle('stadt'), tipp: d => H.stadt()?.zeig(d.wer) }); K.dinge.quelle('umland', { rang: 20, hoechst: T.umland.max, liste: quelle('umland'), tipp: d => H.umland()?.zeig(d.wer) }) } };
});
