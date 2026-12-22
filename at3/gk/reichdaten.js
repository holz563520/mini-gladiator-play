// WAS DIE DATEI TUT: Reichsdaten der Globuskarte (Phase GK), einzige Quelle für „wer gehört wem“ (Regel 12 im Fahrplan). Drei Teile in einer Datei:
//  Helferkern: GK.reichdaten.rechne(A, seed, texte, laden) → D, einmal je Welt: Zelltafel, Einheiten mit Herrscher und Hof, Orte mit Vorsteher, Nachbarn, Grenzposten, Bannerplätze, Farben.
//   Alles aus dem Spiel: herrschaften.js (Einheiten, Namen), einfluss.js (Rang je Einheit), reichsleute.js (Verzeichnis, Herrscher, Hof), herrscher.js (Vorsteher, Vorgeschichte), ortsnamen.js.
//  GK.reichdaten.sicht(D) → Nachschlagen ohne Bildschirm (auch in Node): zelltafel() · einheit(u) · reich(u) · ort(i) · marken(rang) · grenzen() · bei([x, y], rang) · finde(text) · aendern(zellen)
//  Hauptkern: k.reichdaten = dieselbe Sicht, dazu imBild(rang) → [[u, anteil]]. Er rechnet beim Laden nichts, er nimmt D nur entgegen. Einheiten zählen ab 0, in der Zelltafel ab 1 (0 = niemand).
// Rang: 0 Kaiserreiche, 1 Reiche, 2 mittlere Stufe, 3 unterste. Reiche ohne eine Stufe zeigen dort ihre nächste vorhandene. Notausschalter ?gk46=0 (Karte ohne Reiche und Leiste). Besitzer: GK46.
(root => {
'use strict';
const GK = root.GK, { GW, GH, N, mix } = GK, RAND = 3, ABSTAND = 10;       // Zellen, die ein Reich ins Wasser reicht (Küsten fransen sonst aus) · Zellen zwischen zwei Grenzposten
const ost = i => (i + 1) % GW ? i + 1 : i + 1 - GW, west = i => i % GW ? i - 1 : i - 1 + GW, nass = b => b < 2 || b === 11;      // Meer, Flachwasser, See
// 14 Grundfarben: kein Blau (sonst liest man Land als Meer). Reichen sie nicht, folgen dunklere und hellere Töne derselben Farben, damit nie zwei Nachbarn gleich sind
const F = [[142, 34, 112], [204, 44, 34], [44, 124, 52], [236, 150, 28], [104, 58, 160], [122, 74, 40], [214, 92, 134], [150, 172, 40], [236, 206, 84], [84, 30, 30], [206, 100, 44], [66, 62, 60], [232, 224, 204], [176, 132, 200]], TON = [1, .8, .62, 1.16], FZ = F.length * TON.length;

// Zelltafel: je Zelle Kaiser, Reich, mittlere, unterste Einheit (+ 1). Wasser trägt bis RAND Zellen weit den Herrn der nächsten Küste, Niemandsland bleibt leer. L = Zellen mit Herrn.
// saum = gefärbte Wasserzellen. Je Kartenzeile ein kurzer Aufruf (siehe Bannerplatz)
const sZ = new Uint32Array(N), sW = new Uint16Array(N);
function saumZeile(z, bio, i, n) { for (let x = 0; x < GW; x++, i++) { if (z[i] || !nass(bio[i])) continue; const v = z[x ? i - 1 : i + GW - 1] || z[x < GW - 1 ? i + 1 : i + 1 - GW] || (i >= GW ? z[i - GW] : 0) || (i < N - GW ? z[i + GW] : 0); if (v) { sZ[n] = i; sW[n++] = v } } return n }
function saumSetzen(z, k, n) { for (; k < n; k++) z[sZ[k]] = sW[k] }
function tafelZeile(Z, z, lo, hi, i, e) { for (; i < e; i++) { const u = z[i]; if (u) { Z[i * 2] = lo[u]; Z[i * 2 + 1] = hi[u] } } }
function tafel(D) { const z = D.zellen.slice(), [T0, T1, T2] = D.stufen, n = T0.length, lo = new Uint32Array(n + 1), hi = new Uint32Array(n + 1), Z4 = new Uint16Array(N * 4), Z = new Uint32Array(Z4.buffer); let n0 = 0, n1 = 0;
  for (let u = 0; u < n; u++) { lo[u + 1] = T0[u] + 1 | T1[u] + 1 << 16; hi[u + 1] = T2[u] + 1 | u + 1 << 16 }      // zwei Werte auf einmal (alle Geräte des Spiels legen das kleinere Byte zuerst ab)
  for (let r = 0; r < RAND; r++) { for (let y = 0; y < GH; y++) n1 = saumZeile(z, D.bio, y * GW, n1); for (; n0 < n1; n0 += 600) saumSetzen(z, n0, Math.min(n1, n0 + 600)); n0 = n1 }
  for (let y = 0; y < GH; y++) tafelZeile(Z, z, lo, hi, y * GW, y * GW + GW); D.tafel = Z4; return sZ.subarray(0, n1) }
// Dieselbe Regel für eine einzelne Zelle (aendern): Herr nach r Runden
const herrBei = (D, i, r) => D.zellen[i] || (!r || !nass(D.bio[i]) ? 0 : herrBei(D, i, r - 1) || herrBei(D, west(i), r - 1) || herrBei(D, ost(i), r - 1) || i >= GW && herrBei(D, i - GW, r - 1) || i < N - GW && herrBei(D, i + GW, r - 1) || 0);

// Bannerplatz: je Einheit die Zelle, die am weitesten von jeder Grenze liegt (gerade 1, schräg 1,4, über die Naht hinweg; in Zehnteln gerechnet). L = Zellen aufsteigend, T = Einheit je unterster Einheit.
// Der Abstand hängt nur von Zellen derselben Einheit ab, darum genügen beim Ändern die Zellen der betroffenen Einheiten. Gerechnet wird in einem Raster mit einem Rand ringsum (links und rechts die Zellen der anderen Seite)
// (GW + 2 breit). Durchlaufen werden nur die Zellen der Liste, je Kartenzeile ein kurzer Aufruf: So übersetzt der Browser die Schleifen schon nach wenigen Zeilen, der erste Lauf ist der einzige
const PW = GW + 2, bId = new Uint16Array(PW * (GH + 2)), bD = new Uint16Array(PW * (GH + 2)), bP = new Uint32Array(N), bY = new Uint32Array(GH + 1);
function zeileListe(id, P, zel, T, L, Y, y, n) { const Z = L.zeilen, r = PW + 1 + y * 2, a = (y + 1) * PW; Y[y] = n; for (let k = Z[y], e = Z[y + 1]; k < e; k++) { const i = L[k], t = T[zel[i] - 1]; if (t) { id[i + r] = t; P[n++] = i + r } } id[a] = id[a + GW]; id[a + GW + 1] = id[a + 1]; return n }
// Randzellen 5, der Rest wartet. Innenzellen haben nur Nachbarn derselben Einheit. fein: d stammt vom nächstfeineren Rang, wer dort innen lag, liegt es hier auch
function zeileRand(id, d, P, k, e, fein) { for (; k < e; k++) { const p = P[k], u = id[p]; d[p] = fein && d[p] > 5 || id[p - 1] === u && id[p + 1] === u && id[p - PW] === u && id[p + PW] === u && id[p - PW - 1] === u && id[p - PW + 1] === u && id[p + PW - 1] === u && id[p + PW + 1] === u ? 30000 : 5 } }
// eine Zeile weiten: s = 1 abwärts (von links, Zeile darüber), −1 aufwärts (von rechts, Zeile darunter); danach der Weg über die Naht
function zeileWeit(id, d, P, k, n, a, s) { const z = a + GW, o = -s * PW; for (; n > 0; n--, k += s) { const p = P[k]; let m = d[p]; if (m === 5) continue; const q = p + o; let v = d[p - s] + 10; if (v < m) m = v; v = d[q] + 10; if (v < m) m = v; v = d[q - 1] + 14; if (v < m) m = v; v = d[q + 1] + 14; if (v < m) m = v; d[p] = m }
  if (id[a + 1] && id[a] === id[a + 1]) { if (s > 0) nachziehen(id, d, z, a + 1, 1); else nachziehen(id, d, a + 1, z, -1) } d[a] = d[z]; d[z + 1] = d[a + 1] }
function zeileBest(id, d, P, best, k, e) { for (; k < e; k++) { const p = P[k], u = id[p]; if (d[p] > d[best[u]]) best[u] = p } }
// Wer über die Naht kürzer liegt, wird in seiner Zeile nachgezogen: von Zelle a zu b und weiter in Richtung s
function nachziehen(id, d, a, b, s) { const u = id[a]; let v = d[a] + 10; for (; id[b] === u && v < d[b]; b += s, v += 10) d[b] = v }
function banner(zel, L, T, fein) { const id = bId, d = bD, P = bP, Y = bY, best = new Uint32Array(T.length + 1); let n = 0; id.fill(0); d[0] = 0;      // T: Einheit + 1 je unterster Einheit, 0 = auslassen
  for (let y = 0; y < GH; y++) n = zeileListe(id, P, zel, T, L, Y, y, n); Y[GH] = n;
  for (let y = 0; y < GH; y++) { zeileRand(id, d, P, Y[y], Y[y + 1], fein); const a = (y + 1) * PW; d[a] = d[a + GW]; d[a + GW + 1] = d[a + 1] }
  for (let y = 0; y < GH; y++) if (Y[y] < Y[y + 1]) zeileWeit(id, d, P, Y[y], Y[y + 1] - Y[y], (y + 1) * PW, 1);
  for (let y = GH - 1; y >= 0; y--) if (Y[y] < Y[y + 1]) zeileWeit(id, d, P, Y[y + 1] - 1, Y[y + 1] - Y[y], (y + 1) * PW, -1);
  for (let y = 0; y < GH; y++) zeileBest(id, d, P, best, Y[y], Y[y + 1]);
  const M = []; best.forEach((p, u) => { if (p) M.push([u - 1, p % PW - 1, (p / PW | 0) - 1, d[p] / 10]) }); return M }
// Alle vier Ränge, unterste zuerst. Wer auf zwei Rängen dieselben Zellen hat (Einheit ohne Unterherren), wird nur einmal gerechnet
function alleBanner(D, L) { const M = [], T = D.stufen; for (let l = 3; l >= 0; l--) { const t = T[l], neu = new Uint8Array(t.length), nur = new Uint16Array(t.length); for (let x = 0; x < t.length; x++) if (l === 3 || T[l + 1][x] !== t[x]) neu[t[x]] = 1; for (let x = 0; x < t.length; x++) if (neu[t[x]]) nur[x] = t[x] + 1; M[l] = banner(D.zellen, L, nur, l < 3); if (l < 3) for (const m of M[l + 1]) if (t[m[0]] === m[0] && !neu[m[0]]) M[l].push(m) } return M.map(ordne) }
const ordne = M => M.sort((a, b) => b[3] - a[3] || a[0] - b[0]), besetztZeile = (zel, L, f, n, i, e) => { for (; i < e; i++) { const u = zel[i]; if (u) { L[n++] = i; f[u]++ } } return n }, besetzt = (zel, zahl) => { const L = new Uint32Array(N), zeilen = new Uint32Array(GH + 1), f = new Uint32Array(zahl + 1); let n = 0; for (let y = 0; y < GH; y++) { zeilen[y] = n; n = besetztZeile(zel, L, f, n, y * GW, y * GW + GW) } zeilen[GH] = n; return Object.assign(L.subarray(0, n), { zeilen, f }) };

// Reichsgrenzen: [Reich a < b, Länge in Zellkanten, Posten [x, y, …] genau auf der Kante, davon an einer Straße]. Straßen zuerst, dann mit Abstand aufgefüllt, je Paar mindestens einer
function grenzen(D, L) { const zel = D.zellen, R = D.stufen[1], paar = new Map(), kante = (i, j, x, y, weg) => { const a = R[zel[i] - 1], b = R[zel[j] - 1]; if (a === b) return; const k = Math.min(a, b) * 65536 + Math.max(a, b); let q = paar.get(k); if (!q) paar.set(k, q = [[], []]); q[weg ? 0 : 1].push(x, y) }, W = D.weg;
  const zelle = i => { const u = zel[i], x = i % GW, j = x < GW - 1 ? i + 1 : i + 1 - GW, o = i < GW ? 0 : zel[i - GW]; if (zel[j] && zel[j] !== u) kante(i, j, (x + 1) % GW, (i / GW | 0) + .5, W[i] & 1 || W[j] & 4); if (o && o !== u) kante(i, i - GW, x + .5, i / GW | 0, W[i] & 8 || W[i - GW] & 2) }; for (let k = 0; k < L.length; k++) zelle(L[k])
  return [...paar].sort((a, b) => a[0] - b[0]).map(([k, [S, Q]]) => { const P = [], nimm = L => { for (let q = 0; q < L.length; q += 2) { let frei = true; for (let p = 0; p < P.length && frei; p += 2) { let dx = Math.abs(P[p] - L[q]); const dy = P[p + 1] - L[q + 1]; if (dx > GW / 2) dx = GW - dx; frei = dx * dx + dy * dy >= ABSTAND * ABSTAND } if (frei) P.push(L[q], L[q + 1]) } }; nimm(S); const s = P.length / 2; nimm(Q); return [k / 65536 | 0, k % 65536, (S.length + Q.length) / 2, P, s] }) }

// Farben: nie wie ein Nachbar. Zählt für Reiche und für ganze Kaiserreiche (auch wenn sich nur die Vasallen berühren), dazu Vasall gegen Kaiser wegen der Streifen; über schmales Wasser hinweg nur, wenn es geht.
// Wer die wenigsten freien Farben hat, wählt zuerst, dann Kaiser, dann Größe; genommen wird die seltenste freie. alt = bisherige Nummern: es wechselt nur, wer nach einer Eroberung mit einem Nachbarn zusammenfiele
function faerben(D, saum, alt) { const E = D.einheiten, O = D.stufen[0], hart = new Map(), weich = new Map(), nr = alt || new Uint8Array(E.length), zahl = new Uint32Array(FZ), RE = []; E.forEach((e, u) => { if (!e.s) { RE.push(u); hart.set(u, new Set()); weich.set(u, new Set()) } });
  const paar = (M, a, b) => { if (a !== b) { M.get(a).add(b); M.get(b).add(a) } }; for (const [a, b] of D.grenzen) { paar(hart, a, b); paar(hart, O[a], O[b]) } for (const u of RE) paar(hart, u, O[u]);
  const Z = D.tafel, ufer = i => { const a = Z[i * 4 + 1]; for (const j of [ost(i), i + GW]) { const b = j < N ? Z[j * 4 + 1] : 0; if (b && a !== b) { paar(weich, a - 1, b - 1); paar(weich, Z[i * 4] - 1, Z[j * 4] - 1) } } }; for (let k = 0; k < saum.length; k += 3) ufer(saum[k]);      // jede dritte Uferzelle genügt, es ist nur eine Vorliebe
  const gross = (a, b) => (O[b] === b && E[b].kaiser) - (O[a] === a && E[a].kaiser) || E[b].f - E[a].f || a - b, offen = new Set(); if (alt) { for (const u of RE.sort(gross)) { if ([...hart.get(u)].some(v => !offen.has(v) && gross(v, u) < 0 && nr[v] === nr[u])) offen.add(u); else zahl[nr[u]]++ } } else RE.sort(gross).forEach(u => offen.add(u));
  // belegt: Farben der schon gefärbten Nachbarn, wird beim Färben nachgeführt
  const belegt = M => new Map([...offen].map(u => { const s = new Set(); for (const v of M.get(u)) if (!offen.has(v)) s.add(nr[v]); return [u, s] })), nie = belegt(hart), ungern = belegt(weich);
  const eine = () => { let u = -1, m = -1; for (const v of offen) if (nie.get(v).size > m) { m = nie.get(v).size; u = v } let b = -1, w = 1e9; const n = nie.get(u), g = ungern.get(u); for (let i = 0; i < FZ; i++) { if (n.has(i)) continue; const k = zahl[i] + (g.has(i) ? 100 : 0) + (i / F.length | 0) * 1000; if (k < w) { w = k; b = i } }
    nr[u] = b < 0 ? u % FZ : b; zahl[nr[u]]++; offen.delete(u); for (const v of hart.get(u)) nie.get(v)?.add(nr[u]); for (const v of weich.get(u)) ungern.get(v)?.add(nr[u]) }; while (offen.size) eine();
  // Unterherren in Tönen ihres Reichs
  const C = new Uint8Array(E.length * 4); E.forEach((e, u) => { const q = nr[D.stufen[1][u]], f = F[q % F.length], t = TON[q / F.length | 0] * (e.s ? .74 + (mix(u * 13) % 60) / 100 : 1); for (let k = 0; k < 3; k++) C[u * 4 + k] = Math.min(255, f[k] * t); C[u * 4 + 3] = 255 }); D.farbNr = nr; D.farben = C }

function rechne(A, seed, texte, laden) {
  if (laden && !root.AT3REICHSLEUTE) laden('../herrschaften.js', '../herrscher.js', '../reichsleute.js'); if (laden && !root.AT3EINFLUSS) laden('../einfluss.js'); const hs = A.hs; if (!hs || !hs.zahl[0]) return null;
  const G = root.AT3WG, ON = root.AT3ORTSNAMEN, HR = root.AT3HERRSCHAFT, P = root.AT3HERRSCHER, R = root.AT3REICHSLEUTE, O = root.AT3ORTE, EF = root.AT3EINFLUSS || require('../einfluss.js');
  const t = (k, w) => { const s = String(texte[k] ?? k); return s.includes('{') ? s.replace(/\{(\w+)\}/g, (_, a) => w && w[a] != null ? w[a] : '') : s }, n = hs.zahl[0], V = R.verzeichnis(A), stufen = [0, 1, 2, 3].map(s => EF.tafel(hs, s)), nO = A.kopf[0], orte = [], ortZelle = new Uint32Array(nO), E = [];
  // Name, Größe und Lage hat der Helferkern schon für die Karte gerechnet (gelaende.js), sonst hier dieselben Aufrufe
  const da = GK.gelaende?.W, fertig = da?.echt && da.seed === seed >>> 0 && da.orte?.length === nO ? da.orte : null;
  const ort = k => { const c = A.orte[k], i = ortZelle[k] = c & 0xffffff, u = hs.ort[k] - 1; if (fertig) { const o = fertig[k]; return [o[0], o[1], u, o[3], o[4], '', ''] } const p = G.ortPunkt(seed, A, i % GW, i / GW | 0); return [ON.name(seed, i, c >>> 24, A.vk), O.groesse(seed, A, k), u, p[0] / GK.ZF, p[1] / GK.ZF, '', ''] }; for (let k = 0; k < nO; k++) orte.push(ort(k));
  for (let u = 0; u < n; u++) { const e = HR.einheit(hs, A.vk, u); e.sitzName = orte[e.sitz]?.[0] || ''; E.push(e) }
  const amt = new Map(), titel = (h, e) => { const a = -1 - e.sys * 4 - e.stufe; let w = amt.get(a); if (w === undefined) amt.set(a, w = P.amt(h, t)); return w }; orte.forEach((o, k) => { const v = o[2] >= 0 ? P.vorsteher(seed, k, A.orte[k] >>> 24, E[o[2]]) : null; if (!v) return; const a = v.sys * 8 + v.art; let w = amt.get(a); if (w === undefined) amt.set(a, w = P.amt(v, t)); o[5] = w; o[6] = P.name(v) });
  const zellen = hs.zel.slice(), bio = A.bio.slice(), L = besetzt(zellen, n); const flaeche = new Uint32Array(n); const hoch = u => { for (let v = u; v >= 0; v = E[v].ober) flaeche[v] += L.f[u + 1] }; for (let u = 0; u < n; u++) hoch(u);
  const person = (p, titel) => ({ titel, name: P.name(p), alter: p.alter, zug: p.zug, laster: p.laster, arena: p.arena, gold: p.gold, p }), W = (p, m) => Array.from({ length: m }, (_, i) => t(p + i));
  const einheiten = E.map((e, u) => { const h = R.herr(seed, e), K = Array.from(R.kinder(V, u)); return { n: HR.name(e, t), o: e.ober, s: e.stufe, sys: e.sys, k: e.kultur, v: e.vasall ? 1 : 0, f: flaeche[u], a: V.ast[u], sitz: e.sitz, h: person(h, titel(h, e)), hof: e.stufe ? [] : R.hof(seed, e).map(p => person(p, p.hof)), chr: e.stufe ? '' : P.chronik(seed, HR.kette(hs, u).map(v => E[v]), t, HR.name), kinder: K, orte: Array.from(R.orte(V, u)), kaiser: !e.stufe && K.some(c => !E[c].stufe) ? 1 : 0 } });
  const D = { zellen, bio, weg: A.weg.slice(), stufen, einheiten, orte, ortZelle, zug: W('person.zug.', 16), laster: W('person.laster.', 12), arena: [0, 1, 2, 3, 4, 5].map(i => i ? t('person.arenaSatz.' + i) : '') };
  const saum = tafel(D); D.marken = alleBanner(D, L); D.grenzen = grenzen(D, L); faerben(D, saum); return D }

// Nachschlagen. wappen(u): Wappenbild (nur im Hauptkern)
function sicht(D, wappen = () => null) {
  const E = D.einheiten, O = D.orte, T = D.stufen, fertig = new Map(); let ortNr = null, nachbar, platz;
  const verzeichnen = () => { fertig.clear(); nachbar = new Map(); for (const [a, b, n] of D.grenzen) for (const [u, v] of [[a, b], [b, a]]) { if (!nachbar.has(u)) nachbar.set(u, []); nachbar.get(u).push([v, n]) } for (const L of nachbar.values()) L.sort((a, b) => b[1] - a[1] || a[0] - b[0]); platz = D.marken.map(M => new Map(M.map(m => [m[0], m]))) }; verzeichnen();
  const spalte = u => E[u].s ? E[u].s + 1 : E[u].kaiser ? 0 : 1, bei = (w, l) => { if (!w || w[1] < 0 || w[1] >= GH) return -1; const i = (w[1] | 0) * GW + (Math.floor(w[0]) % GW + GW) % GW; return D.zellen[i] ? D.tafel[i * 4 + l] - 1 : -1 };
  const einheit = u => { const e = E[u]; if (!e) return null; let q = fertig.get(u); if (!q) fertig.set(u, q = { u, name: e.n, herr: e.h, ober: e.o, kinder: e.kinder, orte: e.orte, hof: e.hof, nachbarn: nachbar.get(u) || [], sitz: O[e.sitz], banner: platz[spalte(u)].get(u) || null, farbe: Array.from(D.farben.subarray(u * 4, u * 4 + 3)), wappen: () => wappen(u), stufe: e.s, system: e.sys, kultur: e.k, vasall: !!e.v, flaeche: e.f, zahlOrte: e.a, chronik: e.chr, spalte: spalte(u) }); return q };
  return { da: () => true, zelltafel: () => D.tafel, farben: () => D.farben, zahl: () => E.length, einheit, reich: u => einheit(T[1][u]), ort: i => O[i], marken: l => D.marken[l], grenzen: () => D.grenzen, worte: () => D, bei,
    ortNr: o => { if (!ortNr) ortNr = new Map(O.map((q, i) => [q[0] + '|' + q[3], i])); return ortNr.get(o[0] + '|' + o[3]) ?? -1 },
    // Treffer mit passendem Anfang zuerst, dann hohe Ränge, dann große Orte
    finde(text, hoechst = 16) { const q = text.trim(), A = []; if (!q) return A; const R = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), wo = s => s.search(R); E.forEach((e, u) => { const p = wo(e.n); if (p >= 0 || wo(e.h.name) >= 0) A.push([e.s * 10 - (p ? 0 : 5), { einheit: u }]) }); O.forEach((o, i) => { if (o[2] < 0) return; const p = wo(o[0]); if (p >= 0) A.push([15 - o[1] - (p ? 0 : 5), { ort: i }]) }); return A.sort((a, b) => a[0] - b[0]).slice(0, hoechst).map(a => a[1]) },
    // zellen: [[Zelle, neue unterste Einheit + 1 (0 = niemand)], …]. Rechnet nur die geänderten Zellen, die Küste daneben, die Banner der betroffenen Einheiten und die Grenzen neu. Orte wechseln mit ihrer Zelle den Herrn, der Vorsteher bleibt
    aendern(zellen) { const neu = new Map(), um = new Set(), hoch = (u, feld, d) => { for (let v = u - 1; v >= 0; v = E[v].o) E[v][feld] += d };
      for (const [i, u] of zellen) { const a = D.zellen[i]; if (a === u || nass(D.bio[i]) || u > E.length) continue; if (a) um.add(a - 1); if (u) um.add(u - 1); hoch(a, 'f', -1); hoch(u, 'f', 1); D.zellen[i] = u; neu.set(i, u) } if (!neu.size) return false;
      D.ortZelle.forEach((c, k) => { if (!neu.has(c)) return; const a = O[k][2] + 1, u = neu.get(c); if (a === u) return; hoch(a, 'a', -1); hoch(u, 'a', 1); if (a) E[a - 1].orte.splice(E[a - 1].orte.indexOf(k), 1); if (u) { E[u - 1].orte.push(k); E[u - 1].orte.sort((p, q) => p - q) } O[k][2] = u - 1 });
      const nah = new Set(); for (const i of neu.keys()) { const y = i / GW | 0; for (let dy = -RAND; dy <= RAND; dy++) if (y + dy >= 0 && y + dy < GH) for (let dx = Math.abs(dy) - RAND; dx <= RAND - Math.abs(dy); dx++) nah.add((y + dy) * GW + (i % GW + dx + GW) % GW) } for (const i of nah) { const u = herrBei(D, i, RAND) - 1; for (let l = 0; l < 4; l++) D.tafel[i * 4 + l] = u < 0 ? 0 : T[l][u] + 1 }
      const L = besetzt(D.zellen, E.length); T.forEach((t, l) => { const B = new Set([...um].map(u => t[u])); D.marken[l] = ordne(D.marken[l].filter(m => !B.has(m[0])).concat(banner(D.zellen, L, Uint16Array.from(t, u => B.has(u) ? u + 1 : 0)))) }); D.grenzen = grenzen(D, L); faerben(D, [], D.farbNr); verzeichnen(); return true } } }
GK.reichdaten = { rechne, sicht };

if (GK.teil && root.document) GK.teil('reichdaten', K => {
  let S = null, bestellt = false; if (!GK.schalter(46)) K.o.ohneReiche = true;
  const melden = () => { K.rufe('reiche'); K.neu = true };
  K.kerne.auf('reiche', d => { if (!d.daten) return; const t = performance.now(); S = sicht(d.daten, u => K.wappen.von(u)); K.mess.reiche = performance.now() - t; melden() });
  const T = { da: () => !!S, holen: () => { if (bestellt || !K.erde || K.o.ohneReiche) return; bestellt = true; K.kerne.alle[0].postMessage({ art: 'reiche' }) }, bei: (w, l) => S ? S.bei(w, l) : -1, finde: (q, n) => S ? S.finde(q, n) : [], grenzen: () => S ? S.grenzen() : [], marken: l => S ? S.marken(l) : [], zahl: () => S ? S.zahl() : 0, aendern: z => { if (S && S.aendern(z)) melden() },
    // Anteil am Land im freien Teil des Bildes, größter zuerst (22 × 34 Stichproben); proben.get(u) = gesehene Stellen für den Ersatzplatz des Banners
    imBild(l) { const m = new Map(), P = new Map(), [rb, ru] = K.leiste?.rand?.() || [0, 0], B = K.B - rb, H = K.H - ru; let n = 0; if (S) for (let j = 0; j < 22; j++) for (let i = 0; i < 34; i++) { const w = K.lage.zuZ((i + .5) / 34 * B, (j + .5) / 22 * H), u = S.bei(w, l); if (u < 0) continue; n++; m.set(u, (m.get(u) || 0) + 1); if (i > 2 && i < 31 && j > 3 && j < 19) (P.get(u) || P.set(u, []).get(u)).push(w) }
      const L = [...m].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([u, q]) => [u, q / n]); L.proben = P; return L } };
  for (const f of ['zelltafel', 'farben', 'einheit', 'reich', 'ort', 'ortNr', 'worte']) T[f] = (...a) => S ? S[f](...a) : f === 'ortNr' ? -1 : null; return T });
})(typeof self !== 'undefined' ? self : globalThis);
