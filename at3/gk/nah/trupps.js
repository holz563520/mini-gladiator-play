// WAS DIE DATEI TUT: Suchtrupp, Nachttrupp und Hinterhalt in der neuen Nahansicht 1/8 bis 4× (Phase NK, NK15, NAHANSICHT_FAHRPLAN.md). Hauptkern, nur mit ?nk=1 geladen. Meldet die drei bei der Schicht für alles Bewegte (dinge.js) an, damit Bäume und Häuser sie verdecken.
// Wer wo geht, wie der Zug aussieht und was die Karten sagen, rechnen weiter suchkarte.js, nachtweg.js und wegkarte.js. Sie tragen sich in window.AT3TRUPPQ ein: { suche | nacht | hinterhalt: { nah(P), boden(P), tipp(d), folge(1), folgt() } } und legen dort statt auf weltCv alles in den Pinsel P.
// folge(1) kommt vor jedem Bild, bevor die Kamera gelesen wird: So steht, wem man folgt, ruhig in der Mitte, auch wenn er 40 Felder je Sekunde macht.
// Pinsel P: P.CX CY Z W H = Lage der Karte wie in weltkarte.js, nur in den Punkten dieser Fläche (Fuß eines Dings: fx, fy auf dem Schirm)
//   P.ding(id, bild, sx, sy, sw, sh, fx, fy, ax, ay, m, o) steht, wird verdeckt · P.oben(id, bild, x, y, o) Wimpel, Rufzeichen, Schilder: linke obere Ecke, feste Größe, über Bäumen, nachts lesbar · P.unten(id, bild, fx, fy, ax, ay, o) Spuren, Mondlicht: am Boden unter allem
//   o: Felder aus dem Kopf von dinge.js (umriss, rand, schatten, leuchtet, zu)
// window.AT3TRUPPS (nur solange die Karte da ist): an() zeigt die Schicht gerade? · frei(x, y) nichts daneben liegt noch auf weltCv (Stadtbild, alte Ausschnitte), sonst malt der alte Zeichner dort weiter · neu() noch ein Bild · licht(name, liste) · wehe(bild, t) Wimpel im Wind · koernig(bild, stufe) aufgelöst in 4 Stufen · neue(P) → k.nahKaefig, sobald seine Bilder für diese Stufe da sind, sonst null (NK12c5: neue Figuren, neuer Wagen, Käfig)
// Notausschalter ?nk15=0 (alles wie vorher auf weltCv). Kosten: nur was unterwegs und im Bild ist, höchstens rund 40 Bilder und 60 Spurstücke. Besitzer: NK15.
GK.teil('nahTrupps', K => {
  if (/[?&]nk15=0(?!\d)/.test(globalThis.location?.search || '')) return {};
  const Q = window.AT3TRUPPQ ||= {}, TIEF = 900, HOCH = 600, M = { ms: [], teile: 0, spuren: 0 }, an = () => !!K.spielNah?.an() && !!K.dinge?.an?.();
  // Dieselben Objekte in jedem Bild, je Quelle ein Topf
  const pinsel = () => { const topf = [], D = [], P = { D, S: null, CX: 0, CY: 0, Z: 1, W: 0, H: 0, f: 1 };
    const neu = (id, bild, sx, sy, sw, sh, m, o) => { const n = D.length, d = topf[n] ||= {}; d.id = id; d.bild = bild; d.sx = sx; d.sy = sy; d.sw = sw; d.sh = sh; d.m = m; d.umriss = o?.umriss ?? 1; d.zu = o?.zu ?? 0; d.rand = o?.rand; d.schatten = o?.schatten; d.leuchtet = o?.leuchtet ?? 0; D.push(d); return d };
    // Fuß auf dem Schirm → Feld der Welt; tiefer (Felder): so weit weiter vorn (+) oder hinten (−) gilt der Fuß, das Bild bleibt, wo es ist
    const fuss = (d, fx, fy, ax, ay, tiefer) => { const S = P.S, u = (fx - S.ox) / S.z + S.u, v = (fy - S.oy) / S.z + S.v; d.x = (u / 32 + v / 16) / 2 + tiefer; d.y = (v / 16 - u / 32) / 2 + tiefer; d.ax = ax; d.ay = ay + tiefer * 32 / d.m };
    P.ding = (id, bild, sx, sy, sw, sh, fx, fy, ax, ay, m = 1, o) => { if (bild) fuss(neu(id, bild, sx, sy, sw, sh, m, o), fx, fy, ax, ay, 0) };
    P.oben = (id, bild, x, y, o) => { if (bild) fuss(neu(id, bild, 0, 0, bild.width, bild.height, (o?.k || 1) / P.S.z, { umriss: 0, rand: 0, schatten: 0, leuchtet: 1, ...o }), x, y, 0, 0, HOCH) };
    P.unten = (id, bild, fx, fy, ax, ay, o) => { if (bild) fuss(neu(id, bild, 0, 0, bild.width, bild.height, o?.m || 1, { umriss: 0, rand: 0, schatten: 0, ...o }), fx, fy, ax, ay, -TIEF) };
    P.drin = (x, y, r) => x > -r && y > -r && x < P.W + r && y < P.H + r;
    P.auf = S => { D.length = 0; P.S = S; const Z = 1 / S.z, c = K.spielNah.cam(), n = Math.round((S.u - (c.x - c.y) * 32) / 19660800); P.Z = Z; P.W = S.b; P.H = S.h; P.CX = S.u + (S.b / 2 - S.ox) * Z - n * 19660800; P.CY = S.v + (S.h / 2 - S.oy) * Z - n * 9830400; P.f = K.spielNah.breite() / S.b; return P };
    return P };
  const quelle = (name, wer, haken, rang, hoechst) => { const P = pinsel(); K.dinge.quelle(name, { rang, hoechst, tipp: d => Q[wer]?.tipp?.(d) ?? false, liste(S) { const q = Q[wer]; if (!q || !an()) { P.D.length = 0; return P.D } const t = performance.now(); P.auf(S); q[haken](P); if (haken === 'nah' && P.D.length) { M.teile = P.D.length; M.ms.push(performance.now() - t); if (M.ms.length > 2000) M.ms.shift() } if (haken === 'boden') M.spuren = P.D.length; return P.D } }) };

  // Wimpel im Wind: vier Bilder, Spalten um einen Punkt versetzt, die Stange bleibt
  const WEHT = new WeakMap(), leinen = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  const wehe = (b, t) => { if (K.still) return b; let L = WEHT.get(b); if (!L) { L = [0, 1, 2, 3].map(i => { const c = leinen(b.width, b.height), g = c.getContext('2d'); g.drawImage(b, 0, 0, 1, b.height, 0, 0, 1, b.height); for (let x = 1; x < b.width; x++) g.drawImage(b, x, 0, 1, b.height, x, x < 3 ? 0 : Math.round(.5 + .5 * Math.sin(x * .8 - i * Math.PI / 2)), 1, b.height); return c }); WEHT.set(b, L) } return L[Math.floor(t / 170) & 3] };
  // Halb durchsichtig gibt es in der Schicht nicht: Punkte fallen nach festem Raster weg (Stufe 1 bis 3 von 4 bleibt)
  const KORN = new WeakMap(), RASTER = [0, 2, 3, 1];
  const koernig = (b, s) => { if (s > 3) return b; let L = KORN.get(b); if (!L) KORN.set(b, L = []); if (!L[s]) { const c = leinen(b.width, b.height), g = c.getContext('2d'), I = b.getContext('2d').getImageData(0, 0, b.width, b.height), d = I.data; for (let y = 0, i = 3; y < b.height; y++) for (let x = 0; x < b.width; x++, i += 4) if (RASTER[(y & 1) * 2 + (x & 1)] >= s) d[i] = 0; g.putImageData(I, 0, 0); L[s] = c } return L[s] };

  let da = false; const api = { an, frei: (x, y) => K.spielNah.frei(x, y), neu: () => { K.neu = true }, licht: (n, L) => { if (api.an()) K.nah.licht(n, L) }, lichtAus: n => K.nah?.licht?.(n, null), wehe, koernig, neue: P => K.nahKaefig?.bereit?.(P) ? K.nahKaefig : null, still: () => !!K.still, k: K, mess: M };
  return { mess: M,
    bild() { if (da) { const ja = an(); if (ja) for (const n in Q) Q[n].folge(1); K.folgt = ja && Object.values(Q).some(q => q.folgt()); return } if (!K.spielNah || !K.dinge?.quelle) return; da = true; window.AT3TRUPPS = api; quelle('spuren', 'suche', 'boden', 1, 60); quelle('suche', 'suche', 'nah', 90, 40); quelle('hinterhalt', 'hinterhalt', 'nah', 85, 60); quelle('nacht', 'nacht', 'nah', 88, 12) },
    aus() { if (window.AT3TRUPPS === api) window.AT3TRUPPS = null } } });
