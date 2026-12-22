// WAS DIE DATEI TUT: Drucken und Merken von „Stadt als ein Bild“ (Phase SD, Schritt SD4): aus einem Ort der Welt wird ein Auftrag für plan.js, daraus einmal ein Bild; es liegt danach
// als PNG (über 500 KB noch enger gepackt) samt kleiner Karte (Bildpunkt → Gebäude) auf dem Gerät (IndexedDB, feste Obergrenze, das am längsten Unbenutzte fliegt raus). Zwei Rollen, eine Datei:
// 1. Im Ortskern (ortskern.js, Nachricht „stadtbild“) nur mit grund.js: Schlüssel, Speicher, Warteschlange (druckerei). Gemerkte Städte kommen von hier, sofort.
// 2. Als eigener Druckkern (new Worker('stadt/speicher.js')): lädt alle Dateien der Stadt und malt neue Städte, eine nach der anderen. So hält das Malen weder Ortspläne noch
//    Wegsuche auf. Startet erst bei der ersten neuen Stadt, endet nach RUHE ohne Arbeit. Gibt es ihn nicht, malt der Ortskern selbst, mit Pausen zwischen den Teilen (Regel 13).
// Antworten: beginn (Grundfarbe, sofort) · plan (Ersatzplan) · bild (quelle gespeichert, neu oder alt = voriger Stand des Orts, bis der neue fertig ist) · abgelegt · fehler.
// SD5b: Mit rand läuft das Bild am Ortsrand weich aus (Randmaske aus plan.js naehe, ein Wert je 8 × 8 Bildpunkte), damit es ohne Kante in der Weltkarte liegt; ax, ay = Bildpunkt des
// Ortspunkts. Gefragt wird der Speicher ohne die Wassermaske (sie folgt aus Welt und Ort, kostet aber Zeit): Ändert sich weltgen.js, FASSUNG erhöhen.
// Kein Spielzufall, nichts im Spielstand. Notausschalter ?sd=0 (im Ortskern).
if (typeof importScripts === 'function' && !self.AT3STADT) { const Q = self.location.search; self.AT3STADT_DRUCKKERN = true; importScripts('grund.js' + Q); importScripts(...self.AT3STADT.DATEIEN.filter(d => d !== 'speicher.js').map(d => d + Q)) }
(function (ST) {
'use strict';
// FASSUNG erhöhen, sobald sich nach dem Einbau (SD5b) am Aussehen etwas ändert, sonst zeigt das Gerät alte Bilder; alte Fassungen werden beim nächsten Ablegen gelöscht.
// FORMAT = Aufbau der abgelegten Daten. GRENZE = Obergrenze des Speichers in Byte, RUHE = Druckkern endet nach so vielen ms ohne Arbeit (Vorschläge, Regel 11)
const FASSUNG = 2, FORMAT = 3, VORSATZ = FORMAT + '.' + FASSUNG + '|', RUHE = 30000, { T, RGBA, HEX } = ST; ST.GRENZE = 24e6;

/* ---------- Auftrag ---------- */
// e = Ort (k, seed, zelle, g, stufen, leit [[id, n]], biom, boden, stil, fluss, kueste, huegel), x = Wünsche (boden, stil, wuchs in Zehnteln, felder, punkte)
// spiel = { liste: AT3_STADTLISTE, daten: AT3_STADTLISTE.daten(gebaeude.json), seed: Weltseed }
function auftrag(e, x = {}, spiel) { const f = 1 + (x.wuchs || 0) * .1, stufen = e.stufen.map(n => Math.round(n * f)), einw = stufen.reduce((a, b) => a + b, 0), liste = spiel.liste.ausBilanz({ roh: { zelle: e.zelle, g: e.g }, einwohner: einw, stufen, leit: e.leit.map(l => ({ id: l[0], n: Math.max(1, Math.round(l[1] * f)) })) }, e.biom, spiel.seed, spiel.daten);
  return { k: e.k, seed: e.seed, g: e.g, einw, boden: x.boden || e.boden, stil: x.stil || e.stil, fluss: e.fluss, kueste: e.kueste, huegel: e.huegel, liste, basis: x.wuchs ? auftrag(e, { ...x, wuchs: 0 }, spiel).liste : undefined, felder: x.felder, punkte: x.punkte } }
// Dasselbe aus dem Spiel: w = ortsbild.js wahl() zum heutigen Stand, w0 = Grundstand (nur wenn er abweicht: alte Häuser bleiben dann stehen). Größe g immer vom Grundstand, sonst
// änderten sich Mauer und Umriss beim Wachsen
function auftragAus(k, boden, w, w0) { const u = (w0 || w).opt; return { k, seed: u.seed, g: (w0 || w).roh.g, einw: w.bilanz.einwohner, boden, stil: w.stilKultur || 'fieldstone', fluss: u.fluss || null, kueste: u.kueste || null, huegel: !!u.huegel, liste: w.opt.liste, basis: w0 ? u.liste : undefined } }
// Plan; passt ein stark gewachsener Ort nicht mehr um die alten Häuser herum, wird er ganz neu geplant (frisch), nie fällt ein Haus weg
function planFuer(o) { const P = ST.plan(o); if (!o.basis || !P.offen) return P; const N = ST.plan({ ...o, basis: undefined }); N.frisch = true; return N }
// Schlüssel = Fassung | Welt | Ort | Prüfzahl über alles, was das Bild ändert (auch die Gebäudeliste: andere Spielregeln, anderes Bild)
const streu = t => { let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2654435761); b ^= b >>> 15 } return (a >>> 0).toString(36) + (b >>> 0).toString(36) };
// Wassermaske und Weltwege (auftrag.welt, setzt SD5b) als Prüfzahl
const felder = a => { let h = 0x811c9dc5; if (a) for (let i = 0; i < a.length; i++) h = Math.imul(h ^ a[i], 16777619); return h >>> 0 };
const reihe = l => l ? l.gebaeude.map(e => [e.id, e.n, e.w, e.h, e.lage]) : 0;
const schluessel = (o, seed) => VORSATZ + seed + '|' + o.k + '|' + streu(JSON.stringify([o.seed, o.g, o.boden, o.stil, o.fluss || 0, o.kueste || 0, !!o.huegel, o.felder || 0, o.punkte || 0, o.TW || 0, reihe(o.liste), reihe(o.basis), o.welt ? [o.welt.N, felder(o.welt.m), felder(o.welt.w)] : 0])), ortTeil = k => k.slice(0, k.lastIndexOf('|') + 1);

/* ---------- Packen: jeder Bildpunkt nach seinen Nachbarn (links, oben, oben rechts, zwei links), dann rANS mit festen Tafeln je Nachbarschaft ---------- */
// Nur für Bilder, die als PNG über PNGBIS kämen (große Hauptstädte): rund 30 % kleiner als PNG, dafür dauert das Öffnen länger. Das Bild liegt in vier Bändern übereinander, jedes mit eigenem Zahlenstrom: Beim Öffnen laufen alle vier in einer Schleife,
// das nutzt den Prozessor besser aus. Aufbau: Länge der Tafeln und der vier Ströme (je 4 Byte), Tafeln (deflate), Ströme in 16 Bit. Nur Nachbarschaften, die oft genug vorkommen
// (schwelle), bekommen eigene Tafeln: mehr davon spart kaum Platz, passt aber nicht mehr in den Zwischenspeicher des Prozessors und öffnet doppelt so langsam (gemessen)
// EINS = Feinheit der Häufigkeiten; 256 statt 1024 macht das Bild 3 % größer, das Öffnen ein Viertel schneller
const PNGBIS = 500 * 1024, EINS = 256, BAND = 4, schwelle = n => Math.max(150, Math.min(2000, n / 1500 | 0));
// Tafel Nachbarschaft → Gruppe: AN[links | oben << 6] = Anfang in GR, MA = Maske (4095, wenn auch oben rechts und zwei links zählen, sonst 0)
const nachbarn = (px, W, H, f) => { const h = Math.ceil(H / BAND); for (let y = 0, i = 0; y < H; y++) { const o = y % h > 0; for (let x = 0; x < W; x++, i++) f(i, (x ? px[i - 1] : 0) | (o ? px[i - W] : 0) << 6, (o && x < W - 1 ? px[i - W + 1] : 0) << 6 | (x > 1 ? px[i - 2] : 0)) } };
const zahlen = () => { const a = []; return { a, z: n => { while (n > 127) { a.push(n & 127 | 128); n >>>= 7 } a.push(n) } } }, lese = d => { let p = 0; return () => { let n = 0, s = 0, c; do { if (p >= d.length) throw Error('Tafel zu kurz'); c = d[p++]; n |= (c & 127) << s; s += 7 } while (c & 128); return n } };
async function packe({ px, W, H }) { const n = W * H, MIN = schwelle(n), haeufig = new Uint32Array(4096); nachbarn(px, W, H, (i, a) => haeufig[a]++);
  const seite = new Int32Array(4096).fill(-1); let ns = 0; for (let a = 0; a < 4096; a++) if (haeufig[a] >= MIN) seite[a] = ns++; const fein = new Uint32Array(ns * 4096); nachbarn(px, W, H, (i, a, b) => { const s = seite[a]; if (s >= 0) fein[s << 12 | b]++ });
  // Gruppen: grob (links, oben), mittel (dazu oben rechts), fein (dazu zwei links), jeweils nur, wenn oft genug
  const AN = new Int32Array(4096), MA = new Int32Array(4096), GR = new Uint16Array(4096 + ns * 4096), T1 = zahlen(); let K = 0, zuletzt = 0, wahlen = 0; for (let a = 0; a < 4096; a++) if (haeufig[a]) wahlen++; T1.z(wahlen);
  for (let a = 0; a < 4096; a++) { if (!haeufig[a]) continue; T1.z(a - zuletzt); zuletzt = a; const s = seite[a], grob = K++; if (s < 0) { AN[a] = a; GR[a] = grob; T1.z(0); continue }
    const an = AN[a] = 4096 + (s << 12); MA[a] = 4095; GR.fill(grob, an, an + 4096); T1.z(1); const mi = [], fe = [];
    for (let c = 0; c < 64; c++) { let rest = 0; for (let d = 0; d < 64; d++) { const h = fein[s << 12 | c << 6 | d]; if (h >= MIN) fe.push(c << 6 | d); else rest += h } if (rest >= MIN) mi.push(c) }
    let v = 0; T1.z(mi.length); for (const c of mi) { T1.z(c - v); v = c; GR.fill(K++, an + (c << 6), an + (c << 6) + 64) } v = 0; T1.z(fe.length); for (const c of fe) { T1.z(c - v); v = c; GR[an + c] = K++ } }
  const zahl = new Uint32Array(K * 64), gruppe = new Uint16Array(n); nachbarn(px, W, H, (i, a, b) => { const g = GR[AN[a] + (b & MA[a])]; gruppe[i] = g; zahl[g << 6 | px[i]]++ });
  // Häufigkeiten je Gruppe auf EINS gebracht, jede vorkommende Farbe mindestens 1
  const FR = new Uint16Array(K * 64), CU = new Uint16Array(K * 64); for (let g = 0; g < K; g++) { let t = 0, m = 0, su = 0; const q = g << 6; for (let c = 0; c < 64; c++) { t += zahl[q | c]; if (zahl[q | c] > zahl[q | m]) m = c } for (let c = 0; c < 64; c++) if (zahl[q | c]) su += FR[q | c] = Math.max(1, Math.round(zahl[q | c] * EINS / t)); if (t) { let d = EINS - su; while (d < 0) { let k = 0; for (let c = 1; c < 64; c++) if (FR[q | c] > FR[q | k]) k = c; const w = Math.min(-d, Math.ceil(FR[q | k] / 8)); FR[q | k] -= w; d += w } FR[q | m] += d }
    let arten = 0, v = 0; for (let c = 0; c < 64; c++) if (FR[q | c]) arten++; T1.z(arten); su = 0; for (let c = 0; c < 64; c++) { CU[q | c] = su; if (FR[q | c]) { T1.z(c - v); T1.z(FR[q | c] - 1); v = c; su += FR[q | c] } } }
  const h = Math.ceil(H / BAND) * W, teile = [await presse(Uint8Array.from(T1.a))]; for (let b = 0; b < BAND; b++) { const von = Math.min(n, b * h), bis = Math.min(n, von + h), aus = new Uint16Array(bis - von + 2); let p = aus.length, z = 32768;
    for (let i = bis - 1; i >= von; i--) { const q = gruppe[i] << 6 | px[i], f = FR[q]; if (z >= f * (2147483648 / EINS)) { aus[--p] = z & 65535; z >>>= 16 } z = (z / f | 0) * EINS + z % f + CU[q] } aus[--p] = z & 65535; aus[--p] = z >>> 16; teile.push(new Uint8Array(aus.buffer, p * 2)) }
  const d = new Uint8Array(4 * teile.length + teile.reduce((a, t) => a + t.length, 0)), v = new DataView(d.buffer); let p = 4 * teile.length; teile.forEach((t, i) => { v.setUint32(4 * i, t.length); d.set(t, p); p += t.length }); return d }
// Zurück in fertige Farben (Uint32, wie rgba). null, wenn die Daten nicht stimmen
async function entpacke(d, W, H) { try { const v = new DataView(d.buffer, d.byteOffset, d.length), st = []; let ab = 4 + 4 * BAND; const lt = v.getUint32(0), l = lese(await entpresse(d.subarray(ab, ab += lt))); for (let b = 1; b <= BAND; b++) { const n = v.getUint32(4 * b); if (ab + n > d.length) return null; st.push(new Uint16Array(d.slice(ab, ab += n).buffer)) }
    const AN = new Int32Array(4096), MA = new Int32Array(4096), wahlen = l(), teile = []; let K = 0, a = 0, ns = 0; const grob = new Uint16Array(4096);
    for (let w = 0; w < wahlen; w++) { a += l(); const g = K++; if (!l()) { AN[a] = a; grob[a] = g; continue } const s = new Uint16Array(4096).fill(g); AN[a] = 4096 + (ns++ << 12); MA[a] = 4095; teile.push(s); let v = 0; for (let m = l(); m > 0; m--) { v += l(); s.fill(K++, v << 6, v + 1 << 6) } v = 0; for (let m = l(); m > 0; m--) { v += l(); s[v] = K++ } }
    const GR = new Uint16Array(4096 + ns * 4096); GR.set(grob); teile.forEach((s, i) => GR.set(s, 4096 + i * 4096));
    const TA = new Uint8Array(K * EINS), FC = new Uint32Array(K * 64); for (let g = 0; g < K; g++) { let c = 0, su = 0; for (let m = l(); m > 0; m--) { c += l(); const f = l() + 1; FC[g << 6 | c] = su << 16 | f; TA.fill(c, g * EINS + su, g * EINS + su + f); su += f } }
    const px = new Uint32Array(W * H); return baender(px, W, H, st, AN, MA, GR, TA, FC, RGBA) ? px : null } catch (e) { return null } }
// Die eine heiße Schleife, vier Bänder nebeneinander. Je Punkt: Nachbarschaft → Gruppe g, Zustand z → Farbe c, Zustand weiter, wenn nötig 16 Bit nachladen
function baender(px, W, H, [A, B, C, D], AN, MA, GR, TA, FC, FA) { const h = Math.ceil(H / BAND), S = h * W, oa = new Uint8Array(W + 1), ob = new Uint8Array(W + 1), oc = new Uint8Array(W + 1), od = new Uint8Array(W + 1); let za = A[0] << 16 | A[1], zb = B[0] << 16 | B[1], zc = C[0] << 16 | C[1], zd = D[0] << 16 | D[1], pa = 2, pb = 2, pc = 2, pd = 2;
  for (let y = 0; y < h; y++) { const mb = y + h < H, mc = y + 2 * h < H, md = y + 3 * h < H; let la = 0, ka = 0, lb = 0, kb = 0, lc = 0, kc = 0, ld = 0, kd = 0; for (let x = 0, i = y * W; x < W; x++, i++) {
    let a = la | oa[x] << 6, g = GR[AN[a] + ((oa[x + 1] << 6 | ka) & MA[a])], r = za & 255, c = TA[g << 8 | r], f = FC[g << 6 | c]; za = Math.imul(f & 65535, za >>> 8) + r - (f >>> 16); if (za < 32768) za = za << 16 | A[pa++]; px[i] = FA[c]; oa[x] = c; ka = la; la = c;
    if (mb) { a = lb | ob[x] << 6; g = GR[AN[a] + ((ob[x + 1] << 6 | kb) & MA[a])]; r = zb & 255; c = TA[g << 8 | r]; f = FC[g << 6 | c]; zb = Math.imul(f & 65535, zb >>> 8) + r - (f >>> 16); if (zb < 32768) zb = zb << 16 | B[pb++]; px[i + S] = FA[c]; ob[x] = c; kb = lb; lb = c }
    if (mc) { a = lc | oc[x] << 6; g = GR[AN[a] + ((oc[x + 1] << 6 | kc) & MA[a])]; r = zc & 255; c = TA[g << 8 | r]; f = FC[g << 6 | c]; zc = Math.imul(f & 65535, zc >>> 8) + r - (f >>> 16); if (zc < 32768) zc = zc << 16 | C[pc++]; px[i + 2 * S] = FA[c]; oc[x] = c; kc = lc; lc = c }
    if (md) { a = ld | od[x] << 6; g = GR[AN[a] + ((od[x + 1] << 6 | kd) & MA[a])]; r = zd & 255; c = TA[g << 8 | r]; f = FC[g << 6 | c]; zd = Math.imul(f & 65535, zd >>> 8) + r - (f >>> 16); if (zd < 32768) zd = zd << 16 | D[pd++]; px[i + 3 * S] = FA[c]; od[x] = c; kd = ld; ld = c } } }
  return za === 32768 && zb === 32768 && zc === 32768 && zd === 32768 && pa === A.length && pb === B.length && pc === C.length && pd === D.length }

/* ---------- Bild als PNG mit Farbtabelle (Ablage bis PNGBIS), Karte verkleinert auf die Hälfte ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0 } return t })(), crc = a => { let c = 0xffffffff; for (let i = 0; i < a.length; i++) c = CRC[(c ^ a[i]) & 255] ^ c >>> 8; return (c ^ 0xffffffff) >>> 0 };
async function presse(d, art = 'deflate') { const s = new Blob([d]).stream().pipeThrough(new CompressionStream(art)); return new Uint8Array(await new Response(s).arrayBuffer()) }
async function entpresse(d, art = 'deflate') { const s = new Blob([d]).stream().pipeThrough(new DecompressionStream(art)); return new Uint8Array(await new Response(s).arrayBuffer()) }
async function png(b) { const { px, W, H } = b, z = new Uint8Array((W + 1) * H); for (let y = 0; y < H; y++) z.set(px.subarray(y * W, y * W + W), y * (W + 1) + 1); const idat = await presse(z), teile = [Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10)], teil = (n, d) => { const a = new Uint8Array(12 + d.length), v = new DataView(a.buffer); v.setUint32(0, d.length); for (let i = 0; i < 4; i++) a[4 + i] = n.charCodeAt(i); a.set(d, 8); v.setUint32(8 + d.length, crc(a.subarray(4, 8 + d.length))); teile.push(a) }; const h = new Uint8Array(13), v = new DataView(h.buffer); v.setUint32(0, W); v.setUint32(4, H); h[8] = 8; h[9] = 3; teil('IHDR', h); const p = new Uint8Array(192); HEX.forEach((x, i) => { const n = parseInt(x, 16); p[i * 3] = n >> 16; p[i * 3 + 1] = n >> 8 & 255; p[i * 3 + 2] = n & 255 }); teil('PLTE', p); teil('IDAT', idat); teil('IEND', new Uint8Array(0)); return new Blob(teile, { type: 'image/png' }) }
function karte(b) { const w = b.W >> 1, h = b.H >> 1, k = new Uint16Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = 2 * y * b.W + 2 * x; k[y * w + x] = b.id[q] || b.id[q + 1] || b.id[q + b.W] || b.id[q + b.W + 1] } return { w, h, k } }
const rgba = (b, ziel) => { for (let i = 0; i < b.px.length; i++) ziel[i] = RGBA[b.px[i]]; return ziel };

/* ---------- Speicher auf dem Gerät ---------- */
let DB = null; const db = () => DB || (DB = new Promise((ja, nein) => { const r = indexedDB.open('at3-stadt', 1); r.onupgradeneeded = () => { r.result.createObjectStore('bild'); r.result.createObjectStore('liste') }; r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error) })), warte = r => new Promise((ja, nein) => { r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error) });
const fertig = t => new Promise((ja, nein) => { t.oncomplete = ja; t.onerror = t.onabort = () => nein(t.error) });
async function hole(k) { try { return await warte((await db()).transaction('bild').objectStore('bild').get(k)) || null } catch (e) { return null } }
// Voriger Stand desselben Orts (gewachsen oder geschrumpft): der jüngste, der nicht k selbst ist
async function voriger(k) { try { const s = (await db()).transaction('liste').objectStore('liste'), o = ortTeil(k), b = IDBKeyRange.bound(o, o + '\uffff'), [ks, vs] = await Promise.all([warte(s.getAllKeys(b)), warte(s.getAll(b))]); let r = null, z = -1; ks.forEach((n, i) => { if (n !== k && vs[i].zeit > z) { z = vs[i].zeit; r = n } }); return r && await hole(r) } catch (e) { return null } }
async function benutzt(k) { try { const s = (await db()).transaction('liste', 'readwrite').objectStore('liste'), a = await warte(s.get(k)); if (a) s.put({ ...a, zeit: Date.now() }, k) } catch (e) {} }
async function vergiss(k) { try { const t = (await db()).transaction(['bild', 'liste'], 'readwrite'); t.objectStore('bild').delete(k); t.objectStore('liste').delete(k); await fertig(t) } catch (e) {} }
// Ablegen in einem Zug: weg mit alten Fassungen und dem vorigen Stand des Orts, dann das am längsten Unbenutzte, bis es unter die Grenze passt. Gibt die Summe zurück, 0 = ging nicht
async function lege(k, v) { try { const g = v.bild.length + v.karte.length; if (g > ST.GRENZE) return 0; const t = (await db()).transaction(['bild', 'liste'], 'readwrite'), B = t.objectStore('bild'), L = t.objectStore('liste'), ende = fertig(t), weg = n => { B.delete(n); L.delete(n) }, [ks, vs] = await Promise.all([warte(L.getAllKeys()), warte(L.getAll())]), o = ortTeil(k), l = []; let sum = g;
    ks.forEach((n, i) => { if (n === k) return; if (!n.startsWith(VORSATZ) || n.startsWith(o)) return weg(n); l.push({ n, ...vs[i] }); sum += vs[i].groesse }); l.sort((a, b) => a.zeit - b.zeit); while (sum > ST.GRENZE) { const e = l.shift(); sum -= e.groesse; weg(e.n) } B.put(v, k); L.put({ zeit: Date.now(), groesse: g }, k); await ende; return sum } catch (e) { return 0 } }
async function leeren() { try { const t = (await db()).transaction(['bild', 'liste'], 'readwrite'); t.objectStore('bild').clear(); t.objectStore('liste').clear(); await fertig(t) } catch (e) {} }

/* ---------- Ersatzplan: sofort da, ein Viertel so groß ---------- */
const GRUND = { mediterranean: 45, grassland: 17, broadleaf: 16, desert: 25, mountain: 44, savanna: 61, conifer: 15, swamp: 59, rainforest: 15, mangrove: 60, tundra: 60, snow: 6 };
const DACH = { marble: 36, pagoda: 41, mudbrick: 47, 'step-pyramid': 26, 'style-10': 48, 'style-12': 5, tents: 47, stilts: 45, 'style-09': 10, 'style-11': 25, palisade: 29, fieldstone: 46 };
// Randmaske: 255 = Bild, 0 = Welt. Nah an Gebautem voll, dann in rund drei Feldern weich und unregelmäßig aus; am Bildrand immer 0
function randmaske(P) { const w = Math.ceil(P.W / 8), h = Math.ceil(P.Hb / 8), a = new Uint8Array(w * h), A = P.TW / 2, N = P.N, D = ST.naehe(P); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = Math.min(P.W, x * 8 + 4), Y = Math.min(P.Hb, y * 8 + 4), u = (X - P.ox) / A, v = (Y - P.oy) / A * 2, i = (u + v) / 2, j = (v - u) / 2, k = Math.floor(j) * N + Math.floor(i); if (i < 0 || j < 0 || i >= N || j >= N) continue;
    const d = D[k] / (P.F[k] === T.WASSER ? 6 : 3), r = Math.min(X, P.W - X, 2 * Y, 2 * (P.Hb - Y)) / P.TW - .3; a[y * w + x] = Math.max(0, Math.min(255, Math.min((5.4 + (ST.n2(X >> 2, Y >> 1) - .5) * 5 - d) / 2.2, r / .9) * 255)) } return { w, h, a } }
// Bild (ImageBitmap) mit der Randmaske auslaufen lassen; ohne OffscreenCanvas bleibt es eckig (weich = false)
function auslaufen(bild, m) { if (!m || typeof OffscreenCanvas === 'undefined') return null; const k = new OffscreenCanvas(m.w, m.h), z = k.getContext('2d'), c = new OffscreenCanvas(bild.width, bild.height), g = c.getContext('2d'); if (!z || !g) return null; const d = z.createImageData(m.w, m.h); for (let i = 0; i < m.a.length; i++) d.data[i * 4 + 3] = m.a[i]; z.putImageData(d, 0, 0);
  g.drawImage(bild, 0, 0); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(k, 0, 0, m.w * 8, m.h * 8); bild.close(); return c }
// Fertig für die Karte: das Bild und zwei verkleinerte Fassungen (½, ¼), damit beim Wegzoomen nichts gerechnet wird
function fuerKarte(bild, m) { const c = auslaufen(bild, m); if (!c) return { bild, klein: [] }; const klein = []; let v = c; for (let q = 0; q < 2; q++) { const n = new OffscreenCanvas(Math.max(1, v.width >> 1), Math.max(1, v.height >> 1)), g = n.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(v, 0, 0, n.width, n.height); v = n; klein.push(n) } return { bild: c.transferToImageBitmap(), klein: klein.map(n => n.transferToImageBitmap()) } }
function flach(P) { const w = Math.ceil(P.W / 4), h = Math.ceil(P.Hb / 4), a = new Uint32Array(w * h), A = P.TW / 2, N = P.N, g = GRUND[P.o.boden] || 17, F = { [T.WASSER]: 40, [T.HAUPT]: 12, [T.GASSE]: 11, [T.PLATZ]: 47, [T.KAI]: 47, [T.HOF]: 18, [T.WALL]: 45, [T.FELS]: 4, [T.BRUECKE]: 10, [T.FELDWEG]: 11, [T.ACKER]: 62 }, dach = DACH[P.o.stil] || 30;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x * 4 + 2 - P.ox) / A, v = (y * 4 + 2 - P.oy) / A * 2, i = (u + v) / 2 | 0, j = (v - u) / 2 | 0; let f = g; if (i >= 0 && j >= 0 && i < N && j < N) { const k = j * N + i, t = P.F[k]; f = t === T.BAU ? (P.WEM[k] % 5 === 0 ? 48 : dach) : F[t] !== undefined ? F[t] : g } a[y * w + x] = RGBA[f] } return { w, h, a } }

/* ---------- Zeigen und Drucken ---------- */
const jetzt = () => performance.now(), pause = () => new Promise(r => setTimeout(r, 0)), halt = new Set();
// Gebäude im Bild kurz: [[Art, Zahl], …]; die Hausnummer in der Karte zählt sie der Reihe nach durch, ab 1 (so bleibt die Nachricht an den Hauptkern klein). bauliste = ausgeschrieben
const bauliste = z => { const B = []; for (const [id, n] of z) for (let q = 0; q < n; q++) B.push([id, q, n]); return B }, zaehler = o => o.liste.gebaeude.map(e => [e.id, e.n]);
const alsBild = (px, W, H) => createImageBitmap(new ImageData(new Uint8ClampedArray(px.buffer), W, H));
// Ein abgelegtes Bild auf den Schirm. false, wenn die Daten nicht stimmen
async function zeige(g, nr, quelle, t0, sende, rand) { const t1 = jetzt(), nichts = () => null, [px, ka] = await Promise.all([g.png ? 0 : entpacke(g.bild, g.W, g.H), entpresse(g.karte).catch(nichts)]); if (px === null || !ka || ka.length !== g.kw * g.kh * 2) return false; const t2 = jetzt(), bild = await (g.png ? createImageBitmap(new Blob([g.bild], { type: 'image/png' })).catch(nichts) : alsBild(px, g.W, g.H)); if (!bild || bild.width !== g.W || bild.height !== g.H) return false; const karte = new Uint16Array(ka.buffer, 0, ka.length >> 1);
  const f = rand ? fuerKarte(bild, g.rand) : { bild, klein: [] };
  sende({ art: 'bild', nr, quelle, bild: f.bild, klein: f.klein, rand: rand ? g.rand : null, stufe: g.stufe, ax: g.ax, ay: g.ay, karte, kw: g.kw, kh: g.kh, W: g.W, H: g.H, TW: g.TW, schlaf: g.schlaf, M: g.M, zahl: g.zahl, einw: g.einw, ms: jetzt() - t0, msHolen: t1 - t0, msEntpacken: t2 - t1, msBild: jetzt() - t2, kb: g.bild.length / 1024, kkb: g.karte.length / 1024 }, [f.bild, ...f.klein, karte.buffer]); return true }
// Aus dem Speicher: true = der richtige Stand liegt da. Sonst kommt, wenn vorhanden, der vorige Stand des Orts als Bild, bis der neue fertig ist
async function ausSpeicher(k, nr, sende, rand) { const t0 = jetzt(), g = await hole(k); if (g) { if (await zeige(g, nr, 'gespeichert', t0, sende, rand)) { benutzt(k); return true } await vergiss(k) } const a = await voriger(k); if (a) await zeige(a, nr, 'alt', t0, sende, rand); return false }
function ersatzplan(P, nr, sende, rand, t0, mit) { const f = flach(P), m = rand ? randmaske(P) : null; if (m) for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const i = y * f.w + x, a = m.a[Math.min(m.h - 1, y >> 1) * m.w + Math.min(m.w - 1, x >> 1)]; f.a[i] = (f.a[i] & 0xffffff | a << 24) >>> 0 }
  sende({ art: 'plan', nr, W: P.W, H: P.Hb, TW: P.TW, ax: P.ox, ay: P.oy + P.C * P.TW / 2, fw: f.w, fh: f.h, px: f.a, rand: m, ...mit, ms: jetzt() - t0 }, [f.a.buffer]) }
// Neu malen und ablegen, mit Pausen zwischen den Teilen; steht nr in halt, hört es an der nächsten Pause auf
// x = { rand, mit: Angaben, die mit abgelegt werden (Höhenstufe der Stadt) }. Reicht die Wassermaske nicht über den Plan hinaus, kommt „maske“ statt eines Bilds
async function male(o, k, nr, sende, { rand, mit } = {}) { const t0 = jetzt(), aus = () => { if (!halt.delete(nr)) return false; sende({ art: 'gehalten', nr }); return true }; if (aus()) return;
  const P = planFuer(o); if (o.welt && !o.genug) { const w = ST.spielplan(P).W + 48; if (w > o.welt.N) return sende({ art: 'maske', nr, breite: w + 32 }) } const t1 = jetzt(); ersatzplan(P, nr, sende, rand, t0, mit); await pause(); if (aus()) return;
  const t2 = jetzt(), b = ST.male(P), t3 = jetzt(); await pause(); if (aus()) return; const ka = karte(b), bild = await alsBild(rgba(b, new Uint32Array(b.px.length)), b.W, b.H), kopf = { ...mit, kw: ka.w, kh: ka.h, W: b.W, H: b.H, TW: P.TW, schlaf: P.schlaf.map(s => [s.nr, s.platz, s.bei]), M: { ...P.M }, einw: o.einw, ax: P.ox, ay: P.oy + P.C * P.TW / 2, rand: randmaske(P) }, zahl = zaehler(o), kopie = ka.k.slice(), fk = rand ? fuerKarte(bild, kopf.rand) : { bild, klein: [] };
  sende({ art: 'bild', nr, quelle: 'neu', karte: kopie, ...kopf, bild: fk.bild, klein: fk.klein, zahl, ms: jetzt() - t0, msPlan: t1 - t0, msMalen: t3 - t2 }, [fk.bild, ...fk.klein, kopie.buffer]); await pause();
  // Erst zeigen, dann speichern: das Packen hält das Bild nicht auf
  const t4 = jetzt(), klein = await png(b), alsPng = klein.size <= PNGBIS, g = { ...kopf, zahl, png: alsPng, bild: alsPng ? new Uint8Array(await klein.arrayBuffer()) : await packe(b), karte: await presse(new Uint8Array(ka.k.buffer)) }, sum = await lege(k, g); halt.delete(nr); sende({ art: 'abgelegt', nr, kb: g.bild.length / 1024, kkb: g.karte.length / 1024, alsPng, sum, ms: jetzt() - t0, msPacken: jetzt() - t4 }) }
// Alles in einem Kern (Prüfungen, Probeseiten). m = { nr, auftrag oder ort + x, spiel, neu: Speicher nicht fragen }
async function drucke(m, sende) { const o = m.auftrag || auftrag(m.ort, m.x, m.spiel), k = schluessel(o, m.spiel.seed); if (!m.neu && await ausSpeicher(k, m.nr, sende)) return; await male(o, k, m.nr, sende) }

/* ---------- Druckerei im Ortskern: Speicher zuerst, Neues der Reihe nach an den Druckkern ---------- */
// adresse = Pfad dieser Datei samt Fassung, laden = holt die übrigen Dateien in diesen Kern (nur ohne Druckkern gebraucht)
function druckerei(adresse, laden) { let kern = null, ohne = typeof Worker === 'undefined', da = null, uhr = 0; const reihe = [], still = new Set(), gelegt = new Set();
  const ausfall = () => { if (kern) kern.terminate(); kern = null; ohne = true; if (da) { reihe.unshift(da); da = null } weiter() };
  const vomKern = (a, b) => { const j = da; if (!j) return; if (a.art === 'maske') { da = null; Object.assign(j, j.genau(a.breite)); j.o.genug = 1; reihe.unshift(j); return weiter() } j.sende({ ...a, id: j.nr }, b); if (a.art === 'abgelegt' && a.sum) gelegt.add(j.k); if (a.art === 'abgelegt' || a.art === 'fehler' || a.art === 'gehalten') { da = null; weiter() } };
  const uebergabe = a => a.art === 'bild' ? [a.bild, ...a.klein, a.karte.buffer] : a.art === 'plan' ? [a.px.buffer] : [];
  const ende = () => { uhr = 0; if (!da && !reihe.length && kern) { kern.terminate(); kern = null } };
  function weiter() { if (da) return; if (uhr) clearTimeout(uhr); uhr = 0; if (!reihe.length) { if (kern) uhr = setTimeout(ende, RUHE); gelegt.clear(); return } const j = da = reihe.shift();
    // Dieselbe Stadt zweimal bestellt: das zweite Mal liegt sie schon da
    if (gelegt.delete(j.k)) { ausSpeicher(j.k, j.nr, (a, b) => j.sende({ ...a, id: j.nr }, b), j.rand).then(ok => { da = null; if (!ok) reihe.unshift(j); weiter() }); return }
    if (!ohne && !kern) try { kern = new Worker(adresse); const dieser = kern; kern.onmessage = e => { if (kern === dieser) vomKern(e.data, uebergabe(e.data)) }; kern.onerror = e => { if (e.preventDefault) e.preventDefault(); if (kern === dieser) ausfall() } } catch (e) { kern = null; ohne = true }
    if (kern) return kern.postMessage({ art: 'male', auftrag: j.o, k: j.k, nr: j.nr, grenze: ST.GRENZE, x: { rand: j.rand, mit: j.mit } });
    setTimeout(() => { const melde = e => vomKern({ art: 'fehler', nr: j.nr, text: String(e && e.message || e) }, []); try { laden() } catch (e) { return melde(e) } male(j.o, j.k, j.nr, vomKern, { rand: j.rand, mit: j.mit }).catch(melde) }, 0) }
  return {
    // o = Auftrag, seed = Weltseed, nr = Nummer der Anfrage, neu = Speicher nicht fragen
    // x.kopf = Angaben für „beginn“, x.rand = am Ortsrand auslaufen, x.genau(breite) = { o, mit }: Auftrag mit Wassermaske, erst gefragt, wenn nichts im Speicher liegt
    async frage(o, seed, nr, sende, neu, x = {}) { const k = schluessel(o, seed), s = (a, b) => sende({ ...a, id: nr }, b || []); s({ art: 'beginn', nr, grund: RGBA[GRUND[o.boden] || 17], g: o.g, einw: o.einw, ...x.kopf }); if (!neu && await ausSpeicher(k, nr, s, x.rand)) return; if (still.delete(nr)) return s({ art: 'gehalten', nr }); reihe.push({ o, k, nr, sende, rand: x.rand, genau: x.genau, ...(x.genau && x.genau()) }); weiter() },
    // Anfrage nicht mehr gebraucht: aus der Reihe nehmen, Laufendes an der nächsten Pause anhalten
    lass(nr) { const i = reihe.findIndex(j => j.nr === nr); if (i >= 0) { const [j] = reihe.splice(i, 1); j.sende({ art: 'gehalten', nr, id: nr }, []) } else if (da && da.nr === nr) { if (kern) kern.postMessage({ art: 'halt', nr }); else halt.add(nr) } else { still.add(nr); if (still.size > 64) still.delete(still.values().next().value) } },
    stand: () => ({ wartend: reihe.length, malt: da ? da.nr : null, druckkern: !!kern, ohne }) } }

Object.assign(ST, { FASSUNG, FORMAT, VORSATZ, auftrag, auftragAus, planFuer, PNGBIS, schluessel, ortTeil, drucke, druckerei, leeren, flach, randmaske, DACH, png, karte, rgba, bauliste, presse, entpresse, packe, entpacke });
if (typeof self !== 'undefined' && self.AT3STADT_DRUCKKERN) self.onmessage = e => { const m = e.data; if (m.art === 'halt') { halt.add(m.nr); return } ST.GRENZE = m.grenze; male(m.auftrag, m.k, m.nr, (a, b) => self.postMessage(a, b || []), m.x).catch(f => self.postMessage({ art: 'fehler', nr: m.nr, text: String(f && f.message || f) })) };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
