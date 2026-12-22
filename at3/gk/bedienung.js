// WAS DIE DATEI TUT: Bedienung der Globuskarte (Phase GK), eine Stelle für alles: ziehen, zwei Finger, Mausrad, Tasten, Knöpfe + − Home und Stufen, Doppeltipp, Einrasten, Flug und der Zurück-Stapel.
// Schnittstelle: merke(daten, wieder) legt Auswahl und Kartenausschnitt ab · zurueck() stellt beides wieder her · schliesse() macht zu, was offen ist (Close, Escape, Tipp auf freie Fläche)
//   beiSchliessen(fn → true, wenn etwas zu schließen war) · fliege(x, y, z, ms) in Erdzellen · stufeWeiter(±1, px, py). Tippen verteilt GK.tipp(art, rang, fn), höchster Rang zuerst.
// Hauptkern, Texte englisch (Regel 10). GK1: Schwung, Zurück-Taste des Handys, Trefferflächen, Hinweise beim ersten Mal. Vorlage: zweite Skizze. Besitzer: GK1; andere melden sich nur an.
GK.teil('bedienung', K => {
  const { um, kl } = GK, L = K.lage, k = L.k, cv = K.cv, F = new Map(), stapel = [], zu = [], rand = () => K.leiste?.rand?.() || [0, 0];
  let fahrt = null, dreht = !K.still && !K.o.ort, rast = 0, weit = 0, knoepfe = null, erst = true;
  const eng = () => L.morph() < 1 ? Math.max(.3, Math.cos((k.y - 150) / L.RAD)) : 1;
  const fliege = (x, y, z, ms) => { dreht = false; const R = rand(); x += R[0] / 2 / z; y = kl(y + R[1] / 2 / z, 12, 288); fahrt = { a: { ...k }, dx: um(x - k.x + 300) - 300, dy: y - k.y, z, t: performance.now(), ms: K.still ? 1 : ms || 1400 }; K.neu = true };
  const hier = (z, ms) => { const R = rand(); fliege(k.x - R[0] / 2 / z, k.y - R[1] / 2 / z, z, ms) };
  const zoom = (f, mx, my) => { dreht = false; fahrt = null; K.neu = true; rast = performance.now() + 380; const z = k.z; k.z = kl(k.z * f, L.zGlobus() * .75, L.zMax());
    if (mx != null) { const m = Math.max(.35, L.morph()), c = eng(); k.x = um(k.x + (mx - K.B / 2) * (1 / z - 1 / k.z) * m / c); k.y = kl(k.y + (my - K.H / 2) * (1 / z - 1 / k.z) * m, 12, 288) } };
  const schieben = (dx, dy) => { dreht = false; fahrt = null; K.neu = true; k.x = um(k.x - dx / k.z / eng()); k.y = kl(k.y - dy / k.z, 12, 288) };
  const ort = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  K.hoere(cv, 'pointerdown', e => { cv.setPointerCapture(e.pointerId); F.set(e.pointerId, ort(e)); weit = F.size > 1 ? 99 : 0 });
  K.hoere(cv, 'pointermove', e => { const f = F.get(e.pointerId), n = ort(e); if (!f) { if (e.pointerType === 'mouse' && !F.size) K.rufe('schweb', n[0], n[1], L.zuZ(...n)); return } const P = [...F.values()]; if (F.size === 1) { weit += Math.hypot(n[0] - f[0], n[1] - f[1]); if (weit > 5) schieben(n[0] - f[0], n[1] - f[1]) } F.set(e.pointerId, n);
    if (P.length === 2) { const [a, b] = P, [c, d] = [...F.values()], m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2]; schieben(m[0] - (a[0] + b[0]) / 2, m[1] - (a[1] + b[1]) / 2); zoom(Math.hypot(c[0] - d[0], c[1] - d[1]) / Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])), ...m) } });
  K.hoere(cv, 'pointercancel', e => F.delete(e.pointerId)); K.hoere(cv, 'pointerleave', () => K.rufe('schweb', 0, 0, null));
  K.hoere(cv, 'pointerup', e => { F.delete(e.pointerId); if (F.size || weit > 5) return; const [px, py] = ort(e), w = L.zuZ(px, py); for (const t of GK.tipps) if (t.fn(K, px, py, w)) return; schliesse() });
  K.hoere(cv, 'dblclick', e => zoom(2, ...ort(e)));
  K.hoere(cv, 'wheel', e => { e.preventDefault(); zoom(Math.exp(-kl(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * .0022), ...ort(e)) }, { passive: false });
  K.hoere(cv, 'keydown', e => { const s = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (s) schieben(...s); else if (e.key === '+') stufeWeiter(1); else if (e.key === '-') stufeWeiter(-1); else return; e.preventDefault() });
  K.hoere(window, 'keydown', e => { if (e.key === 'Escape') schliesse() });

  const merke = (daten, wieder) => { stapel.push({ daten, wieder, x: k.x, y: k.y, z: k.z }); if (stapel.length > 30) stapel.shift() };
  const zurueck = () => { const s = stapel.pop(); if (!s) return schliesse(); s.wieder(s.daten); const R = rand(); fliege(s.x - R[0] / 2 / s.z, s.y - R[1] / 2 / s.z, s.z) };
  function schliesse() { for (const f of zu) if (f()) { stapel.length = 0; K.neu = true; return true } return false }
  const stufeWeiter = (n, px, py) => zoom(1.45 ** n, px, py), heim = () => { schliesse(); if (K.ludus) fliege(K.ludus[0], K.ludus[1], L.zVon(Math.min(3, L.rast.length))) };
  // Knöpfe unten: + − Home und die Stufen
  if (K.o.rahmen) { const el = knoepfe = document.createElement('div'); el.className = 'gk-knoepfe'; const N = GK.STUFEN.slice(0, L.rast.length + 1).map((s, i) => [i, s.name]).filter(s => s[0] !== 1 && s[1]);
    el.innerHTML = `<div class="gk-p gk-zoom"><button data-z="1" aria-label="Zoom in">+</button><button data-z="-1" aria-label="Zoom out">−</button><button data-heim aria-label="Back to your ludus" title="Back to your ludus">Home</button></div><div class="gk-p gk-stufen">${N.map(([i, n]) => `<button data-s="${i}" aria-pressed="false">${n}</button>`).join('')}</div>`;
    el.onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.z) stufeWeiter(+d.z); else if (d.s) hier(L.zVon(+d.s)); else heim() }; K.o.rahmen.append(el) }
  let gezeigt = -1;
  return { fliege, hier, zoom, schieben, stufeWeiter, heim, merke, zurueck, schliesse, beiSchliessen: f => zu.push(f), stapel, zieht: () => F.size > 0, aus: () => knoepfe?.remove(),
    bild(t, dt) {
      if (dreht && !F.size) { k.x = um(k.x + dt * .0035); K.neu = true }
      if (fahrt) { const f = fahrt, q = GK.weich(0, 1, (performance.now() - f.t) / f.ms); k.x = um(f.a.x + f.dx * q); k.y = f.a.y + f.dy * q; k.z = f.a.z * Math.pow(f.z / f.a.z, q); if (q >= 1) fahrt = null; K.neu = true }
      if (rast && t > rast && !F.size) { rast = 0; if (L.morph() > 0 && k.z > L.rast[1] * .74) { const z = L.rast.slice(1).reduce((a, b) => Math.abs(Math.log(b / k.z)) < Math.abs(Math.log(a / k.z)) ? b : a); if (Math.abs(z / k.z - 1) > .001) hier(z, 260) } }   // in Ruhe rastet die Karte auf ganze Bildpunkte ein
      const s = L.stufe(); if (knoepfe && s !== gezeigt) { gezeigt = s; for (const b of knoepfe.querySelectorAll('[data-s]')) b.setAttribute('aria-pressed', +b.dataset.s === (s === 1 ? 2 : s)) } },
    groesse() { if (dreht || erst) k.z = L.zGlobus(); erst = false } } });
