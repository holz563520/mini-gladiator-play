// WAS DIE DATEI TUT: Verbindet die Globuskarte mit dem Spiel (Phase GK, GK5, aus mit ?gk=0 geladen): Vom Globus bis 1/16 zeichnet GK, ab 1/8 wie immer weltkarte.js. Hier liegt alles, was dafür nötig ist; in weltkarte.js stehen nur Haken.
// Aufruf (nur weltkarte.js): AT3GKAN.starten(A) → Promise(Anschluss). A = Zugriff auf die alte Karte: { cv, g, cam, M, glob(), setzeGlob(g), globNach(), umX, halteY, alt(), malen(…), tipp(…), nah(), melden(), plan(), gezogen(), ausfall(g), seed, welt, ludus, reiche }.
// Eine Kamera für alle: cam und glob in weltkarte.js bleiben die Wahrheit für das Spiel (kamera, kam, geh, zoom, zeigeAuf, Spielstand). Hat das Spiel sie geändert, fliegt GK dorthin; hat der Finger GK bewegt, zieht cam nach.
// Zustände: sicht = GK ist die Karte (weltCv liegt durchsichtig darüber und trägt Kreuz und Reisende) · unter = 1/8 und näher, GK steht als Untergrund, bis die Kartenstücke da sind · sonst unsichtbar und ohne Arbeit.
// Übergabe 1/16 ↔ 1/8: Rad und Doppeltipp am Anschlag oder weiteres Spreizen; liegende Finger wandern mit (abmelden auf der einen, anmelden auf der anderen Zeichenfläche). Ausfall der Grafik: Die alte Karte steht sofort wieder da.
// NK2b (?nk=1, A.nk da): eine Kamera vom Globus bis 4×. sicht gilt dann überall, flach() = 1/8 und näher: nah/bild.js zeigt Boden, Bäume und Gebäude, weltkarte.js malt das Bewegliche und noch nicht Übertragene mit Höhe 0 auf weltCv darüber (A.nk.male, im selben Takt wie die Kamera).
//   cam steht in der Nähe in der Bildmitte (wie in der alten Ansicht), L.k in der Mitte der freien Fläche; versatz() rechnet um. Tippen geht mit A.nk.tipp in die alte Reihenfolge, die Finger reicht finde() an weltCv weiter (Faust). Fällt die Nähe aus (k.nah.da() falsch), übernimmt wie bisher die alte Ansicht.
// Schichten, die GK noch nicht kann (Einfluss, Handelswege), zeigt solange die alte Ansicht: A.alt(). Hauptkern, keine Rechnung außer der Kamera. Besitzer: GK5.
(() => {
'use strict';
const lade = u => new Promise((ok, nein) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => nein(Error(u.replace(/\?.*/, '') + ' lädt nicht')); document.head.append(s) });
const F = 1024, NAH = 4, NAHT = 32768, GLEIT = 220, jetzt = () => performance.now();       // F Felder je Erdzelle · NAH = erste Stufe von GK (1/16) · NAHT = CSS-Punkte je Erdzelle bei 1×

const starten = async A => {
  if (!window.GK) await lade(A.basis + 'gk/gk.js?v=' + A.v); if (!GK.teile.kugel) await GK.laden(A.basis + 'gk/', A.v);
  // GK57: Erst soll die alte Ansicht zu sehen sein (Blende weg, ein Bild gezeigt), dann beginnt der Aufbau; er hält den Hauptkern kurz fest
  if (GK.schalter(57)) { for (let i = 0; i < 50 && window.AT3VB?.blende; i++) await new Promise(g => setTimeout(g, 20)); if (!document.hidden) await new Promise(g => { const u = setTimeout(g, 200); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(u); g() })) }) }
  const { cv, cam, M } = A, voll = !!(window.AT3VB && AT3VB.an && AT3VB.vb2), kasten = document.createElement('div'), gcv = document.createElement('canvas'), warCv = cv.style.cssText;
  kasten.id = 'gkWelt'; kasten.style.cssText = `position:${voll ? 'fixed;inset:0' : 'absolute'};z-index:0;overflow:hidden;visibility:hidden`; gcv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;touch-action:none;cursor:grab'; gcv.setAttribute('aria-label', 'World map'); kasten.append(gcv);
  // randlos: außerhalb von <main>, dort öffnet jede neue Zeile das Textblatt (vollbild.js); im alten Kasten genau hinter der Karte
  if (voll) document.body.prepend(kasten); else { cv.before(kasten); cv.style.position = 'relative'; cv.style.zIndex = 1 } cv.style.background = 'transparent';
  const lege = () => { if (voll) return; const s = kasten.style, r = [cv.offsetLeft + cv.clientLeft, cv.offsetTop + cv.clientTop, cv.clientWidth, cv.clientHeight]; if (r.join() !== lege.r) { lege.r = r.join(); [s.left, s.top, s.width, s.height] = r.map(v => v + 'px') } }; lege();

  let k, L, B, da = false, sicht = false, unter = false, frisch = false, tot = false, letzt = null, flug = false, gleit = null, zVor = 0, einT = 0, still0 = false, warm = '', warNah = false, legeT = 0, ruheT = 0, ruheS = '', stufe = '', ludus = A.ludus || null, reicheAn = A.reiche !== false, rad = 0, radOrt = null, tippArt = 'mouse', beweg = false, nachher = false, nkKey = '', nkZ = 0, vorKey = '';
  const finger = new Map(), verborgen = () => cv.hidden || !!(window.AT3VB && AT3VB.an && (AT3VB.vb2 ? AT3VB.ansicht !== 'welt' : !cv.offsetParent));
  const globus = () => { const g = L.zGlobus(), a = []; if (L.rast[0] / g > 2) a.push(L.zHalb()); a.push(g); return a };
  const NK = A.nk || null, nkDa = () => !!(NK && k?.nah?.da?.()), lz = () => Math.log2(L.k.z / NAHT), flach = () => sicht && nkDa() && lz() > -3.5;
  const fern = () => !!A.glob() || cam.lod >= NAH || nkDa(), will = () => da && fern() && !A.alt();
  const ziel = () => { const G = A.glob(); if (!G && cam.lod < NAH) { if (cam.lod) cam.nah = false; const l = cam.lod - (cam.nah | 0); return { x: cam.x, y: cam.y, l, z: NAHT / 2 ** l } } if (!G) return { x: cam.x, y: cam.y, l: cam.lod, z: L.rast[12 - cam.lod] }; const S = globus(), n = Math.min(G.g, S.length - 1), p = A.globNach(); if (sicht) G.g = n; return { x: p.x, y: p.y, l: 13 + n, z: S[n] } };
  // Kamera von GK zu einer Lage n des Spiels: weit draußen dieselbe Stelle, in der Nähe um den Abstand zwischen Bildmitte und freier Mitte versetzt
  const anders = (n, a) => NK && n.l < NAH ? Math.abs(n.x - a.x) > 1e-4 || Math.abs(n.y - a.y) > 1e-4 : n.x !== a.x || n.y !== a.y;      // NK2b: Rundung beim Folgen ist keine Bewegung
  const kamera = (n, c) => { if (n.l >= NAH) return [n.x / F, n.y / F]; const dx = (c.x - k.B / 2) / 32, dy = (c.y - k.H / 2) / 16; return [(n.x + (dx + dy) / 2 * NAHT / n.z) / F, (n.y + (dy - dx) / 2 * NAHT / n.z) / F] }, setz = n => { const p = kamera(n, L.mitte); stelle(p[0] * F, p[1] * F, n.z) };
  const weite = (a, b) => Math.hypot(GK.um((a.x - b.x) / F + 300) - 300, (a.y - b.y) / F) * L.k.z;                      // Abstand in CSS-Punkten
  const stelle = (x, y, z) => { L.k.x = x / F; L.k.y = y / F; L.k.z = z; L.halt(); k.neu = true };
  const eben = () => sicht && !flug && L.schraeg() === 1 && L.morph() === 1;                                            // liegt genau wie weltkarte.js (ab 1/128)

  // Kamera abgleichen, einmal je Bild
  const abgleich = () => { const n = ziel();
    if (!letzt || anders(n, letzt) || n.l !== letzt.l) { const w = letzt && weite(n, letzt) * (NK ? n.z / L.k.z : 1), stufig = letzt && n.l !== letzt.l, nahbei = NK && k.folgt ? 2500 : 200; if (NK && flug && !stufig && w < nahbei) { if (B.unterwegs()) { B.mit(GK.um((n.x - letzt.x) / F + 300) - 300, (n.y - letzt.y) / F); letzt = n; nachher = true; return } flug = false }      // NK15: Der Flug rückt mit und endet auch, wenn sich das Ziel in jedem Bild bewegt. k.folgt (nah/trupps.js): auf 4× macht ein Trupp in einem Bild leicht 500 Punkte, das ist kein Sprung
           // unterwegs rückt das Ziel ein wenig (Folgen): erst ankommen, dann nachrücken
      nachher = false; if (!letzt || !stufig && w < nahbei) setz(n); else { const p = NK && stufig && w < 1e-6 ? [L.k.x, L.k.y] : kamera(n, L.ziel); B.fliege(p[0], p[1], n.z, w < 2 ? 240 : undefined); flug = true; if (NK) { L.raum(); const q = NK && stufig && w < 1e-6 ? p : kamera(n, L.ziel); if (q[0] !== p[0] || q[1] !== p[1]) B.fliege(q[0], q[1], n.z, w < 2 ? 240 : undefined) } }      // NK2b: die Leiste weicht erst, wenn das Ziel feststeht; dann zählt ihre neue freie Mitte
      letzt = n; stufe = '' + n.l; zVor = L.k.z; window.AT3HIMMELANLASS?.sicht(); return }
    if (flug) { if (B.unterwegs()) return; flug = false; if (nachher) { nachher = false; setz(letzt); return } }
    const z = L.k.z, max = L.rast[L.rast.length - 1]; if (!nkDa() && z > max * 1.15 && z > zVor * 1.0005 && jetzt() - einT > 300) return hinein(...mitte()); zVor = z;
    if (NK && z !== nkZ) { nkZ = z; if (lz() > -4.4) NK.zoomt() }
    if (nkDa() && lz() > -3.5) { const w = L.zu(k.B / 2, k.H / 2) || { x: L.k.x * F, y: L.k.y * F }, e = GK.kl(Math.round(lz()), -3, 2), neu = !!A.glob() || cam.lod >= NAH; if (A.glob()) A.setzeGlob(null); cam.lod = e < 0 ? -e : 0; cam.nah = e > 0 ? e : false; cam.x = A.umX(w.x); cam.y = A.halteY(w.y); NK.blick(neu); letzt = ziel(); if (stufe !== '' + letzt.l) { stufe = '' + letzt.l; A.melden() } return }
    const s = L.stufe(), x = GK.um(L.k.x) * F, y = L.k.y * F; if (s) { if (A.glob()) A.setzeGlob(null); cam.lod = 13 - s; cam.nah = false; cam.x = A.umX(x); cam.y = A.halteY(y) }
    else { const S = globus(), g = S.length > 1 && z > Math.sqrt(S[0] * S[1]) ? 0 : S.length - 1, G = A.glob() || {}; G.g = g; G.lon = L.k.x / 600 * 2 * Math.PI; G.lat = GK.kl((150 - L.k.y) / 300 * Math.PI, -1.35, 1.35); A.setzeGlob(G) }
    letzt = ziel(); if (stufe !== '' + letzt.l) { stufe = '' + letzt.l; A.melden() } };
  const mitte = () => { const P = [...finger.values()], r = gcv.getBoundingClientRect(); return P.length ? [P.reduce((s, p) => s + p.x, 0) / P.length - r.left, P.reduce((s, p) => s + p.y, 0) / P.length - r.top] : radOrt || [] };
  // Über 1/16 hinaus: weiter in 1/8, die Stelle unter dem Finger bleibt stehen
  const hinein = (px, py) => { const c = { x: L.k.x * F, y: L.k.y * F }, w = px == null ? null : L.zu(px, py), q = L.k.z / zNah(8); A.setzeGlob(null); cam.lod = NAH - 1; cam.nah = false; if (w) { cam.x = A.umX(w.x + (GK.um((c.x - w.x) / F + 300) - 300) * F * q); cam.y = A.halteY(w.y + (c.y - w.y) * q) } else { cam.x = A.umX(c.x); cam.y = A.halteY(c.y) } A.nah(); pflege() };

  // NK2b: Was darüber liegt, wird gemalt, sobald sich die Kamera bewegt hat, im selben Takt wie die Kacheln; steht sie, malt weltkarte.js wie immer nach eigenem Bedarf. Zwischen 1/16 und 1/8 blendet es ein
  const nahBild = () => { if (!flach()) { if (nkKey) { nkKey = ''; beweg = false; cv.style.opacity = ''; k.neu = true } return } const s = L.k.x + '|' + L.k.y + '|' + L.k.z + '|' + L.mitte.x + '|' + L.mitte.y + '|' + k.B + '|' + k.H; if (s !== nkKey) { if (!nkKey) { k.reisende?.leer?.(0); k.reisende?.leer?.(1) } nkKey = s; beweg = true; const o = GK.kl((lz() + 3.5) / .3, 0, 1); cv.style.opacity = o < 1 ? o.toFixed(2) : ''; NK.male() } else if (beweg) { beweg = false; A.plan() } };
  // Nacht auch auf dem, was darüber liegt: derselbe Farbton wie in nah/bild.js, mit einem Rechteck je Bild
  const tonen = (g, W, H) => { const l = k.licht, kr = l?.werte?.().lichtKraft || 0, t = l?.ton?.(l.stunde()); if (!t || kr < .02) return; const n = GK.weich(-3, 0, lz()), q = [0, 1, 2].map(i => { let v = 1 + (t[i] - 1) * kr; if (i === 2) { const gr = 1 + (t[1] - 1) * kr; v += (gr - v) * (.62 - .34 * n) } v += Math.max(0, 1 - v) * [.17, .2, .23][i] * n; return GK.kl(v, 0, 1) }), m = Math.min(...q), a = 1 - m; if (a < .02) return; g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(${q.map(v => Math.round((v - m) / a * 90)).join()},${a.toFixed(3)})`; g.fillRect(0, 0, W, H); g.restore() };

  // Zustände wechseln
  const zeige = () => { const v = (sicht || unter) && !verborgen(); const s = v ? 'visible' : 'hidden'; if (kasten.style.visibility !== s) { kasten.style.visibility = s; if (v) k.neu = true } k.still = v && sicht ? still0 : true };
  // liegende Finger umziehen lassen, damit Spreizen über die Grenze hinweg weitergeht
  const umzug = (von, nach) => { if (!finger.size) return; const f = (el, art, id, p) => el.dispatchEvent(new PointerEvent(art, { pointerId: id, pointerType: p.art, clientX: p.x, clientY: p.y, bubbles: false })), L0 = [...finger]; for (const [id, p] of L0) f(von, 'pointercancel', id, p); for (const [id, p] of L0) f(nach, 'pointerdown', id, p) };
  const ein = () => { const nah = warNah; warNah = false; sicht = true; unter = frisch = false; gleit = null; cam.z = 0; cv.style.opacity = ''; cv.style.pointerEvents = 'none'; k.ob.style.visibility = ''; k.wolken.staerke?.(1); einT = jetzt(); lege();
    if (nah && cam.lod === NAH && !A.glob()) { stelle(cam.x, cam.y, finger.size ? L.rast[8] : L.zMax()); letzt = { x: cam.x, y: cam.y, l: -1 } } else letzt = null; flug = false; zeige(); umzug(cv, gcv); if (finger.size && letzt) letzt = ziel() };
  const aus = () => { if (NK && !A.glob() && cam.lod < NAH) A.nah();      // zurück in die gehobene Welt: Kamerahöhe neu
    const nah = !fern(), zS = L.k.z, a = { x: L.k.x * F, y: L.k.y * F }; sicht = flug = false; cv.style.pointerEvents = ''; umzug(gcv, cv);
    k.still = true; B.stufeWeiter(1); stelle(a.x, a.y, zS);       // hält Flug, Schwung und Einrasten an, dann genau hier weiter
     k.ob.style.visibility = 'hidden'; k.wolken.staerke?.(0); unter = frisch = nah; letzt = null;
    if (nah) { const zE = zNah(); if (!still0 && cam.lod === NAH - 1 && zS > L.rast[8] * .7 && weite(a, cam) < Math.max(k.B, k.H)) { gleit = { t: jetzt(), zS, zE, dx: (GK.um((a.x - cam.x) / F + 300) - 300) * F, dy: a.y - cam.y, x: cam.x, y: cam.y }; cv.style.opacity = 0 } else untergrund() }
    zeige(); A.plan(); window.AT3HIMMELANLASS?.sicht() };
  const pflege = () => { if (tot || !da) return; const w = will(); if (w && !sicht) ein(); else if (!w && sicht) aus() };
  const teiler = () => cv.width ? (cv.clientWidth || cv.width) / cv.width : 1, zNah = q => NAHT / (q || A.zfNah()) * teiler();
  const untergrund = () => { const z = zNah(), x = cam.x / F, y = cam.y / F; if (L.k.x !== x || L.k.y !== y || L.k.z !== z) stelle(cam.x, cam.y, z) };

  GK.teil('spiel', K => { k = K; L = K.lage; B = K.bedienung; still0 = K.still;
    return {
      welt() { K.ludus = ludus && [ludus.x / F, ludus.y / F] },
      bild(t) { if (tot) return;
        if (!da) { if (!K.erde || K.kugel.verloren()) return; if (fern()) { const n = ziel(); if (n.l < NAH) { const s = [n.x, n.y, n.z, k.B, k.H, L.mitte.x, L.mitte.y].join(); if (s !== vorKey) { vorKey = s; setz(n) } } else if (L.k.x !== n.x / F || Math.abs(L.k.y - n.y / F) > 1e-9 || L.k.z !== n.z) stelle(n.x, n.y, n.z) } K.still = K.verdeckt = true;
          if (K.mess.kacheln.length && !K.mess.fehlt && K.kugel.fertig() && !finger.size) { da = true; K.verdeckt = false; K.ob.style.visibility = 'hidden'; if (!fern()) K.wolken.staerke?.(0); A.plan() } return }
        zeige(); if (verborgen()) return; if (!voll && (sicht || unter) && t - legeT > 200) { legeT = t; lege() } pflege();
        if (sicht) { abgleich(); if (NK) nahBild(); if (sicht && !flach()) { M.fertig = !flug && K.kugel.fertig(); if (M.fertig) A.fertig() } return }
        if (gleit) { const f = gleit, a = Math.min(1, (jetzt() - f.t) / GLEIT); if (cam.lod !== NAH - 1 || a >= 1) { gleit = null; cv.style.opacity = ''; A.plan() } else { const z = f.zS * (f.zE / f.zS) ** (1 - (1 - a) ** 2), q = (1 / z - 1 / f.zE) / (1 / f.zS - 1 / f.zE || 1); stelle(f.x + f.dx * q, f.y + f.dy * q, z) } return }
        // Vorrat: Ruht 1/8, werden die Kacheln von 1/16 schon gemalt, dann steht das Bild beim Herauszoomen sofort
        if (!unter && cam.lod === NAH - 1 && !A.alt()) { const s = Math.round(cam.x) + ':' + Math.round(cam.y); if (s !== ruheS) { ruheS = s; ruheT = t } else if (t - ruheT > 600 && warm !== s && !M.ersatz && !M.veraltet) { warm = s; stelle(cam.x, cam.y, L.rast[8]) } } },
      beschriften() { if (sicht && !verborgen() && !flach()) schicht() } } });
  // Tipp: alles geht an das Spiel (Stadtkarte, wem gehört das Land, Startplatz-Wahl). GK34, GK41 und GK44 melden Eigenes mit GK.tipp an; dafür rufen sie hier vorher.
  GK.tipp('spiel', 100, (K, px, py, w) => { const r = gcv.getBoundingClientRect(), t = K.schilder.nahe(px, py); A.tipp(px + r.left, py + r.top, w && { x: Math.floor(w[0] * F), y: Math.floor(w[1] * F) }, t ? t[3] ? { ort: K.erde.orte.indexOf(t[3]) } : { ludus: true } : null); return true });
  // NK2b: In der Nähe antwortet die alte Reihenfolge (weltkarte.js tipp) mit dem Feld der flachen Karte. Rang unter „stadtFenster“ (210) und der Startplatz-Wahl, über allem, was nur bis 1/16 gemalt ist
  GK.tipp('nahAlt', 205, (K, px, py) => { if (K !== k || !flach()) return false; const r = gcv.getBoundingClientRect(); NK.tipp(px + r.left, py + r.top, tippArt); return true });
  // weltCv über GK: Reisende, Suchtrupp und Bande, solange die Lage übereinstimmt, dazu das Kreuz
  const schicht = () => { const { g } = A, W = cv.width, H = cv.height, V = k.kugel.sicht(); g.clearRect(0, 0, W, H); M.sichtbar = V.length; M.ersatz = k.mess.fehlt; M.rand = M.veraltet = 0; M.zeichnen++; A.malen(eben(), W, H, (x, y) => { const p = L.auf(x, y), f = teiler(); return p.sichtbar ? [p.x / f, p.y / f] : null }) };

  const ab = [], hoere = (z, art, fn, o) => { z.addEventListener(art, fn, o); ab.push(() => z.removeEventListener(art, fn, o)) };
  const meins = e => e.isTrusted && (e.target === cv || e.target === gcv), weg = e => { if (e.isTrusted) finger.delete(e.pointerId) };
  hoere(window, 'pointerdown', e => { if (meins(e) && !(e.pointerType === 'mouse' && e.button)) finger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, art: e.pointerType }) }, true);
  hoere(window, 'pointermove', e => { const p = e.isTrusted && finger.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY; if (sicht && Math.abs(p.x - p.x0) + Math.abs(p.y - p.y0) > 8) A.gezogen() }, true);
  hoere(window, 'pointerup', weg); hoere(window, 'pointercancel', weg); hoere(window, 'blur', () => finger.clear());
  const anschlag = () => !nkDa() && sicht && !flug && L.k.z >= L.rast[8] * .97, ort = e => { const r = gcv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  hoere(kasten, 'wheel', e => { radOrt = ort(e); const t = jetzt(); if (e.ctrlKey || e.deltaY * (e.deltaMode ? 33 : 1) > -60 || !anschlag()) { rad = t; return } e.preventDefault(); e.stopPropagation(); if (t - rad < 160) return; rad = t; hinein(...radOrt) }, { capture: true, passive: false });
  hoere(kasten, 'dblclick', e => { if (anschlag()) hinein(...ort(e)) });

  // NK2b: langes Drücken und Tragen (faust.js) hören auf weltCv, die Finger liegen auf der Fläche von GK. Vor bedienung.js (capture): vollbild-weltkarten.js erkennt am Loslassen auf weltCv ein neues Antippen und öffnet das Textblatt erst dann
  if (NK) { for (const art of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave']) hoere(gcv, art, e => { if (e.isTrusted && art === 'pointerdown') tippArt = e.pointerType || 'mouse'; if (e.isTrusted && flach()) cv.dispatchEvent(new PointerEvent(art, { pointerId: e.pointerId, pointerType: e.pointerType, button: e.button, buttons: e.buttons, clientX: e.clientX, clientY: e.clientY, bubbles: false, cancelable: true })) }, true); hoere(gcv, 'contextmenu', e => { if (flach() && !cv.dispatchEvent(new MouseEvent('contextmenu', { cancelable: true }))) e.preventDefault() }) }
  const ende = grund => { if (tot) return; tot = true; sicht = unter = da = false; NK?.leer(); for (const f of ab) f(); try { api.aus() } catch { } kasten.remove(); cv.style.cssText = warCv; if (grund) A.ausfall(grund) };
  // HI4 Himmel: Anlässe aus dem Spiel, Knopf „Sky“ (himmelanlass.js), Knöpfe und Textblatt über der Karte bleiben frei
  const himmelAn = () => { try { return localStorage.getItem('at3.himmel') !== '0' } catch { return true } }, knoepfe = () => [...document.querySelectorAll('body>button,#vbMenu,html.vb2.vbBlatt main>.papier,html.vb2.vbBlatt #vbBlattKopf,html.vb2.vbWahl #welt>.kopf,#at3Wahl')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden');
  let api; try { const n = A.glob() ? A.globNach() : cam; api = GK.starten(gcv, { vorlauf: window.AT3GKVOR?.nimm(A.seed), seed: A.seed, welt: A.welt, rang: A.rang?.(), markt: A.markt, ludus, ort: { x: n.x, y: n.y, stufe: !A.glob() && cam.lod >= NAH ? 13 - cam.lod : 0 }, kerne: (navigator.hardwareConcurrency || 2) > 4 ? 2 : 1, ausfall: ende, nahkern: NK ? NK.kern : undefined, himmelAn: himmelAn(), anlass: () => window.AT3HIMMELANLASS?.liste(), knoepfe }) } catch (e) { tot = true; for (const f of ab) f(); kasten.remove(); cv.style.cssText = warCv; throw e }
  // NK2b: Was nur weiter draußen zu sehen ist, rechnet in der Nähe erst wieder, wenn die Karte steht
  if (NK) for (const n of ['reiche', 'linsen', 'schilder', 'suche', 'posten', 'besitz', 'reisende', 'wege']) { const t = k[n], f = t?.bild; if (f) t.bild = function (...a) { if (!(beweg && flach())) return f.apply(t, a) } }
  k.reiche.an?.(reicheAn); if (NK) k.nahGrenze = (x, y) => NK.grenze(x * F, y * F);
  return { api, k, ende, eben, zf: () => NAHT * teiler() / L.k.z, get sicht() { return sicht }, get unter() { return unter }, get da() { return da },
    stufen: () => globus().map(z => z * L.RAD), flug: () => flug || !!gleit,
    // Vor jedem Bild der alten Karte. true: GK zeigt alles, die alte Karte malt nichts.
    bild() { pflege(); if (sicht) { if (!verborgen() && !flach()) schicht(); return true } if (da && !fern()) warNah = true; if (!da || !frisch && !unter && fern()) return false;
      unter = !fern() && (frisch || M.ersatz > 0 || M.rand > 0 || cam.lod === 3 && cv.width / 8 + cv.height / 4 > 384); if (unter && !gleit) { lege(); untergrund() } zeige(); return false },
    // NK2b: flach = die neue Nahansicht zeigt gerade · bewegt = die Kamera bewegt sich, der Anschluss malt · nachziehen = cam hat sich im Zeichnen verschoben (Folgen) · scharf = alles Sichtbare steht
    flach, bewegt: () => beweg, hand: () => finger.size, tonen, scharf: () => !flug && k.kugel.fertig(), fertig: () => A.fertig(), nah: nkDa, get letzt() { return letzt },
    nachziehen() { if (flug || !letzt || finger.size) return; const n = ziel(); if (n.l === letzt.l && anders(n, letzt) && weite(n, letzt) < 200) { setz(n); letzt = n; nkKey = L.k.x + '|' + L.k.y + '|' + L.k.z + '|' + L.mitte.x + '|' + L.mitte.y + '|' + k.B + '|' + k.H } },
    // Nach jedem Bild der alten Karte: Sind alle Stücke da, geht der Untergrund schlafen
    nach(ersatz, zahl, stuecke) { if (frisch && !gleit && !ersatz && zahl && stuecke >= 49) { frisch = false; A.plan() } },
    weltBei(cx, cy) { const r = gcv.getBoundingClientRect(), w = L.zu(cx - r.left, cy - r.top); return w && { x: Math.floor(w.x), y: Math.min(F * 300 - 1, Math.floor(w.y)) } },
    satz() { const e = document.getElementById('weltInfo'); const leer = voll && GK.schalter(54); if (e && !(leer && !e.textContent)) e.textContent = leer ? '' : 'The whole world. Drag to spin it, pinch or scroll to zoom, tap land to see who owns it.' },      // der alte Satz verspricht einen Sprung
    // GK33: Straße, Brücke, Mühle … unter dem Finger? Dann zeigt GK die Karte dazu (wege.js)
    strasse(cx, cy) { const r = gcv.getBoundingClientRect(); return !!k.wege.tipp?.(cx - r.left, cy - r.top) },
    ludus(q) { ludus = q; if (k.erde) { k.ludus = q && [q.x / F, q.y / F]; k.neu = true } },
    reiche(an) { reicheAn = an; k.reiche.an?.(an) } } };
window.AT3GKAN = { starten };
})();
