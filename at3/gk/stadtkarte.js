// WAS DIE DATEI TUT: Stadt antippen auf der Globuskarte (Phase GK, GK44): Die Stadtkarte des Spiels bekommt auf jeder Stufe den Knopf „See it up close“. Er fliegt in einem Zug bis in das Stadtbild
// (½, stadt/karte.js); dort steht „Back to the map“ und fliegt genauso zurück, dorthin, wo man war.
// Eine Fahrt über zwei Karten: GK (bis 1/16, danach vergrößert) liegt immer unten und ist nie leer. Die Karte des Spiels (weltCv) steht vom ersten Augenblick an unsichtbar am Ziel und lädt 1/8, 1/4 und ½ samt
// Stadtbild; ab 1/8 blendet sie sich ein, mitgezogen und vergrößert (nur CSS), damit beide Punkt auf Punkt liegen. Ist noch nicht alles da, wird die Fahrt kurz vor 1/8 weich langsamer (höchstens WARTE ms).
// NK2b: Mit der neuen Nahansicht (?nk=1) gibt es nur noch eine Karte. Dann ist die Fahrt ein gewöhnlicher Flug von bedienung.js, nichts wird übereinandergelegt; der Knopf kommt bei der Ankunft.
// Anfassen, Mausrad oder Escape hält die Fahrt an; auf dem letzten Stück (rund eine halbe Sekunde) läuft sie zu Ende. „Weniger Bewegung“: Sprung ohne Fahrt. Nichts im Spielstand. Notausschalter ?gk44=0.
// Schnittstelle: k.stadtkarte.hin(x, y, lod) in Erdzellen (lod wie weltkarte.js, 1 = ½) · zurueck() · faehrt() · mess. Greift nur über öffentliche Stellen zu (AT3SPIEL.karte(), deren gk()). Hauptkern. Besitzer: GK44.
GK.teil('stadtkarte', K => {
  const karte = () => window.AT3SPIEL?.karte?.(), $ = id => document.getElementById(id); if (!GK.schalter(44) || !$('karte') || !$('weltCv')) return {};
  const { um, kl, weich, ZF } = GK, L = K.lage, k = L.k, cv = $('weltCv'), RUHIG = K.still, NAHT = 32768, TEMPO = 1 / 400, BREMSE = 1 / 900, WARTE = 2600, BLENDE = 240, TOR = 1.32, RO = 1.35;       // Vorschläge (Regel 11)
  const M = { fahrten: 0, gewartet: 0, spaet: 0 }; let f = null, rett = null, herkunft = null, wartet = 0, knopf = null, ort = null, GA = null, stil = null, ab = null;
  const zu = n => NAHT / 2 ** n * (cv.width ? (cv.clientWidth || cv.width) / cv.width : 1);                              // CSS-Punkte je Erdzelle auf Stufe n der Spielkarte
  const welt = () => !cv.hidden && !(window.AT3VB?.an && AT3VB.ansicht !== 'welt');

  // Bogen wie bedienung.fliege (van Wijk und Nuij), aber in einem Stück bis ½: s läuft von 0 bis S, w = Bilddiagonale in Erdzellen
  const bogen = (a, e) => { const V = Math.hypot(K.B, K.H), dx = um(e.x - a.x + 300) - 300, dy = e.y - a.y, u = Math.hypot(dx, dy), w0 = V / a.z, w1 = V / e.z, q = RO * RO, unten = Math.min(a.z, e.z, L.zGlobus()); let S, bei;
    if (u < w0 * 1e-3) { S = Math.abs(Math.log(w1 / w0)) / RO || 1e-6; bei = s => [s / S, w0 * (w1 / w0) ** (s / S)] }
    else { const r = (w, n) => Math.asinh(-(w1 * w1 - w0 * w0 + n * q * q * u * u) / (2 * w * q * u)), r0 = r(w0, 1), r1 = r(w1, -1); S = (r1 - r0) / RO; bei = s => [w0 / q * (Math.cosh(r0) * Math.tanh(RO * s + r0) - Math.sinh(r0)) / u, w0 * Math.cosh(r0) / Math.cosh(RO * s + r0)] }
    return { S, ort: s => { const [t, w] = bei(s); return { x: um(a.x + dx * t), y: a.y + dy * t, z: Math.max(V / w, unten) } } } };
  // Stelle auf dem Bogen, an der die Fahrt zum Schluss über z hinausgeht (von hinten gesucht)
  const stelleBei = (B, z) => { let a = 0, b = B.S; for (let s = B.S; s > 0; s -= B.S / 60) if (B.ort(s).z < z) { a = s; break } if (!a) return 0; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (B.ort(m).z < z) a = m; else b = m } return a };

  // Spielkarte als mitgezogene Schicht: anker = Stelle der Welt in ihrer Mitte, z = ihr eigener Maßstab
  const lage = a => { const p = L.aufZ(a.x, a.y); return p && `translate(${(p[0] - K.B / 2).toFixed(2)}px,${(p[1] - K.H / 2).toFixed(2)}px) scale(${(k.z / a.z).toFixed(5)})` };
  const schicht = () => { const p = f.anker && lage(f.anker); cv.style.setProperty('--gkO', p ? f.deck.toFixed(3) : 0); if (p) cv.style.setProperty('--gkT', p); if (f.ab) { const q = lage(f.ab); if (q) ab.style.transform = q } };
  // Stufenwechsel ohne Ruck: Eine Kopie der gröberen Stufe bleibt darunter stehen und wächst mit, die feinere blendet sich darüber ein (und darf darum am Rand noch etwas zu klein sein)
  const abzug = () => { ab ||= document.createElement('canvas'); ab.width = cv.width; ab.height = cv.height; ab.getContext('2d').drawImage(cv, 0, 0); const c = getComputedStyle(cv), s = ab.style; s.cssText = `display:block!important;position:${c.position === 'fixed' ? 'fixed' : 'absolute'};left:${cv.offsetLeft + cv.clientLeft}px;top:${cv.offsetTop + cv.clientTop}px;width:${cv.clientWidth}px;height:${cv.clientHeight}px;z-index:${c.zIndex};pointer-events:none;transform-origin:50% 50%;image-rendering:${c.imageRendering}`; cv.before(ab); f.ab = f.anker; f.deck = 0; f.anker = null };
  // Nach jedem Bild der Spielkarte: Erst jetzt gilt ihr neuer Maßstab (sonst stünde beim Stufenwechsel ein Bild lang die alte Größe da)
  const gemalt = (ersatz, zahl, stuecke) => { if (!f || !f.stufen) return; const c = karte().kamera(), l = c.lod; f.anker = { x: c.x / ZF, y: c.y / ZF, z: zu(l) }; f.stand[l] = !ersatz && zahl > 0 && stuecke >= 49; schicht() };
  const haken = () => { const G = karte()?.gk?.(); if (!G || G === GA) return G; GA = G; const alt = G.nach; G.nach = (...a) => { alt(...a); gemalt(...a) }; K.teile.push({ bild: hinten }); return G };
  const stufe = l => { if (karte().kamera().lod !== l || karte().kamera().globus) karte().geh(f.e.x * ZF, f.e.y * ZF, l) };
  // Spielkarte ans Ziel stellen und laden lassen. Erst ¼, dann 1/8: Bei 1/8 würde der Anschluss seinen eigenen kurzen Übergang beginnen.
  const laden = () => { const KA = karte(); KA.geh(f.e.x * ZF, f.e.y * ZF, 2); haken().bild(); f.stufen = [3, 2, 1, 0].filter(l => l >= f.lod); f.stand = {}; f.anker = null; f.deck = 0; f.lade = 0; K.reisende?.leer?.(0); K.reisende?.leer?.(1); stufe(f.stufen[0]) };
  // GK wieder zur Karte machen, ohne dass sich etwas bewegt: Der Anschluss rastet dabei ein, hinten() stellt die Kamera zurück
  const nachGK = () => { const q = { ...k }; karte().geh(q.x * ZF, q.y * ZF, Math.max(5, 13 - Math.max(1, L.stufe()))); k.x = q.x; k.y = q.y; k.z = q.z; rett = q; haken().bild(); K.neu = true };

  function ende() { if (!f) return; f = null; ab?.remove(); cv.classList.remove('gkFahrt'); K.cv.parentElement.classList.remove('gkFahrt'); K.ob.classList.remove('gkFahrt'); for (const e of [cv, K.ob]) for (const n of ['--gkO', '--gkT']) e.style.removeProperty(n); if (!haken()?.sicht) { K.ob.style.visibility = 'hidden'; K.wolken.staerke?.(0) } K.neu = true; karte()?.plan?.() }
  // Halt mitten in der Fahrt: Die Karte bleibt, wo sie gerade ist
  function halt(finger) { if (!f || f.fest) return false; if (f.p) setze();      /* zwischen zwei Bildern steht die Kamera auf der Spielkarte */ const inGK = f.inGK, q = { x: k.x, y: k.y, z: k.z }; if (finger) { K.still = false; K.bedienung.fliege(q.x, q.y, Math.min(q.z, L.rast[0]), 9e3); k.x = q.x; k.y = q.y; k.z = q.z } if (!inGK) nachGK(); ende(); K.ob.style.visibility = ''; K.wolken.staerke?.(1); if (!finger) { const z = L.zVon(L.stufe()); setTimeout(() => { if (!f && haken()?.sicht) K.bedienung.fliege(k.x, k.y, z, 260) }, 60) } knopfWeg(); return true }

  const hin = (x, y, lod = 1, z = null) => { const KA = karte(), G = haken(); if (!KA || !G || f) return false; const nah = !G.sicht, e = { x: um(x), y, z: z ?? zu(lod) }; knopfWeg(); KA.folgen?.(null); try { KA.suchtrupp?.()?.folgen?.(false) } catch { }
    if (L.nahAn() && G.sicht) { M.fahrten++; wartet = z == null && lod === 1 ? performance.now() : 0; KA.geh(x * ZF, y * ZF, z == null ? lod : 13 - Math.max(1, L.stBei(z) + 1)); return true }
    if (RUHIG || !G.da || K.kugel.verloren()) { KA.geh(x * ZF, y * ZF, z == null ? lod : 13 - Math.max(1, L.stBei(z) + 1)); return true }
    let a = { x: k.x, y: k.y, z: k.z }; if (nah) { const c = KA.kamera(), r = cv.getBoundingClientRect(), p = KA.punktBei(r.left + 20, r.top + r.height / 2), q = KA.punktBei(r.right - 20, r.top + r.height / 2), d = p && q ? um((q.x - q.y - p.x + p.y) / ZF + 300) - 300 : 0; a = { x: c.x / ZF, y: c.y / ZF, z: d > 0 ? (r.width - 40) / d : zu(c.lod) } }
    M.fahrten++; f = { a, e, lod: z == null ? lod : null, B: bogen(a, e), s: 0, v: 0, t: 0, warte: 0, anker: nah ? { ...a } : null, deck: nah ? 1 : 0, raus: nah, fest: false, frei: false, inGK: false, weg: null }; f.tor = z == null ? stelleBei(f.B, L.rast[L.rast.length - 1] * TOR) : 0; if (z == null) wegStufen(f);
    cv.classList.add('gkFahrt'); K.cv.parentElement.classList.add('gkFahrt'); K.ob.classList.add('gkFahrt'); if (nah) { k.x = a.x; k.y = a.y; k.z = a.z; L.halt() } else if (z == null) laden(); else f.inGK = true; schicht(); if (!f.inGK) K.wolken.staerke?.(0); K.neu = true; return true };
  const zurueck = () => { const h = herkunft; if (!h || f) return false; herkunft = null; return h.lod == null ? hin(h.x, h.y, 1, h.z) : hin(h.x, h.y, h.lod) };

  // Vorn in der Bildschleife: ein Schritt auf dem Bogen, bevor kugel.js Kacheln sucht
  const vorn = (t, dt) => { if (knopf) knopfPruefen(); if (wartet && t - wartet > 120 && !K.bedienung.unterwegs()) { const c = karte()?.kamera(), h = ort; wartet = 0; if (herkunft && h && c && !c.globus && c.lod === 1 && Math.hypot(um(c.x / ZF - h.x + 300) - 300, c.y / ZF - h.y) < .25) knopfZeigen(); else herkunft = null } if (rett) rett = { x: k.x, y: k.y, z: k.z }; if (!f) return; if (!welt() || K.kugel.verloren()) { const e = f.e, l = f.lod; ende(); if (l != null) karte()?.geh(e.x * ZF, e.y * ZF, l); return }
    const q = f; if (q.weg) wegWeiter(dt); if (q.stufen && !q.frei) bereit(dt);
    const grenze = q.lod != null && !q.frei ? Math.max(Math.min(q.tor, q.weg?.length > 1 ? q.weg[0].bis || q.tor : q.tor), q.s) : q.B.S, soll = Math.min(TEMPO, Math.max(0, grenze - q.s) * BREMSE * 3.2 + 3e-5); q.v += (soll - q.v) * (soll < q.v ? 1 : 1 - Math.exp(-dt / 170)); q.s = Math.min(q.B.S, q.s + q.v * dt);
    if (q.B.S - q.s < 2e-3) q.s = q.B.S; q.p = q.s >= q.B.S ? { ...q.e } : q.B.ort(q.s); setze();
    // Spielkarte am Start ausblenden, am Ziel einblenden und Stufe für Stufe schärfer werden lassen
    if (q.raus) { q.deck = Math.max(0, q.deck - dt / BLENDE); if (!q.deck) { q.raus = false; q.anker = null; if (q.lod != null) laden() } }
    if (q.lod == null && !q.raus && !q.inGK && k.z < L.zMax()) { nachGK(); q.inGK = true }
    if (q.frei) { if (k.z >= zu(q.stufen[0]) && q.anker) q.deck = Math.min(1, q.deck + dt / BLENDE); if (k.z > L.zMax() * 1.15) q.fest = true; let l = q.stufen[0]; for (const n of q.stufen) if (k.z >= zu(n) * (n === q.stufen[0] ? 0 : .8)) l = n; if (karte().kamera().lod !== l && (q.deck >= 1 || !q.deck)) { if (q.deck) abzug(); stufe(l) } }
    K.ob.style.setProperty('--gkO', weich(L.rast[8] * 1.1, L.rast[7] * .8, k.z).toFixed(3)); if (!q.inGK) K.wolken.staerke?.(1 - weich(L.rast[4], L.rast[6], k.z)); schicht();
    if (q.s >= q.B.S && (q.lod == null ? !q.raus : q.deck >= 1)) { const da = q.lod === 1 && herkunft; ende(); if (da) knopfZeigen() } };
  // Alles da? Erst 1/8, dann ¼, dann ½ laden (unsichtbar), zurück auf 1/8. Die Zeit zählt erst, wenn die Fahrt am Tor steht.
  const bereit = dt => { const q = f, l = karte().kamera().lod; if (q.stand[l] && q.lade < q.stufen.length) { q.lade++; if (q.lade < q.stufen.length) stufe(q.stufen[q.lade]); else stufe(q.stufen[0]) }
    const o = q.k == null ? null : karte().stadtbild?.()?.orte.find(o => o.k === q.k), stadt = q.k == null || !karte().stadtbild?.() || o && (o.zeigt === 'bild' || o.zeigt === 'alt'), amTor = q.tor - q.s < .25; if (amTor) q.warte += dt;
    if (q.lade >= q.stufen.length && q.stand[q.stufen[0]] && l === q.stufen[0] && stadt && !q.weg?.length || q.warte > WARTE) { q.frei = true; M.gewartet = Math.round(q.warte); if (q.warte > WARTE) M.spaet++; stufe(q.stufen[0]) } };
  const setze = () => { k.x = f.p.x; k.y = f.p.y; k.z = f.p.z; L.halt(); K.neu = true };
  // Hinten in der Bildschleife (nach dem Anschluss): Kamera noch einmal, denn der Anschluss stellt sie auf die Spielkarte
  function hinten() { if (rett) { k.x = rett.x; k.y = rett.y; k.z = rett.z; rett = null; K.neu = true } if (f && f.p) { setze(); K.still = false } }
  K.teile.unshift({ bild: vorn });
  // kugel.js nimmt eine gröbere Kachel erst als Unterlage, wenn sie fertig eingeblendet ist (230 ms). So lange bleibt die Fahrt auf keiner Stufe, dann käme die übernächste, sehr klotzige dran. Darum gelten Kacheln unterwegs sofort.
  { const alt = K.kugel.malen; K.kugel.malen = t => { if (!f) return alt(t); const s = K.still; K.still = true; try { alt(t) } finally { K.still = s } } }
  // Kacheln für unterwegs: jede zweite Stufe am Ziel, der Reihe nach (nur die Mitte, der Rand ist dann schon aus dem Bild), zuletzt 1/16. Weiter als vierfach vergrößert fährt niemand, solange die nächste Stufe fehlt.
  const wegStufen = q => { const R = L.rast, n = R.length - 1; q.weg = []; for (let i = n; i >= 0; i -= 2) if (i === n || R[i] > q.a.z * 1.5 || R[i] > q.B.ort(q.B.S / 2).z * 1.5) q.weg.unshift({ st: i, bis: i > 1 ? stelleBei(q.B, R[i - 2] * 4) : 0, ziel: { x: q.e.x, y: q.e.y, z: i === n ? R[n] : R[i] * 1.39 } }); q.wegT = 0; q.wegW = 0 };
  const wegWeiter = dt => { const q = f, w = q.weg[0]; if (!w) return; q.wegT++; if (q.weg.length > 1 && w.bis - q.s < .12) q.wegW += dt; if (q.wegT > 2 && !K.kugel.offen() || q.wegW > 900 && q.weg.length > 1) { q.weg.shift(); q.wegT = q.wegW = 0 } };
  { const alt = K.bedienung.ziel; K.bedienung.ziel = () => !f ? alt() : f.lod == null ? f.e : f.weg?.[0]?.ziel || null }

  stil = document.createElement('style'); stil.textContent = '#weltCv.gkFahrt{opacity:var(--gkO,0)!important;transform:var(--gkT,none)!important;transform-origin:50% 50%;will-change:transform,opacity}div.gkFahrt{visibility:visible!important}canvas.gk-ob.gkFahrt{visibility:visible!important;opacity:var(--gkO,1)}#gkZurueck{position:fixed;z-index:6;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top));min-height:44px;padding:6px 18px;font-size:18px}'; document.head.append(stil);
  const fang = e => { if (wartet && e.type === 'keydown' && e.key === 'Escape') { K.bedienung.fliege(k.x, k.y, L.stufen().filter(r => r <= k.z).pop() || L.zGlobus(), 260); wartet = 0; e.stopImmediatePropagation(); return } if (!f || e.type !== 'keydown' && e.target !== cv && e.target !== K.cv || e.type === 'keydown' && e.key !== 'Escape') return; if (e.type === 'pointerdown' && f.inGK) { halt(true); return } if (e.cancelable && e.type !== 'pointerdown') e.preventDefault(); halt(e.type === 'pointerdown'); e.stopImmediatePropagation() };
  K.hoere(window, 'pointerdown', fang, true); K.hoere(window, 'wheel', fang, { capture: true, passive: false }); K.hoere(window, 'keydown', fang, true);

  K.hoere(window, 'pointerup', e => { if (e.target?.id === 'gkZurueck') e.stopPropagation() }, true);      // vollbild-weltkarten.js hielte das sonst für ein Antippen der Karte und zeigte den Maßstab als Textkarte

  // ── Knöpfe ── „See it up close“ (bis GK53 „Go there“, das klang nach Hinreisen) auf der Stadtkarte des Spiels, „Back to the map“ nach der Ankunft
  const HIN = 'See it up close';
  function knopfWeg() { knopf?.remove(); knopf = null }
  function knopfZeigen() { knopfWeg(); const b = knopf = document.createElement('button'); b.type = 'button'; b.id = 'gkZurueck'; b.className = 'knopf'; b.textContent = 'Back to the map'; b.onclick = zurueck; document.body.append(b) }
  function knopfPruefen() { const c = karte()?.kamera(), h = ort; if (!welt() || !c || c.globus || c.lod > 2 || !h || Math.hypot(um(c.x / ZF - h.x + 300) - 300, c.y / ZF - h.y) > .25) { knopfWeg(); herkunft = null } }
  const gehe = nr => { const o = K.erde?.orte[nr], KA = karte(); if (!o || !KA || f) return; const G = haken(), c = KA.kamera(); herkunft = G?.sicht ? { x: k.x, y: k.y, z: k.z } : { x: c.x / ZF, y: c.y / ZF, lod: c.lod }; ort = { x: o[3], y: o[4] }; window.AT3VB?.blatt?.(false); if (hin(o[3], o[4], 1) && f) f.k = nr; else if (RUHIG) knopfZeigen() };
  const hier = o => { const c = karte()?.kamera(); return c && !c.globus && c.lod <= 1 && Math.hypot(um(c.x / ZF - o[3] + 300) - 300, c.y / ZF - o[4]) < .06 };
  const karteNeu = () => { const el = $('karte'), nr = window.AT3SPIEL?.stadtKarte?.k, o = K.erde?.orte[nr], b0 = $('leuteKnopf'); if (!o || $('gkHin') || !(window.AT3SPIEL.angetippt || '').startsWith('stadt:') || el.firstElementChild?.textContent !== window.AT3SPIEL.stadtKarte.name || hier(o)) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'gkHin'; b.className = 'knopf klein'; b.style.cssText = 'min-height:44px;margin-right:8px'; b.textContent = HIN; b.onclick = () => gehe(nr); if (b0 && b0.parentNode === el) b0.before(b); else el.append(document.createElement('br'), b) };
  // VB3b erkennt ein neues Antippen nur an weltCv, nicht an der Globuskarte: Ein offenes Fenster (Pecking Order …) bliebe vor der neuen Stadtkarte stehen. Darum hier zuerst zu; der Tipp geht danach normal weiter.
  GK.tipp('stadtFenster', 210, q => { if (q === K && window.AT3VB?.blatt?.() && AT3VB.weltkarten?.offen().some(i => !['karte', 'weltInfo', 'nahKarte'].includes(i))) AT3VB.blatt(false); return false });
  // Ab 1/8 öffnet ein Tipp in die Stadt gleich „The Pecking Order“ (Haus oder Person): Dort steht der Knopf oben neben „Back“
  const fensterNeu = () => { const nr = window.AT3SPIEL?.leute?.k, o = K.erde?.orte[nr], z = $('leuteZurueck'); let b = $('gkHinL'); if (!z || !o || hier(o)) { b?.remove(); return } if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'gkHinL'; b.className = 'knopf klein'; b.style.cssText = 'min-height:44px;margin-right:4px'; b.textContent = HIN; z.before(b) } b.onclick = () => gehe(nr) };
  const wache = new MutationObserver(karteNeu), wacheL = new MutationObserver(fensterNeu), wacheF = new MutationObserver(() => { const q = $('leutePfad'); if (q) { wacheF.disconnect(); wacheL.observe(q, { childList: true }); fensterNeu() } });
  wache.observe($('karte'), { childList: true }); if ($('leutePfad')) wacheL.observe($('leutePfad'), { childList: true }); else if ($('feld')) wacheF.observe($('feld').parentNode, { childList: true });
  return { hin, gehe, zurueck, halt, faehrt: () => !!f || !!wartet, stand: () => f && { s: f.s / f.B.S, z: k.z, deck: f.deck, frei: f.frei, warte: f.warte, lade: f.lade, weg: f.weg?.map(w => w.st).join(), stand: { ...f.stand } }, mess: M, welt() { knopfWeg(); herkunft = null }, aus() { wache.disconnect(); wacheL.disconnect(); wacheF.disconnect(); $('gkHinL')?.remove(); knopfWeg(); ende(); stil.remove(); $('gkHin')?.remove() } } });
