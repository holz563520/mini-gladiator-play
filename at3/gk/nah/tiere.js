// WAS DIE DATEI TUT: Wildtiere, Rehe der Jagdkette und die eigene Meute auf der Hatz in der neuen Nahansicht (Phase NK, NK14, NAHANSICHT_FAHRPLAN.md). Hauptkern, nur mit ?nk=1 geladen.
// Meldet drei Quellen bei dinge.js an: Dort verdecken Bäume und Häuser die Tiere, wer dahinter steht, bleibt als gepunkteter Umriss. Gerechnet wird hier nichts Neues: Verhalten, Lage, Pose und Bild kommen
// aus denselben Funktionen wie bisher (Tierkern über tierwelt-karte.js nah(), Rehe und Meute aus weltkarte.js, Weg der Meute aus hatzzug.js).
// start(H) ruft weltkarte.js, sobald die Karte steht. H = { frei(e, x, y) gehört das Tier in die Schicht?, kaesten(t), sicht() Karte zeigt die Nähe?, rehe, rehLage, rehBild, meute, meuteLage, meuteBild, tick, wild, wildBild, welt, um(x), bei: { tier, hund, wild } }
// Auf weltCv bleiben Tiere nur dort, wo das Bild daneben selbst noch auf weltCv liegt (Städte, Außenposten), sonst läge es über ihnen. Notausschalter ?nk14=0 (alter Zeichner). Besitzer: NK14.
GK.teil('nahTiere', K => {
  const aus = /[?&]nk14=0(?!\d)/.test(globalThis.location?.search || ''), RAND = 120, M = { ms: [], wild: 0, rehe: 0, meute: 0 }; let H = null;
  // Je Quelle dieselben Objekte in jedem Bild. B = Bild der Art { c, w, h, ax, ay }, hop = ein Schirmpunkt höher (Sprung im Lauf, wie im alten Zeichner)
  const korb = () => { const topf = [], L = []; return { L, neu() { L.length = 0; return L }, lege(id, B, x, y, hop, Z, e) { const n = L.length, d = topf[n] ||= { m: 1, umriss: 1 }; d.id = id; d.bild = B.c; d.sx = d.sy = 0; d.sw = B.w; d.sh = B.h; d.x = x; d.y = y; d.ax = B.ax; d.ay = B.ay + hop * Z; d.e = e; L.push(d) } } };
  const W = korb(), R = korb(), P = korb();
  const drin = (S, x, y) => { const a = ((x - y) * 32 - S.u) * S.z + S.ox, b = ((x + y) * 16 - S.v) * S.z + S.oy; if (a < -RAND || b < -RAND || a > S.b + RAND || b > S.h + RAND) return false; ort[0] = a; ort[1] = b; return true }, ort = [0, 0];
  const uhr = (name, f) => (S, t) => { const t0 = performance.now(), L = f(S, 1 / S.z, performance.now()); M[name] = L.length; if (name === 'meute') M.ms.push(0); M.ms[M.ms.length - 1] += performance.now() - t0; if (M.ms.length > 2000) M.ms.shift(); return L };      // die Meute hat den höchsten Rang, mit ihr beginnt das Bild

  const meute = (S, Z, t) => { const L = P.neu(); if (!H.sicht() || !H.meute().length) return L; H.kaesten(t); const B = H.meuteBild(), tk = H.tick();
    for (const m of H.meute()) { const q = H.meuteLage(m.t, tk), lauf = q[2]; for (const e of m.h) { const j = e.i, o = H.meuteOrt(m.t, q, j, (j % 3 - 1) * .7 + (lauf ? Math.sin(t / 90 + j * 1.7) * .12 : 0), (Math.floor(j / 3) - .5) * .7), x = H.um(o[0]), y = o[1]; e.sx = -1e9; if (!drin(S, x, y)) continue; const hop = lauf && Math.floor(t / 120) + j & 1 ? 1 : 0; e.sx = ort[0]; e.sy = ort[1] - hop;
      if (!H.frei(e, x, y)) continue; e.t = m.t; if (lauf) K.neu = true; P.lege(m.t.q + ':' + j, B, x, y, hop, Z, e) } } return L };
  const rehe = (S, Z, t) => { const L = R.neu(); if (!H.sicht() || !H.rehe().size) return L; H.kaesten(t);
    H.rehe().forEach((e, id) => { const q = H.rehLage(e, t), x = H.um(q[0]), y = q[1], B = H.rehBild(e); e.sx = -1e9; if (!drin(S, x, y)) return; e.sx = ort[0]; e.sy = ort[1]; if (!B || !H.frei(e, x, y)) return; if (q[2]) K.neu = true; R.lege(id, B, x, y, 0, Z, e) }); return L };
  const wild = (S, Z, t) => { const L = W.neu(); if (!H.sicht() || !H.wild().length && !H.welt()) return L; H.kaesten(t); const T = H.welt(), zeig = (e, x, y, B, hop, geht) => { if (geht) K.neu = true; W.lege(e.id, B, x, y, hop, Z, e) };
    if (T) { T.nah(S, t, zeig); return L }      // mit Tierkern: Verhalten und Pose
    for (const e of H.wild()) { const x = H.um(e.x), y = e.y; e.sx = -1e9; if (!drin(S, x, y)) continue; e.sx = ort[0]; e.sy = ort[1]; if (H.frei(e, x, y)) zeig(e, x, y, H.wildBild(e), 0, false) } return L };      // ohne ihn stehen sie still wie bisher

  const TIPP = { meute: d => H.bei.hund(d.e.d, d.e.t), rehe: d => H.bei.tier(d.id, d.e), wild: d => H.bei.wild(d.e) };
  const an = () => !aus && !!H && !!K.dinge?.an?.();
  return { an, start(h) { if (aus || !K.dinge) return; H = h; for (const [name, rang, f] of [['meute', 90, meute], ['rehe', 60, rehe], ['wild', 50, wild]]) K.dinge.quelle(name, { rang, liste: uhr(name, f), tipp: TIPP[name] }) },
    // Angetipptes Tier → seine Karte. false = kein Tier, dann entscheidet der alte Weg weiter
    tipp: d => !!d && !!TIPP[d.quelle] && an() && TIPP[d.quelle](d) !== false, mess: M };
});
