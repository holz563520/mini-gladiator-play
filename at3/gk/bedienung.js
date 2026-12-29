// WAS DIE DATEI TUT: Bedienung der Globuskarte (Phase GK, GK1), eine Stelle für alles: ziehen mit Schwung, zwei Finger, Mausrad, Tasten, Knöpfe + − Home und Stufen, Doppeltipp, Einrasten, Flug, Zurück-Stapel,
// Zurück-Taste des Handys, Trefferflächen und der kurze Hinweis je Stufe (beim ersten Mal, dann nie wieder).
// Schnittstelle: merke(daten, wieder) legt Auswahl und Kartenausschnitt ab · zurueck() stellt beides wieder her · schliesse() macht zu, was offen ist (Close, Escape, Tipp auf freie Fläche)
//   beiSchliessen(fn → true, wenn etwas zu schließen war) · fliege(x, y, z, ms) in Erdzellen, Ziel in der Mitte der freien Fläche · stufeWeiter(±1, px, py) · unterwegs() · ziel() = Kamera am Ende des Flugs | null
// Tippen verteilt GK.tipp(art, rang, fn): genau unter dem Finger, höchster Rang zuerst; trifft nichts, noch einmal in 6 und 12 Punkten Umkreis (nur Rang > 0); zuletzt das Land. Darum darf fn nichts tun, wenn es false zurückgibt.
//   treffer(liste, px, py): fertige Trefferprüfung für Bilder auf der Karte, liste = [[x, y, breite, hoehe, …], …] (Mitte, von unten nach oben): jede Fläche zählt mindestens 44 × 44, es gewinnt die kleinste, bei Gleichstand die oberste.
// Hauptkern, Texte englisch (Regel 10). Besitzer: GK1; andere melden sich nur an.
GK.teil('bedienung', K => {
  const { um, kl } = GK, L = K.lage, k = L.k, c = L.mitte, cv = K.cv, F = new Map(), stapel = [], zu = [], jetzt = () => performance.now();
  // fahrt = laufende Bewegung: { art: 'flug', … } mit weitem Bogen oder { art: 'zoom', w, px, py, … } um einen festen Punkt · schwung = Nachlauf in Punkten je ms
  let fahrt = null, schwung = null, dreht = !K.still && !K.o.ort, rast = 0, sinn = 0, weit = 0, knoepfe = null, erst = true, anker = null, griff = null, spur = [], finger = null, letzterTipp = null, rad = 0;
  const RUHE = 380, zMin = () => L.zGlobus() * .75, halte = () => { dreht = false; fahrt = null; schwung = null; K.neu = true }, stelle = q => { k.x = q.x; k.y = q.y; k.z = q.z; K.neu = true };
  // Stufen: Globus, halber Weg, 1/4096 …; auf der Kugel frei, auf der Karte rastet es ein
  const stufen = () => { const g = L.zGlobus(), a = [g]; if (L.rast[0] / g > 2) a.push(L.zHalb()); return a.concat(L.stufen().filter(r => r > g * 1.2 && (r <= L.rast[L.rast.length - 1] || r <= L.zMax() * 1.001))) };      // NK2b: mit ?nk=1 weiter bis 4×
  const naechste = (z, n) => { const S = stufen(); return n > 0 ? S.find(s => s > z * 1.03) || S[S.length - 1] : S.filter(s => s < z / 1.03).pop() || S[0] };

  // ── Bewegungen ──
  const fliege = (x, y, z, ms) => { halte(); L.raum(); z = kl(z, zMin(), L.zMax(um(x), y)); const r = L.rand(z), e = { x: um(x), y: kl(y, r, 300 - r), z }; if (K.still) { stelle(e); L.raum(true); return }
    // Weiter Bogen (van Wijk und Nuij): erst so weit hinaus, dass Start und Ziel nah beieinander liegen, dann hinein. So zieht nie eine lange Strecke in voller Größe vorbei.
    const V = Math.hypot(K.B, K.H), dx = um(x - k.x + 300) - 300, dy = e.y - k.y, u1 = Math.hypot(dx, dy), w0 = V / k.z, w1 = V / z, ro = 1.35, q = ro * ro; let S, bei;
    if (u1 < w0 * 1e-3) { S = Math.abs(Math.log(w1 / w0)) / ro; bei = s => [S ? s / S : 1, w0 * (w1 / w0) ** (S ? s / S : 1)] }
    else { const r0 = Math.asinh(-(w1 * w1 - w0 * w0 + q * q * u1 * u1) / (2 * w0 * q * u1)), r1 = Math.asinh(-(w1 * w1 - w0 * w0 - q * q * u1 * u1) / (2 * w1 * q * u1)); S = (r1 - r0) / ro; bei = s => [w0 / q * (Math.cosh(r0) * Math.tanh(ro * s + r0) - Math.sinh(r0)) / u1, w0 * Math.cosh(r0) / Math.cosh(ro * s + r0)] }
    fahrt = { art: 'flug', a: { ...k }, e, dx, dy, S, bei, V, t: jetzt(), ms: ms || kl(360 + 330 * S, 300, 2400) } };
  const hier = (z, ms) => { L.raum(); const q = L.zuZ(c.x, c.y) || [k.x, k.y]; fliege(q[0], q[1], z, ms) };
  // Zoom um einen Punkt: Was dort liegt, bleibt genau dort. Neben der Kugel (oder am äußersten Rand) gilt die Mitte.
  const punktFest = (px, py) => { const w = px == null ? null : L.zuZ(px, py); return w && L.kameraFuer(w, px, py, k.z) ? { w, px, py } : { w: L.zuZ(c.x, c.y) || [k.x, k.y], px: c.x, py: c.y } };
  const setzeZoom = (z, p) => { const q = L.kameraFuer(p.w, p.px, p.py, z); if (q) stelle(q); else { k.z = z; L.halt(); K.neu = true } };
  const zoomAuf = (z, px, py, ms = 240) => { const p = punktFest(px, py); halte(); rast = 0; if (K.still) return setzeZoom(z, p); fahrt = { art: 'zoom', p, z0: k.z, z1: z, t: jetzt(), ms } };
  let fest = null; const zoom = (f, mx, my) => { const n = jetzt(), p = fest && rast && n - fest.t < RUHE && fest.mx === mx && fest.my === my && fest.x === k.x && fest.y === k.y ? fest.p : punktFest(mx, my); halte(); sinn = f > 1 ? 1 : f < 1 ? -1 : sinn; finger = mx == null ? null : [mx, my]; rast = n + RUHE; setzeZoom(kl(k.z * f, zMin(), L.zMax()), p); fest = { p, mx, my, t: n, x: k.x, y: k.y } };   // fest: gleiche Stelle über viele kleine Schritte, damit sich nichts aufsummiert
  const stufeWeiter = (n, px, py) => zoomAuf(naechste(fahrt ? fahrt.z1 || fahrt.e.z : k.z, n), px, py);
  const schieben = (dx, dy) => { dreht = false; fahrt = null; K.neu = true; const A = L.ansicht();
    if (A.m === 1) { k.x -= (A.ia * dx + A.ib * dy) / k.z; k.y -= (A.ic * dx + A.id * dy) / k.z } else { const b = Math.max(.3, A.cb); k.x -= dx / k.z / (b + (1 - b) * A.m); k.y -= dy / k.z } L.halt() };

  // ── Finger und Maus ──
  const ort = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  // Ein Finger hält die Stelle fest, die er angefasst hat. Am Rand der Kugel und nah am Pol würde sie dabei durchdrehen: dort gleichmäßig schieben.
  const fasse = p => { const A = L.ansicht(), w = L.zuZ(...p); anker = w && (A.m === 1 || Math.hypot(p[0] - A.ox, p[1] - A.oy) < A.R * .8 && Math.abs(w[1] - 150) < 122) ? w : null };
  const zieh = (v, n) => { const A = L.ansicht(); if (anker && A.m < 1 && Math.hypot(n[0] - A.ox, n[1] - A.oy) > A.R * .88) anker = null; const q = anker && L.kameraFuer(anker, n[0], n[1], k.z); if (q && (A.m === 1 || Math.hypot(GK.um(q.x - k.x + 300) - 300, q.y - k.y) * k.z < 4 * Math.hypot(n[0] - v[0], n[1] - v[1]) + 6)) { dreht = false; fahrt = null; stelle(q) } else { anker = null; schieben(n[0] - v[0], n[1] - v[1]) } };
  const zwei = () => { const [a, b] = [...F.values()]; return { m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d: Math.max(12, Math.hypot(a[0] - b[0], a[1] - b[1])) } };
  K.hoere(cv, 'pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; try { cv.setPointerCapture(e.pointerId) } catch { } const lief = schwung || fahrt?.art === 'flug', p = ort(e); halte(); F.set(e.pointerId, p); spur = [[jetzt(), ...p]]; hinweisWeg();
    if (F.size === 1) { weit = lief ? 6 : 0; griff = null; fasse(p) } else { weit = 99; const g = zwei(); griff = { ...g, z: k.z, p: punktFest(...g.m) } } });
  K.hoere(cv, 'pointermove', e => { const f = F.get(e.pointerId), n = ort(e); if (!f) { if (e.pointerType === 'mouse' && !F.size) K.rufe('schweb', n[0], n[1], L.zuZ(...n)); return } F.set(e.pointerId, n);
    if (F.size === 1) { weit += Math.hypot(n[0] - f[0], n[1] - f[1]); if (weit > 5) zieh(f, n); const t = jetzt(); spur.push([t, ...n]); while (spur.length > 2 && t - spur[0][0] > 90) spur.shift() }
    else if (F.size === 2 && griff) { const g = zwei(), z = kl(griff.z * g.d / griff.d, zMin(), L.zMax()); if (Math.abs(z / k.z - 1) > 1e-4) sinn = z > griff.z ? 1 : -1; finger = g.m; const q = L.kameraFuer(griff.p.w, griff.p.px + g.m[0] - griff.m[0], griff.p.py + g.m[1] - griff.m[1], z); if (q) stelle(q); else { k.z = z; L.halt(); K.neu = true } } });
  const los = e => { if (!F.delete(e.pointerId)) return false; if (F.size === 1) { griff = null; const p = [...F.values()][0]; spur = [[jetzt(), ...p]]; fasse(p) } if (!F.size) { rast = jetzt() + (weit === 99 || sinn ? 60 : RUHE); griff = anker = null } return true };
  K.hoere(cv, 'pointercancel', los); K.hoere(cv, 'pointerleave', () => K.rufe('schweb', 0, 0, null));
  K.hoere(cv, 'pointerup', e => { const zweite = F.size > 1; if (!los(e) || F.size || zweite) return; const p = ort(e), t = jetzt();
    if (weit > 5) { const a = spur[0], b = spur[spur.length - 1], d = b[0] - a[0]; if (!K.still && weit < 6e4 && d > 8 && t - b[0] < 50) { const v = [(b[1] - a[1]) / d, (b[2] - a[2]) / d], s = Math.hypot(...v), g = Math.min(1, 3 / (s || 1)); if (s > .12) schwung = [v[0] * g, v[1] * g] } letzterTipp = null; return }
    // Doppeltipp: Der erste Tipp hat schon gewirkt (sofort eine Antwort); hat er etwas geöffnet, wird das zurückgenommen, dann eine Stufe hinein
    if (letzterTipp && t - letzterTipp.t < 320 && Math.hypot(p[0] - letzterTipp.p[0], p[1] - letzterTipp.p[1]) < 26) { const n = letzterTipp.n; letzterTipp = null; if (stapel.length > n) { const s = stapel.pop(); s.wieder(s.daten) } stufeWeiter(1, ...p); return }
    const n = stapel.length; tippe(...p); letzterTipp = { t, p, n } });
  // Mausrad: ein Raster = eine Stufe wie bisher; Tastfeld (kleine Schritte) und Spreizen zoomen stufenlos und rasten danach ein
  K.hoere(cv, 'wheel', e => { e.preventDefault(); hinweisWeg(); const d = e.deltaY * (e.deltaMode ? 33 : 1), p = ort(e); if (!d || F.size) return; if (!e.ctrlKey && Math.abs(d) >= 60) { const t = jetzt(); if (t - rad < 130) return; rad = t; stufeWeiter(d < 0 ? 1 : -1, ...p) } else zoom(Math.exp(-kl(d, -60, 60) * (e.ctrlKey ? .01 : .0035)), ...p) }, { passive: false });
  K.hoere(cv, 'keydown', e => { const s = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (e.ctrlKey || e.metaKey || e.altKey) return; hinweisWeg();
    if (s) { if (K.still) schieben(s[0] * 90, s[1] * 90); else { const v = schwung || [0, 0]; halte(); schwung = [s[0] ? kl(v[0] + s[0] * .34, -1.2, 1.2) : v[0], s[1] ? kl(v[1] + s[1] * .34, -1.2, 1.2) : v[1]] } } else if (e.key === '+' || e.key === '=') stufeWeiter(1); else if (e.key === '-') stufeWeiter(-1); else if (e.key === 'Home') heim(); else if (e.key === 'Enter') tippe(c.x, c.y); else return; e.preventDefault() });
  K.hoere(window, 'keydown', e => { if (e.key === 'Escape') schliesse() });

  // ── Antippen ──
  const RINGE = [[0, 0]]; for (const r of [6, 12]) for (let i = 0; i < 8; i++) RINGE.push([Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r]);
  function tippe(px, py) { const w = L.zuZ(px, py); for (const [a, b] of RINGE) { const q = a || b ? L.zuZ(px + a, py + b) : w; for (const t of GK.tipps) if (t.rang > 0 && t.fn(K, px + a, py + b, q)) return true } for (const t of GK.tipps) if (!(t.rang > 0) && t.fn(K, px, py, w)) return true; return schliesse() }
  const treffer = (liste, px, py) => { let b = null, g = 1e18; for (const t of liste) { const B = Math.max(44, t[2]), H = Math.max(44, t[3]), f = t[2] * t[3]; if (Math.abs(px - t[0]) <= B / 2 && Math.abs(py - t[1]) <= H / 2 && f <= g) { g = f; b = t } } return b };

  // ── Zurück ── Gemerkt wird, welche Stelle der Welt an welchem Bildpunkt liegt: So stimmt der Ausschnitt auch, wenn die Leiste inzwischen höher oder niedriger ist.
  const merke = (daten, wieder) => { const q = fahrt?.art === 'flug' ? fahrt.e : k; stapel.push({ daten, wieder, w: [q.x, q.y], px: fahrt ? L.ziel.x : c.x, py: fahrt ? L.ziel.y : c.y, x: q.x, y: q.y, z: q.z }); if (stapel.length > 30) stapel.shift() };
  const zurueck = () => { const s = stapel.pop(); if (!s) return schliesse(); s.wieder(s.daten); L.raum(); const q = L.kameraFuer(s.w, s.px, s.py, s.z, L.ziel); fliege(q && L.baue(s.x, s.y, s.z, L.ziel).m === 1 ? q.x : s.x, q && L.baue(s.x, s.y, s.z, L.ziel).m === 1 ? q.y : s.y, s.z); return true };
  function schliesse() { for (const f of zu) if (f()) { stapel.length = 0; K.neu = true; return true } return false }
  const heim = () => { schliesse(); if (K.ludus) fliege(K.ludus[0], K.ludus[1], L.zVon(Math.min(3, L.rast.length))) };
  // Zurück-Taste des Handys: Solange etwas offen ist, liegt ein eigener Eintrag im Verlauf; „Zurück“ nimmt ihn weg und wirkt wie Back. Wird anders geschlossen, räumen wir ihn selbst ab. Abschalten: o.verlauf = false
  let wache = false, stumm = 0; const verlauf = K.o.rahmen && K.o.verlauf !== false;
  if (verlauf) K.hoere(window, 'popstate', e => { if (!stumm && !wache) return; e.stopImmediatePropagation(); if (stumm) stumm--; else { wache = false; zurueck() } }, { capture: true });   // zuerst dran und allein, damit vollbild.js seinen eigenen Eintrag behält
  const verlaufPruefen = () => { if (!verlauf || stumm) return; const auf = stapel.length > 0; if (auf && !wache) { history.pushState({ ...history.state, gkOffen: 1 }, ''); wache = true } else if (!auf && wache) { wache = false; stumm++; history.back() } };

  // ── Knöpfe unten: + − Home und die Stufen ──
  if (K.o.rahmen) { const el = knoepfe = document.createElement('div'); el.className = 'gk-knoepfe'; const N = GK.STUFEN.slice(0, L.rast.length + 1).map((s, i) => [i, s.name]).filter(s => s[1]);
    el.innerHTML = `<div class="gk-p gk-zoom"><button data-z="1" aria-label="Zoom in">+</button><button data-z="-1" aria-label="Zoom out">−</button><button data-heim aria-label="Back to your ludus" title="Back to your ludus">Home</button></div><div class="gk-p gk-stufen">${N.map(([i, n]) => `<button data-s="${i}" aria-pressed="false">${n}</button>`).join('')}</div>`;
    el.onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return; hinweisWeg(); if (d.z) stufeWeiter(+d.z); else if (d.s) hier(L.zVon(+d.s)); else heim() }; K.o.rahmen.append(el) }
  // ── Hinweis je Stufe, nur beim ersten Mal (gemerkt im Browser, nicht im Spielstand) ── o.still (Prüfbilder) zeigt keinen
  const GROB = matchMedia('(pointer:coarse)').matches, HINWEIS = [[GROB ? 'Drag to turn. Pinch to zoom. Tap land to see who owns it.' : 'Drag to turn. Scroll to zoom. Click land to see who owns it.', 'Whoever it is, they own the people too.'],
    [GROB ? 'Tap a town or any land to open it. Back undoes it.' : 'Click a town or any land to open it. Back undoes it.', 'If only the provinces worked like that.']];
  let gesehen = new Set(), zettel = null, zettelUhr = 0, zettelAb = 0; try { gesehen = new Set(JSON.parse(localStorage.getItem('at3-gk-hinweise') || '[]')) } catch { }
  function hinweisWeg() { if (!zettel) return; clearTimeout(zettelUhr); zettel.remove(); zettel = null }
  const hinweis = n => { if (!K.o.rahmen || K.o.still || gesehen.has(n)) return; gesehen.add(n); try { localStorage.setItem('at3-gk-hinweise', JSON.stringify([...gesehen])) } catch { }
    hinweisWeg(); const st = knoepfe.querySelector('.gk-stufen').getBoundingClientRect(), unten = K.o.rahmen.getBoundingClientRect().bottom - st.top + 12, el = zettel = document.createElement('div'); el.className = 'gk-p gk-hinweis'; el.setAttribute('role', 'status'); el.style.cssText = `position:absolute;left:${L.ziel.x}px;bottom:${Math.round(unten)}px;transform:translateX(-50%);width:max-content;max-width:min(440px,${Math.round(2 * L.ziel.x - 24)}px);padding:10px 16px;text-align:center;pointer-events:none;z-index:3`;
    const a = document.createElement('b'), b = document.createElement('div'); a.style.cssText = 'font-weight:400;font-size:20px'; b.style.cssText = 'font-size:17px;opacity:.75;margin-top:3px'; a.textContent = HINWEIS[n][0]; b.textContent = HINWEIS[n][1]; el.append(a, b); K.o.rahmen.append(el); zettelUhr = setTimeout(hinweisWeg, 9000) };

  let gezeigt = -1;
  return { fliege, hier, zoom, schieben, stufeWeiter, heim, merke, zurueck, schliesse, tippe, treffer, beiSchliessen: f => zu.push(f), stapel, zieht: () => F.size > 0, unterwegs: () => !!(fahrt || schwung || rast && L.morph() > 0), ziel: () => fahrt?.art === 'flug' ? fahrt.e : null,
    mit: (dx, dy) => { if (fahrt?.art === 'flug') for (const q of [fahrt.a, fahrt.e]) { q.x += dx; q.y += dy } },      // NK15: Wem man folgt, der geht während des Flugs weiter: der ganze Flug rückt mit
    aus: () => { hinweisWeg(); knoepfe?.remove(); if (wache) { wache = false; history.back() } },
    bild(t, dt) { const n = jetzt();
      if (dreht && !F.size) { k.x = um(k.x + dt * .0035); K.neu = true }
      if (fahrt) { const f = fahrt, a = Math.min(1, (n - f.t) / f.ms); K.neu = true;
        if (f.art === 'zoom') { const q = 1 - (1 - a) ** 3; setzeZoom(a >= 1 ? f.z1 : f.z0 * (f.z1 / f.z0) ** q, f.p) }
        else if (a >= 1) stelle(f.e); else { const [u, w] = f.bei(f.S * GK.weich(0, 1, a)); k.z = kl(f.V / w, Math.min(f.a.z, f.e.z, zMin()), Math.max(L.nahAn() ? Math.max(f.a.z, f.e.z) : 0, L.zMax())); k.x = f.a.x + f.dx * u; k.y = f.a.y + f.dy * u; L.halt() }
        if (a >= 1) fahrt = null }
      if (schwung) { const s = schwung, g = Math.exp(-dt / 260); schieben(s[0] * dt, s[1] * dt); s[0] *= g; s[1] *= g; if (Math.hypot(...s) < .02) { schwung = null; if (!rast) rast = n + 60 } K.neu = true }
      // In Ruhe rastet die Karte auf ganze Bildpunkte ein, in die Richtung, in die zuletzt gezoomt wurde
      if (rast && n > rast && !F.size && !schwung && !fahrt) { rast = 0; if (L.morph() > 0) { const S = L.nahAn() ? L.stufen().filter(r => r <= Math.max(L.rast[8], L.zMax()) * 1.001) : L.rast, i = S.findIndex(s => s >= k.z * .999), h = i < 0 ? S[S.length - 1] : S[i], l = i > 0 ? S[i - 1] : S[0], f = h === l ? 1 : Math.log(k.z / l) / Math.log(h / l), z = f > (sinn > 0 ? .25 : sinn < 0 ? .75 : .5) ? h : l; if (Math.abs(z / k.z - 1) > 1e-7) zoomAuf(z, ...(finger || [])) } sinn = 0; finger = null }
      verlaufPruefen();
      const s = L.stufe(); if (s !== gezeigt && !fahrt) { if (knoepfe) for (const b of knoepfe.querySelectorAll('[data-s]')) b.setAttribute('aria-pressed', +b.dataset.s === Math.min(s, 4)); gezeigt = s; zettelAb = n + 700 }
      if (zettelAb && n > zettelAb && !F.size && K.reichdaten?.da?.() !== false) { zettelAb = 0; hinweis(s ? 1 : 0) } },
    groesse() { if (dreht || erst) k.z = L.zGlobus(); erst = false } } });
