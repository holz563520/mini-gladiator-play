// WAS DIE DATEI TUT: Einstieg der neuen Weltkarte „Globuskarte“ (Phase GK, WELTKARTE_FAHRPLAN.md, Schritt GK0). Hält die feste Schnittstelle: Namensraum GK, Maße und
// Stufen, Notausschalter, die Anmeldestellen (GK.biom, GK.ort, GK.auflage, GK.tipp, GK.teil) und GK.starten(canvas, o).
// Kerne: läuft im Hauptkern (Anzeige) UND im Helferkern (kern.js lädt dieselbe Datei). Hier wird nichts gemalt und nichts Teures gerechnet.
// Aufruf im Spiel (ab GK5) oder auf der Probeseite:  await GK.laden('gk/', kennung);  const karte = GK.starten(canvas, { seed, … });
// Lagen: nach außen immer in FELDERN der Welt (614.400 × 307.200, wie weltkarte.js), innen in ERDZELLEN (600 × 300; 1 Zelle = 1.024 Felder).
// Besitzer: GK0. Danach fest: Wer hier etwas ändern muss, schreibt es in den Fahrplan und sagt es Thomas (Regel 4).
(root => {
'use strict';
const GK = root.GK = root.GK || {}, ORTSZEILE = root.location ? root.location.search || '' : '';

// ── Maße ──
GK.GW = 600; GK.GH = 300; GK.N = 180000; GK.ZF = 1024;       // Erdraster und Felder je Zelle
GK.KACHEL = 240;                                             // Kartenpunkte je Kachelseite
GK.PIX = 2;                                                  // 1 Kartenpunkt = 2 CSS-Punkte
GK.MP = [4, 8, 16, 32, 64, 128, 256, 512, 1024];             // Kartenpunkte je Erdzelle je Kachelstufe st (0 = 1/4096 und Globus … 8 = 1/16)
// Stufen, wie lage.stufe() sie meldet: 0 = Globus, sonst Kachelstufe + 1. bruch = heutige Stufe in weltkarte.js, fassung = welche Zeichnung eines Stempels gilt.
GK.STUFEN = [
  { bruch: 'Globus', name: 'Globe', fassung: 'fern' }, { bruch: '1/4096', name: 'World', fassung: 'fern' }, { bruch: '1/2048', name: 'Continent', fassung: 'fern' },
  { bruch: '1/1024', name: 'Region', fassung: 'mittel' }, { bruch: '1/512', name: 'Outskirts', fassung: 'nah' }, { bruch: '1/256', name: '', fassung: 'nah' },
  { bruch: '1/128', name: '', fassung: 'massstab' }, { bruch: '1/64', name: '', fassung: 'massstab' }, { bruch: '1/32', name: '', fassung: 'massstab' }, { bruch: '1/16', name: '', fassung: 'massstab' }];
GK.FASSUNGEN = ['fern', 'mittel', 'nah', 'massstab'];
GK.fassung = st => GK.STUFEN[st + 1].fassung;                // st = Kachelstufe
GK.stMax = 3;                                                // feinste Kachelstufe, die der Maler kann (GK6 setzt in nah.js 8)

// ── Wer malt was: 16 Biomdateien, 12 Baustile. zone = Klimazone aus weltgen.js (15 = Flüsse, gilt überall), schritt = Notausschalter ?gk11=0 usw. ──
GK.BIOME = [[0, 'meer', 23], [1, 'eis', 22], [2, 'schnee', 21], [3, 'tundra', 20], [4, 'nadelwald', 10], [5, 'laubwald', 4], [6, 'grasland', 12], [7, 'steppe', 13], [8, 'buschland', 14], [9, 'wueste', 15],
  [10, 'savanne', 16], [11, 'regenwald', 17], [12, 'sumpf', 18], [13, 'mangroven', 19], [14, 'gebirge', 11], [15, 'fluesse', 24]].map(([zone, name, schritt]) => ({ zone, name, schritt }));
GK.FLUSS = 15;
GK.STILE = ['marble', 'style-10', 'mudbrick', 'step-pyramid', 'style-12', 'palisade', 'fieldstone', 'style-09', 'style-11', 'tents', 'stilts', 'pagoda'];
GK.stilSchritt = s => { const i = GK.STILE.indexOf(s); return i < 5 ? 30 : i < 9 ? 31 : 32 };

// ── Schalter. Die neue Karte ist seit GK53b Standard (Haken in weltkarte.js: GK5), ?gk=0 schaltet aus; Testbrowser nur mit ?gk=1. ?gk11=0 schaltet einen Schritt aus. ──
GK.an = /[?&]gk=1(?![0-9])/.test(ORTSZEILE) || !(/[?&]gk=0(?![0-9])/.test(ORTSZEILE) || (root.navigator && root.navigator.webdriver));
GK.schalter = (n, zeile = ORTSZEILE) => !new RegExp('[?&]gk' + n + '=0\\b').test(zeile);

// ── Kleine Rechner, überall gleich (Haupt- und Helferkern) ──
GK.um = x => ((x % 600) + 600) % 600;                        // x läuft um die Welt
GK.kl = (v, a, b) => v < a ? a : v > b ? b : v;
GK.weich = (a, b, v) => { v = GK.kl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
GK.h2 = (x, y, s) => { let a = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; a = Math.imul(a ^ a >>> 13, 1274126177); a ^= a >>> 16; return (Math.imul(a, 1597334677) >>> 0) / 4294967296 };
GK.mix = a => { a = Math.imul(a ^ a >>> 16, 0x7feb352d); a = Math.imul(a ^ a >>> 15, 0x846ca68b); return (a ^ a >>> 16) >>> 0 };

// ── Anmeldestellen ──
const fehler = t => { throw new Error('GK: ' + t) }, B = GK.biome = [], O = GK.orte = {}, A = GK.auflagen = [], T = GK.tipps = [], TEILE = GK.teile = {};
const FELDER = ['zone', 'name', 'boden', 'stempel', 'streuung', 'saum', 'kueste', 'kleinkram', 'wahrzeichen', 'schilder', 'bild'];
GK.KUESTEN = ['sand', 'klippe', 'schilf', 'wurzeln', 'eis'];
// Ein Biom (Aufbau siehe Fahrplan „Schnittstelle“). Jedes Feld darf fehlen: Dann gilt an dieser Stelle die Skizze (skizze/skizze.js). bild: true lädt bild/<name>.json und .webp.
GK.biom = b => {
  const v = GK.BIOME.find(q => q.zone === b.zone); if (!v) fehler('Biom mit unbekannter Zone ' + b.zone); if (v.name !== b.name) fehler(`Zone ${b.zone} gehört „${v.name}“, nicht „${b.name}“`);
  for (const k in b) if (!FELDER.includes(k)) fehler(`Biom ${b.name}: unbekanntes Feld „${k}“`);
  const ids = new Set((b.stempel || []).map(s => s.id)); if (ids.size !== (b.stempel || []).length) fehler(`Biom ${b.name}: Stempel doppelt`);
  for (const f of ['streuung', 'saum', 'kleinkram', 'wahrzeichen']) for (const e of b[f] || []) if (!ids.has(e.id)) fehler(`Biom ${b.name}: ${f} nennt Stempel „${e.id}“, den es nicht gibt`);
  for (const e of b.saum || []) if (!GK.BIOME.some(q => q.name === e.zu)) fehler(`Biom ${b.name}: Saum zu unbekanntem Biom „${e.zu}“`);
  if (b.kueste && !GK.KUESTEN.includes(b.kueste)) fehler(`Biom ${b.name}: Küste „${b.kueste}“ gibt es nicht`);
  if (b.boden && b.boden.muster && !(b.boden.toene || []).length) fehler(`Biom ${b.name}: Muster ohne Töne`);
  B[b.zone] = b; return b };
GK.name = zone => (GK.BIOME.find(q => q.zone === zone) || {}).name;
// Ein Baustil: groessen { 2 … 7: Bildkennung oder { fern, mittel, nah, massstab } }, breite je Größe in Erdzellen, hafen { 3 … 7 } wie groessen mit 8 Varianten = Richtung zum Wasser (0 Ost, 2 Süd …), nacht = Vorsilbe der Lichtbilder ('l': zu 'g7-n' gehört 'lg7-n'). Fehlt etwas: Skizze.
GK.ort = o => { if (!GK.STILE.includes(o.stil)) fehler('unbekannter Baustil ' + o.stil); O[o.stil] = o; return o };
// Eine Auflage: Stück Shader nach dem Boden und vor der Farbtafel. glsl muss „vec3 <name>(vec3 farbe, vec2 ort, float wasser)“ enthalten (ort in Erdzellen, wasser 0/1).
//  texturen: ['name', …] (Sampler im glsl; Inhalt mit k.kugel.textur(name, …)) · werte(k) → { uniform: Zahl | [x, y] } je Bild · rang: Reihenfolge, klein zuerst (Reiche 10, Wolken 30)
//  huelle: { hoehe, glsl, werte } = eigene Schale über der Kugel: „vec4 <name>Huelle(vec2 ort, float licht, float rand)“, a <= 0 = Loch.
GK.auflage = a => { if (!/^[a-z]\w*$/i.test(a.name || '')) fehler('Auflage ohne Namen'); const i = A.findIndex(q => q.name === a.name); if (i >= 0) A.splice(i, 1); A.push(a); A.sort((p, q) => (p.rang || 0) - (q.rang || 0)); return a };
// Antippen: fn(k, px, py, [x, y] in Erdzellen | null) → true, wenn der Tipp damit erledigt ist. Höchster Rang wird zuerst gefragt (Grenzen 0, Orte 20, Posten 30, Besitz 40).
GK.tipp = (art, rang, fn) => { const i = T.findIndex(q => q.art === art); if (i >= 0) T.splice(i, 1); T.push({ art, rang, fn }); T.sort((p, q) => q.rang - p.rang) };
// Ein Teil der Anzeige: bauen(k) → Objekt, danach als k.<name> für alle da. Mögliche Haken im Objekt: welt(), bild(t, dt), beschriften(g, belegt), auswahl(), groesse(), aus().
GK.teil = (name, bauen) => { TEILE[name] = bauen };

// ── Laden (Hauptkern). Reihenfolge = Reihenfolge beim Bauen. ──
GK.DATEIEN = ['nah', 'lage', 'handy', 'sparen', 'kugel', 'wolken', 'licht', 'bedienung', 'schilder', 'wappen', 'reichdaten', 'reiche', 'linsen', 'leiste', 'posten', 'suche', 'besitz', 'reisende', 'stadtkarte', 'wege', 'finden', 'himmel'];
if (/[?&]hi=0\b/.test(ORTSZEILE)) GK.DATEIEN.pop();               // ?hi=0: Himmel genau wie vor Phase HI (HIMMEL_FAHRPLAN.md)
// NK2a: neue Nahansicht 1/8 bis 4× (NAHANSICHT_FAHRPLAN.md), seit NK21 Standard (Ja von Thomas, 30.12.2026), ?nk=0 holt die alte zurück, Testbrowser nur mit ?nk=1; die Prüfseite nah/karte.html setzt GK.nk vor dem Laden. kernzeile() sagt es den Bildkernen (kern.js), auch vorlauf.js macht es so. Zeigt erst etwas, wenn GK.starten einen Bildkern bekommt (o.nahkern)
GK.nk = /[?&]nk=1(?![0-9])/.test(ORTSZEILE) || !(/[?&]nk=0(?![0-9])/.test(ORTSZEILE) || navigator.webdriver); GK.NAHDATEIEN = ['dinge', 'leute', 'gladiatoren', 'zug', 'weichen', 'reise', 'tiere', 'kaefig', 'trupps', 'zeichen', 'tippen', 'bild'].map(d => 'nah/' + d);
GK.kernzeile = z => { z = z.replace(/^\?/, '&').replace(/&v=[^&]*/g, ''); return GK.nk && !/&nk=1(?![0-9])/.test(z) ? z + '&nk=1' : z };
GK.laden = async (basis = '', v = '') => { GK.basis = basis; GK.v = v; await Promise.all((GK.nk ? GK.DATEIEN.concat(GK.NAHDATEIEN) : GK.DATEIEN).map(d => new Promise((ok, nein) => { const s = document.createElement('script'); s.src = basis + d + '.js' + (v ? '?v=' + v : ''); s.onload = ok; s.onerror = () => nein(new Error('GK: ' + d + '.js lädt nicht')); s.async = false; document.head.append(s) }))); return GK };      // alle zugleich holen, ausgeführt wird in der Reihenfolge der Liste (GK57)

// o: { seed, erde (fertiges Raster aus gelaende.js, sonst rechnet es der Helferkern), welt (Erdraster des Spiels, Uint8Array, statt es aus dem Seed neu zu rechnen: gleiche Ortsdichte, GK5), rang (Straßenränge nach Verkehr N15d3, [Verbindung, Stufen]*, GK33), ort: {x, y, stufe}, ludus: {x, y}, rahmen (Element für Leiste und Knöpfe; ohne: nur Karte),
//      vorlauf (Helferkern aus vorlauf.js, der Welt und Globus schon im Ludus gerechnet hat, GK57), schrift, kerne, still (keine Eigenbewegung), hinweis(text), ohneReiche, ohneLeiste, ohneKoepfe, frei ([x0, y0, x1, y1] ohne Schrift), probe: { mp, pal, orte } nur für Tests, nahkern: { post, hoere, gen, blick } = Bildkern für die Nahansicht (nah/bild.js) }
GK.starten = (cv, o = {}) => {
  if (!TEILE.kugel) fehler('erst GK.laden(), dann GK.starten()');
  const k = { cv, o, teile: [], neu: true, tot: false, erde: null, zonen: null, bio: null, orte: [], ludus: null, signs: {}, still: !!o.still || matchMedia('(prefers-reduced-motion:reduce)').matches, B: 1, H: 1, dpr: 1 };
  k.schrift = o.schrift || "'AT3 Text',monospace"; k.mp = o.probe?.mp || GK.MP;
  const ab = []; k.hoere = (z, art, fn, opt) => { z.addEventListener(art, fn, opt); ab.push(() => z.removeEventListener(art, fn, opt)) };
  k.rufe = (haken, ...a) => { for (const t of k.teile) t[haken]?.(...a) };
  // Schriftbild über der Karte (Namen, Banner, Schilder)
  const ob = k.ob = document.createElement('canvas'); ob.className = 'gk-ob'; ob.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; cv.after(ob); k.g = ob.getContext('2d');
  // Helferkerne: nur Aufträge und Antworten, gemalt wird in kern.js
  const M = { kacheln: [], haupt: [], fehlt: 0, texturen: 0, start: performance.now(), globus: 0, erde: 0, hinweise: [] }, zahl = GK.kl(o.kerne || (navigator.hardwareConcurrency || 2) - 1, 1, navigator.deviceMemory <= 2 ? 1 : 3), kerne = k.kerne = { frei: [], alle: [], hoerer: {} };
  const zeile = GK.kernzeile(ORTSZEILE);
  // GK51: nur noch ein Helferkern. Der erste bleibt (er kennt die Welt), die anderen enden, sobald sie nichts mehr zu tun haben; ein Kern belegt über 100 MB
  let einer = false; const beenden = () => { if (einer) for (const w of kerne.frei.slice()) if (w !== kerne.alle[0]) { w.terminate(); kerne.frei.splice(kerne.frei.indexOf(w), 1); kerne.alle.splice(kerne.alle.indexOf(w), 1) } }; kerne.einer = () => { einer = true; beenden() }; kerne.ruht = beenden;
  kerne.auf = (art, fn) => { kerne.hoerer[art] = fn };
  kerne.auf('fehler', d => { M.hinweise.push(d.text); console.error('GK Helferkern:', d.text); o.hinweis?.(d.text) }); kerne.auf('hinweis', d => { M.hinweise.push(d.text); console.warn('GK:', d.text) });
  kerne.auf('erde', (d, w) => { k.erde = d.erde; k.bio = d.erde.roh.subarray(0, GK.N); k.zonen = d.erde.roh.subarray(6 * GK.N, 7 * GK.N); k.orte = d.erde.orte.slice().sort((a, b) => b[1] - a[1]); k.ludus = o.ludus ? [o.ludus.x / GK.ZF, o.ludus.y / GK.ZF] : d.erde.ludus;
    M.erde = performance.now() - M.start; k.rufe('welt'); for (const q of kerne.alle) if (q !== w) q.postMessage({ art: 'erde', erde: d.erde }); k.neu = true });
  kerne.auf('bereit', (d, w) => { k.kugel.farbtafel(d.lut); kerne.frei.push(w); beenden(); k.neu = true });
  kerne.auf('biom', d => { k.signs[d.zone] = d.schilder; k.neu = true });
  for (let i = 0; i < zahl; i++) { const vor = i === 0 && !o.erde && o.vorlauf, w = vor || new Worker(GK.basis + 'kern.js?v=' + GK.v + zeile); kerne.alle.push(w); w.onerror = e => kerne.hoerer.fehler({ text: e.message || 'Helferkern lädt nicht' }); w.onmessage = e => { if (!k.tot) (kerne.hoerer[e.data.art] || (() => {}))(e.data, w) };
    if (vor) w.postMessage({ art: 'oeffnen', rang: o.rang }); else w.postMessage({ art: 'start', seed: o.seed >>> 0, rechne: i === 0 && !o.erde, welt: i === 0 && !o.erde ? o.welt : undefined, rang: i === 0 && !o.erde ? o.rang : undefined, probe: o.probe && { mp: o.probe.mp, pal: o.probe.pal } }) }
  for (const [n, bauen] of Object.entries(TEILE)) { const t = bauen(k) || {}; k[n] = t; k.teile.push(t) }
  if (o.erde) kerne.hoerer.erde({ erde: o.erde }, null);
  // Zeichenfläche der Kugel: 1 Bildpunkt = 2 CSS-Punkte, in der letzten Sparstufe 3 (GK51)
  k.flaeche = () => { k.pix = k.nah?.pix?.() || k.sparen.pix(); cv.width = Math.round(k.B / k.pix); cv.height = Math.round(k.H / k.pix) };
  const groesse = () => { const r = cv.parentElement.getBoundingClientRect(); k.B = Math.max(1, r.width); k.H = Math.max(1, r.height); k.dpr = Math.min(2, devicePixelRatio || 1); ob.width = Math.round(k.B * k.dpr); ob.height = Math.round(k.H * k.dpr); k.flaeche(); k.rufe('groesse'); k.neu = true };
  // Eine neue Größe leert beide Flächen, und der Beobachter meldet sich erst nach requestAnimationFrame: Darum gleich malen, sonst blitzt beim Drehen des Handys ein leeres Bild auf (GK51)
  const RO = new ResizeObserver(() => { groesse(); if (k.erde && !k.tot) malen(performance.now()) }); RO.observe(cv.parentElement); groesse();
  if (o.ort) k.lage.setze(o.ort.x / GK.ZF, o.ort.y / GK.ZF, o.ort.stufe);
  document.fonts?.ready.then(() => k.neu = true);
  // Handys räumen im Hintergrund auch das Schriftbild weg: danach alles neu malen (GK51)
  k.hoere(ob, 'contextrestored', () => k.neu = true); k.hoere(document, 'visibilitychange', () => { if (!document.hidden) k.neu = true });
  // Bildschleife: Eigenbewegung in 10 Schritten je Sekunde, sonst nur, wenn sich etwas ändert; im Hintergrund ruht requestAnimationFrame von selbst
  let letzt = 0, uhrT = 0; k.uhr = 40;
  const malen = t => { const ganz = k.neu; k.neu = false; k.gemalt = true; k.kugel.malen(t); if (ganz && !k.nah?.stumm?.()) { const g = k.g; g.setTransform(k.dpr, 0, 0, k.dpr, 0, 0); g.clearRect(0, 0, k.B, k.H); const belegt = k.schilder.anfang(); for (const q of k.teile) q.beschriften?.(g, belegt) }  };
  const bild = t => { if (k.tot) return; requestAnimationFrame(bild); const dt = Math.min(60, t - letzt), t0 = performance.now(); letzt = t; k.rufe('bild', t, dt); const zeit = !k.still && t - uhrT > k.sparen.takt(); if (!k.neu && !zeit) return; if (zeit) { k.uhr += Math.min(250, t - uhrT) / 1000; uhrT = t }
    malen(t); M.haupt.push(performance.now() - t0); if (M.haupt.length > 600) M.haupt.shift() };
  requestAnimationFrame(bild);
  const teil = (L, q) => { const s = L.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0 }, p95 = L => teil(L, .95);
  k.mess = M; M.werte = () => { const je = {}; for (const [st, ms] of M.kacheln) (je[st] ||= []).push(ms); return { kerne: kerne.alle.length, erdeMs: M.erde, globusMs: M.globus, hauptP95: p95(M.haupt), kacheln: Object.fromEntries(Object.entries(je).map(([s, L]) => [s, { n: L.length, mitte: teil(L, .5), p95: p95(L) }])), kachelMB: M.texturen * GK.KACHEL ** 2 * 4 * 1.334 / 1048576, fehlt: M.fehlt, hinweise: M.hinweise, spar: k.sparen.werte() } };
  const F = GK.ZF, api = {
    k, mess: M,
    sicht: () => ({ x: k.lage.k.x * F, y: k.lage.k.y * F, z: k.lage.z(), stufe: k.lage.stufe(), breite: k.B, hoehe: k.H }),
    lage: { auf: k.lage.auf, zu: k.lage.zu, stufe: k.lage.stufe, z: k.lage.z },
    zoom: (n, px, py) => k.bedienung.stufeWeiter(n, px, py),
    zeigeAuf: (x, y, stufe, ms) => k.bedienung.fliege(x / F, y / F, stufe == null ? k.lage.k.z : k.lage.zVon(stufe), ms),
    aus: () => { if (k.tot) return; k.tot = true; RO.disconnect(); for (const w of kerne.alle) w.terminate(); for (const f of ab) f(); k.rufe('aus'); ob.remove() } };
  return api };

if (typeof module !== 'undefined' && module.exports) module.exports = GK;
})(typeof self !== 'undefined' ? self : globalThis);
