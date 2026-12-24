// WAS DIE DATEI TUT: Außenposten und Gehöfte auf der Globuskarte (Phase GK, GK34), Anzeigeteil im Hauptkern: Namen ab 1/128, Antippen ab 1/256, Schild mit der Auskunft am Posten. Die Bilder malt nah.js im Helferkern.
// Lage, Art, Name und Auskunft kommen einmal je Posten vom Helferkern (nah.js melden, Nachricht „posten“); hier wird nichts gerechnet und nichts erfunden. Höchstens 12.000 kleine Einträge (so viele hat die Welt), nach Erdzellen geordnet.
// Antippen (Rang 110, vor dem Spiel): Schild mit Name, Leuten und Entfernung (Text posten.zeile). Im Spiel öffnet sich dazu die vorhandene Auskunft: ab 1/64 der Betrieb selbst (Plunder, raubwahl.js), in 1/256 und 1/128 der eigene Ort mit seiner Postenliste
//   („Plunder a place here“, „Deal with an outpost“). Startplatz-Wahl und Hinterhalt-Platzieren gehen vor. Ein Tipp daneben, Escape oder Zurück schließt das Schild.
// Für andere Teile: k.posten.bei(px, py) → Eintrag | null · k.posten.sichtbar() → Einträge im Bild · k.posten.alle (Map, Schlüssel Ort · 16 + Nummer; GK45 Suche) · k.posten.waehle(e). Notausschalter ?gk34=0. Besitzer: GK34.
GK.teil('posten', K => {
  if (!GK.schalter(34)) return {};
  const { GW, ZF, um, kl } = GK, L = K.lage, alle = new Map(), zellen = new Map(), AB = 5, NAMEN = 6, HOECHST = 40; let wahl = null, treff = [];
  K.kerne.auf('posten', d => { for (const e of d.liste) { if (alle.has(e.key)) continue; alle.set(e.key, e); const z = Math.floor(e.y / ZF) * GW + Math.floor(e.x / ZF); if (!zellen.has(z)) zellen.set(z, []); zellen.get(z).push(e) } K.neu = true });
  // Posten im Bild: [Mitte x, Mitte y, Breite, Höhe (Bild in CSS-Punkten), Eintrag, Fuß y], von hinten nach vorn
  const sicht = () => { if (L.stufe() < AB || !alle.size) return []; const z = L.k.z, st = L.stufe(), je = z / L.rast[st - 1] * GK.PIX, aus = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const A = L.ansicht();
    for (const [px, py] of [[0, 0], [K.B, 0], [0, K.H], [K.B, K.H]]) { const X = px - A.ox, Y = py - A.oy, dx = (A.ia * X + A.ib * Y) / A.z, dy = (A.ic * X + A.id * Y) / A.z; x0 = Math.min(x0, dx); x1 = Math.max(x1, dx); y0 = Math.min(y0, dy); y1 = Math.max(y1, dy) }
    for (let y = Math.max(0, Math.floor(A.y + y0) - 1); y <= Math.min(299, Math.ceil(A.y + y1)); y++) for (let x = Math.floor(A.x + x0) - 1; x <= Math.ceil(A.x + x1); x++) { const Z = zellen.get(y * GW + um(x)); if (!Z) continue;
      for (const e of Z) { const p = L.aufZ((e.x + .5) / ZF, (e.y + .5) / ZF); if (!p || p[0] < -40 || p[1] < -20 || p[0] > K.B + 40 || p[1] > K.H + 60) continue; const [w, h, f] = st < 7 || e.wasser ? e.bild : [40, 30, 18]; aus.push([p[0], p[1] - (f - h / 2) * je, w * je, h * je, e, p[1] + (h - f) * je]) } }
    return aus.sort((a, b) => a[5] - b[5]) };
  const schrift = (g, n) => { g.font = n + 'px ' + K.schrift; g.textAlign = 'center'; g.textBaseline = 'middle' };
  const waehle = e => { if (e === wahl) return; K.bedienung.merke({ e: wahl }, d => { wahl = d.e; K.neu = true }); wahl = e; K.neu = true };
  K.bedienung.beiSchliessen(() => wahl ? (wahl = null, K.neu = true) : false);
  // Schild am gewählten Posten, immer ganz im Bild und nie auf dem Posten selbst
  // Rechter Rand der freien Karte: Im Spiel liegt rechts das Textblatt mit der Auskunft (am Handy unten, dann gilt die ganze Breite)
  const breite = () => { let r = K.B; for (const e of document.querySelectorAll('html.vbBlatt main, html.vbBlatt main>.papier')) { const b = e.getBoundingClientRect(); if (b.width && b.width < K.B * .7 && b.height > 80 && b.left > K.B * .4) r = Math.min(r, b.left) } return r };
  const tafel = (g, t) => { const KB = breite();
    const [name, ...rest] = [wahl.name, ...wahl.zeile.split(' · ').slice(1)], z = [rest[0], rest.slice(1).join(' · ')].filter(Boolean); schrift(g, 20); const platz = Math.min(KB - 16, 460), zeilen = []; let q = ''; for (const w of name.split(' ')) { if (q && g.measureText(q + ' ' + w).width > platz - 28) { zeilen.push([q, 20]); q = w } else q = q ? q + ' ' + w : w } zeilen.push([q, 20]); for (const s of z) zeilen.push([s, 17]);
    let b = 0; for (const [s, n] of zeilen) { schrift(g, n); b = Math.max(b, g.measureText(s).width) } b = Math.round(b) + 28; const h = zeilen.length * 21 + 14, x = Math.round(kl(t[0] - b / 2, 6, Math.max(6, KB - b - 6))), oben = t[1] - t[3] / 2 - h - 12, y = Math.round(oben > 6 ? oben : t[5] + 12);
    g.strokeStyle = '#a3271f'; g.lineWidth = 3; g.strokeRect(Math.round(t[0] - t[2] / 2) - 5, Math.round(t[1] - t[3] / 2) - 5, Math.round(t[2]) + 10, Math.round(t[3]) + 10); g.fillStyle = '#2e1c0e'; g.fillRect(x - 3, y - 3, b + 6, h + 6); g.fillStyle = '#e6cf9c'; g.fillRect(x, y, b, h); g.fillStyle = '#a3271f'; g.fillRect(x, y, b, 4);
    zeilen.forEach(([s, n], i) => { schrift(g, n); g.fillStyle = n > 17 ? '#2e1c0e' : '#5f3d23'; g.fillText(s, x + b / 2, y + 18 + i * 21) }) };
  // Im Spiel: vorhandene Auskunft über denselben Weg wie jedes Antippen (anschluss.js, Rang 100). Lage weit außerhalb des Bilds, damit dort weder Stadt noch Reisender dazwischenkommt; die Weltstelle sagt, worum es geht
  const spiel = () => GK.tipps.find(t => t.art === 'spiel'), besetzt = () => { const S = window.AT3SPIEL, W = window.AT3WEGKARTE; return !!(spiel() && (S?.karte?.() && !S.karte().kam() || W?.zustand?.().an)) };
  let fenster = 0;      // 1 = Betrieb angetippt, 2 = sein Fenster ist offen
  const auskunft = e => { const s = spiel(); if (!s) return; const nah = L.stufe() >= 7; fenster = nah && GK.schalter(54) ? 1 : 0; s.fn(K, -1e5, -1e5, nah ? [(e.x + .5) / ZF, (e.y + .5) / ZF] : [(e.ort[0] + .5) / ZF, (e.ort[1] + .5) / ZF]); for (const ms of [250, 900]) setTimeout(() => { K.neu = true }, ms) };      // das Textblatt geht erst danach auf: Schild rückt daneben
  const bei = (px, py) => { const t = K.bedienung.treffer(treff, px, py); return t && t[4] };
  GK.tipp('posten', 110, (k, px, py) => { if (k !== K || besetzt()) return false; const e = L.stufe() < AB ? null : bei(px, py); if (!e) { if (wahl) { wahl = null; K.neu = true } return false } waehle(e); auskunft(e); return true });
  // „Back“ aus dem Fenster des Betriebs führt auf die Karte, nicht erst in den Feldtext dahinter, den niemand geöffnet hat (GK54)
  const nachFenster = () => { const V = window.AT3VB, a = !!V?.blatt?.(), F = !!document.getElementById('rwF') || a && (V.weltkarten?.offen() || []).some(i => !['karte', 'weltInfo', 'nahKarte'].includes(i)); if (F) fenster = 2; else if (fenster === 2) { fenster = 0; if (a) V.blatt(false) } };
  return { alle, bild() { if (fenster) nachFenster() }, bei, waehle, wahl: () => wahl, sichtbar: () => treff.map(t => t[4]),
    beschriften(g) { treff = sicht(); if (L.stufe() >= NAMEN) { const lang = L.stufe() > 7; let n = 0; schrift(g, 16); for (const t of treff) { if (n >= HOECHST) break; if (t[4] === wahl) continue; const s = lang ? t[4].name : t[4].kurz, w = g.measureText(s).width / 2 + 5;
          for (const y of [t[5] + 11, t[1] - t[3] / 2 - 12]) { if (!K.schilder.platz([t[0] - w, y - 10, t[0] + w, y + 10])) continue; g.fillStyle = '#2e1c0edd'; g.fillRect(Math.round(t[0] - w), Math.round(y - 9), Math.round(w * 2), 18); g.fillStyle = '#f3e3b9'; g.fillText(s, t[0], y + 1); n++; break } } }
      if (wahl) { const t = treff.find(q => q[4] === wahl); const f = K.suche?.fund?.(); if (t && !(GK.schalter(54) && f && f.a === 'posten' && f.id === wahl.key)) tafel(g, t) } } } });
