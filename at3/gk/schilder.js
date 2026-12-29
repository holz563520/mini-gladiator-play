// WAS DIE DATEI TUT: Beschriftung der Globuskarte (Phase GK, GK40): Ortsnamen nach Größe, „Your Ludus“, Marktschilder (Ware, Preis, Bann-Siegel), Sucht-Schilder, Holzschilder mit Humor. Nichts überlappt, nichts flackert beim Ziehen.
// Meldestelle für alle: k.schilder.platz([x0, y0, x1, y1], rang) → true und reserviert, wenn frei (Bildpunkte, je Bild neu fragen, nur bei true malen). Kleiner Rang = wichtiger, feste Reihenfolge in k.schilder.RANG:
//   0 fest (Leiste, gesperrte Flächen) · 10 Ludus · 20 Banner · 30 bis 35 Ortsnamen, Hauptstadt zuerst · 40 Markt und Sucht · 45 Grenzschilder · 50 Posten · 60 Schilder am Weg · 70 Sprüche. Ohne Rang gilt 20 vor den Namen (Banner), danach 50.
//   Wer erst nach den Namen fragt, aber wichtiger ist (Rang unter 40) und auf ein Schild trifft, bekommt false und ist vorgemerkt: Im nächsten Bild weicht das unwichtigere Schild.
// Kein Flackern: Entschieden wird einmal, und zwar RAND Punkte außerhalb des Bilds. Solange nur gezogen wird, bleibt die Entscheidung stehen; Neues mitten im Bild (auch ein Banner auf einem Namen) wartet, bis die Karte ruht.
//   Beim Zoomen wird neu verteilt, Sichtbares behält bei Gleichstand seinen Platz. Neues blendet weich ein.
// Holzschilder: k.schilder.holz([x, y], text) → true, wenn gemalt; nie auf einer Stadt, kein Spruch doppelt. Sprüche je Biom aus biome/<name>.js, an Flüssen auch die von Zone 15, an Orten aus sprache/gk-schilder-en.json.
// Märkte: K.o.markt (Haken in weltkarte.js) = { an(), stand(), anfang(), schild(k) → { id, text, ampel, ban, sucht } | null, ende(), tipp(k, name) }, k = Nummer des Orts. Ampel immer Farbe und Zeichen.
// Kosten: Beim Ziehen wird die Verteilung nur verschoben und erst nach STRECKE Punkten Weg neu gerechnet, beim Zoomen kommen neue Sprüche erst in Ruhe dazu. Jedes Schild wird einmal vorgezeichnet und danach nur kopiert (höchstens BILDER gemerkt, BACK ms je Bild), gerechnet wird nur mit Orten im Bild samt Rand. Hauptkern. Notausschalter ?gk40=0 (Fassung davor, Märkte in der alten Ansicht). Besitzer: GK40.
if (GK.schalter(40)) GK.teil('schilder', K => {
  const { um, kl, h2, GW, GH, N } = GK, L = K.lage, k = L.k, jetzt = () => performance.now();
  const RANG = { fest: 0, ludus: 10, banner: 20, ort: 30, markt: 40, grenze: 45, posten: 50, weg: 60, spruch: 70 }, RAND = 320, RUHE = 140, BLENDE = 140, BILDER = 700, BACK = 1, STRECKE = 180;
  const PX = [16, 16, 16, 16, 17, 18, 21, 25], HALB = [40, 40, 45, 70, 100, 115, 160, 210];      // Schriftgröße und halbe Planseite in Feldern (nah.js) je Ortsgröße
  let g = K.g, belegt = [], alt = [], bauten = [], treffer = [], namen = [], maerkte = [], sicht = [], texte = new Set(), merk = new Map(), nr = 0, phase = 0, gesetzt = false, nummer = new Map(), zellen = new Map(), T = null;
  let A = null, vor = null, eben = false, zoomt = true, zieht = false, schub = [0, 0], letzteFahrt = -1e9, ruhte = true, vormerk = [], vormerkNeu = [], stand = '', schriftDa = false, blendet = false, backAb = 0, spaeter = [], leicht = false, weit = 1e9, klemmt = false, satz = [], reihe = [];      // leicht = nur verschieben, satz und reihe = Namen mit Märkten und Sprüche der letzten Verteilung

  let neuStand = '', besitz = [];      // besitz = Bilder der Arenen und des eigenen Besitzes (GK41), Holzschilder weichen ihnen

  // ── Vorgezeichnete Schilder ──
  const breiten = new Map(), bilder = new Map(), mess = document.createElement('canvas').getContext('2d');
  const breite = (t, n) => { const s = n + t; let w = breiten.get(s); if (w === undefined) { mess.font = n + 'px ' + K.schrift; w = Math.ceil(mess.measureText(t).width); if (breiten.size > 6000) breiten.clear(); breiten.set(s, w) } return w };
  const bild = (s, w, h, malen) => { let b = bilder.get(s); if (b) { bilder.delete(s); bilder.set(s, b); return b } if (jetzt() > backAb && zieht) { spaeter.push(1); return null }
    const c = document.createElement('canvas'), d = K.dpr; c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); const x = c.getContext('2d'); x.scale(d, d); x.textBaseline = 'middle'; malen(x, (f, ...q) => { x.fillStyle = f; x.fillRect(...q) }, (t, n, X, Y, f) => { x.font = n + 'px ' + K.schrift; x.fillStyle = f; x.fillText(t, X, Y) }); b = { c, w, h }; bilder.set(s, b); if (bilder.size > BILDER) bilder.delete(bilder.keys().next().value); return b };
  // Ortsname: Pergamentstreifen; Großstadt mit rotem Rand oben und unten, Hauptstadt als rotes Band mit eingeschnittenen Enden
  const nameMass = (t, gr) => { const n = PX[gr], e = gr > 6 ? 12 : 0; return [breite(t, n) + 14 + 2 * e, n + (gr > 5 ? 9 : 6)] };
  const nameBild = (t, gr) => { const [w, h] = nameMass(t, gr), n = PX[gr]; return bild('n' + gr + t, w, h, (x, f, s) => {
    if (gr > 6) { for (const l of [0, w - 16]) { f('#2e1208', l, 5, 16, h - 5); f('#7d1b14', l + 2, 7, 12, h - 9) } for (let i = 0; i < 6; i++) { x.clearRect(0, h / 2 + 2 - (5 - i), 6 - i, 2 * (5 - i) + 1); x.clearRect(w - 6 + i, h / 2 + 2 - (5 - i), 6 - i, 2 * (5 - i) + 1) } f('#2e1208', 10, 0, w - 20, h - 2); f('#a3271f', 12, 2, w - 24, h - 6); f('#c8503a', 12, 2, w - 24, 2); f('#d9a441', 14, h - 7, w - 28, 1); s(t, n, 19, h / 2 - 1, '#fff3d6'); return }
    f('#2e1c0e', 0, 0, w, h); f('#e6cf9c', 2, 2, w - 4, h - 4); f('#f6e7bd', 2, 2, w - 4, 2); f('#c9a868', 2, h - 4, w - 4, 2); if (gr > 5) { f('#a3271f', 2, 4, w - 4, 2); f('#a3271f', 2, h - 6, w - 4, 2) } s(t, n, 7, h / 2 + 1, gr > 5 ? '#7d1b14' : '#2e1c0e') }) };
  // Marktschild: dunkles Brett, Preiszeichen (grün nach unten, ocker Strich, rot nach oben), Ware, rotes Bann-Siegel. Sucht: violettes Brett mit Flasche
  const MH = 22, marktMass = m => 26 + (m.sucht ? 12 : 0) + breite(m.text, 16) + (m.ban ? breite(m.ban, 16) + 16 : 0) + 6;
  const marktBild = m => { const w = marktMass(m); return bild(['m', m.text, m.ampel, m.ban || '', m.sucht ? 1 : 0].join('|'), w, MH, (x, f, s) => { const [r, i, o] = m.sucht ? ['#1f0f24', '#4a2752', '#6c3f74'] : ['#1f140b', '#4a3220', '#6b4a30']; f(r, 0, 0, w, MH); f(i, 2, 2, w - 4, MH - 4); f(o, 2, 2, w - 4, 2);
    const a = m.ampel; f('#1a1008', 4, 4, 15, 14); f(a === 'cheap' ? '#5f9a34' : a === 'dear' ? '#c23a2a' : '#d9a441', 5, 5, 13, 12); if (a === 'fair') { f('#1a1008', 7, 8, 9, 2); f('#1a1008', 7, 12, 9, 2) } else for (let q = 0; q < 5; q++) f(a === 'dear' ? '#fff3d6' : '#fff3d6', 7 + q, a === 'dear' ? 12 - q : 9 + q, 9 - 2 * q, 1);
    let l = 24; if (m.sucht) { f('#1f0f24', l, 4, 9, 14); f('#9fd0a0', l + 3, 5, 3, 4); f('#9fd0a0', l + 1, 9, 7, 8); f('#3f7a48', l + 1, 12, 7, 5); l += 12 } s(m.text, 16, l, MH / 2 + 1, '#fbeec6');
    if (m.ban) { const b = breite(m.ban, 16) + 10, X = w - b - 4; f('#fff3d6', X, 3, b, MH - 6); f('#a3271f', X + 1, 4, b - 2, MH - 8); s(m.ban, 16, X + 5, MH / 2 + 1, '#fff3d6') } }) };
  // Holzschild auf einem Pfosten, drei Formen: Brett, Pfeil, angeknabbertes Brett. Fuß in der Mitte unten
  const holzMass = t => [2 * Math.round(breite(t, 16) / 2 + 9) + 12, 44], holzBild = t => { const [w, h] = holzMass(t), form = GK.mix(t.length * 31 + t.charCodeAt(0) * 7 + t.charCodeAt(t.length >> 1)) % 3; return bild('h' + t, w, h, (x, f, s) => { const l = 6, b = w - 12, m = w / 2;
    f('#0000003a', m - 1, h - 3, 13, 3); f('#2f2319', m - 4, 20, 8, h - 21); f('#7a5a39', m - 2, 20, 4, h - 23); f('#2f2319', l - 2, 0, b + 4, 24); f('#8e6c42', l, 2, b, 20); f('#a58251', l, 2, b, 2); f('#664a2f', l, 18, b, 4); f('#7b5c38', l + 12, 14, b * .3, 1); f('#7b5c38', l + b * .55, 7, b * .25, 1);
    if (form === 1) for (let i = 0; i < 6; i++) { f('#2f2319', w - 6 + i, 2 + i * 2, 1, 20 - i * 4 + 0); if (i < 4) f('#8e6c42', w - 7 + i, 3 + i * 2, 1, 18 - i * 4) } if (form === 2) { x.clearRect(w - 9, 0, 9, 5); f('#2f2319', w - 11, 4, 7, 2); x.clearRect(4, 19, 5, 5); f('#2f2319', 6, 17, 4, 2) }
    f('#d6caa8', l + 2, 5, 2, 2); if (form !== 2) f('#d6caa8', l + b - 4, 5, 2, 2); const X = m - breite(t, 16) / 2; s(t, 16, X + 1, 14, '#2f2319'); s(t, 16, X, 13, '#fcf6dc') }) };
  const setze = (b, x, y, t0) => { if (!b || x > K.B || y > K.H || x + b.w < 0 || y + b.h < 0) return; const a = t0 && !K.still ? (jetzt() - t0) / BLENDE : 1; if (a < 1) { g.globalAlpha = Math.max(.08, a); blendet = true } g.drawImage(b.c, x, y, b.w, b.h); g.globalAlpha = 1 };

  // ── Platz ──
  const imBild = (r, rand = 0) => r[2] > rand && r[0] < K.B - rand && r[3] > rand && r[1] < K.H - rand;
  const stoert = (r, e = 0) => { for (const a of belegt) if (r[2] - e > a[0] && r[0] + e < a[2] && r[3] - e > a[1] && r[1] + e < a[3]) return a; return null };
  const verboten = (r, rang) => vormerk.some(a => a[4] < rang && r[2] > a[0] && r[0] < a[2] && r[3] > a[1] && r[1] < a[3]);
  const frei = r => !stoert(r), nimm = (r, rang, was) => { const q = [r[0], r[1], r[2], r[3], rang, was]; belegt.push(q); return q };
  // Dasselbe Schild wie im letzten Bild? Auf der Karte wandert beim Ziehen alles um denselben Schub, auf der Kugel jedes für sich (seine Weltstelle a[8] neu gerechnet)
  const wandern = () => { for (const a of alt) { let x = schub[0], y = schub[1]; if (!eben) { if (a[4] === RANG.fest || !a[8]) { a[6] = 1; continue } const p = L.bilde(A, a[8][0], a[8][1]); x = p[0] - (a[0] + a[2]) / 2; y = p[1] - (a[1] + a[3]) / 2 } a[0] += x; a[2] += x; a[1] += y; a[3] += y } };
  const bekannt = (r, rang) => { const e = eben ? 3 : 7; return alt.find(a => !a[6] && a[4] === rang && Math.abs(a[0] - r[0]) < e && Math.abs(a[1] - r[1]) < e && Math.abs(a[2] - a[0] - r[2] + r[0]) < 3) };
  // Mitten im Bild? Am Bildrand und am Rand der Kugel darf auch beim Ziehen Neues hereinkommen
  const mitten = r => { if (!imBild(r, 90)) return false; if (eben) return true; const w = L.zuZ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); return !!w && L.bilde(A, w[0], w[1])[2] > .45 };
  const DECKEL = { 45: 5, 50: 40, 60: 6 };      // so viele nimmt der Aufrufer höchstens: Ein neues darf dann kein stehendes verdrängen
  const fremd = (r, rang) => { const a = bekannt(r, rang), ruhig = !zieht || zoomt; if (a) a[6] = 1;
    if (!a && !ruhig) { if (mitten(r)) return null; if (rang <= 40 && alt.some(q => q[4] >= rang && imBild(q) && r[2] > q[0] && r[0] < q[2] && r[3] > q[1] && r[1] < q[3])) return null }
    if (!a && !zoomt && DECKEL[rang] && alt.reduce((n, q) => n + (q[4] === rang && !q[6] && imBild(q, 60)), 0) + belegt.reduce((n, q) => n + (q[4] === rang), 0) >= DECKEL[rang]) return null;
    const s = stoert(r, a ? 1.5 : 0); if (phase && rang < RANG.markt && (!s || s[4] > rang)) vormerkNeu.push([...r.slice(0, 4), rang]); if (s) { if (phase && rang < s[4]) K.neu = true; return null } if (verboten(r, rang)) return null;
    const q = nimm(r, rang, ''); q[7] = a ? a[7] : ruhig && !zoomt && alt.length && imBild(r) ? jetzt() : 0; return q };
  const platz = (r, rang = phase ? RANG.posten : RANG.banner) => !!fremd(r, rang);

  // Eigene Schilder: m = Gedächtnis { ja, lage, t0 }. lagen = mögliche Rechtecke, das erste passende gilt
  const ABST = 3, waehle = (s, rang, lagen, was, stadt) => { let m = merk.get(s); const neu = !m; if (neu) merk.set(s, m = { ja: false, lage: 0, t0: 0, grund: null }); m.nr = nr;
    const halten = !zoomt, passt = (r, e) => { if (verboten(r, rang)) return [0, 0, 0, 0, RANG.banner]; const a = stoert(r, e); if (a) return a; return stadt?.(r) ? [0, 0, 0, 0, -1] : null };
    if (m.ja) { const a = passt(lagen[m.lage] || lagen[0], 1.5); if (!a) return [m, nimm(lagen[m.lage] || lagen[0], rang, was)]; if (halten && a[4] === RANG.fest) return null; m.grund = a[4]; if (halten) { m.ja = false; return null } }
    else if (halten && !neu && (m.grund === rang || m.grund === -1 || m.grund > 20 && m.grund < 40 || zieht)) return null;
    for (let i = 0; i < lagen.length; i++) { const r = lagen[i], e = neu || halten ? 0 : -4, a = passt(r, e); if (a) { m.grund = a[4]; continue } if (!m.ja) m.t0 = nr > 1 && imBild(r) ? jetzt() : 0; m.ja = true; m.lage = i; return [m, nimm(r, rang, was)] } m.ja = false; return null };

  // ── Orte ──
  const rueck = (r, x, y) => { r[0] += x; r[1] += y; r[2] += x; r[3] += y };
  const wieder = L => { for (const e of L) { rueck(e.r, schub[0], schub[1]); if (stoert(e.r, 1.5) || verboten(e.r, e.rang)) continue; const q = nimm(e.r, e.rang, e.was); q[7] = e.m.t0; if (e.name) namen.push([(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, q[2] - q[0] - 6, q[3] - q[1] - 6, e.name]); if (e.rang === RANG.spruch) texte.add(e.was); if (!imBild(q)) continue; if (e.markt) maerkte.push([(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, q[2] - q[0], MH, ...e.markt]); setze(e.bild(), Math.round(q[0] + e.rand), Math.round(q[1] + e.rand), e.m.t0) } };
  const nameSetzen = () => { if (gesetzt) return; gesetzt = true; phase = 1; if (leicht) { for (const b of bauten) rueck(b, schub[0], schub[1]); for (const t of treffer) if (t[3]) { t[0] += schub[0]; t[1] += schub[1] } wieder(satz); return }
    satz = []; klemmt = false; const fahrt = zoomt && zieht && merkAlt, RD = fahrt ? 60 : RAND, n = L.norm(), ab = n < 5 ? 8 : n < 17 ? 7 : n < 32 ? 5 : n < 56 ? 3 : 2, z = kl(n, 6, 80), st = L.stufe(), ZF = k.z / GK.ZF, r = Math.hypot(K.B, K.H) / 2 + RD, Rx = eben ? r / k.z * (1 + L.schraeg() * .5) : 300, Ry = eben ? Rx : 300, C = [];
    for (const o of K.orte) { if (o[1] < Math.min(ab, 7)) break; if (Math.abs(o[4] - k.y) > Ry || Math.abs(um(o[3] - k.x + 300) - 300) > Rx) continue; const p = L.bilde(A, o[3], o[4]); if (p[2] < .12) continue; const x = p[0], y = p[1]; if (x < -RD || y < -RD || x > K.B + RD || y > K.H + RD) continue; const gr = o[1], b = z * [0, 0, .3, .4, .55, .7, .88, 1.1][gr], t = [x, y - z * .1, 10 + z * .35, o]; if (imBild([x - 60, y - 60, x + 60, y + 60])) treffer.push(t);
      const plan = st > 5 ? HALB[gr] * .7 * ZF : 0; bauten.push([x - Math.max(b, plan * 1.4), y - Math.max(b * 1.25, plan), x + Math.max(b, plan * 1.4), y + Math.max(b * .5, plan), gr]); if (gr >= ab) C.push([o, x, y, b, plan, gr]) }
    const M = K.o.markt?.an() ? K.o.markt : null, D = []; M?.anfang();
    for (const [o, x, y, b, plan, gr] of C) { const [w, h] = nameMass(o[0], gr), off = Math.max(12 + z * [0, 0, .13, .17, .23, .31, .39, .5][gr] * (z < 24 ? 1.25 : 1) - h / 2, plan + 6); let X = x, u = y + off, ob = y - Math.max(b * 1.25, plan) - h - 4;
      // Stadt größer als das halbe Bild: Der Name bleibt am Rand des Bilds sichtbar, solange die Stadt zu sehen ist
      if (plan > 90 && x + plan * 1.4 > 0 && x - plan * 1.4 < K.B && y + plan > 0 && y - plan < K.H) { klemmt = true; const [rb, ru] = K.leiste?.rand?.() || [0, 0]; X = kl(X, w / 2 + 6, Math.max(w / 2 + 6, K.B - rb - w / 2 - 6)); u = kl(u, 6, K.H - ru - h - 70); ob = kl(ob, 6, K.H - h - 6) }
      const re = Y => [X - w / 2 - ABST, Y - ABST, X + w / 2 + ABST, Y + h + ABST], e = waehle('n' + nummer.get(o), RANG.ort + 7 - gr, [re(u), re(ob)], o[0], q => bauten.some(c => c[4] > gr && q[2] > c[0] && q[0] < c[2] && q[3] > c[1] && q[1] < c[3])); if (!e) continue;
      const q = e[1], cx = (q[0] + q[2]) / 2; namen.push([cx, (q[1] + q[3]) / 2, w, h, [x, y, 0, o]]); D.push([q, e[0], o, gr]); satz.push({ r: q.slice(0, 4), rang: q[4], was: o[0], m: e[0], name: namen[namen.length - 1][4], rand: ABST, bild: () => nameBild(o[0], gr) }) }
    // Marktschild: rechts am Namen, sonst darunter, darüber oder links
    if (M) { for (const [q, , o] of D) { const i = nummer.get(o), m = M.schild(i); if (!m) continue; const w = marktMass(m), cy = (q[1] + q[3] - MH) / 2, cx = (q[0] + q[2] - w) / 2, e = waehle('m' + i, RANG.markt, [[q[2], cy], [cx, q[3]], [cx, q[1] - MH], [q[0] - w, cy]].map(([X, Y]) => [X, Y, X + w, Y + MH]), m.text); if (!e) continue;
      const r = e[1]; satz.push({ r: r.slice(0, 4), rang: r[4], was: m.text, m: e[0], markt: [i, o[0]], rand: 0, bild: () => marktBild(m) }); if (!imBild(r)) continue; maerkte.push([(r[0] + r[2]) / 2, (r[1] + r[3]) / 2, w, MH, i, o[0]]); setze(marktBild(m), Math.round(r[0]), Math.round(r[1]), e[0].t0) } if (!zieht) M.ende() }
    // Erst was zu sehen ist, dann auf Vorrat, was gleich hereinkommt
    for (const im of [true, false]) for (const [q, m, o, gr] of D) if (imBild(q) === im) { const b = nameBild(o[0], gr); if (im) setze(b, Math.round(q[0] + ABST), Math.round(q[1] + ABST), m.t0) }
    zusatz = C };
  let zusatz = [], merkAlt = false;

  // ── Holzschilder ──
  const holzRecht = (x, y, t) => { const [w] = holzMass(t); return [x - w / 2, y - 36, x + w / 2, y + 8] }, aufStadt = r => bauten.some(b => r[2] > b[0] && r[0] < b[2] && r[3] - 8 > b[1] && r[1] < b[3]) || besitz.some(b => r[2] > b[0] && r[0] < b[2] && r[3] - 8 > b[1] && r[1] < b[3]);
  const holzMalen = (q, t) => setze(holzBild(t), Math.round(q[0]), Math.round(q[1]), q[7]);
  const holz = (p, t) => { const rang = phase ? RANG.weg : RANG.grenze; if (!phase) nameSetzen(); phase = rang === RANG.grenze ? 0 : 1; const r = holzRecht(p[0], p[1], t); let q = null; if (!texte.has(t) && !aufStadt(r)) q = fremd(r, rang); phase = rang === RANG.grenze ? 0 : 1; if (!q) return false; q[5] = t; texte.add(t); holzMalen(q, t); return true };
  // Sprüche: feste Stellen aus dem Seed, je näher, desto feinere Stellen kommen dazu; dazu Schilder an Orten. Entschieden wird je Stelle einmal, Mindestabstand statt Höchstzahl
  const sprueche = () => { phase = 2; if (leicht) return wieder(reihe); const alte = reihe, fahrt = zoomt && zieht && merkAlt; reihe = []; if (L.norm() < 36 || !K.zonen) return; const st = L.stufe(), fein = Math.max(0, st - 5), dicht = K.B < 600 ? 170 : 235, C = [], r = (Math.hypot(K.B, K.H) / 2 + RAND) / k.z * (1 + L.schraeg() * .5), fluss = K.erde.roh;
    const dazu = (s, x, y, S, h, ort) => { if (S && S.length && x > -RAND && y > -RAND && x < K.B + RAND && y < K.H + RAND) C.push([s, x, y, S, h, merk.get(s), ort]) };
    // Beim Zoomen bleiben nur die Schilder, die schon stehen
    if (fahrt) for (const e of alte) { if (!e.ort) continue; const p = L.bilde(A, e.ort[0], e.ort[1]); if (p[2] > .12) dazu(e.s, p[0], p[1], [e.was], 0, e.ort) }
    else for (let q = 0; q <= fein; q++) { const n = 1 << q; for (let j = Math.max(2 * n, Math.floor((k.y - r) * n)); j <= Math.min(298 * n - 1, Math.ceil((k.y + r) * n)); j++) for (let i = Math.floor((k.x - r) * n); i <= Math.ceil((k.x + r) * n); i++) { const X = um(Math.floor(i / n)), Y = Math.floor(j / n), c = Y * GW + X, I = X * n + (i % n + n) % n, meer = K.bio[c] < 2; if (h2(I, j, 301 + q * 7) > (meer ? q ? 0 : .04 : .14)) continue; if (q && [1, -1, GW, -GW].some(d => K.bio[c + d] < 2)) continue;
      const S = K.signs[meer ? 0 : !meer && fluss[2 * N + c] > 1 && K.signs[15] && h2(I, j, 306) < .5 ? 15 : K.zonen[c]], p = L.bilde(A, (i + .5) / n, (j + .7) / n); if (p[2] > .12) dazu('s' + q + '/' + I + '/' + j, p[0], p[1], S, h2(I, j, 302), [(i + .5) / n, (j + .7) / n]) } }
    if (T && !fahrt) for (const [o, x, y, b, plan, gr] of zusatz) { const i = nummer.get(o), h = h2(i, 5, 303); if (gr > 2 && h < .4) dazu('o' + i, x + (h < .2 ? 1 : -1) * (Math.max(b, plan * 1.4) + 78), y + 10, T[gr > 6 ? 'capital' : gr > 4 ? 'city' : gr > 3 ? 'market' : 'village'], h2(i, 6, 304)) }
    C.sort((a, b) => !!b[5]?.ja - !!a[5]?.ja || a[4] - b[4]); const orte = [], halten = !zoomt;
    for (const [s, x, y, S, h, alt, ort] of C) { if (alt && !alt.ja && halten && !(ruhte && alt.grund !== RANG.spruch)) { alt.nr = nr; continue } let t = alt?.text; if (!t || !alt.ja) { t = null; const f = Math.floor(h * S.length); for (let i = 0; i < S.length && !t; i++) { const w = S[(f + i) % S.length]; if (!texte.has(w)) t = w } } if (!t) { merk.set(s, { ja: false, nr, grund: RANG.spruch }); continue }
      const nah = orte.some(o => Math.hypot(o[0] - x, (o[1] - y) * 1.5) < dicht * (alt?.ja ? .8 : 1)); if (nah || texte.has(t) && !(halten && alt?.ja)) { merk.set(s, { ja: false, nr, grund: RANG.spruch }); continue }
      const e = waehle(s, RANG.spruch, [holzRecht(x, y, t)], t, aufStadt), m = merk.get(s); m.text = t; if (!e) continue; orte.push([x, y]); texte.add(t); e[1][7] = m.t0; reihe.push({ s, ort, r: e[1].slice(0, 4), rang: RANG.spruch, was: t, m, rand: 0, bild: () => holzBild(t) }); if (imBild(e[1])) holzMalen(e[1], t) } };

  // ── Antippen: das Schild selbst, dann die Stadt, dann das Schild mit Daumenbreite ──
  const nahe = (px, py) => { for (const t of namen) if (Math.abs(px - t[0]) <= t[2] / 2 && Math.abs(py - t[1]) <= t[3] / 2) return t[4]; let b = null, d = 1e9; for (const t of treffer) { const q = Math.hypot(t[0] - px, t[1] - py); if (q < t[2] && q < d) { d = q; b = t } } return b || K.bedienung.treffer(namen, px, py)?.[4] || null };
  GK.tipp('markt', 105, (q, px, py) => { if (q !== K || !maerkte.length) return false; const m = maerkte.find(t => Math.abs(px - t[0]) <= t[2] / 2 + 2 && Math.abs(py - t[1]) <= t[3] / 2 + 4); return !!m && K.o.markt?.tipp(m[4], m[5]) !== false });
  fetch(GK.basis + '../sprache/gk-schilder-en.json' + (GK.v ? '?v=' + GK.v : '')).then(r => r.json()).then(j => { T = j; K.neu = true }).catch(() => { });

  const letzter = { beschriften() { sprueche(); merkAlt = true; if (!leicht) for (const [s, m] of merk) if (m.nr !== nr) merk.delete(s); vormerk = vormerkNeu; vormerkNeu = []; if (blendet || spaeter.length) K.neu = true; alt = belegt; if (A.m < 1) for (const a of alt) a[8] = L.zuZ((a[0] + a[2]) / 2, (a[1] + a[3]) / 2); ruhte = false; vor = { x: k.x, y: k.y, z: k.z, ox: A.ox, oy: A.oy, B: K.B, H: K.H, d: K.dpr } } };
  const schild = (x, y, text, gr, rot) => { const w = breite(text, gr) + 14, h = gr + 4; g.font = gr + 'px ' + K.schrift; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2e1c0e'; g.fillRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4); g.fillStyle = rot ? '#a3271f' : '#e6cf9c'; g.fillRect(x - w / 2, y - h / 2, w, h); g.fillStyle = rot ? '#fff3d6' : '#2e1c0e'; g.fillText(text, x, y + 1); return [x - w / 2 - 6, y - h / 2 - 5, x + w / 2 + 6, y + h / 2 + 5] };
  return { RANG, platz, frei, schild, holz, nahe, marktBild,
    // Für Tests: alles, was gerade Platz hat: { r, rang, was, da (im Bild) }
    liste: () => belegt.map(q => ({ r: q.slice(0, 4), rang: q[4], was: q[5], da: imBild(q) })), maerkte: () => maerkte.map(m => ({ x: m[0], y: m[1], k: m[4], ort: m[5] })), zustand: () => ({ zieht, zoomt, eben, merk: merk.size, bilder: bilder.size }),
    welt() { nummer = new Map(K.erde.orte.map((o, i) => [o, i])); merk.clear(); vor = null; alt = []; merkAlt = false },
    bild(t) { const s = K.o.markt?.an() ? K.o.markt.stand() : ''; if (s !== stand) { stand = s; for (const q of merk.keys()) if (q[0] === 'm') merk.delete(q); K.neu = true } if (zieht && !K.bedienung.zieht() && !K.bedienung.unterwegs() && jetzt() - letzteFahrt > RUHE) { zieht = false; ruhte = true; K.neu = true } },
    anfang() { if (K.teile[K.teile.length - 1] !== letzter) K.teile.push(letzter); g = K.g; nr++; A = L.ansicht(); belegt = []; namen = []; maerkte = []; texte = new Set(); spaeter = []; gesetzt = blendet = false; phase = 0; backAb = jetzt() + BACK;
      if (!schriftDa && document.fonts.check('16px ' + K.schrift)) { schriftDa = true; breiten.clear(); bilder.clear(); merk.clear(); alt = []; vor = null } if (vor && vor.d !== K.dpr) bilder.clear();
      eben = A.m === 1; zoomt = !vor || vor.z !== k.z || vor.B !== K.B || vor.H !== K.H; const w = vor && [um(vor.x - k.x + 300) - 300, vor.y - k.y]; schub = eben && w ? [A.ox + (A.a * w[0] + A.b * w[1]) * k.z - vor.ox, A.oy + (A.c * w[0] + A.d * w[1]) * k.z - vor.oy] : [0, 0];
      if (vor && (zoomt || w[0] || w[1] || Math.abs(vor.ox - A.ox) + Math.abs(vor.oy - A.oy) > .01)) { zieht = true; letzteFahrt = jetzt() } if (K.bedienung?.zieht()) zieht = true; if (Math.abs(schub[0]) > K.B || Math.abs(schub[1]) > K.H) { alt = []; merk.clear(); merkAlt = false }      // Sprung an einen anderen Ort: nichts zu halten
      weit += Math.abs(schub[0]) + Math.abs(schub[1]); leicht = eben && !zoomt && zieht && !ruhte && !klemmt && weit < STRECKE && schriftDa && merk.size > 0 && neuStand === stand; if (!leicht) { weit = zoomt ? 1e9 : 0; neuStand = stand; treffer = []; bauten = []; zusatz = [] } else treffer = treffer.filter(t => t[3]);
      wandern(); if (vormerk.length) for (const q of vormerk) { q[0] += schub[0]; q[2] += schub[0]; q[1] += schub[1]; q[3] += schub[1] }
      const R = K.leiste?.rand?.() || [0, 0]; if (R[0]) nimm([K.B - R[0], 0, K.B, K.H], 0, 'leiste'); if (R[1]) nimm([0, K.H - R[1] - 50, K.B, K.H], 0, 'leiste'); for (const r of K.o.frei || []) nimm(r, 0, 'frei');
      const E = K.besitz?.vorNamen?.(g); besitz = E?.belegt || [];      // GK41: liegt unter allen Namen
      if (K.ludus) { const l = L.aufZ(...(E?.ort || K.ludus)); if (l) { const h = E?.hoch ? E.hoch + 15 : 34; if (!E?.hoch) { const f = L.norm() < 9 ? 8 : 12; g.fillStyle = '#2e1c0e'; g.fillRect(l[0] - 1.5, l[1] - 26, 3, 26); g.beginPath(); g.arc(l[0], l[1], f / 3, 0, 7); g.fill() } nimm(schild(l[0], l[1] - h, 'Your Ludus', 19, true), RANG.ludus, 'Your Ludus'); treffer.push([l[0], l[1] - 18, 36, null]) } }
      K.reiche?.banner?.(g); return belegt },
    beschriften() { nameSetzen(); phase = 1 } } });

// ── Notausschalter ?gk40=0: Fassung vor GK40, unverändert ──
else GK.teil('schilder', K => {
  const { um, h2, GW } = GK, L = K.lage, k = L.k; let belegt = [], treffer = [], bauten = [], g = K.g;
  const schrift = n => { g.font = n + 'px ' + K.schrift; g.textAlign = 'center'; g.textBaseline = 'middle' };
  const frei = r => !belegt.some(a => r[2] > a[0] && r[0] < a[2] && r[3] > a[1] && r[1] < a[3]);
  const platz = r => frei(r) && (belegt.push(r), true);
  const schild = (x, y, text, gr, rot) => { schrift(gr); const w = g.measureText(text).width + 14, h = gr + 4; g.fillStyle = '#2e1c0e'; g.fillRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4); g.fillStyle = rot ? '#a3271f' : '#e6cf9c'; g.fillRect(x - w / 2, y - h / 2, w, h); g.fillStyle = rot ? '#fff3d6' : '#2e1c0e'; g.fillText(text, x, y + 1); return [x - w / 2 - 6, y - h / 2 - 5, x + w / 2 + 6, y + h / 2 + 5] };
  const holz = (x, y, t) => { schrift(16); const w = 2 * Math.round(g.measureText(t).width / 2 + 8), h = 20, l = Math.round(x) - w / 2, o = Math.round(y) - 34, f = (c, ...q) => { g.fillStyle = c; g.fillRect(...q) };
    f('#2f2319', x - 4, o + h, 8, 20); f('#7a5a39', x - 2, o + h, 4, 18); f('#2f2319', l - 2, o - 2, w + 4, h + 4); f('#8e6c42', l, o, w, h); f('#a58251', l, o, w, 2); f('#664a2f', l, o + h - 4, w, 4); f('#664a2f', l + 14, o + 12, w * .3, 2); f('#d6caa8', l + 3, o + 4, 2, 2); f('#d6caa8', l + w - 5, o + 4, 2, 2); g.fillStyle = '#2f2319'; g.fillText(t, x + 1, o + h / 2 + 2); g.fillStyle = '#fcf6dc'; g.fillText(t, x, o + h / 2 + 1); return [l - 6, o - 6, l + w + 6, o + 44] };
  const holzMalen = (p, t, rand = 0) => { const w = t.length * 3.6 + 14, x = Math.round(p[0]), y = Math.round(p[1]); if (!frei([x - w, y - 42, x + w, y + 8]) || bauten.some(b => x + w > b[0] && x - w < b[2] && y > b[1] && y - 42 < b[3])) return false;      // nie auf einer Stadt
    belegt.push(holz(x, y, t)); return true };
  function sprueche() { if (L.norm() < 36 || !K.zonen) return; let n = 0; const hat = new Set(), ax = Math.floor(k.x - K.B / 2 / k.z), bx = Math.ceil(k.x + K.B / 2 / k.z), ay = Math.max(2, Math.floor(k.y - K.H / 2 / k.z)), by = Math.min(297, Math.ceil(k.y + K.H / 2 / k.z));
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { const X = um(x), i = y * GW + X, meer = K.bio[i] < 2; if (h2(X, y, 301) > (meer ? .03 : .1)) continue; const S = K.signs[meer ? 0 : K.zonen[i]]; if (!S || !S.length) continue; const p = L.aufZ(X + .5, y + .7), t = S[Math.floor(h2(X, y, 302) * S.length)]; if (!p || hat.has(t) || !holzMalen(p, t)) continue; hat.add(t); if (++n > 9) return } }
  // Orte: antippen trifft den nächsten Punkt, das Schild „Your Ludus“ tut nichts Besonderes (GK41)
  const nahe = (px, py) => { let b = null, d = 1e9; for (const t of treffer) { const q = Math.hypot(t[0] - px, t[1] - py); if (q < t[2] && q < d) { d = q; b = t } } return b };
  return { platz, frei, schild, holz: holzMalen, nahe,
    anfang() { g = K.g; belegt = []; treffer = []; bauten = []; const B = K.besitz?.vorNamen?.(g); for (const r of B?.belegt || []) bauten.push(r);      // GK41: Bilder der Arenen und des eigenen Besitzes liegen unter allen Namen, Holzschilder weichen ihnen
      if (K.ludus) { const l = L.aufZ(...(B?.ort || K.ludus)); if (l && B?.hoch) belegt.push(schild(l[0], l[1] - B.hoch - 15, 'Your Ludus', 19, true)); else if (l) { const f = L.norm() < 9 ? 8 : 12; g.fillStyle = '#2e1c0e'; g.fillRect(l[0] - 1.5, l[1] - 26, 3, 26); g.beginPath(); g.arc(l[0], l[1], f / 3, 0, 7); g.fill(); belegt.push(schild(l[0], l[1] - 34, 'Your Ludus', 19, true)) } if (l) treffer.push([l[0], l[1] - 18, 36, null]) }
      const R = K.leiste?.rand?.() || [0, 0]; belegt.push([K.B - R[0], 0, K.B, K.H]); if (R[1]) belegt.push([0, K.H - R[1] - 50, K.B, K.H]); for (const r of K.o.frei || []) belegt.push(r); K.reiche?.banner?.(g); return belegt },
    beschriften() { const n = L.norm(), ab = n < 9 ? 8 : n < 17 ? 7 : n < 32 ? 5 : n < 56 ? 3 : 2, z = GK.kl(n, 6, 80); let zahl = 0;
      for (const o of K.orte) { if (o[1] < Math.min(ab, 7)) break; const p = L.aufZ(o[3], o[4]); if (!p || p[0] < -60 || p[1] < -40 || p[0] > K.B + 60 || p[1] > K.H + 60) continue; treffer.push([p[0], p[1] - z * .1, 10 + z * .35, o]); { const b = z * [0, 0, .3, .4, .55, .7, .88, 1.1][o[1]]; bauten.push([p[0] - b, p[1] - b * 1.25, p[0] + b, p[1] + b * .5]) } if (o[1] < ab) continue; const y = p[1] + 12 + z * [0, 0, .13, .17, .23, .31, .39, .5][o[1]] * (z < 24 ? 1.25 : 1), w = o[0].length * 4.6 + 12; if (zahl < 46 && frei([p[0] - w, y - 13, p[0] + w, y + 13])) { belegt.push(schild(p[0], y, o[0], o[1] > 5 ? 19 : 16)); zahl++ } }
      sprueche() } } });
