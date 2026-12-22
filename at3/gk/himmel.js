// WAS DIE DATEI TUT: Lebendiger Himmel hinter dem Globus (Phase HI, HIMMEL_FAHRPLAN.md): Uhr, freie Fläche, Ziehung aus dem Beutel, Gedächtnis im Browser und der ruhige Grund (Funkeln, Sternschnuppen, Komet, ferner Mond).
// Gemalt wird in WebGL zwischen Himmel und Kugel, mit eigenen VAOs und Programmen: höchstens drei Zeichenbefehle je Bild (Mond, Komet oder Sternschnuppen, ein Bild). kugel.js ruft malen nur, wenn Himmel zu sehen ist.
// Neue Erscheinung: GK.himmel.eintrag({ id, art, gewicht, dauer, bahnen, groessen, sprueche, ausgaenge, bild, ablauf }), kein Sonderweg:
//   art 'klein' | 'gross' | 'probe' (nur mit ?hi=<id>) · gewicht 3 oft, 2 normal, 1 selten · dauer [von, bis] in Sekunden · bahnen ['gerade' | 'bogen' | 'steht' | 'hinter', …] · groessen [[breit, hoch], …] = ganzer Platz samt Text, sprueche, ausgaenge: gezogen wird die Nummer · dreht: true, wenn sich das Bild dreht
//   bild(los) → { b, h, haltungen, daten: RGBA, Haltungen nebeneinander } einmal vor dem Einblenden · ablauf(f, los, t) → { haltung, dreh } je Schritt, f = 0 … 1
// Maße: Kartenpunkte, y nach OBEN wie in WebGL. Zeit nur aus K.uhr (10 Schritte je Sekunde), nie eine eigene Uhr und nie K.neu, damit die Karte in Ruhe nicht öfter malt.
// Prüfen: ?hi=probe (Kiste) · ?hi=schnuppe | komet | mond (ruhiger Grund sofort und immer wieder) · &hiv=2 (Variante) · &hitempo=20 (Wartezeiten im Zeitraffer, Laufendes in echter Geschwindigkeit) · &hiseed=7 (Ziehung wiederholbar) · ?hi=0 (aus)
//   Mit hi=<Name> oder hiseed wird das Gedächtnis weder gelesen noch geschrieben. Hauptkern. Besitzer: Phase HI.
(root => {
'use strict';
const GK = root.GK, kl = GK.kl, H = GK.himmel = { TAFEL: [], SPERRE: 10, GROSS_AB: 900, GROSS_CHANCE: .25, TAKT: [60, 180], SCHLUESSEL: 'at3-himmel' };

// ── Ziehung und Gedächtnis: reine Rechnung, in Node prüfbar ──
H.eintrag = e => { const i = H.TAFEL.findIndex(q => q.id === e.id); if (i >= 0) H.TAFEL.splice(i, 1); H.TAFEL.push({ gewicht: 2, dauer: [6, 9], bahnen: ['gerade'], groessen: [[20, 20]], sprueche: [], ausgaenge: [0], ...e }) };
H.wuerfel = seed => { let s = seed | 0; return () => GK.mix(s = s + 0x6D2B79F5 | 0) / 4294967296 };
// rest = Sekunden Himmelszeit bis zur nächsten Erscheinung, komet ebenso, gross = seit der letzten großen, besuch = Zahl der Besuche, letzte = die letzten 10, m = je Erscheinung „Bahn Größe Ausgang . Sprüche in der Folge des Gebrauchs“, a = gezeigte Anlässe (HI4)
H.leer = rnd => ({ v: 1, rest: H.zwischen(rnd, H.TAKT), komet: H.zwischen(rnd, [480, 900]), gross: 0, besuch: 0, letzte: [], m: {}, a: [] });
H.zwischen = (rnd, [a, b]) => a + (b - a) * rnd();
H.lies = (text, rnd) => { const z = H.leer(rnd); try { const q = JSON.parse(text); if (!q || q.v !== 1) return z; const zahl = (n, g) => { if (Number.isFinite(q[n])) z[n] = kl(q[n], 0, g) }; zahl('rest', H.TAKT[1]); zahl('komet', 900); zahl('gross', 1e6); zahl('besuch', 1e6);
  if (Array.isArray(q.letzte)) z.letzte = q.letzte.filter(s => typeof s === 'string').slice(-H.SPERRE); if (Array.isArray(q.a)) z.a = q.a.slice(-12); for (const k in q.m || {}) if (/^\d{3}\.\d*$/.test(q.m[k])) z.m[k] = q.m[k] } catch { } return z };
H.schreib = z => { const q = { ...z, rest: Math.round(z.rest), komet: Math.round(z.komet), gross: Math.round(z.gross), m: { ...z.m } }; let t = JSON.stringify(q); for (const k in q.m) { if (t.length <= 1024) break; delete q.m[k]; t = JSON.stringify(q) } return t };   // höchstens 1 KB, am längsten Ungenutztes fliegt zuerst
const nichtLetzte = (rnd, n, alt) => { if (n < 2) return 0; if (!(alt >= 0 && alt < n)) return Math.floor(rnd() * n); const i = Math.floor(rnd() * (n - 1)); return i >= alt ? i + 1 : i };
// Ein Los: Gewicht, die letzten 10 gesperrt, Bahn, Größe und Ausgang getrennt und nie wie beim letzten Mal, vom Spruch der am längsten nicht gezeigte. Gilt erst mit buche(): Passt nichts ins Bild, bleibt es liegen.
H.ziehe = (z, rnd, tafel = H.TAFEL) => { const G = tafel.filter(e => e.art === 'gross'), S = tafel.filter(e => e.art === 'klein'), gross = z.gross >= H.GROSS_AB && G.length > 0 && rnd() < H.GROSS_CHANCE, L = gross || !S.length && z.gross >= H.GROSS_AB ? G : S; if (!L.length) return null;
  let frei = L.filter(e => !z.letzte.includes(e.id)); if (!frei.length) frei = [L.slice().sort((a, b) => z.letzte.lastIndexOf(a.id) - z.letzte.lastIndexOf(b.id))[0]];      // kleine Tafel: das älteste
  let w = rnd() * frei.reduce((s, e) => s + e.gewicht, 0), e = frei[frei.length - 1]; for (const q of frei) if ((w -= q.gewicht) < 0) { e = q; break } return H.los(z, rnd, e) };
H.los = (z, rnd, e) => { const [v, s = ''] = (z.m[e.id] || '').split('.'), alt = i => v ? +v[i] : -1, neu = e.sprueche.map((_, i) => i).filter(i => !s.includes(i));
  return { e, id: e.id, bahn: nichtLetzte(rnd, e.bahnen.length, alt(0)), groesse: nichtLetzte(rnd, e.groessen.length, alt(1)), ausgang: nichtLetzte(rnd, e.ausgaenge.length, alt(2)), spruch: !e.sprueche.length ? -1 : neu.length ? neu[Math.floor(rnd() * neu.length)] : +s[0] } };
H.buche = (z, l) => { const s = (z.m[l.id] || '.').split('.')[1].replace('' + l.spruch, '') + (l.spruch < 0 ? '' : l.spruch); delete z.m[l.id]; z.m[l.id] = `${l.bahn}${l.groesse}${l.ausgang}.${s}`; z.letzte = [...z.letzte, l.id].slice(-H.SPERRE); if (l.e.art === 'gross') z.gross = 0 };
// Variante n: alle Verbindungen der Reihe nach, Bahn wechselt am schnellsten
H.variante = (e, n) => { const nimm = m => { m = Math.max(1, m); const i = n % m; n = Math.floor(n / m); return i }; n = Math.max(0, n | 0); return { e, id: e.id, bahn: nimm(e.bahnen.length), ausgang: nimm(e.ausgaenge.length), groesse: nimm(e.groessen.length), spruch: e.sprueche.length ? nimm(e.sprueche.length) : -1 } };

// ── Farben, alle aus farben.json ──
const T = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), KOPF = T('#e6eef0'), SCHWEIFE = [['#c4dcdc', '#86b5bd', '#5390a8', '#28597a', '#1d4560'], ['#e9ddbd', '#bcb090', '#857b57', '#5c5650', '#3e3934'], ['#8fa8b8', '#57606a', '#28597a', '#1d4560', '#16324a']].map(r => r.map(T));

// Probekiste (nur ?hi=probe): Bretter, Eisenecken, ein Astloch; Haltung 1 = Deckel aufgeklappt, leer. In Kartenpunkten gerechnet, keine Bilddatei
H.eintrag({ id: 'probe', art: 'probe', bahnen: ['gerade', 'bogen', 'hinter', 'steht'], groessen: [[18, 20], [26, 25]], ausgaenge: ['zu', 'auf'], dreht: true,
  bild(los) { const [w, H2] = los.e.groessen[los.groesse], b = w, D = new Uint8Array(b * 2 * H2 * 4), F = { r: T('#24140a'), d: T('#412614'), m: T('#5f3d23'), l: T('#7e5836'), e: T('#5c5650'), n: T('#7f7870'), i: T('#0e0c0b') };
    const p = (n, x, y, f) => { if (x < 0 || y < 0 || x >= b || y >= H2) return; const o = (y * b * 2 + n * b + x) * 4; D.set(F[f], o); D[o + 3] = 255 }, kasten = (n, x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) p(n, x, y, typeof f === 'function' ? f(x, y) : f) };
    for (const n of [0, 1]) { const o = 6 + (n ? 4 : 0), holz = (x, y) => (y - o) % 4 === 3 ? 'd' : (x * 7 + (y - o >> 2) * 13) % 11 === 0 ? 'd' : (y - o) % 4 === 0 ? 'l' : 'm'; kasten(n, 0, o, w - 1, H2 - 1, 'r'); kasten(n, 1, o + 1, w - 2, H2 - 2, holz);
      if (n) { kasten(1, 1, o, w - 2, o + 1, 'i'); for (let i = 0; i < w - 2; i++) for (let k = 0; k < 4; k++) p(1, 1 + i, o - (i >> 2) - k, k === 3 ? 'l' : k === 0 ? 'r' : 'm'); for (let i = 0; i < w - 2; i++) for (let y = o - (i >> 2) + 1; y < o; y++) p(1, 1 + i, y, 'd') } else { kasten(0, 0, o + 3, w - 1, o + 3, 'r'); kasten(0, 1, o, w - 2, o, 'l'); kasten(0, (w >> 1) - 1, o + 2, w >> 1, o + 5, 'n') }
      for (const x of [1, w - 4]) { kasten(n, x, H2 - 4, x + 2, H2 - 2, 'e'); p(n, x + 1, H2 - 3, 'n') } }
    return { b, h: H2, haltungen: 2, daten: D } },
  ablauf: (f, los, t) => ({ haltung: los.ausgang && f > .55 ? 1 : 0, dreh: los.bahn === 3 ? 0 : (los.bahn === 1 ? -1 : 1) * Math.floor(t * 2.5) * Math.PI / 16 }) });

// ── Der ruhige Grund: Punktlisten [x, y, Farbe], einmal gerechnet ──
// Ferner Mond: vier Phasen, zwei Größen, einer mit angebissenem Rand. Die dunkle Seite ist gefüllt, damit kein Stern hindurchscheint
H.mond = (phase, r, biss) => { const aus = [], hell = [T('#5c5650'), T('#7f7870'), T('#a69f95')], dunkel = T('#0c1a24'), rand = T('#122f43'), licht = [.95, .45, -.1, -.62][phase], zahn = [[.98, .3, .42], [.72, .82, .36], [1.02, -.16, .26]];
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + .3) continue; if (biss && zahn.some(([a, b, q]) => Math.hypot(x - a * r, y - b * r) < q * r)) continue; const q = Math.sqrt(Math.max(0, 1 - (y / (r + .3)) ** 2)) * r, an = x > -q * licht;       // Schattengrenze als Ellipse
    let f = dunkel; if (an) { const n = GK.h2(x + 40, y + 40, 5 + r) * .5 + GK.h2(x + 80 >> 1, y + 80 >> 1, 9) * .7, k = [[-.2, .35, .27], [.35, -.3, .2], [.42, .32, .15], [-.05, -.55, .16]].some(([a, b, g]) => Math.hypot(x - a * r, y - b * r) < g * r); f = hell[k ? 0 : x > -q * licht + r * .25 && n > .42 ? 2 : 1] } else if (d > r - .8) f = rand; aus.push([x, y, f]) } return aus };

if (typeof GK.teil === 'function') GK.teil('himmel', K => {
  if (K.still) return {};                                    // „weniger Bewegung“: ruhige Sterne wie immer, nichts wird gezogen, geladen oder gerechnet
  const L = K.lage, q = new URLSearchParams(root.location.search), wunsch = q.get('hi') || '', RUHIG = ['schnuppe', 'komet', 'mond'], fest = H.TAFEL.find(e => e.id === wunsch) || null, grund = RUHIG.includes(wunsch) ? wunsch : '', immer = !!(fest || grund), hiv = q.has('hiv') ? Math.max(0, parseInt(q.get('hiv')) || 0) : -1;
  const tempo = kl(+q.get('hitempo') || 1, .1, 2000), saat = q.has('hiseed') ? parseInt(q.get('hiseed')) || 0 : null, merkt = !immer && saat === null, keim = saat ?? Math.random() * 4294967296 | 0, rnd = H.wuerfel(keim), wurf = H.wuerfel(keim ^ 0x2545F491);   // rnd zieht Lose und Abstände, wurf sucht Plätze: So bleibt die Ziehung mit hiseed gleich, auch wenn der Globus anders steht
  const RAUS = { zoom: 8, zug: 3, belegt: .3 }, EIN = 1.2, RAND = 3, SAUM = 8;    // Sekunden Pause nach Zoom und Ziehen, Ausblenden, Einblenden · Abstand zu Kästen und Lufthülle in Kartenpunkten
  let z = H.leer(rnd); if (merkt) try { z = H.lies(localStorage.getItem(H.SCHLUESSEL), rnd) } catch { }
  const merke = () => { if (merkt && gesehen) try { localStorage.setItem(H.SCHLUESSEL, H.schreib(z)) } catch { } };
  let an = true, gesehen = false, uhr = K.uhr || 0, pause = immer ? .6 : 8, folge = 0, los = null, lauf = null, schnuppen = [], schnuppe = H.zwischen(rnd, [10, 40]), komet = null, mond = null, mondWill = false, mondNr = 0, mondUhr = 0, such = null, kometN = 0, kometV = null;

  // ── Wo ist was: Mitte und Halbmesser in Kartenpunkten, u = Lage der Sterne (über die Naht hinweg weitergezählt), g = Halbmesser der Lufthülle ──
  const S = { w: 1, h: 1, sx: .5, sy: .5, mx: 0, my: 0, g: 0, ux: 0, uy: 0 }; let vorX = null, runde = 0, mass = 0;
  const stelle = (A, sx, sy) => { S.w = K.cv.width; S.h = K.cv.height; S.sx = sx; S.sy = sy; S.mx = A.ox * sx; S.my = S.h - A.oy * sy; const R = A.R * sx; S.g = R + 2.85 * (3 + .028 * R); if (vorX !== null) { const d = A.x - vorX; if (d > 300) runde--; else if (d < -300) runde++ } vorX = A.x; S.ux = Math.floor(Math.fround(A.x * 1.2)) + 720 * runde; S.uy = Math.floor(Math.fround(-A.y * 1.2)) };

  // ── Freie Fläche ── Namen, Leiste und o.frei meldet die Beschriftung, Knöpfe und Hinweise werden ausgemessen: vor einem Start und einmal je Sekunde, solange etwas zu sehen ist
  let belegt = [], kaesten = [], R = [], alt = true, messUhr = -9, messB = 0, messH = 0;
  const messen = () => { messUhr = K.uhr; messB = K.B; messH = K.H; const neu = [], o = K.cv.getBoundingClientRect(), geh = (el, n) => { for (const c of el.children) { if (c === K.cv || c === K.ob) continue; const r = c.getBoundingClientRect(); if (n < 3 && (!r.width || !r.height || r.width * r.height > o.width * o.height * .6)) geh(c, n + 1); else if (r.width && r.height) neu.push([r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top]) } }; if (K.o.rahmen) geh(K.o.rahmen, 0); if (neu.length !== kaesten.length || neu.some((r, i) => r.some((v, j) => v !== kaesten[i][j]))) { kaesten = neu; alt = true } };
  const rechtecke = () => { if (!alt) return R; alt = false; R = []; for (const L of [belegt, kaesten]) for (const q of L) { const r = [q[0] * S.sx - RAND, S.h - q[3] * S.sy - RAND, q[2] * S.sx + RAND, S.h - q[1] * S.sy + RAND]; if (Math.hypot(Math.max(S.mx - r[0], r[2] - S.mx), Math.max(S.my - r[1], r[3] - S.my)) > S.g) R.push(r) } return R };       // was ganz auf der Kugel liegt, stört nicht
  // Kasten mit Mitte (x, y) und halben Seiten (a, b): ganz im Bild, neben Kugel und Lufthülle, unter keinem Kasten. hinter: Kugel erlaubt, ganz verdeckt zählt als frei
  const frei = (x, y, a, b, hinter) => { if (x - a < 1 || y - b < 1 || x + a > S.w - 1 || y + b > S.h - 1) return false; const dx = Math.abs(x - S.mx), dy = Math.abs(y - S.my); if (Math.hypot(dx + a, dy + b) < S.g) return hinter; if (!hinter && Math.hypot(Math.max(0, dx - a), Math.max(0, dy - b)) < S.g + SAUM) return false;
    for (const r of rechtecke()) if (x + a > r[0] && x - a < r[2] && y + b > r[1] && y - b < r[3]) return false; return true };

  // ── Bahnen: f (0 … 1) → [x, y]. Bis zu 160 Würfe mit immer kürzerem Weg, jeder an 12 Stellen geprüft (Komet 48, sein Weg ist lang); der erste freie gilt ──
  const WEGE = {
    gerade: k => { const w = wurf() * 6.2832, l = H.zwischen(wurf, k.lang) * k.kurz / 2, x = wurf() * S.w, y = wurf() * S.h, a = Math.cos(w) * l, b = Math.sin(w) * l * .7; return f => [x + a * (2 * f - 1), y + b * (2 * f - 1)] },
    bogen: k => { const w = wurf() * 6.2832, l = H.zwischen(wurf, k.lang) * k.kurz / 2, h = (wurf() < .5 ? -1 : 1) * l * H.zwischen(wurf, [.3, .6]), x = wurf() * S.w, y = wurf() * S.h, c = Math.cos(w), s = Math.sin(w); return f => { const u = l * (2 * f - 1), v = h * (1 - 4 * (f - .5) ** 2) - h / 2; return [x + c * u - s * v, y + s * u + c * v] } },
    steht: () => { const x = wurf() * S.w, y = wurf() * S.h; return () => [x, y] },
    // Sehne hinter der Kugel hindurch: beginnt und endet im freien Himmel
    hinter: k => { const w = wurf() * 6.2832, c = S.g * H.zwischen(wurf, [.72, .95]), l = Math.sqrt(S.g * S.g - c * c) + k.r + SAUM + wurf() * 14, x = S.mx + Math.cos(w) * c, y = S.my + Math.sin(w) * c, a = -Math.sin(w) * l, b = Math.cos(w) * l, s = wurf() < .5 ? -1 : 1; return f => [x + a * s * (2 * f - 1), y + b * s * (2 * f - 1)] },
    // Sternschnuppe: immer abwärts, flach bis steil, nach links oder rechts
    fall: k => { const w = H.zwischen(wurf, [.3, 1.15]), l = H.zwischen(wurf, k.lang) * k.kurz, x = wurf() * S.w, y = wurf() * S.h, a = Math.cos(w) * l * (wurf() < .5 ? -1 : 1), b = -Math.sin(w) * l; return f => [x + a * f, y + b * f] } };
  const finde = (art, k) => { const hinter = art === 'hinter', n = art === 'steht' ? 1 : k.n || 12; suche: for (let i = 0; i < 160; i++) { k.kurz = Math.min(1, 1.35 - 1.15 * i / 160); const p = WEGE[art](k); for (let j = 0; j < n; j++) { const f = n > 1 ? (j % 2 ? 1 - (j >> 1) / (n - 1) : (j >> 1) / (n - 1)) : 0, [x, y] = p(f); if (!frei(x, y, k.a, k.b, hinter && f > 0 && f < 1) || hinter && !(f > 0 && f < 1) && Math.hypot(x - S.mx, y - S.my) < S.g + k.r) continue suche } return { p, ux: S.ux, uy: S.uy, hinter } } return null };
  const ort = (o, f) => { const [x, y] = o.p(f); return [x + o.ux - S.ux, y + o.uy - S.uy] };       // wandert mit den Sternen

  // ── Uhr ── d = Sekunden Himmelszeit
  // Vorbereiten in kleinen Schritten, je Schritt der Uhr nur einer: eine Größe mit einer Bahn suchen, dann das Bild malen. → Los | 0 (sucht noch) | null (kein Platz)
  const beginne = l => { const e = l.e, dreh = (a, i) => { const n = a.map((_, j) => j); return [...n.slice(i), ...n.slice(0, i)] }; if (!such) { messen(); such = { n: 0, L: dreh(e.groessen, l.groesse).flatMap(g => dreh(e.bahnen, l.bahn).map(b => [g, b])) } }
    const [g, b] = such.L[such.n++], [w, h] = e.groessen[g], r = Math.ceil(Math.hypot(w, h) / 2), ha = e.dreht ? r : w / 2, hb = e.dreht ? r : h / 2, weg = finde(e.bahnen[b], { a: ha, b: hb, r, lang: [30, 90] }); if (!weg) { if (such.n < such.L.length) return 0; such = null; return null }
    const m = { ...l, bahn: b, groesse: g }; such = null; lauf = { ...weg, los: m, e, r, ha, hb, t: 0, dauer: H.zwischen(rnd, e.dauer), a: 0, weg: 0, bild: null, hoch: false, ab: e.ablauf(0, m, 0) }; return m };
  const kometAuf = () => { const v = kometV ??= immer && grund ? (hiv >= 0 ? hiv : folge++) : Math.floor(wurf() * 12), arten = ['gerade', 'bogen', 'hinter', 'bogen'], lang = Math.min(S.w, S.h) * .9; if (!kometN) messen();
    const i = kometN++, n = (v + (i >> 1)) % 4, breit = Math.floor(v / 4) % 3 === 2 ? 12 : 6, w = finde(arten[n], { a: breit, b: breit, r: breit + 2, n: 48, lang: i & 1 ? [36, 70] : [Math.max(50, lang * .4), Math.max(80, n === 3 ? lang * 1.5 : lang)] }); if (!w) { if (kometN < 8) return 0; kometN = 0; kometV = null; return null }
    let l = 0, a = w.p(0); for (let j = 1; j <= 8; j++) { const b = w.p(j / 8); l += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b } kometN = 0; kometV = null; komet = { ...w, t: 0, dauer: 20, a: 0, weg: 0, bahn: n, breit, schweif: Math.floor(v / 4) % 3, strecke: l, saat: wurf() * 1e6 | 0, farbe: wurf() < .75 ? 0 : 1, flimmer: -1, n: 0 }; return true };
  const schnuppeAuf = () => { messen(); const lang = [28, 70], n = (grund === 'schnuppe' && hiv >= 0 ? hiv % 2 : wurf() < .12) ? 2 : 1, w = finde('fall', { a: 2, b: 2, r: 3, lang }); if (!w) return; const mach = (o, t) => ({ ...o, t, dauer: H.zwischen(wurf, [.6, 1]), schweif: H.zwischen(wurf, [14, 30]) | 0, farbe: Math.floor(wurf() * 3) });
    schnuppen.push(mach(w, 0)); if (n > 1) { const [x, y] = [wurf() * 24 - 12, wurf() * 16 - 8], o = { ...w, p: f => { const [a, b] = w.p(f); return [a + x, b + y] } }; let ok = true; for (let f = 0; f <= 1; f += .125) ok = ok && frei(...o.p(f), 2, 2, false); if (ok) schnuppen.push(mach(o, -.35)) } };
  const mondAuf = () => { const v = grund && hiv >= 0 ? hiv : grund ? mondNr++ : Math.floor(wurf() * 16), gr = v >> 2 & 1, r = [6, 10][gr]; messen(); for (const rr of gr ? [10, 6] : [r]) { const o = finde('steht', { a: rr + 3, b: rr + 3, r: rr }); if (o) { const biss = v >> 3 & 1; mond = { p: o.p, ux: o.ux, uy: o.uy, r: rr, a: 0, frei: true, phase: v & 3, biss, punkte: H.mond(v & 3, rr, biss) }; return } } };
  // Der Mond steht im Sternbild: Eine Umdrehung sind 720 Punkte; auf breiten Bildern kommt er erst nach der zweiten wieder, damit nie zwei zu sehen sind
  const mondOrt = () => { const [x, y] = ort(mond, 0), P = 720 * Math.ceil((S.w + 60) / 720); return [((x + 30) % P + P) % P - 30, y] };
  const ein = (o, d) => { o.t += d; if (o.weg) o.a -= d / RAUS.belegt; else o.a = Math.min(1, o.t / EIN, (o.dauer - o.t) / EIN) };
  const laeuft = () => lauf || komet || schnuppen.length;
  const takt = d => { z.rest -= d; z.komet -= d; z.gross += d; schnuppe -= d; pause -= d;
    if (lauf) { if (!lauf.bild) { lauf.bild = lauf.e.bild(lauf.los); return } ein(lauf, d); lauf.ab = lauf.e.ablauf(kl(lauf.t / lauf.dauer, 0, 1), lauf.los, lauf.t); if (!lauf.weg && !frei(...ort(lauf, lauf.t / lauf.dauer), lauf.ha, lauf.hb, lauf.hinter)) lauf.weg = 1; if (lauf.a <= 0) { lauf = null; pause = Math.max(pause, immer ? 1 : 2); merke() } }
    if (komet) { ein(komet, d); if (!komet.weg && ![0, .5, 1].every(q => frei(...ort(komet, Math.max(0, komet.t / komet.dauer - q * [30, 68, 50][komet.schweif] / komet.strecke)), komet.breit, komet.breit, komet.hinter))) komet.weg = 1; if (komet.a <= 0) { komet = null; if (immer) pause = Math.max(pause, 1) } }
    for (const s of schnuppen) s.t += d; if (schnuppen.length) schnuppen = schnuppen.filter(s => s.t < s.dauer);
    if (mond) { mond.frei = frei(...mondOrt(), mond.r + 1, mond.r + 1, true); mond.a = kl(mond.a + (mond.frei && pause <= 0 ? d / EIN : -d / RAUS.belegt), 0, 1) }
    if (pause > 0 || lauf) return;
    if (fest) { los ||= H.variante(fest, hiv >= 0 ? hiv : folge++); const m = beginne(los); if (m !== 0) los = null; if (m === null) pause = 1; return }
    if (grund) { if (laeuft()) return; if (grund === 'komet') { if (kometAuf() === null) pause = 1 } else if (grund === 'schnuppe') { schnuppeAuf(); pause = 1.2 } else if (!mond) { mondAuf(); if (!mond) pause = 1 } return }
    mondUhr -= d; if (mondWill && !mond && mondUhr <= 0) { mondUhr = 5; mondAuf() }
    if (z.rest <= 0) { if (komet || schnuppen.length) return; los ||= H.ziehe(z, rnd); if (!los) z.rest = H.zwischen(rnd, H.TAKT); else { const m = beginne(los); if (m) { H.buche(z, m); los = null; z.rest = H.zwischen(rnd, H.TAKT) } else if (m === null) z.rest = 6; return } }     // kein Platz: Das Los bleibt liegen
    if (z.komet <= 0 && !komet && !schnuppen.length) { const m = kometAuf(); if (m !== 0) z.komet = m ? H.zwischen(rnd, [480, 900]) : 20 }
    else if (schnuppe <= 0 && !komet) { schnuppeAuf(); schnuppe = H.zwischen(rnd, [25, 70]) } };
  const fort = () => { lauf = komet = such = kometV = null; kometN = 0; schnuppen = []; if (mond) mond.a = 0 };

  // ── WebGL: eigene Programme und VAOs. Danach ist alles wieder so, wie kugel.js es verlassen hat (kein VAO, TEXTURE0 aktiv) ──
  let G = null; const MAX = 1200, roh = new ArrayBuffer(MAX * 12), PF = new Float32Array(roh), PB = new Uint8Array(roh); let n = 0;
  const BAY = 'float bay(){ivec2 q=ivec2(gl_FragCoord.xy)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(m[q.y*4+q.x])+.5)/16.;}';
  // luft: 0 an der Lufthülle, 1 acht Punkte weiter draußen; damit liegt nichts vor Kugel oder Hülle, auch nicht mitten im Ausblenden
  const FRAG = `#version 300 es
precision highp float;precision highp int;uniform vec3 kugel;out vec4 c;${BAY}float luft(){return clamp((distance(gl_FragCoord.xy,kugel.xy)-kugel.z)/${SAUM}.,0.,1.);}
`;
  const baue = gl => { const S1 = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o }, prog = (v, f, namen) => { const p = gl.createProgram(); gl.attachShader(p, S1(gl.VERTEX_SHADER, v)); gl.attachShader(p, S1(gl.FRAGMENT_SHADER, FRAG + f)); gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'f'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error('GK Himmel: ' + gl.getProgramInfoLog(p)); return { p, u: Object.fromEntries(namen.map(m => [m, gl.getUniformLocation(p, m)])) } };
    G = { punkte: prog(`#version 300 es
in vec2 p;in vec4 f;uniform vec2 s;uniform vec3 o;flat out vec4 v;void main(){v=vec4(f.rgb,f.a*o.z);gl_Position=vec4((p+o.xy+.5)/s*2.-1.,0.,1.);gl_PointSize=1.;}`, 'flat in vec4 v;void main(){if(min(v.a,luft())<=bay())discard;c=vec4(v.rgb,1.);}', ['s', 'kugel', 'o']),
      // Bild: um dr gedreht und hart abgetastet, darum bleibt es auch schräg im Pixelraster. m = Mitte, g = Größe einer Haltung, k = Haltung und Zahl der Haltungen
      bild: prog(`#version 300 es
in vec2 p;uniform vec2 s,m;uniform float r;void main(){gl_Position=vec4((m+(p*2.-1.)*r)/s*2.-1.,0.,1.);}`, `uniform sampler2D t;uniform vec2 m,g,k,dr;uniform float al;void main(){if(min(al,luft())<=bay())discard;vec2 d=gl_FragCoord.xy-m;d=vec2(dr.x*d.x+dr.y*d.y,dr.x*d.y-dr.y*d.x);d=vec2(d.x,-d.y)+g*.5;if(d.x<0.||d.y<0.||d.x>=g.x||d.y>=g.y)discard;vec4 q=texelFetch(t,ivec2(int(d.x)+int(k.x)*int(g.x),int(d.y)),0);if(q.a<.5)discard;c=vec4(q.rgb,1.);}`, ['s', 'm', 'r', 'g', 'k', 'dr', 'al', 'kugel', 't']) };
    const stapel = () => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, roh.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 12, 8); return { v, b } };
    G.mond = stapel(); G.flug = stapel(); if (mond) mond.hoch = false; if (komet) komet.flimmer = -1;
    G.bv = gl.createVertexArray(); gl.bindVertexArray(G.bv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    G.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tex); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); if (lauf) lauf.hoch = false };
  const punkt = (x, y, f, a) => { if (n >= MAX || a <= 0) return; PF[n * 3] = Math.round(x); PF[n * 3 + 1] = Math.round(y); const o = n++ * 12 + 8; PB[o] = f[0]; PB[o + 1] = f[1]; PB[o + 2] = f[2]; PB[o + 3] = a * 255 };
  const lege = (gl, st) => { gl.bindBuffer(gl.ARRAY_BUFFER, st.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, PB, 0, n * 12); return n }, zeige = (gl, st, zahl, x, y, a) => { const { p, u } = G.punkte; gl.useProgram(p); gl.uniform2f(u.s, S.w, S.h); gl.uniform3f(u.kugel, S.mx, S.my, S.g); gl.uniform3f(u.o, Math.round(x), Math.round(y), a); gl.bindVertexArray(st.v); gl.drawArrays(gl.POINTS, 0, zahl) };
  const kometPunkte = k => { const f = k.t / k.dauer, [x, y] = ort(k, f), C = SCHWEIFE[k.farbe], lang = Math.min([30, 68, 50][k.schweif], k.strecke * f), arme = k.schweif === 2 ? [-.2, .16] : [0], flimmer = k.flimmer; let vx = 0, vy = 0;
    // Der Schweif liegt auf dem schon geflogenen Weg, auch im Bogen, und ist nie länger als er: Dort ist der Himmel geprüft frei
    for (let i = 1; i < lang; i++) { const t = i / lang, [u, v] = ort(k, Math.max(0, f - i / k.strecke)), px = u - x, py = v - y, q = Math.hypot(px - vx, py - vy) || 1, dx = (px - vx) / q, dy = (py - vy) / q, br = Math.round((1 - t * .3) * (arme.length > 1 ? .6 : 1) + t * (arme.length > 1 ? 1.4 : 3)); vx = px; vy = py;
      for (const w of arme) for (let j = -br; j <= br; j++) { const h = GK.h2(i, j + 9, k.saat + ((i + j) % 3 ? 0 : flimmer)), s = j + w * t * i; if (h > (1.3 - t * 1.15) * (1 - Math.abs(j) / (br + 1.4) * .8)) continue; punkt(px - dy * s, py + dx * s, C[Math.min(4, t * 5 + (j ? .7 : 0) | 0)], 1) } }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) punkt(a, b, C[0], 1); punkt(0, 0, KOPF, 1) };      // Lage gegen den Kopf
  const malen = (gl, A, sx, sy) => { if (!an) return; if (!G) baue(gl); if (!gesehen) { gesehen = true; z.besuch++; mondWill = z.besuch % 3 === 0; uhr = K.uhr }
    const rel = A.z / L.zGlobus(), dt = Math.min(.3, K.uhr - uhr), B = K.bedienung; uhr = K.uhr; stelle(A, sx, sy);
    if (Math.abs(rel / (mass || rel) - 1) > 1e-3 || L.stufe()) { fort(); pause = Math.max(pause, RAUS.zoom); mass = rel } else mass ||= rel;                          // jeder Zoomschritt, auch im Flug: sofort weg
    if (B?.zieht?.() || B?.unterwegs?.()) pause = Math.max(pause, RAUS.zug);
    if (dt > 0) { if ((laeuft() || mond) && (K.uhr - messUhr > 1 || K.B !== messB || K.H !== messH)) messen(); let r = laeuft() ? dt : dt * tempo; while (r > 1e-6) { const d = Math.min(r, .25); r -= d; takt(d); if (laeuft()) break } }
    if (!lauf && !komet && !schnuppen.length && !(mond?.a > 0)) return; gl.activeTexture(gl.TEXTURE0);
    if (mond?.a > 0) { const [x, y] = mondOrt(), P = mond.punkte; if (!mond.hoch) { mond.hoch = true; n = 0; for (const p of P) punkt(p[0], p[1], p[2], 1); lege(gl, G.mond) } if (x > -30 && x < S.w + 30 && y > -30 && y < S.h + 30) zeige(gl, G.mond, P.length, x, y, mond.a) }
    if (komet) { const f = Math.floor(K.uhr * 3), [x, y] = ort(komet, komet.t / komet.dauer); if (komet.flimmer !== f) { komet.flimmer = f; n = 0; kometPunkte(komet); komet.n = lege(gl, G.flug) } zeige(gl, G.flug, komet.n, x, y, komet.a) }
    n = 0;
    for (const s of schnuppen) if (s.t > 0) { const f = s.t / s.dauer, [x, y] = ort(s, f), [u, v] = ort(s, 0), weit = Math.hypot(x - u, y - v), l = Math.min(s.schweif, weit), C = SCHWEIFE[s.farbe], a = Math.min(1, (1 - f) * 4); for (let i = 1; i < l; i++) punkt(x + (u - x) / weit * i, y + (v - y) / weit * i, C[Math.min(4, i / s.schweif * 5 | 0)], a * (i / l < .6 ? 1 : 1.6 - i / l)); punkt(x, y, s.farbe === 2 ? C[0] : KOPF, a) }
    if (n) { lege(gl, G.flug); zeige(gl, G.flug, n, 0, 0, 1) }
    if (lauf?.bild) { const { p, u } = G.bild, b = lauf.bild, [x, y] = ort(lauf, kl(lauf.t / lauf.dauer, 0, 1)), w = lauf.ab.dreh || 0; gl.useProgram(p); gl.bindTexture(gl.TEXTURE_2D, G.tex); if (!lauf.hoch) { lauf.hoch = true; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, b.b * b.haltungen, b.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, b.daten) }
      gl.uniform1i(u.t, 0); gl.uniform2f(u.s, S.w, S.h); gl.uniform3f(u.kugel, S.mx, S.my, S.g); gl.uniform2f(u.m, Math.round(x) + (b.b & 1) / 2, Math.round(y) + (b.h & 1) / 2); gl.uniform1f(u.r, lauf.r + 1); gl.uniform2f(u.g, b.b, b.h); gl.uniform2f(u.k, lauf.ab.haltung || 0, b.haltungen); gl.uniform2f(u.dr, Math.cos(w), Math.sin(w)); gl.uniform1f(u.al, lauf.a); gl.bindVertexArray(G.bv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
    gl.bindVertexArray(null) };

  K.hoere(root, 'pagehide', merke); K.hoere(document, 'visibilitychange', () => { if (document.hidden) merke() });
  return { malen, neu: () => { G = null }, funkel: () => an ? K.uhr : 0, beschriften: (g, b) => { belegt = b; alt = true }, aus: merke,
    schalte: v => { an = !!v; if (!an) { fort(); merke() } K.neu = true },                                                   // für den Knopf „Sky“ (HI4): wirkt sofort
    lage: () => ({ zeit: z, pause, lauf: lauf && { id: lauf.e.id, los: lauf.los, a: lauf.a, t: lauf.t, dauer: lauf.dauer, ha: lauf.ha, hb: lauf.hb, ort: ort(lauf, kl(lauf.t / lauf.dauer, 0, 1)), hinter: lauf.hinter }, komet: komet && { a: komet.a, t: komet.t, bahn: komet.bahn, schweif: komet.schweif, ort: ort(komet, komet.t / komet.dauer) }, schnuppen: schnuppen.length, mond: mond && { a: mond.a, r: mond.r, phase: mond.phase, biss: mond.biss, ort: mondOrt() }, S: { ...S }, kaesten: rechtecke().slice() }) } });

if (typeof module !== 'undefined' && module.exports) module.exports = H;
})(typeof self !== 'undefined' ? self : globalThis);
