// WAS DIE DATEI TUT: Reichsdaten der Globuskarte (Phase GK), einzige Quelle für „wer gehört wem“ (Regel 12 im Fahrplan). Zwei Hälften in einer Datei:
//  Helferkern: GK.reichdaten.rechne(A, seed, texte, laden) zieht Einheiten, Herrscher, Hof, Orte, Vorsteher und Grenzen aus herrschaften.js, herrscher.js, reichsleute.js. Einmal je Welt.
//  Hauptkern: k.reichdaten mit zelltafel() · einheit(u) · reich(u) · imBild(rang) → [[u, anteil]] · finde(text) · aendern(zellen). Einheiten zählen ab 0, in der Zelltafel ab 1 (0 = niemand).
// Rang: 0 Kaiserreiche, 1 Reiche, 2 mittlere Stufe, 3 unterste. Reiche ohne eine Stufe zeigen dort ihre nächste vorhandene. Herkunft: Werkzeug und Code der zweiten Skizze. Besitzer: GK46.
(root => {
'use strict';
const GK = root.GK, { GW, GH, N, mix } = GK;
GK.reichdaten = {
  rechne(A, seed, texte, laden) {
    if (laden && !root.AT3REICHSLEUTE) laden('../herrschaften.js', '../herrscher.js', '../reichsleute.js'); if (!A.hs) return null;
    const G = root.AT3WG, ON = root.AT3ORTSNAMEN, HR = root.AT3HERRSCHAFT, P = root.AT3HERRSCHER, R = root.AT3REICHSLEUTE, O = root.AT3ORTE;
    const t = (k, w) => String(texte[k] ?? k).replace(/\{(\w+)\}/g, (_, a) => w && w[a] != null ? w[a] : ''), hs = A.hs, n = hs.zahl[0], V = R.verzeichnis(A), E = []; for (let u = 0; u < n; u++) E.push(HR.info(hs, A.vk, A.orte, u, seed, ON)[0]);
    const flaeche = new Int32Array(n); for (let i = 0; i < N; i++) { let u = hs.zel[i] - 1, s = 0; while (u >= 0 && s++ < 8) { flaeche[u]++; u = E[u].ober } }
    const person = (p, titel) => ({ titel, name: P.name(p), alter: p.alter, zug: p.zug, laster: p.laster, arena: p.arena, gold: p.gold, p });
    const einheiten = E.map((e, u) => ({ n: HR.name(e, t), o: e.ober, s: e.stufe, sys: e.sys, k: e.kultur, v: e.vasall ? 1 : 0, f: flaeche[u], a: V.ast[u], sitz: e.sitz, h: (h => person(h, P.amt(h, t)))(R.herr(seed, e)), hof: (e.stufe === 0 ? R.hof(seed, e) : []).map(p => person(p, p.hof)), chr: e.stufe === 0 ? P.chronik(seed, HR.info(hs, A.vk, A.orte, u, seed, ON), t, HR.name) : '' }));
    const orte = []; for (let k = 0; k < A.kopf[0]; k++) { const r = O.roh(seed, A, k, ON), u = hs.ort[k] - 1, p = G.ortPunkt(seed, A, r.zelle % GW, (r.zelle / GW) | 0), v = u >= 0 ? P.vorsteher(seed, k, A.orte[k] >>> 24, E[u]) : null; orte.push([r.name, r.g, u, p[0] / GK.ZF, p[1] / GK.ZF, v ? P.amt(v, t) : '', v ? P.name(v) : '']) }
    // Nachbarn: Grenzlänge in Erdzellen je Reichspaar, dazu alle zehn Zellen ein Punkt für Grenzschilder
    const vonReich = u => HR.reich(hs, u), paar = new Map(); for (let y = 1; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, a = hs.zel[i] ? vonReich(hs.zel[i] - 1) : -1; if (a < 0) continue; for (const j of [y * GW + (x + 1) % GW, (y - 1) * GW + x]) { const b = hs.zel[j] ? vonReich(hs.zel[j] - 1) : -1; if (b < 0 || b === a) continue; const k = Math.min(a, b) + '-' + Math.max(a, b); (paar.get(k) || paar.set(k, []).get(k)).push([x + .5, y + .5]) } }
    const L = (p, m) => Array.from({ length: m }, (_, i) => t(p + i));
    return { zellen: Uint16Array.from(hs.zel), einheiten, orte, grenzen: [...paar].map(([k, L]) => [...k.split('-').map(Number), L.length, L.filter((_, i) => i % 10 === 4 || L.length < 5 && !i).flat()]), zug: L('person.zug.', 16), laster: L('person.laster.', 12), arena: [0, 1, 2, 3, 4, 5].map(i => i ? t('person.arenaSatz.' + i) : '') } } };

if (GK.teil && root.document) GK.teil('reichdaten', K => {
  let D = null, E = [], O = [], kinder = [], ortVon = [], farbe = [], marke = [[], [], [], []], nachbar = {}, Z4 = null, land = null, bestellt = false; const ort1 = new Map(), fertig = new Map();
  const reichNr = u => { while (E[u].s) u = E[u].o; return u }, oben = u => { while (E[u].o >= 0) u = E[u].o; return u }, spalte = u => E[u].s ? E[u].s + 1 : kinder[u].some(c => !E[c].s) ? 0 : 1;
  // Kaiser, Reich, mittlere, unterste Einheit (+ 1) je Zelle; Land drei Zellen ins Wasser verlängert, damit Küsten nicht ausfransen
  function tafel(roh) { land = roh.map(v => v ? 1 : 0); let z = roh.slice(); for (let r = 0; r < 3; r++) { const q = z.slice(); for (let i = GW; i < N - GW; i++) if (!z[i]) q[i] = z[i - 1] || z[i + 1] || z[i - GW] || z[i + GW]; z = q }
    const T = E.map((e, u) => { const L = []; for (let v = u; ; v = E[v].o) { L.push(v); if (!E[v].s) break } const r = L[L.length - 1], m = L.find(v => E[v].s === 1) ?? r; return [oben(u) + 1, r + 1, m + 1, u + 1] }); Z4 = new Uint16Array(N * 4); for (let i = 0; i < N; i++) if (z[i]) Z4.set(T[z[i] - 1], i * 4);
    for (let l = 0; l < 4; l++) {                            // Bannerplatz je Einheit: die Zelle, die am weitesten von jeder Grenze entfernt liegt
      const d = new Float32Array(N), id = i => land[i] ? Z4[i * 4 + l] : 0; for (let i = 0; i < N; i++) d[i] = id(i) ? 1e3 : 0; for (let i = GW + 1; i < N; i++) if (d[i]) for (const [j, w] of [[i - 1, 1], [i - GW, 1], [i - GW - 1, 1.4], [i - GW + 1, 1.4]]) d[i] = Math.min(d[i], id(j) === id(i) ? d[j] + w : .5); for (let i = N - GW - 2; i > 0; i--) if (d[i]) for (const [j, w] of [[i + 1, 1], [i + GW, 1], [i + GW + 1, 1.4], [i + GW - 1, 1.4]]) d[i] = Math.min(d[i], id(j) === id(i) ? d[j] + w : .5);
      const m = []; for (let i = 0; i < N; i++) { const u = id(i) - 1; if (u >= 0 && (!m[u] || d[i] > m[u][3])) m[u] = [u, i % GW, i / GW | 0, d[i]] } marke[l] = m.filter(Boolean).sort((a, b) => b[3] - a[3]) } }
  // Farben: kein Blau (sonst liest man Land als Meer), große Reiche zuerst, nie wie ein Nachbar, sonst die am seltensten benutzte; Unterherren in Tönen ihres Reichs
  function faerben() { const F = [[142, 34, 112], [204, 44, 34], [44, 124, 52], [236, 150, 28], [104, 58, 160], [122, 74, 40], [214, 92, 134], [150, 172, 40], [236, 206, 84], [84, 30, 30], [206, 100, 44], [66, 62, 60], [232, 224, 204], [176, 132, 200]], n = F.map(() => 0);
    const L = E.map((_, u) => u).filter(u => !E[u].s).sort((a, b) => (spalte(a) === 0 ? -1 : 0) - (spalte(b) === 0 ? -1 : 0) || E[b].f - E[a].f), nr = {}; for (const u of L) { const weg = new Set((nachbar[u] || []).map(x => nr[x[0]])); let b = -1; F.forEach((_, i) => { if (!weg.has(i) && (b < 0 || n[i] < n[b])) b = i }); if (b < 0) b = u % F.length; nr[u] = b; n[b]++ }
    farbe = E.map((e, u) => { const f = F[nr[reichNr(u)]], t = e.s ? .74 + (mix(u * 13) % 60) / 100 : 1; return f.map(v => Math.min(255, v * t | 0)) }) }
  K.kerne.auf('reiche', d => { if (!d.daten) return; D = d.daten; E = D.einheiten; O = D.orte; kinder = E.map(() => []); ortVon = E.map(() => []); E.forEach((e, u) => { if (e.o >= 0) kinder[e.o].push(u) }); O.forEach((o, i) => { if (o[2] >= 0) ortVon[o[2]].push(i); ort1.set(o[0] + '|' + o[3], i) });
    for (const [a, b, n] of D.grenzen) { (nachbar[a] ||= []).push([b, n]); (nachbar[b] ||= []).push([a, n]) } for (const k in nachbar) nachbar[k].sort((a, b) => b[1] - a[1]); faerben(); tafel(D.zellen); K.rufe('reiche'); K.neu = true });
  const einheit = u => { if (!E[u]) return null; let q = fertig.get(u); if (!q) { const e = E[u]; fertig.set(u, q = { u, name: e.n, herr: e.h, ober: e.o, kinder: kinder[u], orte: ortVon[u], hof: e.hof, nachbarn: e.s ? [] : nachbar[u] || [], sitz: O[e.sitz], banner: marke[spalte(u)].find(m => m[0] === u) || null, farbe: farbe[u], wappen: () => K.wappen.von(u), stufe: e.s, system: e.sys, kultur: e.k, vasall: !!e.v, flaeche: e.f, zahlOrte: e.a, chronik: e.chr, spalte: spalte(u) }) } return q };
  return { da: () => !!D, holen: () => { if (bestellt || !K.erde || K.o.ohneReiche) return; bestellt = true; K.kerne.alle[0].postMessage({ art: 'reiche' }) },
    zelltafel: () => Z4, farben: () => new Uint8Array(farbe.flatMap(f => [...f, 255])), zahl: () => E.length, einheit, reich: u => einheit(reichNr(u)), ort: i => O[i], ortNr: o => ort1.get(o[0] + '|' + o[3]) ?? -1, marken: l => marke[l], grenzen: () => D ? D.grenzen : [], worte: () => D,
    bei: (w, l) => { if (!w || !Z4) return -1; const i = (w[1] | 0) * GW + (w[0] | 0) % GW; return land[i] ? Z4[i * 4 + l] - 1 : -1 },
    // Anteil am Land im freien Teil des Bildes, größter zuerst (22 × 34 Stichproben); proben.get(u) = gesehene Stellen für den Ersatzplatz des Banners
    imBild(l) { const m = new Map(), P = new Map(), [rb, ru] = K.leiste?.rand?.() || [0, 0], B = K.B - rb, H = K.H - ru; let n = 0; if (Z4) for (let j = 0; j < 22; j++) for (let i = 0; i < 34; i++) { const w = K.lage.zuZ((i + .5) / 34 * B, (j + .5) / 22 * H), u = this.bei(w, l); if (u < 0) continue; n++; m.set(u, (m.get(u) || 0) + 1); if (i > 2 && i < 31 && j > 3 && j < 19) (P.get(u) || P.set(u, []).get(u)).push(w) }
      const L = [...m].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([u, q]) => [u, q / n]); L.proben = P; return L },
    finde(text, hoechst = 16) { const q = text.trim().toLowerCase(), A = []; if (!q || !D) return A; for (let u = 0; u < E.length && A.length < 60; u++) if ((E[u].n + ' ' + E[u].h.name).toLowerCase().includes(q)) A.push([E[u].s * 10 - (E[u].n.toLowerCase().startsWith(q) ? 5 : 0), { einheit: u }]);
      for (let i = 0, n = 0; i < O.length && n < 12; i++) if (O[i][2] >= 0 && O[i][0].toLowerCase().includes(q)) { n++; A.push([15 - O[i][1], { ort: i }]) } return A.sort((a, b) => a[0] - b[0]).slice(0, hoechst).map(a => a[1]) },
    // zellen: [[Zelle, neue unterste Einheit + 1], …]. GK0 rechnet die ganze Tafel neu; GK46 lädt nur die geänderten Zellen
    aendern(zellen) { if (!D) return; for (const [i, u] of zellen) D.zellen[i] = u; fertig.clear(); tafel(D.zellen); K.rufe('reiche'); K.neu = true } } });
})(typeof self !== 'undefined' ? self : globalThis);
